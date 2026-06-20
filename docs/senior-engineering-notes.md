# FlixFusion — Senior Engineer Bonus (Step 20)

Closing discussion, as promised — no new code here, just the system-design thinking that
should carry over into interviews and future projects.

---

## 1. Props Drilling Hell vs Context API Heaven

Props drilling: passing a value through 4 layers of components that don't use it themselves,
just to get it to a 5th layer that does. Imagine `activeProfile` needing to travel
`App → AppShell → Navbar → ProfileBadge` even though `AppShell` and `Navbar`'s only job is to
forward it along. Every intermediate component becomes coupled to data it has no actual
business knowing about — change the shape of `activeProfile` and you're now touching files
that never even use it.

Context (what FlixFusion actually does) lets `ProfileBadge` reach straight into
`ProfileContext` via `useProfile()`, skipping every layer in between. The real cost isn't
prop-passing convenience, though — it's **coupling**. Drilled props make data flow visible and
traceable (you can trace a prop back to its source by reading the file); Context makes data
flow implicit (any descendant, however deep, can read it, which is powerful but also makes
"where does this value come from" harder to answer just by reading one file).

**Why this project specifically chose Context, not Redux:** three clearly-scoped pieces of
state (auth, profile, watchlist), each consumed by a knowable, bounded set of components, with
no need for time-travel debugging, middleware (logging, async side-effect orchestration beyond
what `useReducer` + async functions already handle), or cross-slice derived state computed via
selectors. Redux earns its complexity budget once an app has many interacting slices, action
creators shared across features, or a team large enough that Redux DevTools' replay/inspection
becomes genuinely load-bearing for debugging — not an inherent property of "bigger apps," more
a property of "apps with more *interacting* state."

---

## 2. Netflix System Design Discussion (at our scale)

What FlixFusion mirrors:

- **Multi-profile-per-account model** — exactly Netflix's real structure, not a simplification.
- **Server-owned auth** — Netflix doesn't trust client-side session state either; every
  meaningful action re-validates server-side.
- **Catalog as a separate concern from personalization** — TMDB (catalog) is proxied/cached
  centrally; watchlist/history (personalization) is scoped per-profile and never mixed into the
  catalog cache. This separation is exactly why MovieCache (Step 3/8) has zero knowledge of
  which profiles have which movies on their list.

What real Netflix does that FlixFusion deliberately doesn't (and why that's the right call at
this scale): Netflix's actual recommendation engine is a dedicated ML pipeline running offline
batch jobs against viewing data across hundreds of millions of users — building even a toy
version of that would be disproportionate to a teaching project's goals. FlixFusion's
"Recommended" row is a simple genre-filter instead, which is the honest, right-sized analog.

---

## 3. Scaling to 1 Million Users — where this architecture bends first

In rough order of "what breaks first":

1. **MongoDB read load on Profile/Watchlist** — every Browse page load triggers a handful of
   profile-scoped reads. At 1M concurrent-ish users, this is the first thing that needs read
   replicas or a caching layer in front of it (see Redis below).
2. **TMDB rate limits** — MovieCache (Step 8) already absorbs the worst of this for movie
   *details*, but list/discovery endpoints (trending, genre rows) are still proxied live per
   Step 8's explicit design decision. At real scale, those need their own short-TTL cache too.
3. **A single Express instance** — Render's free tier runs one instance. Real scale needs
   horizontal scaling (multiple Node processes/containers behind a load balancer) — which our
   stateless-JWT decision (Step 1/5) specifically enables, since there's no in-memory session
   store tying a user to one specific server instance.
4. **WebSocket-free architecture** — fine for this app's actual needs (nothing here is truly
   real-time), but worth noting explicitly: if "live" features were added (watch parties,
   real-time recommendations), that's a genuinely different infrastructure shape (sticky
   sessions or a pub/sub layer), not just "add more servers."

---

## 4. Microservices Discussion

FlixFusion is a deliberate **monolith** — one Express app, one deploy. Is that wrong at 1M
users? Not necessarily. The honest tradeoff:

- **Monolith pros at this scale:** one codebase to reason about, one deploy pipeline, no
  network calls between your own services (which means no need to handle partial failure
  between, say, "the profile service" and "the watchlist service" — they're just function
  calls in the same process).
- **Where microservices would actually start paying off:** if different parts of the system
  needed to scale independently at very different rates (e.g. the TMDB proxy/cache layer
  getting hammered far harder than the auth service), or if separate teams needed to own and
  deploy separate parts independently without coordinating releases. Neither is true of a
  single-team teaching project — splitting this into services now would be solving an
  organizational problem that doesn't exist yet, at the cost of real operational complexity
  (service discovery, distributed tracing, network-call error handling everywhere a function
  call used to be).

**A real middle ground worth knowing about:** extracting just the TMDB proxy/cache layer into
its own small service is the most defensible *first* split if this ever needed it — it has a
genuinely different load profile (read-heavy, cacheable, no user-specific data) from
auth/profile/watchlist (write-heavy, user-scoped). That's a concrete, scoped answer to "what
would you split first," not "microservices everything."

---

## 5. Redis Cache Discussion

Where Redis would slot in, building directly on decisions already made:

- **List/discovery endpoint caching** — Step 8 explicitly left trending/genre/top-rated
  endpoints uncached in MongoDB because they don't have a natural single-document key and need
  shorter freshness windows than MovieCache's 24h TTL. A Redis cache keyed by something like
  `trending:day:page1` with a ~1 hour TTL is exactly the right tool: fast (in-memory), supports
  arbitrary string keys (unlike MovieCache's `tmdbId`-only schema), and TTL is a first-class
  Redis feature, not something bolted on.
- **Rate limiting at scale** — `express-rate-limit` (Step 2) defaults to in-memory storage,
  which means each server instance tracks its own limits independently. The moment you run more
  than one instance (point 3 above), a user could exhaust their limit on instance A and still
  have a fresh budget on instance B. Redis as a shared rate-limit store (via
  `rate-limit-redis`) fixes this by giving every instance the same shared counter.
- **Session-adjacent data, NOT the session itself** — worth being precise here: our JWT
  approach means there's no session to move into Redis (that's the whole point of being
  stateless). Redis would cache *derived* data (rate limit counters, hot list results), not
  replace the JWT architecture.

---

## 6. AWS Architecture Discussion

If this moved off Render/Vercel onto AWS directly, a reasonable shape:

- **Frontend:** S3 (static build output) + CloudFront (CDN) — directly analogous to what
  Vercel does, just self-managed.
- **Backend:** ECS Fargate (containerized, no server management) running multiple task
  instances behind an Application Load Balancer — this is where the stateless-JWT decision pays
  off again, since the ALB can route any request to any instance with zero session-affinity
  requirements.
- **Database:** MongoDB Atlas (already cloud-hosted, works the same regardless of where the
  app servers live) or DocumentDB if staying fully within AWS's own managed services.
- **Cache:** ElastiCache for Redis, for everything described in section 5.
- **Secrets:** AWS Secrets Manager instead of plain `.env` files in production — pulling
  `JWT_SECRET`, `GOOGLE_CLIENT_SECRET`, `TMDB_API_KEY` at container startup rather than baking
  them into environment variables visible in the ECS task definition.

The honest framing for an interview: this isn't "the right answer," it's "a defensible answer
that maps each existing architectural decision (stateless auth, separated cache concerns, a
monolith with one clear extraction candidate) onto AWS's managed-service equivalents" — which
is the actual skill being demonstrated, not memorizing a specific AWS diagram.
