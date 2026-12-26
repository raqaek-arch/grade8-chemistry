import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Film, Clock, AlertCircle } from 'lucide-react';
import { useChemStore } from '../../store/useChemStore';
import { tone } from '../../lib/sound';
import { Feedback, Tag } from '../ui/primitives';

export const VIDEO_REQUIRED_PCT = 85;

/**
 * Resolves a session's videoUrl:
 * - Full URLs (YouTube embeds, https://, http://, data:, blob:) are returned as-is.
 * - Relative local filenames (e.g. 's2.mp4' or 'videos/s2.mp4') are always resolved via
 *   `${import.meta.env.BASE_URL}videos/...` so they load properly on GitHub Pages (`/grade8-chemistry/`).
 */
export function resolveVideoUrl(rawUrl) {
  if (!rawUrl) return null;
  const trimmed = String(rawUrl).trim();
  if (!trimmed) return null;
  if (/^(https?:)?\/\//i.test(trimmed) || /^(data|blob):/i.test(trimmed)) {
    return trimmed;
  }
  const base = import.meta.env.BASE_URL || '/';
  if (trimmed.startsWith(base)) return trimmed;
  const clean = trimmed.replace(/^\/+/, '').replace(/^videos\/+/i, '');
  return `${base}videos/${clean}`;
}

/** Extracts a YouTube embed URL if the input is a YouTube link; otherwise returns null (HTML5 video). */
export function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  const embedMatch = url.match(/(?:youtube\.com|youtube-nocookie\.com)\/embed\/([a-zA-Z0-9_-]{6,})/);
  if (embedMatch) return url;
  const watchMatch = url.match(/youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{6,})/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}?rel=0`;
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}?rel=0`;
  return null;
}

