import express from 'express';
import passport from '../config/passport.js';
import { googleCallback, getCurrentUser, logout } from '../controllers/authController.js';
import protect from '../middleware/authGuard.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// FlixFusion Auth: Step 1 of the handshake — redirects the browser to
// Google's consent screen. session: false because we never use Passport
// sessions (see docs/oauth-flow.md). authLimiter guards this endpoint
// specifically since it's the entry point to the whole login flow.
router.get(
  '/google',
  authLimiter,
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

// FlixFusion Auth: Step 2 — Google redirects back here with the
// authorization code. Passport's middleware exchanges it for the user's
// profile (running verifyCallback from config/passport.js) BEFORE our own
// googleCallback controller ever runs — by the time googleCallback
// executes, req.user is already a real Mongoose User document.
router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login?error=auth_failed`,
  }),
  googleCallback
);

// FlixFusion: checked on app load to support persistent login / refresh
// session — protected by our own JWT guard, not Passport.
router.get('/me', protect, getCurrentUser);

router.post('/logout', logout);

export default router;
