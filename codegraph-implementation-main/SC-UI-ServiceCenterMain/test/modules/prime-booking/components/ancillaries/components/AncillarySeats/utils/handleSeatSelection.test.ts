import {
  checkSeatAvailabilityForPassenger,
  getPassengerInitials,
  getSeatText,
  handleSeatClick,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleSeatSelection'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils', () => ({
  checkPassengerHasConfirmedSeat: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion', () => ({
  getNextPax: jest.fn((pax: any[]) => pax[1]),
}))

describe('handleSeatSelection', () => {
  const removeSelectedSeat = jest.fn()
  const setSelectedSeat = jest.fn()
  const setUpdatedSelectedSeat = jest.fn()
  const getSelectedSeatByPassenger = jest.fn()

  const passengers = [
    { id: 'P1', firstName: 'John', lastName: 'Doe' },
    { id: 'P2', firstName: 'Jane', lastName: 'Roe' },
  ] as any

  const seats = [
    {
      seatNumber: '1A',
      travelers: [{ id: 'P1' }, { id: 'P2' }],
    },
  ] as any

  beforeEach(() => {
    jest.clearAllMocks()
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      removeSelectedSeat,
      setSelectedSeat,
      UpdatedSelectedSeat: {},
      setUpdatedSelectedSeat,
      getSelectedSeatByPassenger,
      SelectedSeats: {},
      getSelectedSeatsByFlight: jest.fn(() => ({ P2: { seatNumber: '2A' } })),
    })
  })

  it('checks seat availability by passenger and seat occupancy', () => {
    expect(checkSeatAvailabilityForPassenger('2A', 'F1', 'P1')).toEqual({ available: false, occupiedBy: 'P2' })
    expect(checkSeatAvailabilityForPassenger('1A', 'F1', 'P1')).toEqual({ available: true })
  })

  it('returns false when traveler is missing on selected seat', () => {
    const result = handleSeatClick(seats, '1A', { flightId: 'F1', operatingAirline: 'XY' } as any, 'MISSING', passengers, [])

    expect(result).toBe(false)
    expect(setSelectedSeat).not.toHaveBeenCalled()
  })

  it('unselects current seat when same seat is clicked again', () => {
    getSelectedSeatByPassenger.mockReturnValue({ seatData: [{ seatnumber: '1A' }] })

    const result = handleSeatClick(seats, '1A', { flightId: 'F1', operatingAirline: 'XY' } as any, 'P1', passengers, [])

    expect(result).toBe(false)
    expect(removeSelectedSeat).toHaveBeenCalledWith('P1', 'F1')
  })

  it('selects seat and returns true for new selection', () => {
    getSelectedSeatByPassenger.mockReturnValueOnce(null).mockReturnValueOnce(null)

    const result = handleSeatClick(seats, '1A', { flightId: 'F1', operatingAirline: 'XY' } as any, 'P1', passengers, ['1A'])

    expect(result).toBe(true)
    expect(setSelectedSeat).toHaveBeenCalled()
  })

  it('builds initials and seat text', () => {
    expect(getPassengerInitials('P1', passengers)).toBe('JD')
    expect(getSeatText('P1', passengers, false, '$')).toBe('JD')
    expect(getSeatText('', passengers, true, '$')).toBe('$')
    expect(getSeatText('', passengers, false, '$')).toBe('')
  })
})
