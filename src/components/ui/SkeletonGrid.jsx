function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-gradient-to-br from-muted to-card">
        <div
          className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/5 to-transparent"
          style={{ backgroundSize: '200% 100%' }}
        />
      </div>
      <div className="mt-2.5 space-y-1.5">
        <div className="h-4 w-3/4 rounded-md bg-muted" />
        <div className="h-3 w-1/3 rounded-md bg-muted" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 12 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
