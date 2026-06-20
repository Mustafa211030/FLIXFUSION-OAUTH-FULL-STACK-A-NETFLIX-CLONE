# FlixFusion — Testing Strategy (Step 17)

## What's actually here, and what was verified by really running it

Every test file in this project was executed for real while building this step — `npm test`
in `server/` (Node's built-in test runner) and `npm test` in `client/` (Vitest) both pass with
0 failures as of this writeup. This doc explains the reasoning, not just the results.

## Backend (`server/src/__tests__/`)

**Unit tests** (`genreMap.test.js`, `generateToken.test.js`) — pure functions, no database, no
HTTP server. These are the cheapest tests to run and the first ones that should catch a
regression. `generateToken.test.js` specifically verifies the JWT round-trips correctly with
the right secret and rejects with a wrong one — a meaningful security-relevant assertion, not
just a smoke test.

**API test** (`health.api.test.js`) — uses `supertest` to exercise the real Express app
(`app.js`) over a simulated HTTP request, without binding an actual port. This validates
routing and middleware behave correctly end to end — but only `/api/health` and a 404 case are
covered here, deliberately, because:

**Why there's no full integration test suite against a real MongoDB:** every other route
(profiles, watchlist, history, auth's `/me`) needs an actual database connection to mean
anything. The standard approach for that is `mongodb-memory-server` — it downloads a real
`mongod` binary and runs it in-process for the duration of the test suite. That download
requires network access to a CDN that may not be available in every environment (it wasn't in
the sandbox this project was built in), so it's documented here as the **recommended next
step** rather than included as a dependency that might silently fail to install for you too.

If you add it yourself, the pattern looks like this:

```js
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongod;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
```

With that in place, you could write real integration tests like "create a profile, then try to
fetch it as a different user's `req.user`, assert 403" — directly testing the ownership
middleware from Step 6 against a real (if temporary) database.

## Frontend (`client/src/**/__tests__/`)

**`useDebounce.test.js`** — a pure hook test using `@testing-library/react`'s `renderHook`,
with Vitest's fake timers to assert the actual debounce *behavior* (resets on rapid changes),
not just that the hook returns a value.

**`EmptyState.test.jsx`** — a simple presentational component test, chosen specifically because
it has zero Context dependency. Testing something like `MovieCard` properly would require
mocking the full `Auth → Profile → Watchlist` provider chain it depends on — a good next
addition, using `@testing-library/react`'s `render` with a custom wrapper that supplies mock
context values, rather than the real providers (which would try to hit the real API).

## What to add next, roughly in priority order

1. `mongodb-memory-server` + real integration tests for the ownership/isolation logic (Step 6's
   most security-critical guarantee deserves a real test, not just code review).
2. A context-mocking test wrapper, then component tests for `MovieCard`'s watchlist toggle and
   `MovieModal`'s loading/error states.
3. An end-to-end test (Playwright or Cypress) covering the full Google OAuth → profile select →
   browse → add to watchlist flow — meaningfully different from unit/API tests since it's the
   only kind that would catch a real frontend/backend integration break.
