import { memo, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard.jsx';
import { MovieRowSkeleton } from '../common/Skeleton.jsx';

// FlixFusion: memo here matters for the SAME reason as MovieCard — Browse
// renders 8+ of these rows simultaneously; without memo, an unrelated
// state change anywhere on the page (e.g. opening the modal) would
// otherwise re-render every row's entire card list.
const MovieRow = memo(function MovieRow({ title, movies, loading, onOpenMovie, ranked = false }) {
  const scrollRef = useRef(null);

  // FlixFusion: smooth horizontal scroll triggered by arrow buttons —
  // scrollBy with behavior: 'smooth' gives the native swipe-like glide
  // instead of an instant jump, while touch devices get free native
  // swipe scrolling from the row's own overflow-x without any extra code.
  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <section className="mb-8">
        <h2 className="text-lg sm:text-xl font-semibold px-4 sm:px-8 mb-3">{title}</h2>
        <MovieRowSkeleton />
      </section>
    );
  }

  if (!movies || movies.length === 0) return null;

  return (
    <section className="mb-10 group/row">
      <h2 className="text-lg sm:text-xl font-semibold px-4 sm:px-8 mb-3">{title}</h2>
      <div className="relative">
        <button
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="hidden sm:flex absolute left-0 top-0 bottom-0 z-30 w-10 items-center justify-center bg-flix-bg/60 opacity-0 group-hover/row:opacity-100 transition"
        >
          <ChevronLeft />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-3 px-4 sm:px-8 overflow-x-auto scrollbar-hide scroll-smooth pb-12 pt-2"
        >
          {movies.map((movie, i) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onOpen={onOpenMovie}
              rank={ranked ? i + 1 : null}
            />
          ))}
        </div>

        <button
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className="hidden sm:flex absolute right-0 top-0 bottom-0 z-30 w-10 items-center justify-center bg-flix-bg/60 opacity-0 group-hover/row:opacity-100 transition"
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
});

export default MovieRow;
