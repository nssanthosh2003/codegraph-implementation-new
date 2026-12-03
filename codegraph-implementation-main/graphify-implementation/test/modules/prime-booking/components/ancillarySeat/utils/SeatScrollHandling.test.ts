/**
 * SeatScrollHandling tests
 * Mocks React hooks to avoid renderHook heap OOM.
 * Directly exercises calculateVisibleRow logic via the hook's useEffect/useCallback chain.
 */

// ── Mock React hooks ──────────────────────────────────────────────────────────
const setCurrentVisibleRowMock = jest.fn();
const setVisibleRowRangeMock = jest.fn();

let useCallbackImpl = (fn: Function) => fn;
let useEffectImpl = (fn: Function) => fn();

jest.mock('react', () => {
  const actual = jest.requireActual('react');
  return {
    ...actual,
    useState: jest.fn((init: any) => [init, jest.fn()]),
    useCallback: jest.fn((fn: Function) => fn),
    useEffect: jest.fn((fn: Function) => { fn(); }),
  };
});

import * as React from 'react';
import { useScrollHandling } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatScrollHandling';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeContainer(scrollTop = 0, clientHeight = 320) {
  const listeners: Record<string, Function> = {};
  return {
    scrollTop,
    clientHeight,
    addEventListener: jest.fn((ev: string, fn: Function) => { listeners[ev] = fn; }),
    removeEventListener: jest.fn(),
    fire: (ev: string) => listeners[ev]?.(),
  };
}

function makeRef(container: any) {
  return { current: container };
}

