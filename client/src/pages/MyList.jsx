import { useState } from 'react';
import useWatchlist from '../hooks/useWatchlist.js';
import MovieCard from '../components/movie/MovieCard.jsx';
import { MovieRowSkeleton } from '../components/common/Skeleton.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import MovieModal from '../components/movie/MovieModal.jsx';
import { useNavigate } from 'react-router-dom';

const MyList = () => {
  const { items, status } = useWatchlist();
  const [openMovieId, setOpenMovieId] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="px-4 sm:px-8 py-8">
      <h1 className="text-2xl font-semibold mb-6">My List</h1>

      {status === 'loading' && <MovieRowSkeleton />}

      {status === 'ready' && items.length === 0 && (
        <EmptyState
          title="Your list is empty"
          message="Add movies from Browse or Search to watch them later."
          actionLabel="Browse FlixFusion"
          onAction={() => navigate('/browse')}
        />
      )}

      <div className="flex flex-wrap gap-4">
        {items.map((movie) => (
          <MovieCard key={movie.id} movie={movie} onOpen={setOpenMovieId} />
        ))}
      </div>

      {openMovieId && <MovieModal tmdbId={openMovieId} onClose={() => setOpenMovieId(null)} />}
    </div>
  );
};

export default MyList;
