import Button from '../ui/Button';

/**
 * Fixed glass footer: السابق · 💡 تلميح · التالي ◀
 */
export default function FooterNav({
  onBack,
  backDisabled,
  onHint,
  showHint = false,
  onNext,
  nextDisabled,
  nextLabel = 'التالي ◀',
}) {
  return (
    <div className="glass-footer fixed bottom-0 inset-x-0 z-[55] px-2.5 sm:px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
      <div className="max-w-[900px] mx-auto flex gap-2 sm:gap-2.5 items-center">
        <Button variant="ghost" className="shrink-0 min-w-[74px] sm:min-w-[92px] px-3 sm:px-5 text-[.88rem] sm:text-[.98rem]" onClick={onBack} disabled={backDisabled}>
          السابق
        </Button>
        {showHint && (
          <Button variant="violet" className="shrink-0 min-w-[94px] sm:min-w-[118px] px-3 sm:px-5 text-[.88rem] sm:text-[.98rem]" onClick={onHint}>
            💡 تلميح
          </Button>
        )}
        <Button variant="gold" className="flex-1 min-w-0 px-3 sm:px-5 text-[.88rem] sm:text-[.98rem]" onClick={onNext} disabled={nextDisabled}>
          {nextLabel}
        </Button>
      </div>
    </div>
  );
}
