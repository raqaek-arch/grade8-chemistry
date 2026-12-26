/* =====================================================================
   Sequential Session Locking (Progression Gate)
   - Session 2 (#/w1/s2) is always unlocked.
   - Sessions 3..12 unlock sequentially once the previous session is
     completed (done === true with >= 70% on Exit Ticket).
   - World Enrichments & Harvest pages unlock after completing the last
     session of their respective world.
   - Teacher Override (PIN 2026) temporarily unlocks everything on device.
   ===================================================================== */
import { ALL_SESSIONS } from '../data';
import { MASTERY_GATE } from './mastery';

export const TEACHER_PIN = '2026';

/** True when a session is marked done and meets the >= 70% Exit Ticket gate. */
export function isSessionCompleted(sid, sessions, results) {
  const st = sessions?.[sid];
  if (!st?.done) return false;
  const res = results?.[sid];
  if (res && typeof res.total === 'number' && res.total > 0) {
    return res.score / res.total >= MASTERY_GATE;
  }
  return true;
}

/**
 * Returns the prerequisite session object (from ALL_SESSIONS) required before
 * opening the given target, or null if always unlocked (Session 2).
 */
export function getRequiredSession({ session = null, world = null, isEnrichment = false, isHarvest = false }) {
  if (isHarvest || isEnrichment) {
    const targetWorld = world || session?.world;
    const last = targetWorld?.sessions?.[targetWorld.sessions.length - 1];
    if (!last) return null;
    return ALL_SESSIONS.find((s) => s.id === last.id) || { ...last, world: targetWorld };
  }

  if (!session) return null;
  const idx = ALL_SESSIONS.findIndex((s) => s.id === session.id);
  if (idx <= 0) return null; // Session 2 (index 0) is always unlocked
  return ALL_SESSIONS[idx - 1];
}

/**
 * Evaluates whether a session, enrichment, or world harvest is currently locked.
 * @returns {{ locked: boolean, requiredSession: object | null }}
 */
export function getLockStatus({
  session = null,
  world = null,
  isEnrichment = false,
  isHarvest = false,
  sessions,
  results,
  teacherOverride = false,
}) {
  const requiredSession = getRequiredSession({ session, world, isEnrichment, isHarvest });
  if (!requiredSession || teacherOverride) {
    return { locked: false, requiredSession };
  }
  const completed = isSessionCompleted(requiredSession.id, sessions, results);
  return { locked: !completed, requiredSession };
}
