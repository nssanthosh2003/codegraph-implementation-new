import { handleBundleSelection } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleBundleSelection'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils', () => ({
  checkPassengerHasConfirmedSeat: jest.fn(() => false),
}))

import { checkPassengerHasConfirmedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils'

describe('handleBundleSelection', () => {
  const setSelectedSeat = jest.fn()
  const setUpdatedSelectedSeat = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {},
      setSelectedSeat,
      getSelectedSeatByPassenger: jest.fn(() => ({
        FlightId: 'F1',
        seatData: [{ seatnumber: '1A' }],
      })),
      setUpdatedSelectedSeat,
      UpdatedSelectedSeat: {},
    })
  })

  it('updates selected seat bundle id', () => {
    handleBundleSelection('P1', 'F1', 'B1')

    expect(setSelectedSeat).toHaveBeenCalledWith({
      selectedPassenger: 'P1',
      SelectionDetails: [expect.objectContaining({ seatData: [{ seatnumber: '1A', bundleId: 'B1' }] })],
    })
  })

  it('also updates update-state for confirmed seat scenario', () => {
    ;(checkPassengerHasConfirmedSeat as jest.Mock).mockReturnValue(true)

    handleBundleSelection('P1', 'F1', 'B2')

    expect(setUpdatedSelectedSeat).toHaveBeenCalled()
  })
})
