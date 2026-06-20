import { useEffect, useState, useCallback } from 'react';
import { X, Play, Plus, Check } from 'lucide-react';
import { fetchMovieDetails } from '../../services/movieService.js';
import useWatchlist from '../../hooks/useWatchlist.js';
import Spinner from '../common/Spinner.jsx';
import EmptyState from '../common/EmptyState.jsx';

const BACKDROP_BASE = `${import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p'}/original`;
const PROFILE_BASE = `${import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p'}/w185`;

const MovieModal = ({ tmdbId, onClose }) => {
  const [movie, setMovie] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [playingTrailer, setPlayingTrailer] = useState(false);
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();

  const load = useCallback(async () => {
    setStatus('loading');
    setPlayingTrailer(false);
    try {
      const data = await fetchMovieDetails(tmdbId);
      setMovie(data.movie);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [tmdbId]);

  useEffect(() => {
    load();
  }, [load]);

  // FlixFusion: close on Escape — standard modal accessibility behavior.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const trailer = movie?.videos?.results?.find(
    (v) => v.site === 'YouTube' && v.type === 'Trailer'
  );
  const cast = movie?.credits?.cast?.slice(0, 8) || [];
  const inList = movie ? isInWatchlist(movie.id) : false;

  const handleToggleList = async () => {
    if (!movie) return;
    try {
      if (inList) await removeFromWatchlist(movie.id);
      else await addToWatchlist(movie);
    } catch {
      // FlixFusion: surfaced via global toast (Step 15); context already
      // rolled back its optimistic update on failure.
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-start sm:items-center justify-center overflow-y-auto p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-flix-surface w-full sm:max-w-2xl sm:rounded-lg overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-flix-bg/70 hover:bg-flix-bg text-white"
        >
          <X size={20} />
        </button>

        {status === 'loading' && (
          <div className="h-96 flex items-center justify-center">
            <Spinner size={32} />
          </div>
        )}

        {status === 'error' && (
          <EmptyState
            title="Couldn't load this title"
            message="Something went wrong reaching FlixFusion's servers."
            actionLabel="Retry"
            onAction={load}
          />
        )}

        {status === 'ready' && movie && (
          <>
            <div className="relative aspect-video bg-black">
              {playingTrailer && trailer ? (
                <iframe
                  title="Trailer"
                  src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                />
              ) : (
                <>
                  {movie.backdrop_path && (
                    <img
                      src={`${BACKDROP_BASE}${movie.backdrop_path}`}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-flix-surface to-transparent" />
                </>
              )}
            </div>

            <div className="p-5 sm:p-7">
              <h2 className="text-2xl font-bold mb-2">{movie.title}</h2>

              <div className="flex flex-wrap items-center gap-3 text-sm text-flix-muted mb-4">
                {movie.release_date && <span>{movie.release_date.slice(0, 4)}</span>}
                {movie.runtime > 0 && <span>{movie.runtime} min</span>}
                {movie.vote_average > 0 && <span>★ {movie.vote_average.toFixed(1)}</span>}
                {movie.genres?.length > 0 && <span>{movie.genres.map((g) => g.name).join(', ')}</span>}
              </div>

              <div className="flex gap-3 mb-5">
                {trailer && (
                  <button
                    onClick={() => setPlayingTrailer(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-white text-flix-bg font-semibold hover:bg-white/85 transition"
                  >
                    <Play size={18} fill="currentColor" /> Play Trailer
                  </button>
                )}
                <button
                  onClick={handleToggleList}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-md border border-flix-muted text-flix-text hover:border-flix-text transition"
                >
                  {inList ? <Check size={18} /> : <Plus size={18} />}
                  {inList ? 'Remove From List' : 'Add To List'}
                </button>
              </div>

              <p className="text-flix-text/90 leading-relaxed mb-6">{movie.overview}</p>

              {cast.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-flix-muted mb-3">Cast</h3>
                  <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                    {cast.map((member) => (
                      <div key={member.cast_id ?? member.id} className="shrink-0 w-16 text-center">
                        <div className="w-16 h-16 rounded-full overflow-hidden bg-flix-surfaceLight mb-1">
                          {member.profile_path && (
                            <img
                              src={`${PROFILE_BASE}${member.profile_path}`}
                              alt={member.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-flix-muted truncate">{member.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MovieModal;
