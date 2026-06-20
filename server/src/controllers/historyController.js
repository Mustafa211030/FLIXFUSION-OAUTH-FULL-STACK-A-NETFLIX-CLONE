import Profile from '../models/Profile.js';
import * as tmdbService from '../services/tmdbService.js';

// FlixFusion: records/updates watch progress for one movie on one
// profile. Upserts via an array filter so re-watching (or resuming)
// the same movie updates its existing entry instead of creating
// duplicate history rows.
export const recordProgress = async (req, res, next) => {
  try {
    const tmdbId = Number(req.body.tmdbId);
    const progressSeconds = Number(req.body.progressSeconds) || 0;

    if (!Number.isInteger(tmdbId)) {
      res.status(400);
      throw new Error('A valid tmdbId is required');
    }

    // FlixFusion: try to update an existing history entry for this movie
    // first (arrayFilters lets us target one matching element inside the
    // embedded array atomically).
    const updated = await Profile.findOneAndUpdate(
      { _id: req.profile._id, 'history.tmdbId': tmdbId },
      {
        $set: {
          'history.$.watchedAt': new Date(),
          'history.$.progressSeconds': progressSeconds,
        },
      },
      { new: true }
    );

    if (updated) {
      return res.json({ success: true, history: updated.history });
    }

    // FlixFusion: no existing entry — push a new one. We also cap
    // history length so a long-time user's history array doesn't grow
    // unbounded forever (the tradeoff flagged back in Step 3's design
    // doc) — keep only the 50 most recent, oldest dropped first.
    const profile = await Profile.findById(req.profile._id);
    profile.history.unshift({ tmdbId, watchedAt: new Date(), progressSeconds });
    profile.history = profile.history.slice(0, 50);
    await profile.save();

    res.status(201).json({ success: true, history: profile.history });
  } catch (error) {
    next(error);
  }
};

// FlixFusion: powers "Continue Watching" — hydrated with real movie data,
// most recent first, capped to a sensible row length.
export const getContinueWatching = async (req, res, next) => {
  try {
    const recent = [...req.profile.history]
      .sort((a, b) => b.watchedAt - a.watchedAt)
      .slice(0, 20);

    const movies = await tmdbService.getMoviesByIds(recent.map((h) => h.tmdbId));

    // FlixFusion: re-attach each movie's own progress, since
    // getMoviesByIds only returns raw TMDB data with no concept of "how
    // far this profile got."
    const withProgress = movies.map((movie) => {
      const historyEntry = recent.find((h) => h.tmdbId === movie.id);
      return { ...movie, progressSeconds: historyEntry?.progressSeconds || 0 };
    });

    res.json({ success: true, continueWatching: withProgress });
  } catch (error) {
    next(error);
  }
};
