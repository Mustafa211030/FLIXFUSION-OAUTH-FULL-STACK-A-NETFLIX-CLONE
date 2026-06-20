import express from 'express';
import {
  getTrending,
  getTopRated,
  getOriginals,
  getByGenre,
  searchMovies,
  getMovieDetails,
} from '../controllers/movieController.js';

const router = express.Router();

// FlixFusion: movie browsing is intentionally NOT behind `protect` —
// trending/genre rows work for logged-out visitors too. Only
// profile-specific actions (watchlist) require auth, enforced separately.
//
// FlixFusion: literal routes MUST be registered before the catch-all
// '/:tmdbId' route below. Express matches in registration order, not by
// specificity — if '/:tmdbId' came first, a request to '/trending' would
// match it with "trending" treated as the id value, never reaching the
// real trending handler.
router.get('/trending', getTrending);
router.get('/top-rated', getTopRated);
router.get('/originals', getOriginals);
router.get('/genre/:genreName', getByGenre);
router.get('/search', searchMovies);
router.get('/:tmdbId', getMovieDetails);

export default router;
