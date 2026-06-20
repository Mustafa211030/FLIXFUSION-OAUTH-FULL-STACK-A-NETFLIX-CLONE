import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

// FlixFusion Auth: This is the "verify callback" — Passport calls this
// AFTER Google has already confirmed the user's identity and handed back
// their profile. Our job here is only ever account lookup/creation, never
// password checking (there is no password — Google already did that part).
const verifyCallback = async (accessToken, refreshToken, profile, done) => {
  try {
    // FlixFusion Auth: profile.id is Google's permanent, stable unique id
    // for this person. We match on THIS, never on email alone — emails
    // can be changed by the user or recycled by Google over time, but
    // profile.id never changes for a given Google account.
    let user = await User.findOne({ googleId: profile.id });

    if (user) {
      return done(null, user);
    }

    const email = profile.emails?.[0]?.value;

    // FlixFusion Auth: account linking. If a User document already
    // exists with this email (for example, from a future email/password
    // signup method), attach this Google identity to that existing
    // account instead of creating a confusing duplicate.
    if (email) {
      user = await User.findOne({ email });
      if (user) {
        user.googleId = profile.id;
        await user.save();
        return done(null, user);
      }
    }

    // FlixFusion Auth: brand new account — first time this person has
    // ever logged into FlixFusion.
    user = await User.create({
      googleId: profile.id,
      email,
      name: profile.displayName,
      avatar: profile.photos?.[0]?.value || '',
    });

    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
};

// FlixFusion Auth: only register the Google strategy if real credentials
// are actually present. Without this guard, simply forgetting to fill in
// .env — a near-guaranteed first-run mistake — crashes the ENTIRE server
// at startup with a cryptic error from deep inside passport-oauth2,
// before you can even test routes that have nothing to do with auth
// (like /api/health or /api/movies). Now the server boots regardless,
// and only Google login specifically fails (with a clear error) until
// you finish the setup in docs/oauth-flow.md.
const hasGoogleCredentials =
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET &&
  process.env.GOOGLE_CALLBACK_URL;

if (hasGoogleCredentials) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
        // FlixFusion Auth: minimal scope principle — we only ask Google
        // for what we actually use (name, email, avatar). Never request
        // scopes "just in case"; every extra scope is more trust the
        // user has to grant and more data we're responsible for
        // protecting.
        scope: ['profile', 'email'],
      },
      verifyCallback
    )
  );
} else {
  // FlixFusion Auth: a loud, unmissable startup warning instead of a
  // silent failure — you'll see this in the terminal the moment you run
  // `npm run dev`, well before you ever click "Login with Google" and
  // wonder why it's broken.
  console.warn(
    '\n⚠️  FlixFusion Auth: GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_CALLBACK_URL ' +
      'are missing from server/.env — Google login is disabled until you add real ' +
      'credentials. See docs/oauth-flow.md for the full Google Cloud Console setup steps.\n'
  );
}

// FlixFusion Auth: deliberately NO passport.serializeUser /
// passport.deserializeUser here. Those two functions exist to support
// server-side SESSIONS (storing a session id in a cookie, looking the
// user back up from a session store on every request). Our locked stack
// uses stateless JWT instead (built in Step 5) — we'll call
// `passport.authenticate('google', { session: false })`, which skips
// Passport's session machinery entirely. Full reasoning in
// docs/oauth-flow.md.

export default passport;