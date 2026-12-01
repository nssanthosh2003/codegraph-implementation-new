import {
  createseatHighlights,
  findAdjacentSeat,
  getNextPax,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion'
import { UsePassengerTabList } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/PassengerTabStore'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/PassengerTabStore', () => ({
  UsePassengerTabList: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(),
  },
}))

const seats = [
  { seatNumber: '1A', coordinates: { x: 1, y: 0 }, travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }] },
  { seatNumber: '1B', coordinates: { x: 1, y: 1 }, travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }] },
  { seatNumber: '1C', coordinates: { x: 1, y: 2 }, travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }] },
] as any

const passengers = [
  { id: 'P1', passengertype: 'ADT' },
  { id: 'P2', passengertype: 'ADT' },
] as any

describe('seatSuggesstion', () => {
  beforeEach(() => {
    ;(UsePassengerTabList.getState as jest.Mock).mockReturnValue({ Activepassenger: 'P1' })
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ P1: { seatNumber: '1A' } })),
      getSelectedSeatByPassenger: jest.fn((id: string) => (id === 'P1' ? { seat: '1A' } : null)),
    })
  })

  it('returns adjacent available seats for remaining passengers', () => {
    const result = findAdjacentSeat(seats[0], 'F1', passengers, seats)

    expect(result).toContain('1B')
  })

  it('returns empty suggestions for unknown selected seat position', () => {
    const result = findAdjacentSeat({ seatNumber: '9Z', coordinates: { x: 9, y: 9 }, travelers: [] } as any, 'F1', passengers, seats)

    expect(result).toEqual([])
  })

  it('creates highlight callback and updates suggestion state', () => {
    const setSuggestionSeat = jest.fn()
    const highlight = createseatHighlights('F1', seats, passengers, setSuggestionSeat)

    highlight('1A')

    expect(setSuggestionSeat).toHaveBeenCalled()
  })

  it('returns next passenger without a seat', () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatByPassenger: jest.fn((id: string) => (id === 'P1' ? { seat: '1A' } : null)),
    })

    const next = getNextPax(passengers, 'F1')

    expect(next).toEqual(passengers[1])
  })

  it('returns null when all passengers already have seats', () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatByPassenger: jest.fn(() => ({ seat: 'X' })),
    })

    expect(getNextPax(passengers, 'F1')).toBeNull()
  })

  it('returns empty array when no remaining passengers require seats', () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ P1: { seatNumber: '1A' }, P2: { seatNumber: '1B' } })),
      getSelectedSeatByPassenger: jest.fn(() => ({ seat: 'X' })),
    })

    const result = findAdjacentSeat(seats[0], 'F1', passengers, seats)

    expect(result).toEqual([])
  })

  it('does not suggest occupied, blocked, or already-assigned seats', () => {
    const blockedAndOccupiedSeats = [
      {
        seatNumber: '1A',
        coordinates: { x: 1, y: 0 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }],
      },
      {
        seatNumber: '1B',
        coordinates: { x: 1, y: 1 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'occupied', seatCharacteristicsCodes: [] }],
      },
      {
        seatNumber: '1C',
        coordinates: { x: 1, y: 2 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'blocked', seatCharacteristicsCodes: [] }],
      },
      {
        seatNumber: '1D',
        coordinates: { x: 1, y: 3 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }],
      },
    ] as any

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ P1: { seatNumber: '1A' }, P3: { seatNumber: '1D' } })),
      getSelectedSeatByPassenger: jest.fn((id: string) => (id === 'P1' ? { seat: '1A' } : null)),
    })

    const result = findAdjacentSeat(blockedAndOccupiedSeats[0], 'F1', passengers, blockedAndOccupiedSeats)

    expect(result).toEqual([])
  })

  it('allows blocked exit-row seat suggestion when an adult exists', () => {
    const exitRowSeats = [
      {
        seatNumber: '1A',
        coordinates: { x: 1, y: 0 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }],
      },
      {
        seatNumber: '1B',
        coordinates: { x: 1, y: 1 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'blocked', seatCharacteristicsCodes: ['E'] }],
      },
    ] as any

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ P1: { seatNumber: '1A' } })),
      getSelectedSeatByPassenger: jest.fn((id: string) => (id === 'P1' ? { seat: '1A' } : null)),
    })

    const result = findAdjacentSeat(exitRowSeats[0], 'F1', passengers, exitRowSeats)

    expect(result).toEqual(['1B'])
  })

  it('stops right scan when a gap is detected in between seats', () => {
    const seatsWithGap = [
      {
        seatNumber: '1A',
        coordinates: { x: 1, y: 0 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }],
      },
      {
        seatNumber: '1C',
        coordinates: { x: 1, y: 2 },
        travelers: [{ id: 'P1', seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: [] }],
      },
    ] as any

    const result = findAdjacentSeat(seatsWithGap[0], 'F1', passengers, seatsWithGap)

    expect(result).toEqual([])
  })

  it('highlight callback is a no-op when selected seat id is not found', () => {
    const setSuggestionSeat = jest.fn()
    const highlight = createseatHighlights('F1', seats, passengers, setSuggestionSeat)

    highlight('9Z')

    expect(setSuggestionSeat).not.toHaveBeenCalled()
  })
})
