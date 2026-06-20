import * as tmdbService from '../services/tmdbService.js';
import GENRE_MAP from '../utils/genreMap.js';

// FlixFusion: mapping friendly names -> TMDB ids server-side means the
// frontend can request '/genre/horror' instead of needing to know TMDB's
// internal numeric scheme. Lookup table itself lives in utils/genreMap.js.

export const getTrending = async (req, res, next) => {
  try {
    const data = await tmdbService.getTrending(req.query.window);
    res.json({ success: true, results: data.results });
  } catch (error) {
    // FlixFusion TMDB: error.status comes from the normalized rejection
    // shape built in tmdbClient.js's response interceptor. We set it on
    // the response BEFORE handing off to the global errorHandler — the
    // same pattern profileController/watchlistController use for their
    // own thrown errors. Skipping this is a subtle, easy-to-miss bug:
    // every TMDB failure would surface to the client as a generic 500,
    // because errorHandler (Step 2) falls back to 500 whenever
    // res.statusCode was never explicitly set beforehand.
    //
    // FlixFusion: the `res.statusCode === 200` guard matters in handlers
    // below that ALSO have a manual validation throw earlier (e.g. a 400
    // for a bad genre name) — without the guard, this catch block would
    // blindly overwrite that deliberate 400 with a generic 502, since a
    // plain `Error` object has no `.status` property of its own.
    if (!res.statusCode || res.statusCode === 200) res.status(error.status || 502);
    next(error);
  }
};

export const getTopRated = async (req, res, next) => {
  try {
    const data = await tmdbService.getTopRated(req.query.page);
    res.json({ success: true, results: data.results, page: data.page, totalPages: data.total_pages });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(error.status || 502);
    next(error);
  }
};

export const getOriginals = async (req, res, next) => {
  try {
    const data = await tmdbService.getOriginals(req.query.page);
    res.json({ success: true, results: data.results, page: data.page, totalPages: data.total_pages });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(error.status || 502);
    next(error);
  }
};

export const getByGenre = async (req, res, next) => {
  try {
    const genreId = GENRE_MAP[req.params.genreName?.toLowerCase()];

    if (!genreId) {
      res.status(400);
      throw new Error(`Unknown genre "${req.params.genreName}"`);
    }

    const data = await tmdbService.getByGenre(genreId, req.query.page);
    res.json({ success: true, results: data.results, page: data.page, totalPages: data.total_pages });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(error.status || 502);
    next(error);
  }
};

export const searchMovies = async (req, res, next) => {
  try {
    const { query, page } = req.query;

    if (!query || !query.trim()) {
      res.status(400);
      throw new Error('A search query is required');
    }

    const data = await tmdbService.searchMovies(query.trim(), page);
    res.json({ success: true, results: data.results, page: data.page, totalPages: data.total_pages });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(error.status || 502);
    next(error);
  }
};

export const getMovieDetails = async (req, res, next) => {
  try {
    const tmdbId = Number(req.params.tmdbId);

    if (!Number.isInteger(tmdbId)) {
      res.status(400);
      throw new Error('A valid tmdbId is required');
    }

    const data = await tmdbService.getMovieDetails(tmdbId);
    res.json({ success: true, movie: data });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(error.status || 502);
    next(error);
  }
};
