import { describe, test, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useDebounce from '../useDebounce.js';

// FlixFusion: a pure hook test — no Context, no DOM rendering of real
// components needed. renderHook lets us test the hook's behavior
// directly, which is exactly the kind of fast, isolated unit test that
// should make up the bulk of a real test suite.
describe('useDebounce', () => {
  test('returns the initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300));
    expect(result.current).toBe('hello');
  });

  test('does not update until the delay has passed', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'ab' });
    // FlixFusion: still 'a' here — not enough fake time has passed yet.
    expect(result.current).toBe('a');

    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe('ab');

    vi.useRealTimers();
  });

  test('resets the timer on rapid successive changes (the actual debounce behavior)', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'b' },
    });

    rerender({ value: 'ba' });
    act(() => vi.advanceTimersByTime(200)); // not enough time yet
    rerender({ value: 'bat' }); // new keystroke resets the clock

    act(() => vi.advanceTimersByTime(200));
    // FlixFusion: only 200ms since the LAST change — still hasn't fired.
    expect(result.current).toBe('b');

    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe('bat');

    vi.useRealTimers();
  });
});
