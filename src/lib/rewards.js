/* =====================================================================
   Rewards API used by every engine/lab (Skinner — safe gamification)
   - correct(): XP toast + streak multiplier, or Practice Mode if already earned
   - wrong():   resets streak only (NEVER deducts XP) + soft sound
   - awardBadge(): one-time badge toast
   ===================================================================== */
import { useChemStore } from '../store/useChemStore';
import { toast } from '../store/useToastStore';
import { tone } from './sound';
import { rankOf } from './ranks';
import { BADGES } from '../data/badges';

export function awardBadge(k) {
  const isNew = useChemStore.getState().award(k);
  if (isNew) {
    tone('badge');
    const b = BADGES[k];
    if (b) setTimeout(() => toast(`🏅 شارة جديدة: ${b.ic} ${b.title}`, 'badge', 2400), 300);
  }
  return isNew;
}

/**
 * @param {string} key   unique item key, e.g. "w1s2:4:r2" (anti-farming)
 * @param {number} base  base XP
 * @param {boolean} firstTry
 * @returns {number} awarded XP (0 in Practice Mode)
 */
export function correct(key, base = 10, firstTry = true, { noStreak = false } = {}) {
  const st = useChemStore.getState();
  const before = rankOf(st.xp).name;
  const r = st.reward({ key, base, firstTry, noStreak });
  tone('ok');
  if (r.practice) {
    toast('✓ صحيح (وضع التدريب)', 'practice');
    return 0;
  }
  const multTxt = !noStreak && firstTry && r.mult > 1 ? `  🔥×${r.mult}` : '';
  toast(`+${r.pts} XP ⭐${multTxt}`, 'xp');
  if (!noStreak && r.streak === 5) awardBadge('streak5');
  const after = rankOf(useChemStore.getState().xp).name;
  if (after !== before) setTimeout(() => toast(`🎖️ رتبة جديدة: ${after}`, 'badge', 2200), 650);
  return r.pts;
}

export function wrong({ practice = false } = {}) {
  if (!practice) useChemStore.getState().breakStreak();
  tone('bad');
}

export const isEarned = (key) => useChemStore.getState().isEarned(key);
