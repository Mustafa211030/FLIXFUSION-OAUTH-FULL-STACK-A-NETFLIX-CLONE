import tmdbClient from './tmdbClient.js';
import MovieCache from '../models/MovieCache.js';

// FlixFusion TMDB: TMDB's network id for Netflix — the standard trick for
// approximating an "Originals" row is filtering /discover by this network.
const NETFLIX_NETWORK_ID = 213;

// FlixFusion TMDB: list/discovery endpoints below are proxied LIVE, not
// stored in MovieCache. This is a deliberate decision, not an oversight:
//   1. "Trending" is supposed to change daily — caching it for 24h the
//      same way we cache a movie's static details would defeat its whole
//      purpose.
//   2. MovieCache is keyed by a single tmdbId. A results PAGE (20 movies,
//      a page number, a sort order) has no single natural id to cache
//      under without a schema built specifically for that.
// A short-TTL cache (Redis, ~1hr) for these list endpoints is exactly the
// kind of scaling improvement worth discussing in Step 20, not something
// we're over-building here before it's needed.

export const getTrending = (timeWindow = 'day') =>
  tmdbClient.get(`/trending/movie/${timeWindow}`).then((res) => res.data);

export const getTopRated = (page = 1) =>
  tmdbClient.get('/movie/top_rated', { params: { page } }).then((res) => res.data);

export const getOriginals = (page = 1) =>
  tmdbClient
    .get('/discover/movie', { params: { with_networks: NETFLIX_NETWORK_ID, page } })
    .then((res) => res.data);

export const getByGenre = (genreId, page = 1) =>
  tmdbClient
    .get('/discover/movie', { params: { with_genres: genreId, page } })
    .then((res) => res.data);

export const searchMovies = (query, page = 1) =>
  tmdbClient.get('/search/movie', { params: { query, page } }).then((res) => res.data);

// FlixFusion TMDB: THIS is the one endpoint that gets cached. Movie
// details (cast, runtime, trailer, overview) are large payloads,
// requested repeatedly — every profile that opens the same movie's modal
// triggers this — and change rarely. That's exactly the access pattern a
// 24-hour cache is built for.
export const getMovieDetails = async (tmdbId) => {
  const cached = await MovieCache.findOne({ tmdbId });

  // FlixFusion: no manual staleness check needed here — the TTL index
  // built in Step 3 already deletes documents older than 24 hours in the
  // background. If a document exists at all, it's fresh by definition.
  // That's the real payoff of designing the schema with a TTL index up
  // front instead of bolting "is this stale" logic on later.
  if (cached) {
    return cached.data;
  }

  const data = await tmdbClient
    .get(`/movie/${tmdbId}`, { params: { append_to_response: 'credits,videos' } })
    .then((res) => res.data);

  await MovieCache.findOneAndUpdate(
    { tmdbId },
    { tmdbId, data, lastFetched: new Date() },
    { upsert: true, new: true }
  );

  return data;
};

// FlixFusion: batch-hydrates a list of bare tmdbIds (e.g. a profile's
// watchlist) into full movie cards. Reuses getMovieDetails per id, so any
// already-cached movie costs zero TMDB calls — a watchlist of 10 movies
// the app has already seen elsewhere today costs nothing here.
//
// FlixFusion: Promise.allSettled, not Promise.all — if a single movie in
// the list was pulled from TMDB (a real thing that happens) and now 404s,
// Promise.all would reject the ENTIRE batch, breaking a user's whole "My
// List" page over one bad id. allSettled lets the other 9 succeed and we
// simply drop the one that failed.
export const getMoviesByIds = async (tmdbIds) => {
  const results = await Promise.allSettled(tmdbIds.map((id) => getMovieDetails(id)));
  return results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
};
