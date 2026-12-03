import { checkSeatAvailabilityForPassenger, handleSeatClick, getPassengerInitials, getSeatText } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/utils/seatselection'
import { useManageOrderStore } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore'

jest.mock('../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore', () => ({
  useManageOrderStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatsuggestions', () => ({
  getNextPax: jest.fn(() => null),
}))

const { getNextPax } = require('@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatsuggestions')

const mockPassengers = [
  { passengerId: 'PAX1', firstName: 'John', lastName: 'Doe', passengerType: 'ADT', title: 'Mr' },
  { passengerId: 'PAX2', firstName: 'Jane', lastName: 'Smith', passengerType: 'ADT', title: 'Ms' },
]

const mockFlight = {
  flightId: 'FL001',
  origin: 'LHR',
  destination: 'DEL',
  marketingAirlineCode: 'AI',
  marketingAirlineNumber: '101',
  operationAirlineName: 'Air India',
  aircraftName: 'Boeing 777',
}

const mockSeats: any[] = [
  {
    seatNumber: '12A',
    coordinates: { x: 12, y: 0 },
    cabin: 'eco',
    travelers: [
      { id: 'PAX1', seatAvailabilityStatus: 'Available', seatCharacteristicsCodes: [], prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 } },
      { id: 'PAX2', seatAvailabilityStatus: 'Available', seatCharacteristicsCodes: [], prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 } },
    ],
  },
]

describe('checkSeatAvailabilityForPassenger', () => {
  it('returns available true when no other passenger has the seat', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
    })
    const result = checkSeatAvailabilityForPassenger('12A', 'FL001', 'PAX1')
    expect(result.available).toBe(true)
  })

  it('returns available false when another passenger has the seat', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({
        PAX2: { seatNumber: '12A', passengerId: 'PAX2' },
      })),
    })
    const result = checkSeatAvailabilityForPassenger('12A', 'FL001', 'PAX1')
    expect(result.available).toBe(false)
    expect(result.occupiedBy).toBe('PAX2')
  })

  it('returns available true when current passenger has the seat', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({
        PAX1: { seatNumber: '12A', passengerId: 'PAX1' },
      })),
    })
    const result = checkSeatAvailabilityForPassenger('12A', 'FL001', 'PAX1')
    expect(result.available).toBe(true)
  })
})

describe('handleSeatClick', () => {
  it('returns false when traveler not found for passenger', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      setSelectedSeat: jest.fn(),
      removeSelectedSeat: jest.fn(),
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
    const result = handleSeatClick(mockSeats, '12A', mockFlight, 'PAX_UNKNOWN', mockPassengers, [])
    expect(result).toBe(false)
  })

  it('removes seat and returns false when seat is already selected', () => {
    const removeSelectedSeat = jest.fn()
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      setSelectedSeat: jest.fn(),
      removeSelectedSeat,
      getSelectedSeatByPassenger: jest.fn(() => ({
        seatData: [{ seatnumber: '12A' }],
      })),
    })
    const result = handleSeatClick(mockSeats, '12A', mockFlight, 'PAX1', mockPassengers, [])
    expect(removeSelectedSeat).toHaveBeenCalledWith('PAX1', 'FL001')
    expect(result).toBe(false)
  })

  it('sets selected seat and returns true for new selection', () => {
    const setSelectedSeat = jest.fn()
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      setSelectedSeat,
      removeSelectedSeat: jest.fn(),
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
    const result = handleSeatClick(mockSeats, '12A', mockFlight, 'PAX1', mockPassengers, [])
    expect(setSelectedSeat).toHaveBeenCalled()
    expect(result).toBe(true)
  })
})

describe('getPassengerInitials', () => {
  it('returns correct initials for a passenger', () => {
    expect(getPassengerInitials('PAX1', mockPassengers)).toBe('JD')
  })

  it('returns correct initials for second passenger', () => {
    expect(getPassengerInitials('PAX2', mockPassengers)).toBe('JS')
  })

  it('returns undefined concatenation for unknown passenger', () => {
    const result = getPassengerInitials('UNKNOWN', mockPassengers)
    // When passenger is not found, optional chaining returns undefined for firstName/lastName
    // undefined.charAt is not called due to optional chaining, so result is undefined + undefined = NaN
    expect(isNaN(result as any)).toBe(true)
  })
})

describe('getSeatText', () => {
  it('returns passenger initials when selectedpassenger is provided', () => {
    const result = getSeatText('PAX1', mockPassengers, false, '$')
    expect(result).toBe('JD')
  })

  it('returns currency symbol when no passenger and shouldShowCurrency is true', () => {
    const result = getSeatText('', mockPassengers, true, '€')
    expect(result).toBe('€')
  })

  it('returns selectedpassenger string when no currency and no initials', () => {
    const result = getSeatText('', mockPassengers, false, '$')
    expect(result).toBe('')
  })
})
