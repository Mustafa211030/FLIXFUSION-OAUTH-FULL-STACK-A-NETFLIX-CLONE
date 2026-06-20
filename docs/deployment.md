# FlixFusion — Deployment Guide (Step 18)

## 1. MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Under **Network Access**, add `0.0.0.0/0` (allow from anywhere) — Render's outbound IPs
   aren't static on the free tier, so a specific IP allowlist isn't practical there. For a
   production app with a paid Render plan (static outbound IP), you'd lock this down instead.
3. Under **Database Access**, create a user with a strong generated password.
4. Get your connection string (**Connect → Drivers**) — this becomes `MONGO_URI`.

## 2. Backend — Render

`server/render.yaml` defines the service. Either let Render auto-detect it as a Blueprint, or
configure manually:

- **Root directory:** `server`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Environment variables:** every key in `server/.env.example` except `PORT` (Render sets its
  own). Critically: `CLIENT_URL` must be your real deployed frontend URL (Step 2/4's CORS
  config reads this directly), and `GOOGLE_CALLBACK_URL` must match exactly what you'll
  register in Google Cloud Console below.

## 3. Frontend — Vercel

`client/vercel.json` adds the SPA rewrite rule — without it, directly visiting a route like
`/browse` (not just navigating there via a click) would 404, because Vercel's static host
otherwise only knows about `index.html`.

- **Root directory:** `client`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** `VITE_API_BASE_URL` pointing at your live Render backend (e.g.
  `https://flixfusion-api.onrender.com/api`), plus `VITE_TMDB_IMAGE_BASE_URL`.

## 4. The env var update dance (do this AFTER both are deployed once)

Both services need each other's real URLs, which only exist after the first deploy — so this
is necessarily a two-pass process:

1. Deploy the backend first with a placeholder `CLIENT_URL` (e.g. `http://localhost:5173`).
2. Deploy the frontend with `VITE_API_BASE_URL` pointing at the now-live Render URL.
3. Go back to Render and update `CLIENT_URL` to the real Vercel URL, then redeploy — this is
   what makes CORS (Step 2) and the post-login redirect (Step 5's `googleCallback`) actually
   point at the live frontend instead of localhost.
4. In Google Cloud Console (docs/oauth-flow.md), add a **second** Authorized redirect URI for
   the production callback: `https://flixfusion-api.onrender.com/api/auth/google/callback`.
   Google allows multiple registered URIs on one OAuth client — you don't need a separate one.
5. Update `GOOGLE_CALLBACK_URL` on Render to match, and redeploy once more.

## 5. Sanity checks after going live

- Visit the deployed frontend → click "Continue with Google" → confirm you land back on
  `/browse` logged in (this exercises the full OAuth round trip end to end).
- Open browser dev tools → Application → Cookies → confirm the session cookie has `Secure` and
  `SameSite=None` set (Step 5's `cookieOptions`, environment-aware).
- Hit `https://your-backend.onrender.com/api/health` directly — should return
  `{"success": true, ...}`.
