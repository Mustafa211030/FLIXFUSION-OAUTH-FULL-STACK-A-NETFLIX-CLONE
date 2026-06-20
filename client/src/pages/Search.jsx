import { useState, useEffect, useRef, useCallback } from 'react';
import { SearchIcon } from 'lucide-react';
import * as movieService from '../services/movieService.js';
import useDebounce from '../hooks/useDebounce.js';
import MovieCard from '../components/movie/MovieCard.jsx';
import { MovieCardSkeleton } from '../components/common/Skeleton.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import MovieModal from '../components/movie/MovieModal.jsx';

const Search = () => {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 450);
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [openMovieId, setOpenMovieId] = useState(null);
  const sentinelRef = useRef(null);

  // FlixFusion: a brand new search term resets pagination and replaces
  // results entirely — distinct from "load more" below, which APPENDS.
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setStatus('idle');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setPage(1);

    movieService
      .searchMovies(debouncedQuery, 1)
      .then((data) => {
        if (cancelled) return;
        setResults(data.results);
        setTotalPages(data.totalPages);
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('error'));

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const loadMore = useCallback(() => {
    if (status !== 'ready' || page >= totalPages) return;
    const nextPage = page + 1;
    movieService.searchMovies(debouncedQuery, nextPage).then((data) => {
      setResults((prev) => [...prev, ...data.results]);
      setPage(nextPage);
    });
  }, [status, page, totalPages, debouncedQuery]);

  // FlixFusion: infinite scroll via IntersectionObserver — fires loadMore
  // when a tiny invisible sentinel div at the bottom of the grid scrolls
  // into view, instead of attaching a manual scroll-position listener
  // (which would fire dozens of times per second and need its own
  // throttling logic).
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => entries[0].isIntersecting && loadMore(),
      { rootMargin: '400px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div className="px-4 sm:px-8 py-8">
      <div className="relative max-w-xl mb-8">
        <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-flix-muted" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for movies..."
          className="w-full bg-flix-surface rounded-md pl-10 pr-4 py-3 outline-none focus:ring-2 ring-flix-primary"
        />
      </div>

      {status === 'idle' && <EmptyState title="Find something to watch" message="Start typing to search FlixFusion's catalog." />}

      {status === 'error' && (
        <EmptyState
          title="Search failed"
          message="Something went wrong reaching FlixFusion's servers."
          actionLabel="Retry"
          onAction={() => setQuery((q) => q + ' ')}
        />
      )}

      {status === 'ready' && results.length === 0 && (
        <EmptyState title="No results" message={`Nothing matched "${debouncedQuery}".`} />
      )}

      <div className="flex flex-wrap gap-4">
        {results.map((movie) => (
          <MovieCard key={movie.id} movie={movie} onOpen={setOpenMovieId} />
        ))}
        {status === 'loading' &&
          Array.from({ length: 8 }).map((_, i) => <MovieCardSkeleton key={i} />)}
      </div>

      <div ref={sentinelRef} className="h-1" />

      {openMovieId && <MovieModal tmdbId={openMovieId} onClose={() => setOpenMovieId(null)} />}
    </div>
  );
};

export default Search;
