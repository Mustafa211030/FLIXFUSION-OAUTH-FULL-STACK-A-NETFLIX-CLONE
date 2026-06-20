import jwt from 'jsonwebtoken';

// FlixFusion Auth: creates a signed JWT containing ONLY the user's id.
// JWTs are signed, not encrypted — anyone holding the token could decode
// (not forge) its payload, so we never put email, name, or anything
// sensitive inside it. The id alone is enough; we re-fetch the real user
// from MongoDB on every protected request (see middleware/authGuard.js).
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// FlixFusion Auth: centralized cookie options so login and logout always
// agree on the exact same flags. A mismatch (e.g. logout forgetting one
// flag that login set) is a classic real-world bug where logout silently
// fails to clear the cookie in production.
export const cookieOptions = {
  httpOnly: true, // FlixFusion Auth: client-side JS can never read this — our main XSS defense
  secure: process.env.NODE_ENV === 'production', // HTTPS only once deployed
  // FlixFusion Auth: 'lax' works in dev because localhost:5173 and
  // localhost:5000 share the same registrable domain (only the port
  // differs, which SameSite ignores). In production the frontend and
  // backend live on genuinely different domains, which IS cross-site, so
  // we need 'none' — and 'none' is only legal alongside secure: true.
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export default generateToken;
