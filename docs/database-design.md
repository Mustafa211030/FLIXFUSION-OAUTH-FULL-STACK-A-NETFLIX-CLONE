# FlixFusion — Database Design (Step 3)

## Why References Instead of Embedding (User ↔ Profile)

Mongoose lets you embed sub-documents directly inside a parent, or reference them by `_id`
across separate collections. We use **references** for User ↔ Profile, not embedding.

If profiles were embedded arrays inside `User`, every watchlist add/remove or watch-history
update would require loading and rewriting the *entire* User document — including every
other profile's data — for a single change to one profile's list. With references, updating
Profile A's watchlist only ever touches Profile A's document. This matters once watch history
and watchlists grow large; an embedded design gets slower and more lock-contentious exactly
as the app gets more popular, which is the opposite of what you want.

---

## User

**Why it exists:** Represents one authenticated account — the thing that owns billing, login
identity, and the list of profiles under it. Mirrors Netflix's actual account model: one login,
multiple "Who's Watching" profiles underneath.

**Relationship type:** One-to-many with Profile, via an array of `ObjectId` references
(`profiles: [{ type: ObjectId, ref: 'Profile' }]`). One User → many Profiles.

**Indexing strategy:** Unique index on `email` (every login flow looks up by email), unique +
sparse index on `googleId` (sparse because not every future auth method will populate this
field, and a non-sparse unique index would break the moment two documents both had a `null`
googleId).

**Performance considerations:** This collection stays small per-document (no embedded
watchlists or history bloating it) and is read on essentially every authenticated request (to
attach `req.user`), so keeping it lean directly keeps every protected route fast.

---

## Profile

**Why it exists:** Represents one "Who's Watching" slot — the actual unit that owns a
watchlist, watch history, and preferences. This is deliberately a separate collection from
User, not a field inside it, specifically so Profile A and Profile B's data can be queried,
updated, and isolated independently.

**Relationship type:** Many-to-one back to User via `userId` (a Profile always belongs to
exactly one User). One-to-many internally to its own `watchlist` and `history` arrays, which
are embedded sub-documents (not separate collections) because watchlist items are small,
always accessed together with their parent profile, and never queried independently across
profiles.

**Indexing strategy:** Index on `userId` — this is the single most-run query in the whole
profile system (loading the "Who's Watching" screen on every login fetches all profiles for
one userId).

**Performance considerations:** Watchlist isolation (the requirement that "Profile A cannot
see Profile B's watchlist") falls out naturally from this design — every watchlist query
filters by a specific `profileId`, never by `userId` alone, so there's no code path that could
accidentally merge two profiles' lists. The tradeoff of embedding `watchlist`/`history` inside
Profile rather than their own collections: a profile document could theoretically grow large
for a power user with a huge history. We accept that tradeoff now since reads/writes always
need the whole profile anyway; if history grew unbounded we'd cap it or move it to its own
collection later — a good "future improvements" discussion for Step 20.

---

## MovieCache

**Why it exists:** TMDB is a third-party API with its own rate limits. Every time multiple
users browse the same trending row, we'd otherwise hit TMDB's API redundantly for identical
data. MovieCache stores a copy of TMDB's response server-side so repeat requests for the same
movie/show hit our own MongoDB instead of an external API.

**Relationship type:** None — standalone collection, not referenced by User or Profile.
Profiles store only a `tmdbId` (a plain number) in their watchlist/history, not a reference to
a MovieCache document. This is intentional: a movie can be cached, evicted, and re-cached over
its lifetime, while a profile's watchlist entry for "Inception" should remain meaningful
regardless of the cache's internal state.

**Indexing strategy:** Unique index on `tmdbId` (fast exact-match lookups, and prevents
duplicate cache entries for the same movie). A TTL index on `lastFetched` with a 24-hour
expiry — MongoDB automatically deletes documents older than 24 hours, so the cache self-cleans
without a manual cron job.

**Performance considerations:** This collection is the primary defense against TMDB rate
limiting at scale — without it, a popular trending row could trigger one TMDB API call per
visitor instead of one call per 24 hours total. The TTL eviction also bounds the collection's
size automatically; it can't grow forever even as the catalog of "ever viewed" movies grows.
