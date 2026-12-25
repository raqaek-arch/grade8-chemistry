import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { correct } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { getExplainerFrames } from './explainerScenes';
import { cx } from '../../lib/utils';

const AUTO_MS = 6500;

/**
 * Mayer's Segmenting + Spatial/Temporal Contiguity:
 * 3–4 short frames with real SVG chemistry visuals, Play/Pause/Prev/Next,
 * and automatic timer reset whenever the student clicks manually.
 */
export default function SegmentedExplainer({ step, ctx, onDone }) {
  const frames = step.customFrames || getExplainerFrames(step.scene);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const completeIfEnd = useCallback(
    (nextIdx) => {
      if (nextIdx >= frames.length - 1 && !finished) {
        setFinished(true);
        correct(ctx.key('exp'), 10, true, { noStreak: true });
        onDone();
      }
    },
    [frames.length, finished, ctx, onDone]
  );

  // Start / restart interval whenever playing or idx changes
  useEffect(() => {
    clearTimer();
    if (!playing || frames.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIdx((prev) => {
        if (prev < frames.length - 1) {
          const n = prev + 1;
          if (n === frames.length - 1) setPlaying(false);
          return n;
        }
        setPlaying(false);
        return prev;
      });
    }, AUTO_MS);
    return clearTimer;
  }, [playing, idx, frames.length]);

  useEffect(() => {
    if (idx === frames.length - 1) completeIfEnd(idx);
  }, [idx, frames.length, completeIfEnd]);

  const go = (delta) => {
    const next = Math.max(0, Math.min(frames.length - 1, idx + delta));
    if (next === idx) return;
    tone('tap');
    setIdx(next);
    // Timer resets automatically via useEffect dependency on idx
    if (next === frames.length - 1) setPlaying(false);
  };

  const togglePlay = () => {
    tone('tap');
    if (playing) {
      setPlaying(false);
    } else {
      if (idx === frames.length - 1) setIdx(0);
      setPlaying(true);
    }
  };

  if (!frames.length) return null;
  const frame = frames[idx];

  return (
    <div>
      {/* SVG Stage */}
      <div className="bg-surface2 border border-line rounded-[16px] p-3 text-center overflow-hidden">
        <div className="max-w-[600px] mx-auto">{frame.render()}</div>
      </div>

      {/* Contiguous Caption */}
      <div
        className="mt-3 p-3.5 rounded-[14px] bg-surface2 border border-line min-h-[76px] text-[.97rem] leading-relaxed"
        aria-live="polite"
      >
        {renderRich(frame.cap)}
      </div>

      {/* Player controls */}
      <div className="flex items-center gap-2 mt-3 flex-wrap sm:flex-nowrap">
        <Button variant="ghost" size="sm" onClick={() => go(-1)} disabled={idx === 0} aria-label="الشريحة السابقة">
          ▶ السابق
        </Button>

        <div className="flex-1 flex gap-1.5 min-w-[90px]" aria-label={`الشريحة ${idx + 1} من ${frames.length}`}>
          {frames.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                tone('tap');
                setIdx(i);
              }}
              aria-label={`الشريحة ${i + 1}`}
              className={cx(
                'flex-1 h-2 rounded-full transition-all',
                i <= idx
                  ? 'bg-gradient-to-l from-amber-300 to-emerald-500 shadow-[0_0_8px_rgba(16,185,129,.35)]'
                  : 'bg-elev'
              )}
            />
          ))}
        </div>

        <Button variant="ghost" size="sm" onClick={togglePlay}>
          {playing ? (
            <>
              <Pause size={15} /> إيقاف
            </>
          ) : idx === frames.length - 1 ? (
            <>
              <RotateCcw size={15} /> إعادة
            </>
          ) : (
            <>
              <Play size={15} /> تشغيل
            </>
          )}
        </Button>

        <Button
          variant="gold"
          size="sm"
          onClick={() => go(1)}
          disabled={idx === frames.length - 1}
          aria-label="الشريحة التالية"
        >
          التالي ◀
        </Button>
      </div>
    </div>
  );
}
