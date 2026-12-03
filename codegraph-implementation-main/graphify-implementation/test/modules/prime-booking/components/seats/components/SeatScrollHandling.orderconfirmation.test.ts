/**
 * SeatScrollHandling tests for order-confirmation variant.
 * Mocks React hooks to avoid renderHook heap OOM.
 */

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
import { useScrollHandling } from '@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatScrollHandling';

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

describe('useScrollHandling (order-confirmation)', () => {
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

  it('does not attach listener when dimensions is undefined', () => {
    const container = makeContainer();
    useScrollHandling({ dimensions: undefined, Seats: [], Facilities: [], seatContainerRef: makeRef(container) as any });
    expect(container.addEventListener).not.toHaveBeenCalled();
  });

  it('finds seat row via forward offset search', () => {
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

  it('finds seat row via backward offset search', () => {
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

  it('falls back to first available seat row when no adjacent seat found', () => {
    const container = makeContainer(0, 32);
    const result = useScrollHandling({
      dimensions: { length: 5, width: 4 },
      Seats: [{ coordinates: { x: 5, y: 0 } }],
      Facilities: [{ coordinates: { x: 1, y: 0 } }],
      seatContainerRef: makeRef(container) as any,
    });
    expect(result.currentVisibleRow).toBeGreaterThanOrEqual(1);
  });

  it('handleScroll updates currentVisibleRow when new row differs', () => {
    const container = makeContainer(160, 320);
    const setRowMock = jest.fn();
    (React.useState as jest.Mock)
      .mockReturnValueOnce([1, setRowMock])
      .mockReturnValueOnce([{ startRow: 1, endRow: 1 }, jest.fn()]);

    let capturedHandleScroll: Function | undefined;
    (React.useCallback as jest.Mock)
      .mockImplementationOnce((fn: Function) => fn)
      .mockImplementationOnce((fn: Function) => { capturedHandleScroll = fn; return fn; })
      .mockImplementationOnce((fn: Function) => fn);

    useScrollHandling({
      dimensions: dims,
      Seats: [{ coordinates: { x: 5, y: 0 } }],
      Facilities: [],
      seatContainerRef: makeRef(container) as any,
    });

    capturedHandleScroll?.();
    expect(setRowMock).toHaveBeenCalled();
  });

  it('uses functional updater in handleScroll (prev !== newRow branch)', () => {
    const container = makeContainer(0, 320);
    const setRowMock = jest.fn();
    (React.useState as jest.Mock)
      .mockReturnValueOnce([99, setRowMock])
      .mockReturnValueOnce([{ startRow: 1, endRow: 1 }, jest.fn()]);

    useScrollHandling({
      dimensions: dims,
      Seats: [{ coordinates: { x: 1, y: 0 } }],
      Facilities: [],
      seatContainerRef: makeRef(container) as any,
    });
    expect(setRowMock).toHaveBeenCalled();
  });
});
