import { act, renderHook } from '@testing-library/react';

import { useBottlesSold } from '../../src/hooks/useBottlesSold';

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('useBottlesSold', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('adds a bottle every 20 to 30 s and keeps the count between pages', () => {
    const first = renderHook(() => useBottlesSold());
    const start = first.result.current;
    expect(start).toBeGreaterThan(100);

    advance(19_000);
    expect(first.result.current).toBe(start);
    advance(11_000);
    expect(first.result.current).toBe(start + 1);

    first.unmount();
    const second = renderHook(() => useBottlesSold());
    expect(second.result.current).toBe(start + 1);
    second.unmount();
  });
});
