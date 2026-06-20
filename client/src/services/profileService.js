import api from './axiosInstance.js';

export const fetchProfiles = () => api.get('/profiles').then((res) => res.data);

export const createProfile = (payload) =>
  api.post('/profiles', payload).then((res) => res.data);

export const updateProfile = (profileId, payload) =>
  api.put(`/profiles/${profileId}`, payload).then((res) => res.data);

export const deleteProfile = (profileId) =>
  api.delete(`/profiles/${profileId}`).then((res) => res.data);
