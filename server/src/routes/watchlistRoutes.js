import express from 'express';
import protect from '../middleware/authGuard.js';
import verifyProfileOwnership from '../middleware/profileOwnership.js';
import {
  getWatchlist,
  getWatchlistWithDetails,
  addToWatchlist,
  removeFromWatchlist,
  checkWatchlistStatus,
} from '../controllers/watchlistController.js';

// FlixFusion: mergeParams: true is required because this router gets
// mounted at '/api/profiles/:profileId/watchlist' in app.js. Without
// mergeParams, an Express router only sees params matched by ITS OWN
// routes — :profileId would come through as undefined here even though
// it's clearly sitting in the URL, because by default a child router
// doesn't inherit params from the path it was mounted on.
const router = express.Router({ mergeParams: true });

// FlixFusion: reuses the exact same verifyProfileOwnership middleware
// from Step 6. This is the payoff of building that middleware as its own
// reusable module instead of inlining the check into profileController —
// watchlist isolation gets enforced here with zero duplicated logic.
router.use(protect, verifyProfileOwnership);

router.get('/', getWatchlist);
router.get('/details', getWatchlistWithDetails);
router.post('/', addToWatchlist);
router.delete('/:tmdbId', removeFromWatchlist);
router.get('/check/:tmdbId', checkWatchlistStatus);

export default router;
