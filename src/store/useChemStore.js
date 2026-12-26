/* =====================================================================
   useChemStore — unified state synced to localStorage
   One store for every route (#/w1/s2 … #/w3/s12) so a student can open
   any Classroom link on any device without losing progress.
   ===================================================================== */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { today } from '../lib/utils';

export const STORE_KEY = 'chem8-unified-v1';
const LEGACY_KEYS = ['chem8-world2-v1', 'chem8-world1-v2'];

const emptySession = () => ({ step: 0, max: 0, done: false, hints: 0, stars: 0, startedAt: null });

/** Import profile + XP from the older standalone HTML sessions (if any). */
function legacyImport() {
  const out = {};
  try {
    LEGACY_KEYS.forEach((k) => {
      const v = JSON.parse(localStorage.getItem(k) || 'null');
      if (!v) return;
      if (!out.name && v.name) out.name = v.name;
      if (!out.team && v.team) out.team = v.team;
      if (!out.avatar && v.avatar) out.avatar = v.avatar;
      if (typeof v.xp === 'number') out.xp = Math.max(out.xp || 0, v.xp);
      if (typeof v.best === 'number') out.bestStreak = Math.max(out.bestStreak || 0, v.best);
    });
  } catch {
    /* ignore */
  }
  return out;
}

const DEFAULTS = {
  // profile
  name: '',
  team: '',
  avatar: 'Na',
  // preferences
  theme: 'dark',
  sound: true,
  teacherOverride: false,
  // gamification
  xp: 0,
  streak: 0,
  bestStreak: 0,
  badges: {}, // { badgeKey: 'd/m/yyyy' }
  earned: {}, // anti-XP farming: { itemKey: 1 }
  // learning record
  sessions: {}, // { sid: {step, max, done, hints, stars} }
  results: {}, // { sid: {title, score, total, code, date, xp} }
  reflections: {}, // { key: text }
};

export const streakMultiplier = (streak) => (streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1);

export const useChemStore = create(
  persist(
    (set, get) => ({
      ...DEFAULTS,
      ...legacyImport(),

      /* ---------- profile & prefs ---------- */
      setProfile: (patch) => set(patch),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      toggleSound: () => set((s) => ({ sound: !s.sound })),
      setTeacherOverride: (enabled) => set({ teacherOverride: !!enabled }),

      /* ---------- session progress ---------- */
      getSession: (sid) => get().sessions[sid] || emptySession(),
      patchSession: (sid, patch) =>
        set((s) => ({
          sessions: { ...s.sessions, [sid]: { ...emptySession(), ...s.sessions[sid], ...patch } },
        })),
      setStep: (sid, idx) => {
        const cur = get().getSession(sid);
        get().patchSession(sid, { step: idx, startedAt: cur.startedAt || Date.now() });
      },
      markStepDone: (sid, idx) => {
        const cur = get().getSession(sid);
        if (cur.max < idx + 1) get().patchSession(sid, { max: idx + 1 });
      },
      addHint: (sid) => {
        const cur = get().getSession(sid);
        get().patchSession(sid, { hints: cur.hints + 1 });
      },

      /* ---------- XP (anti-farming) ----------
         Returns { pts, practice, mult, streak } — never deducts XP. */
      isEarned: (key) => !!(key && get().earned[key]),
      reward: ({ key, base, firstTry = true, noStreak = false }) => {
        const s = get();
        if (key && s.earned[key]) return { pts: 0, practice: true, mult: 1, streak: s.streak };
        let streak = s.streak;
        let pts = base;
        let mult = 1;
        if (noStreak) {
          pts = base;
        } else if (firstTry) {
          streak += 1;
          mult = streakMultiplier(streak);
          pts = Math.round(base * mult);
        } else {
          pts = Math.round(base / 2);
        }
        set({
          xp: s.xp + pts,
          streak,
          bestStreak: Math.max(s.bestStreak, streak),
          earned: key ? { ...s.earned, [key]: 1 } : s.earned,
        });
        return { pts, practice: false, mult, streak };
      },
      /** Mark an item as earned without XP (e.g. practice replays of a finished quiz). */
      markEarned: (key) => set((s) => ({ earned: { ...s.earned, [key]: 1 } })),
      breakStreak: () => set({ streak: 0 }),

      /* ---------- badges ---------- */
      hasBadge: (k) => !!get().badges[k],
      award: (k) => {
        if (get().badges[k]) return false;
        set((s) => ({ badges: { ...s.badges, [k]: today() } }));
        return true;
      },

      /* ---------- mastery / results ---------- */
      /** Saves best result and marks the session done. Returns { firstFinish, improved }. */
      completeSession: (sid, { title, score, total, code, stars }) => {
        const s = get();
        const cur = s.getSession(sid);
        const prev = s.results[sid];
        const improved = !prev || score >= prev.score;
        set({
          sessions: {
            ...s.sessions,
            [sid]: { ...cur, done: true, stars: Math.max(cur.stars || 0, stars) },
          },
          results: improved
            ? { ...s.results, [sid]: { title, score, total, code, date: today(), xp: s.xp } }
            : s.results,
        });
        return { firstFinish: !cur.done, improved };
      },
      setReflection: (key, text) => set((s) => ({ reflections: { ...s.reflections, [key]: text } })),

      /** Resets a session's steps & saved result. `earned` is kept → no XP farming via reset. */
      resetSession: (sid) =>
        set((s) => {
          const sessions = { ...s.sessions };
          const results = { ...s.results };
          delete sessions[sid];
          delete results[sid];
          return { sessions, results };
        }),
    }),
    {
      name: STORE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => {
        const out = {};
        Object.keys(DEFAULTS).forEach((k) => (out[k] = s[k]));
        return out;
      },
      merge: (persisted, current) => ({ ...current, ...(persisted || {}) }),
    }
  )
);

/* Keep <html data-theme> + theme-color in sync with the store */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B111E' : '#F6F5F0');
}
applyTheme(useChemStore.getState().theme);
useChemStore.subscribe((s, prev) => {
  if (s.theme !== prev.theme) applyTheme(s.theme);
});

/* Cross-tab sync: another tab (another Classroom link) updated progress */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORE_KEY) useChemStore.persist.rehydrate();
  });
}