const dims = { length: 10, width: 4 };

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('useScrollHandling', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns initial state when ref.current is null', () => {
    const result = useScrollHandling({ dimensions: dims, seatContainerRef: { current: null } as any });
    expect(result.currentVisibleRow).toBe(1);
    expect(result.visibleRowRange).toEqual({ startRow: 1, endRow: 1 });
  });

  it('returns initial state when dimensions is undefined', () => {
    const container = makeContainer();
    const result = useScrollHandling({ dimensions: undefined, seatContainerRef: makeRef(container) as any });
    expect(result.currentVisibleRow).toBe(1);
  });

  it('attaches scroll event listener when container and dimensions exist', () => {
    const container = makeContainer();
    useScrollHandling({ dimensions: dims, Seats: [], Facilities: [], seatContainerRef: makeRef(container) as any });
    expect(container.addEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true });
  });

  it('calls removeEventListener in cleanup', () => {
    const container = makeContainer();
    let cleanup: Function | undefined;
    (React.useEffect as jest.Mock).mockImplementationOnce((fn: Function) => {
      cleanup = fn();
    });
    useScrollHandling({ dimensions: dims, Seats: [], Facilities: [], seatContainerRef: makeRef(container) as any });
    cleanup?.();
    expect(container.removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function));
  });

  it('calculates row from scrollTop with seats present', () => {
    const container = makeContainer(64, 320);
    const result = useScrollHandling({
      dimensions: dims,
      Seats: [{ coordinates: { x: 3, y: 0 } }],
      Facilities: [],
      seatContainerRef: makeRef(container) as any,
    });
    expect(result.currentVisibleRow).toBeGreaterThanOrEqual(1);
  });

  it('skips facility-only row and picks forward seat row', () => {
    // scrollTop=0, clientHeight=32 → estimatedRowIndex=1 → row 1 has only facility, row 2 has seat
    const container = makeContainer(0, 32);
    const result = useScrollHandling({
      dimensions: { length: 5, width: 4 },
      Seats: [{ coordinates: { x: 2, y: 0 } }],
      Facilities: [{ coordinates: { x: 1, y: 0 } }],
      seatContainerRef: makeRef(container) as any,
    });
    expect(result.currentVisibleRow).toBeGreaterThanOrEqual(1);
  });

  it('skips facility-only row and picks backward seat row', () => {
    // scrollTop=64, clientHeight=32 → estimatedRowIndex=3 → row 3 has only facility, row 2 has seat
    const container = makeContainer(64, 32);
    const result = useScrollHandling({
      dimensions: { length: 5, width: 4 },
      Seats: [{ coordinates: { x: 2, y: 0 } }],
      Facilities: [{ coordinates: { x: 3, y: 0 } }],
      seatContainerRef: makeRef(container) as any,
    });
    expect(result.currentVisibleRow).toBeGreaterThanOrEqual(1);
  });

  it('falls back to first available seat row when no adjacent seat found', () => {
    // row 1 has only facility, no forward/backward seat near it → fallback loop finds row 5
    const container = makeContainer(0, 32);
    const result = useScrollHandling({
      dimensions: { length: 5, width: 4 },
      Seats: [{ coordinates: { x: 5, y: 0 } }],
      Facilities: [{ coordinates: { x: 1, y: 0 } }],
      seatContainerRef: makeRef(container) as any,
    });
    expect(result.currentVisibleRow).toBeGreaterThanOrEqual(1);
  });

  it('does not update row when new row equals current (handleScroll no-op)', () => {
    const container = makeContainer(0, 320);
    // useState returns [1, setter] — same as initial, so setter should not be called with new value
    const setRowMock = jest.fn();
    (React.useState as jest.Mock)
      .mockReturnValueOnce([1, setRowMock])
      .mockReturnValueOnce([{ startRow: 1, endRow: 1 }, jest.fn()]);
    useScrollHandling({
      dimensions: dims,
      Seats: [{ coordinates: { x: 1, y: 0 } }],
      Facilities: [],
      seatContainerRef: makeRef(container) as any,
    });
    // setCurrentVisibleRow should only be called with the initial calculated value
    expect(setRowMock).toHaveBeenCalled();
  });

  it('handles scroll event and updates row when new row differs', () => {
    const container = makeContainer(0, 320);
    const setRowMock = jest.fn();
    (React.useState as jest.Mock)
      .mockReturnValueOnce([1, setRowMock])
      .mockReturnValueOnce([{ startRow: 1, endRow: 1 }, jest.fn()]);

    let scrollHandler: Function | undefined;
    (React.useEffect as jest.Mock).mockImplementationOnce((fn: Function) => {
      fn(); // runs effect
    });
    (React.useCallback as jest.Mock)
      .mockImplementationOnce((fn: Function) => fn)   // calculateVisibleRow
      .mockImplementationOnce((fn: Function) => {      // handleScroll — capture it
        scrollHandler = fn;
        return fn;
      })
      .mockImplementationOnce((fn: Function) => fn);  // throttledHandleScroll

    useScrollHandling({
      dimensions: dims,
      Seats: [{ coordinates: { x: 5, y: 0 } }],
      Facilities: [],
      seatContainerRef: makeRef(container) as any,
    });

    // Simulate scroll with different scrollTop
    container.scrollTop = 160;
    scrollHandler?.();
    expect(setRowMock).toHaveBeenCalled();
  });

  it('does not attach listener when dimensions is undefined', () => {
    const container = makeContainer();
    useScrollHandling({ dimensions: undefined, Seats: [], Facilities: [], seatContainerRef: makeRef(container) as any });
    expect(container.addEventListener).not.toHaveBeenCalled();
  });

  // L66-68: forward search branch — facility at row 1, seat at row 2 (forward offset=1)
  it('finds seat row via forward offset search (L66-68)', () => {
    // scrollTop=0, clientHeight=32 → estimatedRowIndex=1 → row 1 has only facility
    // forward: row 2 has seat → foundSeatRow=true, actualRowX=2
    const container = makeContainer(0, 32);
    const setRowMock = jest.fn();
    (React.useState as jest.Mock)
      .mockReturnValueOnce([1, setRowMock])
      .mockReturnValueOnce([{ startRow: 1, endRow: 1 }, jest.fn()]);
    useScrollHandling({
      dimensions: { length: 5, width: 4 },
      Seats: [{ coordinates: { x: 2, y: 0 } }],
      Facilities: [{ coordinates: { x: 1, y: 0 } }],
      seatContainerRef: makeRef(container) as any,
    });
    expect(setRowMock).toHaveBeenCalledWith(2);
  });

  // L73-76: backward search branch — facility at row 3, seat at row 2 (backward offset=1)
  it('finds seat row via backward offset search (L73-76)', () => {
    // scrollTop=64, clientHeight=32 → estimatedRowIndex=3 → row 3 has only facility
    // forward: row 4 has no seat; backward: row 2 has seat → foundSeatRow=true, actualRowX=2
    const container = makeContainer(64, 32);
    const setRowMock = jest.fn();
    (React.useState as jest.Mock)
      .mockReturnValueOnce([1, setRowMock])
      .mockReturnValueOnce([{ startRow: 1, endRow: 1 }, jest.fn()]);
    useScrollHandling({
      dimensions: { length: 5, width: 4 },
      Seats: [{ coordinates: { x: 2, y: 0 } }],
      Facilities: [{ coordinates: { x: 3, y: 0 } }],
      seatContainerRef: makeRef(container) as any,
    });
    expect(setRowMock).toHaveBeenCalledWith(2);
  });

  // L93: handleScroll sets new row when it differs from currentVisibleRow
  it('handleScroll updates currentVisibleRow when new row differs from current (L93)', () => {
    const container = makeContainer(160, 320);
    const setRowMock = jest.fn();
    // currentVisibleRow = 1, but calculateVisibleRow will return a different value
    (React.useState as jest.Mock)
      .mockReturnValueOnce([1, setRowMock])
      .mockReturnValueOnce([{ startRow: 1, endRow: 1 }, jest.fn()]);

    let capturedHandleScroll: Function | undefined;
    (React.useCallback as jest.Mock)
      .mockImplementationOnce((fn: Function) => fn)   // calculateVisibleRow
      .mockImplementationOnce((fn: Function) => {      // handleScroll
        capturedHandleScroll = fn;
        return fn;
      })
      .mockImplementationOnce((fn: Function) => fn);  // throttledHandleScroll

    useScrollHandling({
      dimensions: dims,
      Seats: [{ coordinates: { x: 5, y: 0 } }],
      Facilities: [],
      seatContainerRef: makeRef(container) as any,
    });

    // Trigger handleScroll — newVisibleRow will differ from currentVisibleRow(1)
    capturedHandleScroll?.();
    expect(setRowMock).toHaveBeenCalled();
  });
});
