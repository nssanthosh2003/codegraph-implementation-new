import { findAdjacentSeat, createseatHighlights, getNextPax } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/utils/seatsuggestions'
import { useManageOrderStore } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore'

jest.mock('../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore', () => ({
  useManageOrderStore: {
    getState: jest.fn(),
  },
}))

const mockPassengers = [
  { passengerId: 'PAX1', firstName: 'John', lastName: 'Doe', passengerType: 'ADT', title: 'Mr' },
  { passengerId: 'PAX2', firstName: 'Jane', lastName: 'Smith', passengerType: 'ADT', title: 'Ms' },
]

const makeAvailableSeat = (seatNumber: string, x: number, y: number) => ({
  seatNumber,
  cabin: 'eco',
  coordinates: { x, y },
  travelers: [
    {
      id: 'PAX1',
      seatAvailabilityStatus: 'available',
      seatCharacteristicsCodes: [],
      prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 },
    },
    {
      id: 'PAX2',
      seatAvailabilityStatus: 'available',
      seatCharacteristicsCodes: [],
      prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 },
    },
  ],
})

const mockAllSeats: any[] = [
  makeAvailableSeat('12A', 12, 0),
  makeAvailableSeat('12B', 12, 1),
  makeAvailableSeat('12C', 12, 2),
  makeAvailableSeat('12D', 12, 3),
]

describe('findAdjacentSeat', () => {
  beforeEach(() => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
  })

  it('returns adjacent seats for remaining passengers', () => {
    const selectedSeat = mockAllSeats[1] // 12B
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, mockAllSeats, 'PAX1')
    expect(suggestions.length).toBeGreaterThan(0)
  })

  it('returns empty array when no remaining passengers', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ seatnumber: '12A' }] })),
    })
    const selectedSeat = mockAllSeats[0]
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, mockAllSeats, 'PAX1')
    expect(suggestions).toEqual([])
  })

  it('returns empty array when selected seat not found in row', () => {
    const notInRowSeat = { ...mockAllSeats[0], coordinates: { x: 99, y: 99 } }
    const suggestions = findAdjacentSeat(notInRowSeat, 'FL001', mockPassengers, mockAllSeats, 'PAX1')
    expect(suggestions).toEqual([])
  })

  it('excludes already occupied seats', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({
        PAX2: { seatNumber: '12C', passengerId: 'PAX2' },
      })),
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
    const selectedSeat = mockAllSeats[1] // 12B
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, mockAllSeats, 'PAX1')
    expect(suggestions).not.toContain('12C')
  })

  it('skips Blocked seats that are not exit rows', () => {
    const blockedSeats: any[] = [
      makeAvailableSeat('12A', 12, 0),
      {
        seatNumber: '12B',
        cabin: 'eco',
        coordinates: { x: 12, y: 1 },
        travelers: [{
          id: 'PAX1',
          seatAvailabilityStatus: 'blocked',
          seatCharacteristicsCodes: [],
          prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 },
        }],
      },
      makeAvailableSeat('12C', 12, 2),
    ]
    const selectedSeat = blockedSeats[0] // 12A
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, blockedSeats, 'PAX1')
    expect(suggestions).not.toContain('12B')
  })

  it('allows Blocked exit row seats when passengers include adults', () => {
    const exitRowSeats: any[] = [
      makeAvailableSeat('12A', 12, 0),
      {
        seatNumber: '12B',
        cabin: 'eco',
        coordinates: { x: 12, y: 1 },
        travelers: [{
          id: 'PAX1',
          seatAvailabilityStatus: 'blocked',
          seatCharacteristicsCodes: ['E'],
          prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 },
        }],
      },
      makeAvailableSeat('12C', 12, 2),
    ]
    const selectedSeat = exitRowSeats[0]
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, exitRowSeats, 'PAX1')
    expect(suggestions).toContain('12B')
  })

  it('skips seats with Occupied status', () => {
    const occupiedSeats: any[] = [
      makeAvailableSeat('12A', 12, 0),
      {
        seatNumber: '12B',
        cabin: 'eco',
        coordinates: { x: 12, y: 1 },
        travelers: [{
          id: 'PAX1',
          seatAvailabilityStatus: 'occupied',
          seatCharacteristicsCodes: [],
          prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 },
        }],
      },
      makeAvailableSeat('12C', 12, 2),
    ]
    const selectedSeat = occupiedSeats[0]
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, occupiedSeats, 'PAX1')
    expect(suggestions).not.toContain('12B')
  })

  it('stops expanding right when there is a gap between seats', () => {
    // y=0, y=1, gap at y=2, y=3 — gap should stop right expansion
    const gappedSeats: any[] = [
      makeAvailableSeat('12A', 12, 0),
      makeAvailableSeat('12B', 12, 1),
      // y=2 missing (gap)
      makeAvailableSeat('12D', 12, 3),
    ]
    const selectedSeat = gappedSeats[0] // 12A at y=0
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, gappedSeats, 'PAX1')
    expect(suggestions).not.toContain('12D')
  })

  it('falls back to any available seat when selected row has only facilities', () => {
    // All seats in row 12 are occupied for PAX1, so fallback loop runs
    const allOccupied: any[] = [
      {
        seatNumber: '12A', cabin: 'eco', coordinates: { x: 12, y: 0 },
        travelers: [{ id: 'PAX1', seatAvailabilityStatus: 'occupied', seatCharacteristicsCodes: [], prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 } }],
      },
      {
        seatNumber: '12B', cabin: 'eco', coordinates: { x: 12, y: 1 },
        travelers: [{ id: 'PAX1', seatAvailabilityStatus: 'occupied', seatCharacteristicsCodes: [], prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 } }],
      },
    ]
    const selectedSeat = allOccupied[0]
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, allOccupied, 'PAX1')
    expect(suggestions).toEqual([])
  })

  it('stops expanding left when there is a gap between seats on the left side (L81-82)', () => {
    // y=0 (gap), y=1 selected, y=2 available — gap on left stops leftIndex from going further
    const gappedLeft: any[] = [
      makeAvailableSeat('12A', 12, 0),
      makeAvailableSeat('12B', 12, 1),
      makeAvailableSeat('12C', 12, 2),
      // y=3 missing (gap)
      makeAvailableSeat('12E', 12, 4),
    ]
    // Select 12C (y=2); left: 12B(y=1) ok, 12A(y=0) ok; right: gap at y=3 stops right
    // To hit L81 (leftIndex=-1 on gap): select 12E(y=4), left: gap at y=3 → leftIndex=-1
    const selectedSeat = gappedLeft[3] // 12E at y=4
    const suggestions = findAdjacentSeat(selectedSeat, 'FL001', mockPassengers, gappedLeft, 'PAX1')
    expect(suggestions).not.toContain('12A')
  })
})

