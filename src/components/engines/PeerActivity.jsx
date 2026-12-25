import { useState } from 'react';
import { Users, CheckSquare, Square } from 'lucide-react';
import { useChemStore } from '../../store/useChemStore';
import { correct } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/**
 * Vygotsky's Peer Learning / Classroom Paper Activity:
 * - W1S4: Draw CH₄ dot & line on paper and peer-verify (8 around C, 2 around each H)
 * - W2S8: Balance 2Mg+O₂ & N₂+3H₂ on paper + Fireworks values question
 */
export default function PeerActivity({ step, ctx, onDone }) {
  const checklist = step.checklist || [];
  const reflKey = `${ctx.sid}:peer`;
  const savedText = useChemStore((s) => s.reflections[reflKey] || '');
  const setReflection = useChemStore((s) => s.setReflection);

  const [checked, setChecked] = useState(() => new Set());
  const [peerName, setPeerName] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const toggle = (i) => {
    tone('tap');
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const needsText = !!step.opinionPrompt;
  const ready =
    checked.size === checklist.length && (!needsText || savedText.trim().length >= 6);

  const onConfirm = () => {
    setConfirmed(true);
    correct(ctx.key('peer'), 15, true);
    onDone();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-start p-4 rounded-[16px] bg-sig-cyan-bg border border-sig-cyan-line">
        <Users size={24} className="text-sig-cyan-ink shrink-0 mt-0.5" />
        <div>
          <Tag tone="cyan" className="mb-1.5">
            🤝 نشاط تعاوني على الورق (تقييم الأقران)
          </Tag>
          <p className="text-[.96rem] leading-relaxed">{renderRich(step.instructions)}</p>
        </div>
      </div>

      {/* Verification checklist */}
      <div className="space-y-2">
        <b className="block font-head text-[.96rem]">قائمة التحقق مع زميلك:</b>
        {checklist.map((item, i) => {
          const on = checked.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              className={`w-full text-start flex items-center gap-3 p-3.5 rounded-[13px] border-[1.5px] transition-colors ${
                on
                  ? 'bg-sig-emerald-bg border-sig-emerald-line'
                  : 'bg-surface2 border-line hover:border-sig-amber-line'
              }`}
            >
              {on ? (
                <CheckSquare size={20} className="text-sig-emerald-ink shrink-0" />
              ) : (
                <Square size={20} className="text-ink3 shrink-0" />
              )}
              <span className="text-[.94rem]">{renderRich(item)}</span>
            </button>
          );
        })}
      </div>

      {/* Optional values / opinion question (e.g. W2S8 fireworks) */}
      {step.opinionPrompt && (
        <div className="p-4 rounded-[16px] bg-sig-amber-bg border border-sig-amber-line">
          <label className="block font-head font-bold text-[.96rem] mb-2" htmlFor="peer-opinion">
            💬 {renderRich(step.opinionPrompt)}
          </label>
          <textarea
            id="peer-opinion"
            value={savedText}
            onChange={(e) => setReflection(reflKey, e.target.value)}
            placeholder={step.opinionPlaceholder || 'اكتب رأيك العلمي والقيَمي في سطر أو سطرين...'}
          />
          {savedText.trim().length > 0 && savedText.trim().length < 6 && (
            <p className="text-[.8rem] text-ink2 mt-1">أضف جملة قصيرة واضحة لتتمكن من الإرسال.</p>
          )}
        </div>
      )}

      {/* Optional peer reviewer name */}
      <div>
        <label className="block font-bold text-[.86rem] text-ink2 mb-1" htmlFor="peer-nm">
          اسم الزميل الذي راجع عملك (اختياري):
        </label>
        <input
          id="peer-nm"
          type="text"
          value={peerName}
          onChange={(e) => setPeerName(e.target.value)}
          placeholder="مثال: سارة / خالد"
        />
      </div>

      {!confirmed ? (
        <Button variant="emerald" block disabled={!ready} onClick={onConfirm}>
          ✓ أكّدت أنا وزميلي إنجاز النشاط
        </Button>
      ) : (
        <Feedback tone="ok">
          🤝 رائع! تم توثيق نشاط الأقران{peerName.trim() ? ` بمراجعة ${peerName.trim()}` : ''}. يمكنك الانتقال للخطوة التالية.
        </Feedback>
      )}
    </div>
  );
}
