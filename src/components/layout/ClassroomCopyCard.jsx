import { useState } from 'react';
import { useChemStore } from '../../store/useChemStore';
import { copyText, today } from '../../lib/utils';
import { tone } from '../../lib/sound';
import { toast } from '../../store/useToastStore';
import Button from '../ui/Button';
import { Stars, Stat } from '../ui/primitives';

/** Builds the exact text block teachers receive in Google Classroom. */
export function formatClassroomText({ name, team, worldTitle, sessionTitle, score, total, xp, code, date }) {
  return [
    `الاسم: ${name || 'غير محدد'}`,
    team ? `الفريق: ${team}` : '',
    `العالم: ${worldTitle}`,
    `الحصة: ${sessionTitle}`,
    `الدرجة: ${score} من ${total}`,
    `نقاط الخبرة: ${xp} XP`,
    `رمز التحقق: ${code}`,
    `التاريخ: ${date || today()}`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Emerald 3D copy button with clipboard fallback. */
export function CopyButton({ text, label = '📋 نسخ النتيجة لإرسالها في Classroom', className = '', block = true }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    const ok = await copyText(text);
    if (ok) {
      tone('ok');
      toast('📋 تم النسخ! ألصقه في Google Classroom', 'practice', 2200);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } else {
      toast('تعذر النسخ التلقائي — صوّر الشاشة', 'xp', 2400);
    }
  };
  return (
    <Button variant="emerald" block={block} className={className} onClick={onCopy}>
      {copied ? '✅ تم النسخ!' : label}
    </Button>
  );
}

/**
 * ClassroomCopyCard — result summary + verification code + copy button.
 * Used by ExitQuiz, World Harvests, enrichment missions and Performance Task.
 */
export default function ClassroomCopyCard({
  worldTitle,
  sessionTitle,
  score,
  total,
  code,
  stars,
  hints,
  date,
  heading,
  icon = '🏆',
  extraLines = [],
}) {
  const name = useChemStore((s) => s.name);
  const team = useChemStore((s) => s.team);
  const xp = useChemStore((s) => s.xp);
  const text =
    formatClassroomText({ name, team, worldTitle, sessionTitle, score, total, xp, code, date }) +
    (extraLines.length ? '\n' + extraLines.join('\n') : '');

  return (
    <div className="text-center">
      <div className="text-[2.5rem] leading-none mb-1">{icon}</div>
      {heading && <h2 className="font-head font-extrabold text-[1.38rem] mb-1">{heading}</h2>}
      {typeof stars === 'number' && <Stars n={stars} className="text-[1.8rem] block my-1" />}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-2.5 my-3.5">
        <Stat value={`${score}/${total}`} label="الدرجة" />
        <Stat value={xp} label="XP" />
        {typeof hints === 'number' && <Stat value={hints} label="تلميحات" />}
      </div>
      <p>
        <b>{name || 'غير محدد'}</b>
        {team ? ` — ${team}` : ''} • <span className="tabular-nums">{date || today()}</span>
      </p>
      <p className="my-2">
        رمز التحقق: <span className="code-chip">{code}</span>
      </p>
      <CopyButton text={text} className="my-2" />
      <p className="text-ink2 text-[.84rem]">أو أرِ هذه الشاشة لمعلمك / صوّرها.</p>
    </div>
  );
}
