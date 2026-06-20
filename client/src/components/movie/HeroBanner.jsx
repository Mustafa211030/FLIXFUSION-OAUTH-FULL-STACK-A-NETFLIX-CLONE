import { useEffect, useState } from 'react';
import { Play, Info } from 'lucide-react';
import { HeroBannerSkeleton } from '../common/Skeleton.jsx';

const BACKDROP_BASE = `${import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p'}/original`;

// FlixFusion: hero banner rotation — cycles through a few featured
// movies on a timer rather than freezing on a single random pick, which
// is what real streaming platforms do to surface more of the catalog
// without the user having to scroll.
const HeroBanner = ({ movies, loading, onOpenMovie }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!movies || movies.length < 2) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % movies.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [movies]);

  if (loading) return <HeroBannerSkeleton />;
  if (!movies || movies.length === 0) return null;

  const movie = movies[index];

  return (
    <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
      <img
        key={movie.id}
        src={`${BACKDROP_BASE}${movie.backdrop_path}`}
        alt={movie.title}
        className="absolute inset-0 w-full h-full object-cover animate-[fadeIn_0.6s_ease]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-flix-bg via-flix-bg/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-flix-bg/80 via-transparent to-transparent" />

      <div className="absolute bottom-16 left-4 sm:left-8 max-w-lg">
        <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 drop-shadow-lg">{movie.title}</h1>
        <p className="text-sm sm:text-base text-flix-muted line-clamp-3 mb-5">{movie.overview}</p>
        <div className="flex gap-3">
          <button
            onClick={() => onOpenMovie(movie.id)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-white text-flix-bg font-semibold hover:bg-white/85 transition"
          >
            <Play size={18} fill="currentColor" /> Play
          </button>
          <button
            onClick={() => onOpenMovie(movie.id)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-white/20 backdrop-blur text-white font-semibold hover:bg-white/30 transition"
          >
            <Info size={18} /> More Info
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
