import axios from 'axios';

// FlixFusion: one configured axios instance for the ENTIRE frontend —
// every service module (authService, profileService, etc.) imports this
// instead of calling axios directly. withCredentials: true is what lets
// the browser actually send our httpOnly auth cookie on every request;
// without it, the cookie set by the backend would just sit unused and
// every "protected" call would silently look logged-out.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// FlixFusion: a global response interceptor — if ANY request ever comes
// back 401 (session expired, cookie cleared, user banned mid-session),
// we centralize that handling here instead of every single service call
// needing its own "if 401 then..." branch.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // FlixFusion: a 401 from /auth/me on initial load is EXPECTED for a
      // logged-out visitor — AuthContext handles that case quietly itself
      // by checking the response there, not by relying on a global
      // redirect here, which would otherwise create an awkward redirect
      // loop on the login page itself.
    }
    return Promise.reject(error);
  }
);

export default api;
