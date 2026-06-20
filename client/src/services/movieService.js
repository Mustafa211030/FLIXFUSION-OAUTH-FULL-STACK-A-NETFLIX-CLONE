import api from './axiosInstance.js';

// FlixFusion: lightweight in-memory cache for movie BROWSE requests
// (trending/genre/top-rated rows). This is the client-side half of the
// caching story — the SERVER already caches individual movie details in
// MongoDB (Step 8), but repeated row fetches within the same browsing
// session (e.g. navigating Browse -> Search -> back to Browse) would
// otherwise re-hit our own API every time for data that hasn't changed
// in the last few minutes. A short TTL keeps this from ever serving
// meaningfully stale data while still avoiding pointless re-fetches.
const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

const cachedGet = async (key, fetcher) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.timestamp < CACHE_TTL_MS) {
    return hit.data;
  }
  const data = await fetcher();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
};

export const fetchTrending = (window = 'day') =>
  cachedGet(`trending:${window}`, () =>
    api.get('/movies/trending', { params: { window } }).then((res) => res.data)
  );

export const fetchTopRated = (page = 1) =>
  cachedGet(`top-rated:${page}`, () =>
    api.get('/movies/top-rated', { params: { page } }).then((res) => res.data)
  );

export const fetchOriginals = (page = 1) =>
  cachedGet(`originals:${page}`, () =>
    api.get('/movies/originals', { params: { page } }).then((res) => res.data)
  );

export const fetchByGenre = (genreName, page = 1) =>
  cachedGet(`genre:${genreName}:${page}`, () =>
    api.get(`/movies/genre/${genreName}`, { params: { page } }).then((res) => res.data)
  );

// FlixFusion: search is intentionally NEVER cached the same way — a
// cached stale search result would feel like a real bug to a user
// (typing "bat" then "batman" should never show stale "bat*" results).
export const searchMovies = (query, page = 1) =>
  api.get('/movies/search', { params: { query, page } }).then((res) => res.data);

export const fetchMovieDetails = (tmdbId) =>
  cachedGet(`movie:${tmdbId}`, () =>
    api.get(`/movies/${tmdbId}`).then((res) => res.data)
  );
