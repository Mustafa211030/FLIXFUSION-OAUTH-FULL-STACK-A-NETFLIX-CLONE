import rateLimit from 'express-rate-limit';

// FlixFusion: General API limiter — baseline protection against scraping
// and casual abuse across the whole API surface.
export const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});

// FlixFusion: Auth routes (built in Step 5) get a much tighter limiter.
// Login/signup endpoints are the #1 brute-force target on any app, so they
// deserve a stricter budget than general browsing endpoints.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many auth attempts, please try again later.',
  },
});
