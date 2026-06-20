import { createContext, useContext, useEffect, useReducer } from 'react';
import { fetchCurrentUser, logout as logoutRequest, getGoogleLoginUrl } from '../services/authService.js';

// FlixFusion: Context API + useReducer, per the locked stack — chosen
// over Redux for this project's scale. Full tradeoff discussion lives in
// docs/architecture.md and docs/senior-engineering-notes.md (Step 20):
// short version, Context+useReducer needs zero extra dependencies and is
// plenty for an app with three clearly-scoped pieces of global state
// (auth, profile, watchlist) — Redux's DevTools/middleware ecosystem pays
// off more at a scale with dozens of interacting slices, which this app
// deliberately isn't.

const AuthContext = createContext(null);

const initialState = {
  user: null,
  status: 'loading', // 'loading' | 'authenticated' | 'unauthenticated'
  error: null,
};

// FlixFusion: reducer pattern — every state transition is an explicit,
// named action instead of scattered setState calls. This makes "what can
// happen to auth state" fully enumerable just by reading this switch.
function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_LOADING':
      return { ...state, status: 'loading', error: null };
    case 'AUTH_SUCCESS':
      return { user: action.payload, status: 'authenticated', error: null };
    case 'AUTH_LOGGED_OUT':
      return { user: null, status: 'unauthenticated', error: null };
    case 'AUTH_ERROR':
      return { user: null, status: 'unauthenticated', error: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // FlixFusion: persistent login — on every fresh app load, ask the
  // backend "is there already a valid session?" via the httpOnly cookie,
  // rather than forcing a fresh login on every page refresh.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await fetchCurrentUser();
        if (!cancelled) dispatch({ type: 'AUTH_SUCCESS', payload: data.user });
      } catch (error) {
        // FlixFusion: a 401 here just means "not logged in" — completely
        // normal for a first-time visitor, not a real error to surface.
        if (!cancelled) dispatch({ type: 'AUTH_LOGGED_OUT' });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = () => {
    // FlixFusion Auth: full-page redirect, not an AJAX call — see
    // authService.js for why.
    window.location.href = getGoogleLoginUrl();
  };

  const logout = async () => {
    await logoutRequest();
    dispatch({ type: 'AUTH_LOGGED_OUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// FlixFusion: custom hook wrapper means consuming components never
// import useContext + AuthContext directly, and we get a clear runtime
// error if someone forgets to wrap the app in <AuthProvider>.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
