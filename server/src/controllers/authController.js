import generateToken, { cookieOptions } from '../utils/generateToken.js';

// FlixFusion Auth: runs AFTER Passport's Google strategy has already
// verified identity and found/created the User document (Passport
// attaches it to req.user). Our only job here is issuing OUR OWN session
// on top of that — this is the line where Google's involvement ends and
// FlixFusion's own auth system takes over.
export const googleCallback = (req, res) => {
  const token = generateToken(req.user._id);

  res.cookie(process.env.JWT_COOKIE_NAME, token, cookieOptions);

  // FlixFusion Auth: redirect back into the real frontend app rather than
  // sending JSON. This request is a full-page browser redirect (the user
  // was just sitting on Google's consent screen) — not an AJAX call from
  // our React app — so JSON here would just render as raw text on a
  // blank page instead of taking the user anywhere useful.
  res.redirect(`${process.env.CLIENT_URL}/browse`);
};

// FlixFusion: powers "persistent login." The frontend calls this once on
// app load to ask "is there already a valid session?" — letting a user
// stay logged in across page refreshes and browser restarts without
// re-entering credentials, as long as their cookie hasn't expired.
export const getCurrentUser = (req, res) => {
  // FlixFusion: req.user was attached by the `protect` middleware — if
  // we got this far, the token was valid and the user still exists.
  res.json({
    success: true,
    user: {
      id: req.user._id,
      email: req.user.email,
      name: req.user.name,
      avatar: req.user.avatar,
    },
  });
};

export const logout = (req, res) => {
  // FlixFusion Auth: clearCookie must be called with the EXACT same
  // options (sameSite, secure, path) that were used to set the cookie,
  // or some browsers will silently fail to remove it — a logout button
  // that appears to work but doesn't actually end the session.
  res.clearCookie(process.env.JWT_COOKIE_NAME, cookieOptions);
  res.json({ success: true, message: 'Logged out successfully' });
};
