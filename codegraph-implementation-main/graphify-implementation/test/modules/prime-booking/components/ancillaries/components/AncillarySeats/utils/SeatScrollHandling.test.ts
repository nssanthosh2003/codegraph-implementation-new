import React from 'react'
import { act, renderHook } from '@testing-library/react'
import { useScrollHandling } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatScrollHandling'

describe('useScrollHandling', () => {
  it('returns defaults when dimensions are missing', () => {
    const ref = { current: null } as React.RefObject<HTMLDivElement>
    const { result } = renderHook(() => useScrollHandling({ seatContainerRef: ref }))

    expect(result.current.currentVisibleRow).toBe(1)
    expect(result.current.visibleRowRange).toEqual({ startRow: 1, endRow: 1 })
  })

  it('calculates visible rows and updates on scroll', () => {
    const listeners: Record<string, () => void> = {}
    const container = {
      scrollTop: 0,
      clientHeight: 320,
      addEventListener: jest.fn((event: string, cb: () => void) => {
        listeners[event] = cb
      }),
      removeEventListener: jest.fn(),
    } as unknown as HTMLDivElement

    const ref = { current: container } as React.RefObject<HTMLDivElement>
    const dimensions = { length: 30, width: 6 }
    const seats = [{ coordinates: { x: 3, y: 1 } }, { coordinates: { x: 5, y: 1 } }]
    const facilities = [{ coordinates: { x: 4, y: 2 } }]

    const { result } = renderHook(() =>
      useScrollHandling({
        dimensions,
        Seats: seats,
        Facilities: facilities,
        seatContainerRef: ref,
      }),
    )

    expect(container.addEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })

    act(() => {
      ;(container as any).scrollTop = 160
      listeners.scroll()
    })

    expect(result.current.currentVisibleRow).toBeGreaterThanOrEqual(1)
    expect(result.current.visibleRowRange.startRow).toBeGreaterThanOrEqual(1)
  })

  it('moves from facility-only row to nearest row that has a seat', () => {
    const listeners: Record<string, () => void> = {}
    const container = {
      scrollTop: 128,
      clientHeight: 320,
      addEventListener: jest.fn((event: string, cb: () => void) => {
        listeners[event] = cb
      }),
      removeEventListener: jest.fn(),
    } as unknown as HTMLDivElement

    const ref = { current: container } as React.RefObject<HTMLDivElement>
    const dimensions = { length: 20, width: 6 }
    const seats = [{ coordinates: { x: 8, y: 1 } }]
    const facilities = [{ coordinates: { x: 6, y: 1 } }]

    const { result } = renderHook(() =>
      useScrollHandling({
        dimensions,
        Seats: seats,
        Facilities: facilities,
        seatContainerRef: ref,
      }),
    )

    act(() => {
      listeners.scroll()
    })

    expect(result.current.currentVisibleRow).toBe(8)
  })

  it('removes scroll listener on unmount', () => {
    const listeners: Record<string, () => void> = {}
    const container = {
      scrollTop: 0,
      clientHeight: 200,
      addEventListener: jest.fn((event: string, cb: () => void) => {
        listeners[event] = cb
      }),
      removeEventListener: jest.fn(),
    } as unknown as HTMLDivElement

    const ref = { current: container } as React.RefObject<HTMLDivElement>
    const dimensions = { length: 10, width: 4 }
    const seats = [{ coordinates: { x: 2, y: 1 } }]
    const facilities: any[] = []

    const { unmount } = renderHook(() =>
      useScrollHandling({
        dimensions,
        Seats: seats,
        Facilities: facilities,
        seatContainerRef: ref,
      }),
    )

    unmount()
    expect(container.removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function))
  })
})
