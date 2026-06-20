import api from './axiosInstance.js';

export const recordProgress = (profileId, tmdbId, progressSeconds) =>
  api
    .post(`/profiles/${profileId}/history`, { tmdbId, progressSeconds })
    .then((res) => res.data);

export const fetchContinueWatching = (profileId) =>
  api.get(`/profiles/${profileId}/history/continue-watching`).then((res) => res.data);
