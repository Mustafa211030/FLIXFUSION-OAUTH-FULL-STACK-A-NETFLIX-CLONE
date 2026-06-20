import Profile from '../models/Profile.js';
import * as tmdbService from '../services/tmdbService.js';

// FlixFusion: adds a movie to a profile's watchlist. Uses an atomic
// MongoDB update with the duplicate-guard baked into the FILTER itself —
// 'watchlist.tmdbId': { $ne: tmdbId } — instead of the classic "fetch
// profile, check in JS if it's already there, push, save" pattern.
// The fetch-then-save approach has a real race condition: two rapid
// double-clicks on "Add to List" could both pass the JS check before
// either save finishes, producing a duplicate entry. The atomic update
// closes that window entirely — MongoDB itself guarantees only one of
// two near-simultaneous requests can match the filter and apply the push.
export const addToWatchlist = async (req, res, next) => {
  try {
    const tmdbId = Number(req.body.tmdbId);

    if (!Number.isInteger(tmdbId)) {
      res.status(400);
      throw new Error('A valid tmdbId is required');
    }

    const updated = await Profile.findOneAndUpdate(
      { _id: req.profile._id, 'watchlist.tmdbId': { $ne: tmdbId } },
      { $push: { watchlist: { tmdbId, addedAt: new Date() } } },
      { new: true }
    );

    // FlixFusion: req.profile's existence was already confirmed by
    // verifyProfileOwnership, so a null result here can only mean the
    // filter's $ne check failed — this tmdbId is already in the
    // watchlist. We treat that as a harmless no-op success rather than
    // an error, since "Add to List" should be safe to click twice
    // without the frontend needing special-case error handling.
    if (!updated) {
      return res.json({
        success: true,
        message: 'Already in watchlist',
        watchlist: req.profile.watchlist,
      });
    }

    res.status(201).json({ success: true, watchlist: updated.watchlist });
  } catch (error) {
    next(error);
  }
};

export const removeFromWatchlist = async (req, res, next) => {
  try {
    const tmdbId = Number(req.params.tmdbId);

    const updated = await Profile.findByIdAndUpdate(
      req.profile._id,
      { $pull: { watchlist: { tmdbId } } },
      { new: true }
    );

    if (!updated) {
      res.status(404);
      throw new Error('Profile not found');
    }

    res.json({ success: true, watchlist: updated.watchlist });
  } catch (error) {
    next(error);
  }
};

// FlixFusion: returns the raw watchlist — just tmdbId + addedAt, newest
// first. This is intentionally NOT hydrated with poster/title/overview
// here. Step 8's TMDB proxy + cache layer owns turning a bare list of ids
// into full displayable movie cards — keeping that responsibility there
// means this controller stays fast and has zero dependency on an
// external API being up just to answer "what's on my list."
export const getWatchlist = async (req, res) => {
  const sorted = [...req.profile.watchlist].sort((a, b) => b.addedAt - a.addedAt);
  res.json({ success: true, watchlist: sorted });
};

// FlixFusion: combines this profile's raw watchlist (tmdbId + addedAt)
// with full movie details from the TMDB service — this is what actually
// powers the "My List" page UI, where the frontend needs posters and
// titles, not bare ids.
export const getWatchlistWithDetails = async (req, res, next) => {
  try {
    const tmdbIds = req.profile.watchlist.map((item) => item.tmdbId);
    const movies = await tmdbService.getMoviesByIds(tmdbIds);
    res.json({ success: true, watchlist: movies });
  } catch (error) {
    next(error);
  }
};

// FlixFusion: powers the Movie Modal's "Add to List" vs "Remove from
// List" toggle — the frontend checks this once when the modal opens to
// know which button state to render.
export const checkWatchlistStatus = async (req, res) => {
  const tmdbId = Number(req.params.tmdbId);
  const inWatchlist = req.profile.watchlist.some((item) => item.tmdbId === tmdbId);
  res.json({ success: true, inWatchlist });
};
