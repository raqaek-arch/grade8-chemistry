/* =====================================================================
   Mastery gate (Bloom) — shared by every Exit Ticket / Challenge
   >= 70% first-try → stars + session badge + verification code
   ===================================================================== */
import { useChemStore } from '../store/useChemStore';
import { makeCode } from './utils';
import { awardBadge } from './rewards';
import { fireConfetti } from './confetti';
import { sessionLabel } from '../data';

export const MASTERY_GATE = 0.7;

export const starsFor = (pct) => (pct === 1 ? 3 : pct >= 0.85 ? 2 : 1);

/**
 * @returns {{passed:boolean, pct:number, stars?:number, code?:string, firstFinish?:boolean, improved?:boolean}}
 */
export function finishSession({ session, score, total, gate = MASTERY_GATE }) {
  const st = useChemStore.getState();
  const pct = total ? score / total : 0;
  if (pct < gate) return { passed: false, pct };

  const stars = starsFor(pct);
  const code = makeCode(session.code, score, total, st.name, session.id);
  const hintsUsed = st.getSession(session.id).hints;
  const { firstFinish, improved } = st.completeSession(session.id, {
    title: `${sessionLabel(session)}: ${session.title}`,
    score,
    total,
    code,
    stars,
  });
  if (firstFinish) {
    awardBadge(session.badge);
    if (hintsUsed === 0) awardBadge('nohint');
  }
  fireConfetti();
  return { passed: true, pct, stars, code, firstFinish, improved, hintsUsed };
}
