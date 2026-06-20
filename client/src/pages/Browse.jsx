import { useState } from 'react';
import * as movieService from '../services/movieService.js';
import * as historyService from '../services/historyService.js';
import useMovieRow from '../hooks/useMovieRow.js';
import useProfile from '../hooks/useProfile.js';
import HeroBanner from '../components/movie/HeroBanner.jsx';
import MovieRow from '../components/movie/MovieRow.jsx';
import MovieModal from '../components/movie/MovieModal.jsx';
import ErrorBoundary from '../components/common/ErrorBoundary.jsx';

// FlixFusion: each row pulls its own data independently via useMovieRow —
// one row failing to load (say, TMDB times out on the horror genre call)
// never blocks or breaks any of the other rows on the page.
const Browse = () => {
  const { activeProfileId } = useProfile();
  const [openMovieId, setOpenMovieId] = useState(null);

  const trending = useMovieRow(() => movieService.fetchTrending('day').then((d) => d.results), []);
  const trendingWeek = useMovieRow(() => movieService.fetchTrending('week').then((d) => d.results), []);
  const topRated = useMovieRow(() => movieService.fetchTopRated().then((d) => d.results), []);
  const originals = useMovieRow(() => movieService.fetchOriginals().then((d) => d.results), []);
  const action = useMovieRow(() => movieService.fetchByGenre('action').then((d) => d.results), []);
  const comedy = useMovieRow(() => movieService.fetchByGenre('comedy').then((d) => d.results), []);
  const horror = useMovieRow(() => movieService.fetchByGenre('horror').then((d) => d.results), []);
  const romance = useMovieRow(() => movieService.fetchByGenre('romance').then((d) => d.results), []);
  const documentary = useMovieRow(() => movieService.fetchByGenre('documentary').then((d) => d.results), []);

  // FlixFusion: Continue Watching only fetches once we have an active
  // profile — there's nothing to show before that's known.
  const continueWatching = useMovieRow(
    () =>
      activeProfileId
        ? historyService.fetchContinueWatching(activeProfileId).then((d) => d.continueWatching)
        : Promise.resolve([]),
    [activeProfileId]
  );

  return (
    <div className="pb-16">
      <ErrorBoundary>
        <HeroBanner movies={trending.data} loading={trending.loading} onOpenMovie={setOpenMovieId} />
      </ErrorBoundary>

      <div className="-mt-20 relative z-10">
        <ErrorBoundary>
          {continueWatching.data.length > 0 && (
            <MovieRow
              title="Continue Watching"
              movies={continueWatching.data}
              loading={continueWatching.loading}
              onOpenMovie={setOpenMovieId}
            />
          )}
          <MovieRow
            title="Top 10 Today"
            movies={trending.data.slice(0, 10)}
            loading={trending.loading}
            onOpenMovie={setOpenMovieId}
            ranked
          />
          <MovieRow title="Trending This Week" movies={trendingWeek.data} loading={trendingWeek.loading} onOpenMovie={setOpenMovieId} />
          <MovieRow title="Top Rated" movies={topRated.data} loading={topRated.loading} onOpenMovie={setOpenMovieId} />
          <MovieRow title="FlixFusion Originals" movies={originals.data} loading={originals.loading} onOpenMovie={setOpenMovieId} />
          <MovieRow title="Action" movies={action.data} loading={action.loading} onOpenMovie={setOpenMovieId} />
          <MovieRow title="Comedy" movies={comedy.data} loading={comedy.loading} onOpenMovie={setOpenMovieId} />
          <MovieRow title="Horror" movies={horror.data} loading={horror.loading} onOpenMovie={setOpenMovieId} />
          <MovieRow title="Romance" movies={romance.data} loading={romance.loading} onOpenMovie={setOpenMovieId} />
          <MovieRow title="Documentary" movies={documentary.data} loading={documentary.loading} onOpenMovie={setOpenMovieId} />
        </ErrorBoundary>
      </div>

      {openMovieId && <MovieModal tmdbId={openMovieId} onClose={() => setOpenMovieId(null)} />}
    </div>
  );
};

export default Browse;
