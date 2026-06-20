import Profile from '../models/Profile.js';
import User from '../models/User.js';

const MAX_PROFILES = 5;

// FlixFusion: returns every profile belonging to the logged-in account —
// exactly the data the "Who's Watching?" screen renders after login.
export const getProfiles = async (req, res, next) => {
  try {
    const profiles = await Profile.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json({ success: true, profiles });
  } catch (error) {
    next(error);
  }
};

export const createProfile = async (req, res, next) => {
  try {
    const { profileName, avatar, isKid } = req.body;

    if (!profileName || !profileName.trim()) {
      res.status(400);
      throw new Error('Profile name is required');
    }

    // FlixFusion: the Profile collection itself is the source of truth
    // for counting, NOT the User.profiles array. That array is a
    // denormalized convenience field for fast reads elsewhere — trusting
    // it for a security/business-relevant limit like "max 5 profiles"
    // would be the wrong call if it ever drifted out of sync.
    const existingCount = await Profile.countDocuments({ userId: req.user._id });

    if (existingCount >= MAX_PROFILES) {
      res.status(400);
      throw new Error(`Maximum of ${MAX_PROFILES} profiles allowed per account`);
    }

    const profile = await Profile.create({
      userId: req.user._id,
      profileName: profileName.trim(),
      avatar: avatar || '',
      isKid: Boolean(isKid),
    });

    // FlixFusion: keep the denormalized array on User in sync so anything
    // that needs a quick "preview" of profile ids (without a separate
    // query) can still read it off the User document directly.
    await User.findByIdAndUpdate(req.user._id, { $push: { profiles: profile._id } });

    res.status(201).json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

// FlixFusion: req.profile was already fetched AND ownership-verified by
// verifyProfileOwnership — no second database call needed here.
export const getProfileById = async (req, res) => {
  res.json({ success: true, profile: req.profile });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { profileName, avatar, isKid, preferences } = req.body;

    // FlixFusion: only presentation/preference fields are editable here.
    // watchlist and history are intentionally NEVER writable through this
    // endpoint — they get their own dedicated, narrowly-scoped routes in
    // Step 7, instead of trusting an arbitrary array overwrite sent from
    // the client.
    if (profileName !== undefined) req.profile.profileName = profileName.trim();
    if (avatar !== undefined) req.profile.avatar = avatar;
    if (isKid !== undefined) req.profile.isKid = Boolean(isKid);
    if (preferences !== undefined) {
      req.profile.preferences = { ...req.profile.preferences, ...preferences };
    }

    await req.profile.save();
    res.json({ success: true, profile: req.profile });
  } catch (error) {
    next(error);
  }
};

export const deleteProfile = async (req, res, next) => {
  try {
    // FlixFusion: Netflix never lets an account drop to zero profiles —
    // there's always at least one "Who's Watching" tile. Mirror that rule
    // here rather than allowing an account into a broken state with
    // nothing for login to redirect to.
    const totalProfiles = await Profile.countDocuments({ userId: req.user._id });
    if (totalProfiles <= 1) {
      res.status(400);
      throw new Error('Cannot delete the last profile on an account');
    }

    await req.profile.deleteOne();
    await User.findByIdAndUpdate(req.user._id, { $pull: { profiles: req.profile._id } });

    res.json({ success: true, message: 'Profile deleted' });
  } catch (error) {
    next(error);
  }
};
