# FlixFusion — Architecture Decisions (Step 1)

## 1. Feature-Based vs Type-Based Architecture

We are using **Feature-Based Architecture** for the client (`src/features/auth`, `src/features/watchlist`, etc.)
instead of Type-Based (`src/reducers`, `src/components`, `src/actions` all mixed by type).

Why: in a Type-Based layout, building "watchlist" touches five unrelated folders. You scroll
the whole codebase to assemble one feature. In Feature-Based, everything a feature needs —
its components, its context slice, its API calls — lives in one folder. This is the pattern
Netflix, Airbnb, and most large React codebases converge on once an app passes "todo app" scale,
because it keeps changes local instead of scattered, and lets a new engineer delete or replace
a whole feature without hunting through the rest of the app.

Tradeoff: feature folders can duplicate small bits of logic across features. We solve that with
a small shared layer (`components/common`, `hooks`, `utils`) for things genuinely shared by
everyone, while feature-specific logic stays inside its feature folder.

## 2. Auth Strategy: Firebase Authentication vs Passport + Google OAuth

| | Firebase Auth | Passport Google OAuth (chosen) |
|---|---|---|
| Where users live | Firebase's own user store | Our MongoDB `User` collection |
| Session control | Firebase SDK manages tokens | We issue our own JWT in an httpOnly cookie |
| Backend ownership | Partial — Firebase is the source of truth | Full — we own the auth flow end to end |
| Vendor lock-in | High | Low |
| Fits "real JWT / real backend" requirement | No — Firebase replaces a chunk of your backend | Yes |

**Decision: Passport + Google OAuth 2.0, with our own JWT issued in an httpOnly cookie.**

Reasoning: the brief asks for *real* backend-owned authentication — real JWT, real cookie
sessions, a real `User` collection we control. Firebase Auth is excellent for shipping fast,
but it moves the source of truth for identity outside our database, which fights against
everything else in this project (Mongoose-modeled users, profiles tied to `userId`, our own
session expiry rules). Passport gives us the Google login button (so users still get one-click
sign-in, no password to manage) while we keep full control of what happens after Google hands
back the user's identity: we create/find the `User` document ourselves and mint our own JWT.

We'll implement the full OAuth flow in Step 4, with a deep dive on the OAuth handshake itself
(authorization code flow, what a "callback URL" is, why we never see the user's Google password).

## 3. JWT vs Server-Side Sessions

We're using JWT stored in an **httpOnly, secure cookie** (not localStorage).

- httpOnly means client-side JavaScript cannot read the cookie — this is our primary defense
  against XSS stealing the session token.
- Stored in a cookie (not localStorage) so it's automatically sent on every request without
  any client-side code touching it, and so `sameSite` policy gives us baseline CSRF protection.
- JWT (stateless) vs sessions (stateful, server-stores-session-id): JWT means any server
  instance can verify the token without a shared session store, which matters the moment you
  have more than one backend instance. Tradeoff: harder to instantly revoke a single token
  before it expires — we mitigate this with a short-ish expiry plus a refresh strategy (Step 5).

## 4. MongoDB vs PostgreSQL

Chosen: **MongoDB**. Profiles, watchlists, and preferences are naturally nested,
variable-shaped documents (a profile's preference object will keep growing in fields as we
add features) rather than rows in a rigid relational schema. A `User` document with an
embedded/referenced array of `Profile`s maps directly onto the "Who's Watching" screen with
no joins needed for the common read path. We'll cover indexing strategy per-collection in
Step 3 when we build the schemas.

## 5. Context API vs Redux

Chosen for this project: **Context API + useReducer**, per the locked tech stack. We'll cover
the full tradeoff (Redux DevTools, middleware, performance at scale vs Context's simplicity and
zero extra dependency) in Step 11/12 when we build `AuthContext`, `ProfileContext`, and
`WatchlistContext`.

## 6. Amendment (post Step 16): the client ended up NOT fully feature-based

Section 1 above committed to feature-based folders (`features/auth`, `features/watchlist`,
etc.). By the time the frontend was actually built (Steps 9–16), `client/src/features/*`
stayed empty — worth being honest about rather than shipping dead scaffolding that contradicts
this doc.

What happened: each piece of global state naturally became its own vertical slice through a
**Context + matching service module** pair — `AuthContext.jsx` pairs with `authService.js`,
`ProfileContext.jsx` with `profileService.js`, `WatchlistContext.jsx` with
`watchlistService.js`. That pairing *is* the feature boundary; it just didn't need a literal
folder nesting to express it, since there's no large internal component tree specific to
"watchlist" the way a bigger app might have. Components, pages, and hooks ended up organized
by technical role (`components/movie`, `pages/`, `hooks/`) instead, with each context as the
seam where a "feature" actually lives.

This is a real, common thing in software projects: an architecture decision made on Day 1
(before any code exists) sometimes gets superseded by what the app actually needs once you're
building it. The honest move is updating the doc and removing the now-unused folders, not
quietly leaving both versions half-implemented.
