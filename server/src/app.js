import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import passport from './config/passport.js';

import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import watchlistRoutes from './routes/watchlistRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import movieRoutes from './routes/movieRoutes.js';

const app = express();

// FlixFusion: Security headers FIRST, before anything else touches the
// request. Helmet sets ~15 HTTP headers (Content-Security-Policy,
// X-Frame-Options, X-Content-Type-Options, etc.) that close off common
// attack vectors by default — clickjacking, MIME sniffing, etc.
app.use(helmet());

// FlixFusion: CORS — only OUR frontend origin may call this API.
// credentials: true is what allows the httpOnly auth cookie (Step 5) to
// actually travel with cross-origin requests. Without it, the browser
// silently drops the cookie even if the server sends it.
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// FlixFusion: Step 19 security audit addition — strips any request key
// starting with '$' or containing '.' from body/query/params before it
// can reach a Mongoose query. Without this, a malicious body like
// { "email": { "$gt": "" } } sent to a route that does
// User.findOne({ email: req.body.email }) could manipulate the query
// operator itself instead of being treated as a plain string value —
// classic NoSQL injection. Cheap to add, meaningfully closes a real
// attack class.
app.use(mongoSanitize());

// FlixFusion Auth: initialize Passport without sessions — we use it only
// to run the Google OAuth strategy registered in config/passport.js. No
// app.use(passport.session()) here, since our auth state lives in a JWT
// cookie (Step 5), not in server-side session storage.
app.use(passport.initialize());

// FlixFusion: verbose request logging only in development — logging every
// request at this detail in production is noisy and not how real apps do it.
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// FlixFusion: rate limiting applied as a baseline across the whole API.
app.use('/api', apiLimiter);

// FlixFusion: health check endpoint — deployment platforms (Render, etc.)
// ping this to confirm the server is alive before routing traffic to it.
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'FlixFusion API is running' });
});

// FlixFusion: auth routes — Google OAuth handshake, session check, logout.
app.use('/api/auth', authRoutes);

// FlixFusion: profile routes — the "Who's Watching?" system.
app.use('/api/profiles', profileRoutes);

// FlixFusion: watchlist routes — nested under a specific profile.
// Mounted separately from profileRoutes above (not nested inside it)
// because watchlistRoutes needs its OWN mergeParams-enabled router to
// correctly receive :profileId. Express matches these in registration
// order; profileRoutes' single-segment routes (e.g. '/:profileId') never
// match a multi-segment path like '/abc123/watchlist', so there's no
// conflict between the two mounts.
app.use('/api/profiles/:profileId/watchlist', watchlistRoutes);

// FlixFusion: watch history routes — powers "Continue Watching."
app.use('/api/profiles/:profileId/history', historyRoutes);

// FlixFusion: movie browsing + TMDB proxy routes (public, no auth).
app.use('/api/movies', movieRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
