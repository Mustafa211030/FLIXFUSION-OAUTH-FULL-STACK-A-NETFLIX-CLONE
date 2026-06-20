import mongoose from 'mongoose';

// FlixFusion TMDB: This collection is a cache, not a source of truth.
// TMDB remains the real source of movie data — we store a copy here so we
// don't re-hit their API (and its rate limits) on every single page load
// across every single user.
const movieCacheSchema = new mongoose.Schema({
  tmdbId: {
    type: Number,
    required: true,
    unique: true,
  },
  // FlixFusion TMDB: Mixed type because we're storing TMDB's own JSON
  // response shape as-is — title, overview, cast, genres, runtime, etc.
  // We don't re-model TMDB's schema ourselves; that would mean updating
  // our schema every time TMDB adds a field.
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  lastFetched: {
    type: Date,
    default: Date.now,
  },
});

// FlixFusion: TTL (time-to-live) index — MongoDB automatically deletes a
// document this many seconds after `lastFetched`. This is what makes the
// cache "self-cleaning": stale movie data (ratings change, new cast info,
// etc.) ages out on its own after 24 hours instead of living forever or
// requiring a manual cleanup job.
movieCacheSchema.index({ lastFetched: 1 }, { expireAfterSeconds: 60 * 60 * 24 });

const MovieCache = mongoose.model('MovieCache', movieCacheSchema);
export default MovieCache;
