import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, KeyRound, ArrowLeft } from 'lucide-react';
import { sessionLabel } from '../../data';
import Button from '../ui/Button';
import { Card, Tag } from '../ui/primitives';
import TeacherOverrideModal from './TeacherOverrideModal';

/**
 * Friendly Arabic redirect card shown when a student opens a locked direct URL
 * (e.g. #/w1/s3 before completing s2, or a World Harvest/Enrichment before the last session).
 */
export default function LockedGateCard({ targetTitle, requiredSession }) {
  const [teacherOpen, setTeacherOpen] = useState(false);

  return (
    <main className="max-w-[900px] mx-auto mt-6 px-3.5">
      <Card className="text-center">
        <div className="w-16 h-16 mx-auto mb-3 rounded-[20px] bg-sig-amber-bg border-[1.5px] border-sig-amber-line text-sig-amber-ink grid place-items-center">
          <Lock size={30} />
        </div>

        <Tag tone="gold" className="mb-2">
          🔒 الحصة مقفلة تسلسلياً
        </Tag>

        <h1 className="font-head font-extrabold text-[1.4rem] mb-2">
          أكمل الحصة السابقة أولاً لفتح «{targetTitle}»
        </h1>

        {requiredSession ? (
          <p className="text-ink2 text-[.95rem] max-w-[540px] mx-auto mb-5">
            تُفتح حصص الوحدة بالتسلسل لضمان إتقان المهارات خطوة بخطوة. أكمل{' '}
            <b className="text-ink">
              {sessionLabel(requiredSession)}: {requiredSession.title}
            </b>{' '}
            بدرجة <b className="text-ink tabular-nums">70%</b> على الأقل في تذكرة الخروج للانتقال إلى هذه الصفحة.
          </p>
        ) : (
          <p className="text-ink2 text-[.95rem] max-w-[540px] mx-auto mb-5">
            أكمل الحصة السابقة أولاً بدرجة 70% على الأقل في تذكرة الخروج.
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-2.5">
          {requiredSession && (
            <Link to={requiredSession.route} className="min-w-[230px]">
              <Button variant="gold" block>
                <span>
                  🚀 الانتقال إلى {sessionLabel(requiredSession)}: {requiredSession.title}
                </span>
                <ArrowLeft size={16} />
              </Button>
            </Link>
          )}
          <Link to="/">
            <Button variant="ghost">🗺️ بوابة الوحدة</Button>
          </Link>
        </div>

        <div className="mt-5 pt-4 border-t border-line">
          <button
            type="button"
            onClick={() => setTeacherOpen(true)}
            className="inline-flex items-center gap-1.5 text-[.82rem] text-ink3 hover:text-ink transition-colors"
          >
            <KeyRound size={14} />
            <span>وضع المعلم (فتح مؤقت على هذا الجهاز)</span>
          </button>
        </div>
      </Card>

      <TeacherOverrideModal open={teacherOpen} onClose={() => setTeacherOpen(false)} />
    </main>
  );
}