function formatMMSS(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

/**
 * Mandatory Pre-Session Video Step (Step 0):
 * - Supports HTML5 local MP4 (`public/videos/*.mp4`) with `timeupdate` watch tracking (>= 85%).
 * - Supports YouTube embed URLs with a countdown timer matching `videoDurationSec` (>= 85%).
 * - Disables the "التالي" button until >= 85% watched (unless replaying or Teacher Override is active).
 */
export default function VideoStep({ step, ctx, onDone }) {
  const teacherOverride = useChemStore((s) => s.teacherOverride);
  const resolvedUrl = useMemo(() => resolveVideoUrl(step.videoUrl), [step.videoUrl]);
  const ytEmbedUrl = useMemo(() => getYouTubeEmbedUrl(resolvedUrl), [resolvedUrl]);
  const isYouTube = !!ytEmbedUrl;

  const alreadyUnlocked = !!(ctx?.replay || teacherOverride);
  const [unlocked, setUnlocked] = useState(alreadyUnlocked);
  const [watchPct, setWatchPct] = useState(alreadyUnlocked ? 100 : 0);
  const [videoError, setVideoError] = useState(false);

  // YouTube countdown state
  const totalSec = Math.max(10, Number(step.videoDurationSec) || 60);
  const requiredSec = Math.ceil((totalSec * VIDEO_REQUIRED_PCT) / 100);
  const [elapsedSec, setElapsedSec] = useState(alreadyUnlocked ? requiredSec : 0);

  // HTML5 <video> tracking refs (prevents trivial scrubbing past unwatched parts)
  const maxWatchedRef = useRef(0);
  const lastTimeRef = useRef(0);
  const doneCalledRef = useRef(false);

  const markUnlocked = () => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    setUnlocked(true);
    setWatchPct((prev) => Math.max(prev, VIDEO_REQUIRED_PCT));
    if (!alreadyUnlocked) tone('ok');
    onDone?.();
  };

  // Unlock immediately if already completed/replaying or Teacher Override is active
  useEffect(() => {
    if (alreadyUnlocked) {
      markUnlocked();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alreadyUnlocked]);

  // YouTube countdown timer (pauses when tab is hidden)
  useEffect(() => {
    if (!isYouTube || unlocked) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setElapsedSec((prev) => {
        const next = prev + 1;
        const pct = Math.min(100, Math.round((next / totalSec) * 100));
        setWatchPct(pct);
        if (next >= requiredSec) {
          clearInterval(id);
          setTimeout(() => markUnlocked(), 0);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isYouTube, unlocked, totalSec, requiredSec]);

  const handleTimeUpdate = (e) => {
    const v = e.currentTarget;
    if (!v || !v.duration || !Number.isFinite(v.duration)) return;

    const cur = v.currentTime;
    const delta = cur - lastTimeRef.current;
    // Count continuous playback (ignore large forward scrubs)
    if (delta >= 0 && delta <= 2.5) {
      maxWatchedRef.current = Math.max(maxWatchedRef.current, cur);
    } else if (cur <= maxWatchedRef.current) {
      // Rewinding within already-watched region is fine
    }
    lastTimeRef.current = cur;

    const pct = Math.min(100, Math.round((maxWatchedRef.current / v.duration) * 100));
    setWatchPct((prev) => Math.max(prev, pct));

    if (pct >= VIDEO_REQUIRED_PCT && !unlocked) {
      markUnlocked();
    }
  };

  const handleEnded = (e) => {
    const v = e.currentTarget;
    if (!v || !v.duration || !Number.isFinite(v.duration)) return;
    // If the student reached near the end naturally, mark complete
    if (maxWatchedRef.current / v.duration >= 0.8) {
      setWatchPct(100);
      markUnlocked();
    }
  };

  const remainingSec = Math.max(0, requiredSec - elapsedSec);

  return (
    <div className="space-y-4">
      {/* Live status badge row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {unlocked ? (
          <Tag tone="green" className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} />
            <span>تمت المشاهدة — يمكنك المتابعة الآن</span>
          </Tag>
        ) : (
          <Tag tone="gold" className="inline-flex items-center gap-1.5">
            <Film size={14} />
            <span>شاهد الفيديو للمتابعة</span>
          </Tag>
        )}

        <div className="flex items-center gap-2 text-[.82rem] font-head font-bold text-ink2">
          {isYouTube && !unlocked && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface2 border border-line tabular-nums">
              <Clock size={13} className="text-sig-amber-ink" />
              <span>المتبقي:</span>
              <span dir="ltr" className="font-mono text-ink">
                {formatMMSS(remainingSec)}
              </span>
            </span>
          )}
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface2 border border-line font-mono tabular-nums"
            dir="ltr"
          >
            {watchPct}% / {VIDEO_REQUIRED_PCT}%
          </span>
        </div>
      </div>

      {/* Video Player */}
      <div className="relative w-full aspect-video rounded-[16px] overflow-hidden border-[1.5px] border-line-strong bg-black shadow-card">
        {isYouTube ? (
          <iframe
            src={ytEmbedUrl}
            title={step.title || 'فيديو التمهيد'}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <video
            src={resolvedUrl}
            controls
            playsInline
            preload="metadata"
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
            onError={() => setVideoError(true)}
            className="w-full h-full object-contain bg-black"
          />
        )}
      </div>

      {/* Progress bar with 85% threshold marker */}
      <div className="space-y-1.5">
        <div className="relative h-2.5 rounded-full bg-elev overflow-hidden border border-line">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, watchPct)}%`,
              background: unlocked
                ? 'linear-gradient(90deg, var(--emerald-dark), var(--emerald-light))'
                : 'linear-gradient(90deg, var(--amber-dark), var(--amber-light))',
            }}
          />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/70"
            style={{ insetInlineStart: `${VIDEO_REQUIRED_PCT}%` }}
            title={`المطلوب ${VIDEO_REQUIRED_PCT}%`}
          />
        </div>
        <p className="text-[.8rem] text-ink2">
          {unlocked
            ? 'رائع! اضغط «التالي ◀» بالأسفل للبدء في أنشطة الحصة.'
            : isYouTube
            ? 'شغّل الفيديو وتابعه حتى اكتمال المؤقت لفتح زر «التالي».'
            : `شاهد ${VIDEO_REQUIRED_PCT}% من الفيديو على الأقل لفتح زر «التالي».`}
        </p>
      </div>

      {videoError && (
        <Feedback tone="warn" className="flex items-start gap-2">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>
            تعذّر تحميل ملف الفيديو (<code dir="ltr" className="font-mono text-[.82rem]">{resolvedUrl}</code>).
            تأكد من وجود الملف في <code dir="ltr" className="font-mono text-[.82rem]">public/videos/</code> أو استخدم وضع المعلم للمتابعة.
          </span>
        </Feedback>
      )}
    </div>
  );
}
