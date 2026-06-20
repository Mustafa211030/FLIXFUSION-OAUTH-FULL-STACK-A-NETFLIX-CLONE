# FlixFusion — Security Audit (Step 19)

This consolidates every security-relevant decision made across Steps 1–18, plus what changed
during this audit pass. Organized by the categories the project brief called out specifically.

## Rate Limiting

- `apiLimiter` (Step 2) — baseline limiter on the whole `/api` surface.
- `authLimiter` (Step 2, applied in Step 5) — a much tighter limiter specifically on
  `GET /api/auth/google`, the entry point to the login flow and the single most realistic
  brute-force target in the app.

## CORS

- Locked to a single allowed origin (`process.env.CLIENT_URL`), not a wildcard — Step 2.
- `credentials: true` is required for the auth cookie to survive cross-origin requests at all;
  without it, the cookie is silently dropped by the browser, not rejected with an error (a trap
  worth knowing about even though it's not itself a vulnerability).

## XSS (Cross-Site Scripting)

- `helmet()` (Step 2) sets `Content-Security-Policy` and related headers by default.
- The JWT itself lives in an **httpOnly** cookie (Step 5) — even if an XSS payload somehow
  executed in the page, `document.cookie` cannot read the session token. This is the single
  biggest XSS mitigation in the whole app, more impactful than any header.
- React itself escapes interpolated content by default (no `dangerouslySetInnerHTML` is used
  anywhere in the codebase) — this matters because most XSS in React apps comes from explicitly
  opting OUT of that protection, not from a framework gap.

## CSRF (Cross-Site Request Forgery)

- `sameSite` cookie attribute (Step 5) is the primary defense: `'lax'` in development, `'none'`
  (paired with `secure: true`) in production. `'lax'` already blocks the cookie from being sent
  on cross-site POST requests initiated by a third-party page — the classic CSRF vector.
- **Known gap:** production's `sameSite: 'none'` (required because frontend/backend are on
  different domains once deployed) does NOT get CSRF protection from `sameSite` alone, since
  `'none'` explicitly allows cross-site sending. The honest mitigation we're relying on instead
  is that all state-changing routes require a valid, unguessable JWT that a third-party site
  has no way to read or attach — but a textbook CSRF defense-in-depth setup would add an
  explicit CSRF token (e.g. double-submit cookie pattern) on top of this. Flagging this as a
  genuine next step rather than claiming it's fully solved.

## NoSQL Injection (added during this audit pass)

- `express-mongo-sanitize` added to the middleware pipeline — strips any request key starting
  with `$` or containing `.` from `req.body`/`req.query`/`req.params` before it can reach a
  Mongoose query. Without this, a crafted body like `{ "email": { "$gt": "" } }` sent to a route
  matching on email could manipulate the query operator itself instead of being treated as a
  plain value.

## JWT Expiration & Validation

- Tokens expire after 7 days (`JWT_EXPIRES_IN`), not indefinitely (Step 5).
- Every protected request re-verifies the signature AND re-fetches the user from MongoDB (Step
  5's `authGuard.js`) — a deleted/banned user's still-valid token stops working immediately,
  rather than only after the token's natural expiry.

## Input Validation

- Every controller that accepts a body validates the specific fields it expects rather than
  trusting `req.body` wholesale (`profileController.updateProfile` is the clearest example —
  Step 6 — it explicitly whitelists which fields can be set, rather than spreading `req.body`
  onto the document).
- `tmdbId` values are explicitly coerced with `Number()` and checked with `Number.isInteger()`
  everywhere they're accepted from a client (watchlist, history, movie detail routes).

## Findings from this audit pass

1. **Removed `bcrypt` as a dependency.** It was in the original locked stack list, but the
   actual architecture decision (Step 4: Passport + Google OAuth, no local passwords ever
   stored) means it was never imported or used anywhere in the codebase — confirmed by
   grepping the full `server/src` tree. An unused dependency is dead attack surface for zero
   benefit; removing it also fixed a real native-build failure encountered while installing
   dependencies for testing.
2. **Fixed a duplicate Mongoose index** on `User.email` (`unique: true` plus a redundant
   explicit `.index()` call) — not a security issue, but caught during this pass and worth
   noting as the kind of thing a careful audit (and actually running the code) surfaces.
3. **Accepted dev-tooling advisory:** `npm audit` flags an `esbuild`/`vite` dev-server CORS
   issue (GHSA-67mh-4wv8-2f99) pulled in transitively by `vitest`. This only affects the local
   development server accepting cross-origin requests while `npm run dev` is running — it does
   not affect the production build that actually ships to users. Not fixed in this pass because
   the suggested fix is a breaking major-version bump; tracked here rather than silently
   ignored.

## Not yet implemented (honest scope notes)

- **Explicit CSRF token** for state-changing requests in production (see CSRF section above).
- **Account lockout / anomaly detection** beyond rate limiting — `authLimiter` slows brute
  force but doesn't detect distributed attempts across many IPs.
- **Content scanning** on any future user-generated content fields (none exist yet — all
  current content is either TMDB-sourced or app-controlled, like profile names/avatars).
