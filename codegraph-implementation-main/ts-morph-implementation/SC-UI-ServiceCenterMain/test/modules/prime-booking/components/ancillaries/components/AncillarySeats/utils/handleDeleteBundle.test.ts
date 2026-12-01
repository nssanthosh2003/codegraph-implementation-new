import { handleDeleteBundle } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteBundle'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
import { deleteServiceService } from '@/shared/services/deleteService/deleteServiceService'

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/shared/services/deleteService/deleteServiceService', () => ({
  deleteServiceService: {
    deleteService: jest.fn(),
  },
}))

describe('handleDeleteBundle', () => {
  const removeConfirmedSeatByBundleId = jest.fn()
  const removeSelectedSeatByBundleId = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: 'CHK1',
      removeConfirmedSeatByBundleId,
    })
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      removeSelectedSeatByBundleId,
    })
    ;(deleteServiceService.deleteService as jest.Mock).mockResolvedValue({ success: true })
  })

  it('returns early when checkoutId is missing', async () => {
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: '',
      removeConfirmedSeatByBundleId,
    })

    await expect(handleDeleteBundle([{ bundleId: 'B1', flightId: 'F1' }])).resolves.toBeUndefined()
    expect(deleteServiceService.deleteService).not.toHaveBeenCalled()
  })

  it('deletes bundle ids and cleans backend and UI state on success', async () => {
    await handleDeleteBundle([
      { bundleId: 'B1', flightId: 'F1' },
      { bundleId: 'B2', flightId: 'F2' },
    ])

    expect(deleteServiceService.deleteService).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      serviceIds: ['B1', 'B2'],
    })
    expect(removeConfirmedSeatByBundleId).toHaveBeenNthCalledWith(1, 'B1', 'F1')
    expect(removeConfirmedSeatByBundleId).toHaveBeenNthCalledWith(2, 'B2', 'F2')
    expect(removeSelectedSeatByBundleId).toHaveBeenNthCalledWith(1, 'B1')
    expect(removeSelectedSeatByBundleId).toHaveBeenNthCalledWith(2, 'B2')
  })

  it('throws when the backend delete request fails', async () => {
    ;(deleteServiceService.deleteService as jest.Mock).mockResolvedValue({ success: false })

    await expect(handleDeleteBundle([{ bundleId: 'B1', flightId: 'F1' }])).rejects.toThrow(
      'Failed to delete seat bundle',
    )
  })
})