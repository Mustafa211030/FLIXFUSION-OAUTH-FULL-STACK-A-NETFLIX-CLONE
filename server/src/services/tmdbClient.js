import axios from 'axios';

// FlixFusion TMDB: one configured axios instance for ALL TMDB calls in
// the entire backend. The request interceptor below attaches the API key
// automatically to every outgoing request — no individual service
// function ever has to remember to add it, and the key is typed exactly
// once in this whole codebase, never duplicated across call sites.
const tmdbClient = axios.create({
  baseURL: process.env.TMDB_BASE_URL,
  timeout: 8000, // FlixFusion: fail fast rather than let a slow TMDB response hang our own API
});

// FlixFusion TMDB: this is the entire reason the frontend never sees the
// TMDB key — the key only ever gets attached HERE, server-side, never in
// any request the browser constructs.
tmdbClient.interceptors.request.use((config) => {
  config.params = {
    ...config.params,
    api_key: process.env.TMDB_API_KEY,
  };
  return config;
});

// FlixFusion TMDB: normalize TMDB's error response shape into a
// consistent { status, message } object before it ever reaches a
// controller. Without this, every controller would need its own
// knowledge of TMDB's specific error format (error.response.data.status_
// message) — normalizing once here means controllers just deal with
// `error.status` / `error.message` like any other error in the app.
tmdbClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 502;
    const message = error.response?.data?.status_message || 'TMDB request failed';
    return Promise.reject({ status, message });
  }
);

export default tmdbClient;
