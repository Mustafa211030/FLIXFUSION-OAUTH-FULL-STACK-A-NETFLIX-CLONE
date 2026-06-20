import api from './axiosInstance.js';

// FlixFusion: every call here needs an active profileId — watchlists are
// scoped per profile, never per account (see Step 6/7's isolation model).
export const fetchWatchlist = (profileId) =>
  api.get(`/profiles/${profileId}/watchlist/details`).then((res) => res.data);

export const addToWatchlist = (profileId, tmdbId) =>
  api.post(`/profiles/${profileId}/watchlist`, { tmdbId }).then((res) => res.data);

export const removeFromWatchlist = (profileId, tmdbId) =>
  api.delete(`/profiles/${profileId}/watchlist/${tmdbId}`).then((res) => res.data);

export const checkWatchlistStatus = (profileId, tmdbId) =>
  api.get(`/profiles/${profileId}/watchlist/check/${tmdbId}`).then((res) => res.data);