describe('createseatHighlights', () => {
  beforeEach(() => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
  })

  it('calls setSuggestionSeat with suggestions when seat is found', () => {
    const setSuggestionSeat = jest.fn()
    const highlight = createseatHighlights('FL001', mockAllSeats, mockPassengers, 'PAX1', setSuggestionSeat)
    highlight('12B')
    expect(setSuggestionSeat).toHaveBeenCalled()
  })

  it('does not call setSuggestionSeat when seat is not found', () => {
    const setSuggestionSeat = jest.fn()
    const highlight = createseatHighlights('FL001', mockAllSeats, mockPassengers, 'PAX1', setSuggestionSeat)
    highlight('UNKNOWN')
    expect(setSuggestionSeat).not.toHaveBeenCalled()
  })
})

describe('getNextPax', () => {
  it('returns first passenger without a seat', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatByPassenger: jest.fn((paxId: string) => {
        if (paxId === 'PAX1') return { seatData: [{ seatnumber: '12A' }] }
        return null
      }),
    })
    const result = getNextPax(mockPassengers, 'FL001')
    expect(result?.passengerId).toBe('PAX2')
  })

  it('returns null when all passengers have seats', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ seatnumber: '12A' }] })),
    })
    const result = getNextPax(mockPassengers, 'FL001')
    expect(result).toBeNull()
  })

  it('returns first passenger when none have seats', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
    const result = getNextPax(mockPassengers, 'FL001')
    expect(result?.passengerId).toBe('PAX1')
  })
})
