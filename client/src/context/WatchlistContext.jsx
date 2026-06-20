import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { useProfiles } from './ProfileContext.jsx';
import * as watchlistService from '../services/watchlistService.js';

const WatchlistContext = createContext(null);

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  error: null,
};

// FlixFusion: explicit reducer for the watchlist, exactly as the brief
// asked for ("Reducer Architecture"). Every mutation is a named action,
// which also makes optimistic updates easy to reason about: ADD_ITEM and
// REMOVE_ITEM both update local state immediately, before the network
// request even resolves.
function watchlistReducer(state, action) {
  switch (action.type) {
    case 'WATCHLIST_LOADING':
      return { ...state, status: 'loading', error: null };
    case 'WATCHLIST_SET':
      return { ...state, items: action.payload, status: 'ready' };
    case 'WATCHLIST_ERROR':
      return { ...state, status: 'error', error: action.payload };
    case 'WATCHLIST_ADD_ITEM':
      // FlixFusion: guard against duplicates client-side too, even though
      // the server already guarantees it atomically (Step 7) — this
      // avoids a visible flicker of a duplicate card before any network
      // round trip even completes.
      if (state.items.some((m) => m.id === action.payload.id)) return state;
      return { ...state, items: [action.payload, ...state.items] };
    case 'WATCHLIST_REMOVE_ITEM':
      return { ...state, items: state.items.filter((m) => m.id !== action.payload) };
    default:
      return state;
  }
}

export function WatchlistProvider({ children }) {
  const { activeProfileId } = useProfiles();
  const [state, dispatch] = useReducer(watchlistReducer, initialState);

  useEffect(() => {
    if (!activeProfileId) return;

    (async () => {
      dispatch({ type: 'WATCHLIST_LOADING' });
      try {
        const data = await watchlistService.fetchWatchlist(activeProfileId);
        dispatch({ type: 'WATCHLIST_SET', payload: data.watchlist });
      } catch (error) {
        dispatch({ type: 'WATCHLIST_ERROR', payload: error.message });
      }
    })();
  }, [activeProfileId]);

  // FlixFusion: optimistic update — the card appears in "My List"
  // instantly, then the real network request fires. If it fails, we roll
  // back by re-removing the item and surfacing the error (handled by the
  // caller via a toast, wired in Step 15).
  const addToWatchlist = useCallback(
    async (movie) => {
      dispatch({ type: 'WATCHLIST_ADD_ITEM', payload: movie });
      try {
        await watchlistService.addToWatchlist(activeProfileId, movie.id);
      } catch (error) {
        dispatch({ type: 'WATCHLIST_REMOVE_ITEM', payload: movie.id });
        throw error;
      }
    },
    [activeProfileId]
  );

  const removeFromWatchlist = useCallback(
    async (tmdbId) => {
      const previousItem = state.items.find((m) => m.id === tmdbId);
      dispatch({ type: 'WATCHLIST_REMOVE_ITEM', payload: tmdbId });
      try {
        await watchlistService.removeFromWatchlist(activeProfileId, tmdbId);
      } catch (error) {
        if (previousItem) dispatch({ type: 'WATCHLIST_ADD_ITEM', payload: previousItem });
        throw error;
      }
    },
    [activeProfileId, state.items]
  );

  const isInWatchlist = useCallback(
    (tmdbId) => state.items.some((m) => m.id === tmdbId),
    [state.items]
  );

  return (
    <WatchlistContext.Provider
      value={{ ...state, addToWatchlist, removeFromWatchlist, isInWatchlist }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error('useWatchlist must be used within a WatchlistProvider');
  return ctx;
}
