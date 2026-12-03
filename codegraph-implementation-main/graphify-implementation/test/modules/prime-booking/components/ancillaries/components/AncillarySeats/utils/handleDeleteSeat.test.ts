import { handleDeleteSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { DeleteSeatService } from '@/shared/services/deleteSeat/deleteSeat'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/shared/services/deleteSeat/deleteSeat', () => ({
  DeleteSeatService: {
    deleteSeatMap: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(),
  },
}))

describe('handleDeleteSeat', () => {
  const removeConfirmedSeatBySeatId = jest.fn()
  const removeSelectedSeat = jest.fn()
  const removeSelectedSeatByFlight = jest.fn()
  const getConfirmedSeatsByFlightId = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: 'CHK1',
      getConfirmedSeatsByFlightId,
      removeConfirmedSeatBySeatId,
    })
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      removeSelectedSeat,
      removeSelectedSeatByFlight,
    })
    ;(DeleteSeatService.deleteSeatMap as jest.Mock).mockResolvedValue({ success: true })
  })

  it('throws when checkoutId is missing', async () => {
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: '',
      getConfirmedSeatsByFlightId,
      removeConfirmedSeatBySeatId,
    })

    await expect(handleDeleteSeat('SEAT1', 'F1')).rejects.toThrow('[handleDeleteSeat] No checkoutId available')
  })

  it('throws when seatId is invalid', async () => {
    await expect(handleDeleteSeat('null', 'F1')).rejects.toThrow(
      '[handleDeleteSeat] Cannot delete seat with null or invalid seatID',
    )
  })

  it('removes the confirmed seat and matching selected passengers when backend deletion succeeds', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [
          { seatID: 'SEAT1', travelerId: 'P1' },
          { seatID: 'SEAT2', travelerId: 'P2' },
        ],
      },
    ])

    await handleDeleteSeat('SEAT1', 'F1')

    expect(DeleteSeatService.deleteSeatMap).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      seatIds: ['SEAT1'],
    })
    expect(removeConfirmedSeatBySeatId).toHaveBeenCalledWith('SEAT1', 'F1')
    expect(removeSelectedSeat).toHaveBeenCalledWith('P1', 'F1')
    expect(removeSelectedSeatByFlight).not.toHaveBeenCalled()
  })

  it('clears all selected seats for the flight when no confirmed-seat group matches', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([])

    await handleDeleteSeat('SEAT1', 'F1')

    expect(removeSelectedSeatByFlight).toHaveBeenCalledWith('F1')
  })

  it('throws when the backend delete response is unsuccessful', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([])
    ;(DeleteSeatService.deleteSeatMap as jest.Mock).mockResolvedValue({ success: false })

    await expect(handleDeleteSeat('SEAT1', 'F1')).rejects.toThrow(
      '[handleDeleteSeat] Failed to delete seat from backend',
    )
  })
})