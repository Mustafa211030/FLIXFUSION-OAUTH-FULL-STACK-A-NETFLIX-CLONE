import api from './axiosInstance.js';

// FlixFusion Auth: there is no "login" POST call here — Google OAuth is a
// full-page redirect flow (see docs/oauth-flow.md), not an AJAX call.
// Clicking "Login with Google" just navigates the browser directly to
// the backend's /api/auth/google endpoint.
export const getGoogleLoginUrl = () =>
  `${import.meta.env.VITE_API_BASE_URL}/auth/google`;

export const fetchCurrentUser = () => api.get('/auth/me').then((res) => res.data);

export const logout = () => api.post('/auth/logout').then((res) => res.data);
