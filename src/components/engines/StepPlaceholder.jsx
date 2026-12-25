import { Construction } from 'lucide-react';
import Button from '../ui/Button';
import { renderRich } from '../ui/RichText';

const PHASE = { w1: 2, w2: 3, w3: 4 };

/** Temporary stand-in for engines that are built in later phases. Lets navigation be tested end-to-end. */
export default function StepPlaceholder({ step, ctx, onDone }) {
  return (
    <div className="stage-ph rounded-[16px] border border-dashed border-line-strong bg-surface2 p-6 text-center">
      <Construction className="mx-auto text-sig-amber-ink mb-2" size={34} />
      <p className="font-head font-bold text-[1.05rem]">{renderRich(step.title)}</p>
      <p className="text-ink2 text-[.9rem] mt-1">
        محرك <bdi dir="ltr" className="font-mono">{step.type}</bdi> قيد البناء — المرحلة {PHASE[ctx.world.id] || 2}.
      </p>
      <Button variant="ghost" size="sm" className="mt-4" onClick={onDone}>
        متابعة مؤقتاً ◀
      </Button>
    </div>
  );
}
