import { useState, useEffect } from 'react';
import { KeyRound, Lock, Unlock } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Feedback } from '../ui/primitives';
import { useChemStore } from '../../store/useChemStore';
import { TEACHER_PIN } from '../../lib/progression';
import { tone } from '../../lib/sound';
import { toast } from '../../store/useToastStore';

/**
 * Discreet Teacher Override modal (PIN: 2026).
 * Temporarily unlocks all sessions on the current device for absent students or device switching.
 */
export default function TeacherOverrideModal({ open, onClose }) {
  const teacherOverride = useChemStore((s) => s.teacherOverride);
  const setTeacherOverride = useChemStore((s) => s.setTeacherOverride);

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPin('');
      setError('');
    }
  }, [open]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === TEACHER_PIN) {
      setTeacherOverride(true);
      tone('ok');
      toast('🔓 تم تفعيل وضع المعلم — جميع الحصص مفتوحة مؤقتاً على هذا الجهاز', 'info', 2800);
      onClose?.();
    } else {
      setError('الرمز السري غير صحيح. حاول مرة أخرى.');
      tone('bad');
    }
  };

  const onDisable = () => {
    setTeacherOverride(false);
    tone('tap');
    toast('🔒 تم إيقاف وضع المعلم وتفعيل القفل التسلسلي', 'info', 2400);
    onClose?.();
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="teacher-override-title" maxWidth={420}>
      <div className="flex items-center gap-2.5 mb-2">
        <span className="w-10 h-10 rounded-[12px] bg-sig-violet-bg border border-sig-violet-line text-sig-violet-ink grid place-items-center shrink-0">
          {teacherOverride ? <Unlock size={19} /> : <KeyRound size={19} />}
        </span>
        <div>
          <h3 id="teacher-override-title" className="font-head font-extrabold text-[1.1rem]">
            وضع المعلم
          </h3>
          <p className="text-[.8rem] text-ink2">فتح مؤقت لجميع الحصص على هذا الجهاز</p>
        </div>
      </div>

      {teacherOverride ? (
        <div className="space-y-3 mt-3">
          <Feedback tone="ok">
            <b>وضع المعلم مفعّل حالياً.</b> جميع الحصص والأنشطة الإثرائية وحصاد العوالم مفتوحة دون قيود تسلسلية على هذا الجهاز.
          </Feedback>
          <div className="flex gap-2.5">
            <Button variant="ghost" className="flex-1" onClick={onClose}>
              إغلاق
            </Button>
            <Button variant="gold" className="flex-1" onClick={onDisable}>
              <Lock size={16} />
              إيقاف وضع المعلم
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3 mt-3">
          <p className="text-ink2 text-[.88rem]">
            أدخل رمز المعلم لفتح جميع الحصص مؤقتاً (للطلاب المتغيبين أو عند تبديل الجهاز):
          </p>
          <div>
            <label htmlFor="teacher-pin-input" className="sr-only">
              رمز المعلم
            </label>
            <input
              id="teacher-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              dir="ltr"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••"
              className="w-full text-center font-mono text-[1.25rem] tracking-[0.35em] px-4 py-2.5 rounded-[13px] bg-surface2 border border-line-strong text-ink focus:outline-none focus:border-sig-amber-line"
              autoFocus
            />
          </div>

          {error && <Feedback tone="bad">{error}</Feedback>}

          <div className="flex gap-2.5 pt-1">
            <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" variant="gold" className="flex-1">
              <Unlock size={16} />
              فتح الحصص
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
