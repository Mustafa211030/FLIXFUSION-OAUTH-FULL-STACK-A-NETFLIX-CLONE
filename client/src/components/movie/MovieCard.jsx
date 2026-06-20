import { memo, useState, useRef } from 'react';
import { Play, Plus, Check } from 'lucide-react';
import useWatchlist from '../../hooks/useWatchlist.js';

const POSTER_BASE = `${import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p'}/w342`;

// FlixFusion: wrapped in React.memo (Step 16 optimization) — a MovieRow
// can render 20+ of these; without memo, every parent re-render (e.g.
// the watchlist context updating because ONE card's button was clicked)
// would re-render every other unrelated card too.
const MovieCard = memo(function MovieCard({ movie, onOpen, rank }) {
  const [hovered, setHovered] = useState(false);
  const hoverTimer = useRef(null);
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const inList = isInWatchlist(movie.id);

  // FlixFusion: hover preview is gated behind a short delay so a user
  // quickly scrolling a row doesn't trigger a flurry of expand/collapse
  // animations on every card their cursor passes over.
  const handleEnter = () => {
    hoverTimer.current = setTimeout(() => setHovered(true), 400);
  };
  const handleLeave = () => {
    clearTimeout(hoverTimer.current);
    setHovered(false);
  };

  const handleToggleList = async (e) => {
    e.stopPropagation();
    try {
      if (inList) await removeFromWatchlist(movie.id);
      else await addToWatchlist(movie);
    } catch {
      // FlixFusion: errors here surface via the global toast wired in
      // App.jsx (Step 15) — the context layer already rolled back the
      // optimistic update, so the UI stays consistent either way.
    }
  };

  return (
    <div
      className={`relative shrink-0 w-40 sm:w-48 cursor-pointer transition-transform duration-300 ${
        hovered ? 'scale-110 z-20' : 'scale-100 z-0'
      }`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={() => onOpen(movie.id)}
    >
      {rank && (
        <span className="absolute -left-3 bottom-0 text-7xl font-black text-flix-bg [-webkit-text-stroke:2px_#8b2fc9] select-none pointer-events-none z-10">
          {rank}
        </span>
      )}
      <div className="aspect-[2/3] rounded-md overflow-hidden bg-flix-surface shadow-lg">
        {movie.poster_path ? (
          <img
            src={`${POSTER_BASE}${movie.poster_path}`}
            alt={movie.title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-flix-muted text-xs p-2 text-center">
            {movie.title}
          </div>
        )}
      </div>

      {hovered && (
        <div className="absolute top-full left-0 right-0 bg-flix-surfaceLight rounded-b-md p-2 shadow-xl">
          <p className="text-xs font-medium truncate mb-1">{movie.title}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpen(movie.id);
              }}
              className="p-1.5 rounded-full bg-white text-flix-bg hover:bg-white/80"
              aria-label="Play trailer"
            >
              <Play size={14} fill="currentColor" />
            </button>
            <button
              onClick={handleToggleList}
              className="p-1.5 rounded-full border border-flix-muted text-flix-text hover:border-flix-text"
              aria-label={inList ? 'Remove from list' : 'Add to list'}
            >
              {inList ? <Check size={14} /> : <Plus size={14} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

export default MovieCard;
