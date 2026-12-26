import { WORLD1 } from './world1_bonds';
import { WORLD2 } from './world2_reactions';
import { WORLD3 } from './world3_compounds';

export const UNIT = {
  title: 'رحلة الكيميائي الصغير',
  subtitle: 'الروابط والتفاعلات والمركبات الكيميائية',
  grade: 'العلوم والحياة • الصف الثامن • الفصل الثاني',
};

export const WORLDS = [WORLD1, WORLD2, WORLD3];

export const getWorld = (wid) => WORLDS.find((w) => w.id === wid) || null;

/**
 * Lookup a runnable mission by route params, e.g. ('w1','s2') or ('w1','ex').
 * Enrichment missions / performance task share the same session runner.
 */
export function getSession(wid, sKey) {
  const w = getWorld(wid);
  if (!w) return null;
  const route = `/${wid}/${sKey}`;
  const s = w.sessions.find((x) => x.route === route);
  if (s) return { world: w, session: s, isEnrichment: false };
  if (w.enrichment?.route === route) return { world: w, session: w.enrichment, isEnrichment: true };
  return null;
}

export const ALL_SESSIONS = WORLDS.flatMap((w) => w.sessions.map((s) => ({ ...s, world: w })));

/** "الحصة 2" or "إثرائي" label */
export const sessionLabel = (s) => (typeof s.num === 'number' ? `الحصة ${s.num}` : s.num);

/**
 * Returns the runnable steps for a session.
 * When `session.videoUrl` is set, inserts a mandatory Step 0 ("🎬 شاهد فيديو التمهيد")
 * before the rest of the steps. When `videoUrl` is null/empty, returns `session.steps` as-is.
 */
export function getSessionSteps(session) {
  if (!session) return [];
  if (!session.videoUrl) return session.steps || [];
  const videoStep = {
    type: 'video',
    title: '🎬 شاهد فيديو التمهيد',
    lead: 'شاهد فيديو التمهيد (85% على الأقل) قبل الانتقال إلى أنشطة الحصة.',
    videoUrl: session.videoUrl,
    videoDurationSec: session.videoDurationSec || 60,
  };
  return [videoStep, ...(session.steps || [])];
}
