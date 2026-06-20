import { useEffect, useState } from 'react';

// FlixFusion: powers debounced search. Without this, every keystroke in
// the search box would fire a fresh API call — typing "batman" would
// trigger 6 separate TMDB-proxied requests instead of 1, wasting backend
// rate-limit budget and flooding the UI with out-of-order responses.
function useDebounce(value, delayMs = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // FlixFusion: cleanup cancels the PREVIOUS timer on every new
    // keystroke — this is what actually creates the debounce effect, not
    // the setTimeout alone.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export default useDebounce;
