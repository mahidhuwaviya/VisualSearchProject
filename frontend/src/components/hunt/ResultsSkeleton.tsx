const RATIOS = ["aspect-square", "aspect-[3/4]", "aspect-[4/3]", "aspect-[4/5]", "aspect-[5/4]", "aspect-[3/4]", "aspect-square", "aspect-[4/3]"];

export function ResultsSkeleton() {
  return (
    <div className="columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-5 [column-fill:_balance]">
      {RATIOS.map((r, i) => (
        <div key={i} className="break-inside-avoid mb-4 sm:mb-5 vh-card overflow-hidden">
          <div className={`${r} bg-surface-elevated relative overflow-hidden`}>
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-foreground/5 to-transparent" />
          </div>
          <div className="p-4 space-y-2">
            <div className="h-3 rounded bg-surface-elevated w-3/4" />
            <div className="h-3 rounded bg-surface-elevated w-1/3" />
          </div>
        </div>
      ))}
      <style>{`@keyframes shimmer { 100% { transform: translateX(100%); } }`}</style>
    </div>
  );
}
