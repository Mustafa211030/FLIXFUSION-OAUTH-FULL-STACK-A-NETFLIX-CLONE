import mongoose from 'mongoose';

// FlixFusion: One sub-document shape for a single watchlist entry. Kept
// minimal — we store the TMDB id and when it was added, NOT the full
// movie payload. Full movie data lives in MovieCache, fetched on demand.
const watchlistItemSchema = new mongoose.Schema(
  {
    tmdbId: { type: Number, required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false } // FlixFusion: no separate _id needed for these tiny entries
);

// FlixFusion: Same pattern for watch history, plus progress tracking for
// the future "Continue Watching" row.
const historyItemSchema = new mongoose.Schema(
  {
    tmdbId: { type: Number, required: true },
    watchedAt: { type: Date, default: Date.now },
    progressSeconds: { type: Number, default: 0 },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    // FlixFusion: every Profile belongs to exactly one User. This is the
    // field that makes watchlist isolation possible — every query for
    // "this profile's list" filters by profileId, and every profile
    // traces back to a single owning userId.
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    profileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20, // FlixFusion: matches Netflix's own profile name limit
    },
    avatar: {
      type: String,
      default: '',
    },
    isKid: {
      type: Boolean,
      default: false,
    },
    watchlist: [watchlistItemSchema],
    history: [historyItemSchema],
    // FlixFusion: preferences is intentionally loose-shaped (Mixed-ish via
    // a plain object) because the set of preference fields will keep
    // growing as we add features (favorite genres, autoplay setting,
    // maturity rating cap, etc.) — exactly the kind of evolving shape
    // MongoDB's document model handles well without a migration.
    preferences: {
      favoriteGenres: { type: [Number], default: [] }, // TMDB genre ids
      autoplayTrailers: { type: Boolean, default: true },
      maturityLimit: { type: String, default: 'all' },
    },
  },
  { timestamps: true }
);

// FlixFusion: this is THE critical index for the whole profile system.
// Every "get my profiles" call filters by userId, and every watchlist /
// history read filters by the profile's own _id — so a compound index on
// userId speeds up exactly the query Netflix's "Who's Watching" screen
// runs on every single login.
profileSchema.index({ userId: 1 });

const Profile = mongoose.model('Profile', profileSchema);
export default Profile;
