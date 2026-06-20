import Profile from '../models/Profile.js';

// FlixFusion: this single middleware is what makes "Profile A cannot see
// Profile B's watchlist" actually true, instead of just a hopeful comment
// somewhere. Every route that touches a specific profile's data — this
// step's profile CRUD, and Step 7's watchlist endpoints — runs through
// here FIRST. It fetches the profile by :profileId and checks that its
// userId matches the logged-in account before letting the request
// continue. No controller is ever trusted to remember this check itself.
const verifyProfileOwnership = async (req, res, next) => {
  try {
    const { profileId } = req.params;
    const profile = await Profile.findById(profileId);

    if (!profile) {
      res.status(404);
      throw new Error('Profile not found');
    }

    // FlixFusion: the actual isolation check. req.user comes from the
    // account-level JWT (Step 5); profile.userId is who actually owns
    // this profile. If they don't match, this account has no business
    // touching this profile's data — full stop, regardless of what
    // profileId was requested.
    if (profile.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to access this profile');
    }

    // FlixFusion: attach the already-fetched profile so downstream
    // controllers don't need a second database round-trip for the same
    // document.
    req.profile = profile;
    next();
  } catch (error) {
    next(error);
  }
};

export default verifyProfileOwnership;
