import { createContext, useContext, useEffect, useReducer } from 'react';
import { useAuth } from './AuthContext.jsx';
import * as profileService from '../services/profileService.js';

const ProfileContext = createContext(null);

const ACTIVE_PROFILE_KEY = 'flixfusion_active_profile_id';

const initialState = {
  profiles: [],
  activeProfileId: null,
  status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  error: null,
};

function profileReducer(state, action) {
  switch (action.type) {
    case 'PROFILES_LOADING':
      return { ...state, status: 'loading', error: null };
    case 'PROFILES_LOADED':
      return { ...state, profiles: action.payload, status: 'ready' };
    case 'PROFILES_ERROR':
      return { ...state, status: 'error', error: action.payload };
    case 'PROFILE_ADDED':
      return { ...state, profiles: [...state.profiles, action.payload] };
    case 'PROFILE_UPDATED':
      return {
        ...state,
        profiles: state.profiles.map((p) => (p._id === action.payload._id ? action.payload : p)),
      };
    case 'PROFILE_DELETED':
      return { ...state, profiles: state.profiles.filter((p) => p._id !== action.payload) };
    case 'PROFILE_SELECTED':
      return { ...state, activeProfileId: action.payload };
    default:
      return state;
  }
}

export function ProfileProvider({ children }) {
  const { status: authStatus } = useAuth();
  const [state, dispatch] = useReducer(
    profileReducer,
    initialState,
    // FlixFusion: lazy initializer reads the last-selected profile out of
    // localStorage on mount. This is the concrete mechanism behind the
    // "stateless profile selection" decision from Step 6's docs — rather
    // than a second server-side cookie, the CHOICE of profile lives only
    // in the browser, and every API call simply includes :profileId
    // explicitly.
    (init) => ({ ...init, activeProfileId: localStorage.getItem(ACTIVE_PROFILE_KEY) })
  );

  // FlixFusion: only fetch profiles once we know there's a logged-in
  // account — calling /api/profiles before auth resolves would just 401.
  useEffect(() => {
    if (authStatus !== 'authenticated') return;

    (async () => {
      dispatch({ type: 'PROFILES_LOADING' });
      try {
        const data = await profileService.fetchProfiles();
        dispatch({ type: 'PROFILES_LOADED', payload: data.profiles });
      } catch (error) {
        dispatch({ type: 'PROFILES_ERROR', payload: error.message });
      }
    })();
  }, [authStatus]);

  const selectProfile = (profileId) => {
    localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
    dispatch({ type: 'PROFILE_SELECTED', payload: profileId });
  };

  const clearSelectedProfile = () => {
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
    dispatch({ type: 'PROFILE_SELECTED', payload: null });
  };

  const addProfile = async (payload) => {
    const data = await profileService.createProfile(payload);
    dispatch({ type: 'PROFILE_ADDED', payload: data.profile });
    return data.profile;
  };

  const editProfile = async (profileId, payload) => {
    const data = await profileService.updateProfile(profileId, payload);
    dispatch({ type: 'PROFILE_UPDATED', payload: data.profile });
    return data.profile;
  };

  const removeProfile = async (profileId) => {
    await profileService.deleteProfile(profileId);
    dispatch({ type: 'PROFILE_DELETED', payload: profileId });
    if (state.activeProfileId === profileId) clearSelectedProfile();
  };

  const activeProfile = state.profiles.find((p) => p._id === state.activeProfileId) || null;

  return (
    <ProfileContext.Provider
      value={{
        ...state,
        activeProfile,
        selectProfile,
        clearSelectedProfile,
        addProfile,
        editProfile,
        removeProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfiles() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfiles must be used within a ProfileProvider');
  return ctx;
}
