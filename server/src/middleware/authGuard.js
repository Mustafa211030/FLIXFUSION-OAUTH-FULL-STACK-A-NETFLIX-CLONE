import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// FlixFusion Auth: protects any route requiring a logged-in user. Reads
// the JWT from the httpOnly cookie (never from a header — the frontend
// never touches the raw token), verifies its signature, and attaches the
// real User document to req.user for every downstream handler.
const protect = async (req, res, next) => {
  try {
    const token = req.cookies[process.env.JWT_COOKIE_NAME];

    if (!token) {
      res.status(401);
      throw new Error('Not authorized, no session found');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // FlixFusion Auth: re-fetch the user from MongoDB on every request
    // instead of trusting the JWT payload alone. This is what lets us
    // ever suspend/delete a user and have it take effect immediately,
    // rather than waiting up to 7 days for a stale token to expire.
    const user = await User.findById(decoded.userId).select('-__v');

    if (!user) {
      res.status(401);
      throw new Error('Not authorized, user no longer exists');
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    next(new Error('Not authorized, token invalid or expired'));
  }
};

export default protect;
