import { renderHook } from '@testing-library/react'
import { useSeatFlightSegments } from '@/modules/prime-booking/components/ancillaries/hooks/useSeatFlightSegments'

describe('useSeatFlightSegments', () => {
  it('returns an empty array when no segments are provided', () => {
    const { result } = renderHook(() => useSeatFlightSegments({}))

    expect(result.current).toEqual([])
  })

  it('preserves existing labels and derives missing ones from origin and destination', () => {
    const { result } = renderHook(() =>
      useSeatFlightSegments({
        segments: [
          { flightId: 'F1', origin: 'NYC', destination: 'LAX', label: 'Custom Label' },
          { flightId: 'F2', origin: 'LAX', destination: 'SFO', label: '' },
        ] as any,
      }),
    )

    expect(result.current).toEqual([
      expect.objectContaining({ flightId: 'F1', label: 'Custom Label' }),
      expect.objectContaining({ flightId: 'F2', label: 'LAX-SFO' }),
    ])
  })
})