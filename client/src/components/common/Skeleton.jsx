// FlixFusion: generic shimmer skeleton — used anywhere content is still
// loading (movie rows, hero banner, modal). A single reusable component
// instead of one-off skeleton markup scattered across every page.
const Skeleton = ({ className = '' }) => (
  <div className={`flix-shimmer rounded-md ${className}`} aria-hidden="true" />
);

export const MovieCardSkeleton = () => (
  <div className="w-40 sm:w-48 shrink-0">
    <Skeleton className="aspect-[2/3] w-full" />
  </div>
);

export const MovieRowSkeleton = () => (
  <div className="flex gap-3 px-4 sm:px-8 overflow-hidden">
    {Array.from({ length: 6 }).map((_, i) => (
      <MovieCardSkeleton key={i} />
    ))}
  </div>
);

export const HeroBannerSkeleton = () => (
  <Skeleton className="w-full h-[60vh] rounded-none" />
);

export default Skeleton;
