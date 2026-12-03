import { checkPassengerHasConfirmedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils'
import { useGlobalStore } from '@/common/store/store/globalStore'

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}))

describe('checkConfirmedSeatUtils', () => {
  it('returns true when traveler has a confirmed seat for flight', () => {
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      ConfirmedSeats: {
        Seat: [
          {
            flightID: 'F1',
            seat: [{ travelerId: 'P1', seatID: '1A' }],
          },
        ],
      },
    })

    expect(checkPassengerHasConfirmedSeat('P1', 'F1')).toBe(true)
  })

  it('returns false when traveler has no seat for the flight', () => {
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      ConfirmedSeats: {
        Seat: [
          {
            flightID: 'F1',
            seat: [{ travelerId: 'P1', seatID: '1A' }],
          },
        ],
      },
    })

    expect(checkPassengerHasConfirmedSeat('P2', 'F1')).toBe(false)
    expect(checkPassengerHasConfirmedSeat('P1', 'F2')).toBe(false)
  })
})
