# FlixFusion

A full-stack, production-architected streaming platform (custom brand, Netflix-style
functionality) — MERN stack: React 18 + Vite + Tailwind on the client, Express + MongoDB + JWT
on the server, Google OAuth via Passport, TMDB as the proxied movie data source.

Built as a 20-step teaching project. Every major decision is documented, not just implemented —
see the `docs/` folder.

## Docs

- `docs/architecture.md` — folder structure rationale, auth strategy comparison (Firebase vs
  Passport), JWT vs sessions, MongoDB vs PostgreSQL, Context vs Redux, and an honest amendment
  on how the frontend structure evolved from the original plan.
- `docs/database-design.md` — schema-by-schema rationale, relationships, indexing, performance.
- `docs/oauth-flow.md` — the Google OAuth handshake explained, plus real Google Cloud Console
  setup steps.
- `docs/testing.md` — what's tested, what's deliberately scoped out, and why.
- `docs/deployment.md` — MongoDB Atlas, Render, Vercel, and the env-var update sequence.
- `docs/security-audit.md` — every security control in the app, organized by category, plus
  findings from the audit pass (an unused dependency removed, a duplicate index fixed).
- `docs/senior-engineering-notes.md` — Props drilling vs Context, system design, scaling to 1M
  users, microservices, Redis, AWS — the closing discussion.

## Features

- Google OAuth login (Passport, JWT in an httpOnly cookie, persistent login across refreshes)
- Multi-profile system ("Who's Watching?"), up to 5 profiles per account, fully isolated
  watchlists and history per profile
- Browse page: rotating hero banner, Top 10, Trending (day/week), Top Rated, Originals, 5 genre
  rows, Continue Watching
- Movie modal: trailer playback, cast, overview, runtime, rating, genres, add/remove from list
- Debounced, infinite-scroll search
- TMDB proxy with server-side caching (MongoDB TTL index) — the frontend never sees the TMDB key
- Skeleton loaders, error boundaries, toast notifications, retry states
- Route-level code splitting, memoized movie cards/rows, client-side row caching

## Project Structure

```
flixfusion/
├── client/                      React 18 + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          Skeleton, Spinner, ErrorBoundary, EmptyState, Logo
│   │   │   ├── layout/           Navbar, Footer, AppShell
│   │   │   └── movie/            HeroBanner, MovieRow, MovieCard, MovieModal
│   │   ├── context/               AuthContext, ProfileContext, WatchlistContext (reducers)
│   │   ├── hooks/                 useAuth, useProfile, useWatchlist, useDebounce, useMovieRow
│   │   ├── pages/                 Login, ProfileSelect, Browse, Search, MyList, NotFound
│   │   ├── routes/                ProtectedRoute, AppRouter (lazy-loaded)
│   │   └── services/              axiosInstance + per-feature API wrappers
│   └── package.json
│
├── server/                      Express + MongoDB backend
│   ├── src/
│   │   ├── config/               db.js, passport.js
│   │   ├── controllers/          auth, profile, watchlist, history, movie
│   │   ├── middleware/           authGuard, profileOwnership, errorHandler, rateLimiter
│   │   ├── models/                User, Profile, MovieCache
│   │   ├── routes/                /api/auth, /api/profiles, /watchlist, /history, /api/movies
│   │   ├── services/               tmdbClient, tmdbService (caching layer)
│   │   └── __tests__/              unit + API tests (node:test + supertest)
│   └── package.json
│
├── docs/
└── README.md
```

## Running locally

```bash
# Backend
cd server
npm install
cp .env.example .env   # fill in real MongoDB/Google/TMDB credentials — see docs/oauth-flow.md
npm run dev             # http://localhost:5000

# Frontend (separate terminal)
cd client
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

## Testing

```bash
cd server && npm test    # node:test — unit + API tests
cd client && npm test    # vitest — unit + component tests
```

Both currently pass with real, executed assertions — see `docs/testing.md` for exactly what's
covered and what's intentionally left as a documented next step (e.g. full Mongo-backed
integration tests).
