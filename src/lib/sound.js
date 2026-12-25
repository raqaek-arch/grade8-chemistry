/* =====================================================================
   Procedural UI sounds (Web Audio API) — gentle, muteable
   ===================================================================== */
import { useChemStore } from '../store/useChemStore';

let actx = null;

const SEQ = {
  ok: [[523, 0], [784, 0.09], [1047, 0.18]],
  bad: [[220, 0], [175, 0.11]],
  badge: [[523, 0], [659, 0.08], [784, 0.16], [1047, 0.24]],
  tap: [[480, 0]],
  pop: [[880, 0], [1320, 0.05]],
  whoosh: [[300, 0], [420, 0.06], [560, 0.12]],
};

export function tone(type = 'tap') {
  if (!useChemStore.getState().sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime;
    (SEQ[type] || [[440, 0]]).forEach(([f, d]) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type === 'bad' ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, t + d);
      g.gain.setValueAtTime(type === 'tap' ? 0.045 : 0.1, t + d);
      g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.22);
      o.connect(g);
      g.connect(actx.destination);
      o.start(t + d);
      o.stop(t + d + 0.24);
    });
  } catch {
    /* audio unavailable */
  }
}
