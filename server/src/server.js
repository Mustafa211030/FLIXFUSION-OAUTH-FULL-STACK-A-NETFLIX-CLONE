import dotenv from 'dotenv';
dotenv.config();

// FlixFusion: these MUST be dynamic imports, not static ones. In ES
// modules, ALL static `import` statements are hoisted and their target
// modules are fully evaluated BEFORE any other top-level code in this
// file runs — regardless of the order they're written in relative to
// `dotenv.config()`. A static `import app from './app.js'` here would
// load and evaluate app.js (and everything IT imports, including
// config/passport.js, which reads process.env.GOOGLE_CLIENT_ID at
// module-evaluation time) before dotenv.config() above ever actually
// populated process.env. That's a real bug this project shipped with —
// it caused passport.js to see undefined credentials even with a
// correctly filled-in .env file, registering no Google strategy and
// producing "Unknown authentication strategy \"google\"" at request
// time. Dynamic `import()` calls are NOT hoisted — they execute exactly
// where they appear, as a Promise, so awaiting them here guarantees
// dotenv.config() has already run first.
const { default: app } = await import('./app.js');
const { default: connectDB } = await import('./config/db.js');

const PORT = process.env.PORT || 5000;

// FlixFusion: connect to the database BEFORE accepting any HTTP traffic.
// Starting the server first and connecting to Mongo lazily on the first
// request is a classic race-condition source — the first few real users
// could hit a half-initialized app. We avoid that entirely by sequencing it.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`FlixFusion: server running on port ${PORT}`);
  });
});