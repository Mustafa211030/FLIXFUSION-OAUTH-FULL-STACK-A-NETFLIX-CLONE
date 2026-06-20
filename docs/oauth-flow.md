# FlixFusion — Google OAuth Flow (Step 4)

## The handshake, explained with an analogy

Think of it like checking into a secure office building where the front desk (our backend)
doesn't do ID verification itself — building security downstairs (Google) does.

1. **You walk in and ask for a visitor pass.** Your browser hits `GET /api/auth/google`
   (built in Step 5). Our server doesn't check anything itself — it immediately redirects you
   to Google's own login/consent screen.
2. **Security checks your ID.** You log into Google (or you're already logged in) and approve
   the specific permissions FlixFusion is asking for — in our case just `profile` and `email`,
   nothing more.
3. **Security hands you a one-time visitor code, not a key.** Google redirects your browser
   back to our `GOOGLE_CALLBACK_URL` with a short-lived **authorization code** in the URL. This
   code is not proof of identity by itself — it's only redeemable once, and only by us.
4. **Our front desk calls security directly to redeem the code.** Behind the scenes (server-to-
   server, never visible in your browser), our backend sends that code plus our
   `GOOGLE_CLIENT_SECRET` back to Google and gets back the user's actual profile (name, email,
   photo). This is the step `passport-google-oauth20` handles for us inside the strategy.
5. **We issue our OWN building pass.** Once we know who you are, we find-or-create a `User`
   document in our database (the `verifyCallback` in `config/passport.js`). In Step 5, we then
   mint our own JWT and hand it to your browser as an httpOnly cookie. From this point on,
   Google is out of the picture entirely — every future request is authenticated against
   *our* token, not Google's.

The key security property: your Google password never touches our server at any point. We
never see it, never store it, can't leak it.

## Why no `serializeUser` / `deserializeUser`

Most Passport tutorials include these two functions because Passport was originally built
around server-side sessions: `serializeUser` decides what to store in the session (usually
just a user id), `deserializeUser` looks the full user back up from that id on every request,
and `app.use(passport.session())` wires it all together with a session cookie.

We skip all of that. Our locked stack uses **stateless JWT** instead (Step 5's decision,
documented in `docs/architecture.md`). When we call
`passport.authenticate('google', { session: false })` in Step 5's routes, we're explicitly
telling Passport: don't bother with session machinery, just run the strategy and call our
callback with the result. That's why `config/passport.js` has no serialize/deserialize
functions at all — they would be dead code in a JWT-based architecture.

## Setting up real Google OAuth credentials (manual steps — you do this part)

The code is ready to use real credentials, but you need to generate them yourself:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new
   project (or select an existing one).
2. Navigate to **APIs & Services → OAuth consent screen**. Choose "External" user type (unless
   you have a Google Workspace org), fill in the app name (FlixFusion), and add your email as
   a test user while the app is in development.
3. Navigate to **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
   Choose **Web application**.
4. Under **Authorized redirect URIs**, add exactly:
   `http://localhost:5000/api/auth/google/callback`
   (This must match `GOOGLE_CALLBACK_URL` in your `.env` *exactly*, including the path — a
   mismatch here is the single most common OAuth setup error, and Google will reject the
   request with `redirect_uri_mismatch`.)
5. Copy the generated **Client ID** and **Client Secret** into `server/.env`:
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
   ```
6. When you eventually deploy (Step 18), you'll add a second Authorized redirect URI for your
   production callback URL — Google allows multiple registered URIs on one OAuth client.
