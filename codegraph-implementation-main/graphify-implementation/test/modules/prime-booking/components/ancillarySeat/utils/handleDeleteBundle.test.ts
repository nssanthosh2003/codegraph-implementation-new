import { handleDeleteBundle } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteBundle';
const mockRemoveConfirmedSeatByBundleId = jest.fn();
const mockGetConfirmedSeatBySeatId = jest.fn();
const mockRemoveSelectedSeatByFlight = jest.fn();
const mockDeleteService = jest.fn();

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}));

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore',
  () => ({
    UseSeatMappingStore: {
      getState: jest.fn(),
    },
  })
);

jest.mock('@/shared/services/deleteService/deleteServiceService', () => ({
  deleteServiceService: {
    deleteService: jest.fn(),
  },
}));

import { useGlobalStore } from '@/common/store/store/globalStore';
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore';
import { deleteServiceService } from '@/shared/services/deleteService/deleteServiceService';

const mockUseGlobalStoreGetState = useGlobalStore.getState as jest.Mock;
const mockUseSeatMappingStoreGetState = (UseSeatMappingStore as any).getState as jest.Mock;
const mockDeleteServiceFn = deleteServiceService.deleteService as jest.Mock;


const buildGlobalState = (overrides: Record<string, unknown> = {}) => ({
  checkoutId: 'checkout-abc',
  getConfirmedSeatBySeatId: mockGetConfirmedSeatBySeatId,
  removeConfirmedSeatByBundleId: mockRemoveConfirmedSeatByBundleId,
  ...overrides,
});

const buildSeatMappingState = (overrides: Record<string, unknown> = {}) => ({
  removeSelectedSeatByFlight: mockRemoveSelectedSeatByFlight,
  ...overrides,
});


describe('handleDeleteBundle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseGlobalStoreGetState.mockReturnValue(buildGlobalState());
    mockUseSeatMappingStoreGetState.mockReturnValue(buildSeatMappingState());
    mockDeleteServiceFn.mockResolvedValue({ success: true, code: 200 });
  });


  describe('early exit when checkoutId is missing', () => {
    it('returns undefined when checkoutId is null', async () => {
      mockUseGlobalStoreGetState.mockReturnValue(buildGlobalState({ checkoutId: null }));
      const result = await handleDeleteBundle('bundle-1', 'flight-001');
      expect(result).toBeUndefined();
    });

    it('returns undefined when checkoutId is empty string', async () => {
      mockUseGlobalStoreGetState.mockReturnValue(buildGlobalState({ checkoutId: '' }));
      const result = await handleDeleteBundle('bundle-1', 'flight-001');
      expect(result).toBeUndefined();
    });

    it('returns undefined when checkoutId is undefined', async () => {
      mockUseGlobalStoreGetState.mockReturnValue(buildGlobalState({ checkoutId: undefined }));
      const result = await handleDeleteBundle('bundle-1', 'flight-001');
      expect(result).toBeUndefined();
    });

    it('does NOT call deleteService when checkoutId is missing', async () => {
      mockUseGlobalStoreGetState.mockReturnValue(buildGlobalState({ checkoutId: null }));
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockDeleteServiceFn).not.toHaveBeenCalled();
    });

    it('does NOT call removeConfirmedSeatByBundleId when checkoutId is missing', async () => {
      mockUseGlobalStoreGetState.mockReturnValue(buildGlobalState({ checkoutId: null }));
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockRemoveConfirmedSeatByBundleId).not.toHaveBeenCalled();
    });
  });


  describe('deleteService API call', () => {
    it('calls deleteService with the correct checkoutId and bundleId', async () => {
      await handleDeleteBundle('bundle-xyz', 'flight-001');
      expect(mockDeleteServiceFn).toHaveBeenCalledWith({
        checkoutId: 'checkout-abc',
        serviceIds: ['bundle-xyz'],
      });
    });

    it('wraps bundleId in an array for serviceIds', async () => {
      await handleDeleteBundle('b-999', 'flight-001');
      expect(mockDeleteServiceFn).toHaveBeenCalledWith(
        expect.objectContaining({ serviceIds: ['b-999'] })
      );
    });

    it('uses the checkoutId from the global store', async () => {
      mockUseGlobalStoreGetState.mockReturnValue(
        buildGlobalState({ checkoutId: 'custom-checkout' })
      );
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockDeleteServiceFn).toHaveBeenCalledWith(
        expect.objectContaining({ checkoutId: 'custom-checkout' })
      );
    });

    it('calls deleteService exactly once per invocation', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockDeleteServiceFn).toHaveBeenCalledTimes(1);
    });
  });


  describe('when deleteService returns success: true', () => {
    beforeEach(() => {
      mockDeleteServiceFn.mockResolvedValue({ success: true, code: 200 });
    });

    it('calls removeConfirmedSeatByBundleId with bundleId and flightId', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockRemoveConfirmedSeatByBundleId).toHaveBeenCalledWith('bundle-1', 'flight-001');
    });

    it('passes the correct bundleId to removeConfirmedSeatByBundleId', async () => {
      await handleDeleteBundle('bundle-special', 'flight-002');
      expect(mockRemoveConfirmedSeatByBundleId).toHaveBeenCalledWith(
        'bundle-special',
        'flight-002'
      );
    });

    it('calls removeConfirmedSeatByBundleId exactly once', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockRemoveConfirmedSeatByBundleId).toHaveBeenCalledTimes(1);
    });

    it('resolves without throwing', async () => {
      await expect(handleDeleteBundle('bundle-1', 'flight-001')).resolves.not.toThrow();
    });
  });



  describe('when deleteService returns success: false', () => {
    beforeEach(() => {
      mockDeleteServiceFn.mockResolvedValue({ success: false, code: 400 });
    });

    it('does NOT call removeConfirmedSeatByBundleId', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockRemoveConfirmedSeatByBundleId).not.toHaveBeenCalled();
    });

    it('resolves without throwing', async () => {
      await expect(handleDeleteBundle('bundle-1', 'flight-001')).resolves.not.toThrow();
    });
  });

  describe('when deleteService returns success: null', () => {
    it('does NOT call removeConfirmedSeatByBundleId', async () => {
      mockDeleteServiceFn.mockResolvedValue({ success: null, code: 200 });
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockRemoveConfirmedSeatByBundleId).not.toHaveBeenCalled();
    });
  });

  describe('when deleteService returns success: undefined', () => {
    it('does NOT call removeConfirmedSeatByBundleId', async () => {
      mockDeleteServiceFn.mockResolvedValue({ code: 200 });
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockRemoveConfirmedSeatByBundleId).not.toHaveBeenCalled();
    });
  });

  describe('when deleteService throws', () => {
    it('propagates the error', async () => {
      mockDeleteServiceFn.mockRejectedValue(new Error('Network failure'));
      await expect(handleDeleteBundle('bundle-1', 'flight-001')).rejects.toThrow('Network failure');
    });

    it('does NOT call removeConfirmedSeatByBundleId when API throws', async () => {
      mockDeleteServiceFn.mockRejectedValue(new Error('Server error'));
      try {
        await handleDeleteBundle('bundle-1', 'flight-001');
      } catch {
       
      }
      expect(mockRemoveConfirmedSeatByBundleId).not.toHaveBeenCalled();
    });

    it('propagates non-Error rejections', async () => {
      mockDeleteServiceFn.mockRejectedValue('plain string error');
      await expect(handleDeleteBundle('bundle-1', 'flight-001')).rejects.toBe(
        'plain string error'
      );
    });
  });


  describe('store interactions', () => {
    it('reads from useGlobalStore.getState() on every call', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      await handleDeleteBundle('bundle-2', 'flight-002');
      expect(mockUseGlobalStoreGetState).toHaveBeenCalledTimes(2);
    });

    it('reads from UseSeatMappingStore.getState() on every call', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      await handleDeleteBundle('bundle-2', 'flight-002');
      expect(mockUseSeatMappingStoreGetState).toHaveBeenCalledTimes(2);
    });

    it('does NOT call removeSelectedSeatByFlight (commented-out code path)', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      expect(mockRemoveSelectedSeatByFlight).not.toHaveBeenCalled();
    });
  });


  describe('input edge cases', () => {
    it('handles a bundleId with special characters', async () => {
      await handleDeleteBundle('bundle/id@123', 'flight-001');
      expect(mockDeleteServiceFn).toHaveBeenCalledWith(
        expect.objectContaining({ serviceIds: ['bundle/id@123'] })
      );
    });

    it('handles a flightId with special characters', async () => {
      mockDeleteServiceFn.mockResolvedValue({ success: true, code: 200 });
      await handleDeleteBundle('bundle-1', 'flight/LAX-JFK');
      expect(mockRemoveConfirmedSeatByBundleId).toHaveBeenCalledWith(
        'bundle-1',
        'flight/LAX-JFK'
      );
    });

    it('handles empty bundleId string', async () => {
      await handleDeleteBundle('', 'flight-001');
      expect(mockDeleteServiceFn).toHaveBeenCalledWith(
        expect.objectContaining({ serviceIds: [''] })
      );
    });

    it('handles empty flightId string on success', async () => {
      mockDeleteServiceFn.mockResolvedValue({ success: true, code: 200 });
      await handleDeleteBundle('bundle-1', '');
      expect(mockRemoveConfirmedSeatByBundleId).toHaveBeenCalledWith('bundle-1', '');
    });

    it('can be called multiple times sequentially', async () => {
      await handleDeleteBundle('bundle-1', 'flight-001');
      await handleDeleteBundle('bundle-2', 'flight-002');
      expect(mockDeleteServiceFn).toHaveBeenCalledTimes(2);
      expect(mockRemoveConfirmedSeatByBundleId).toHaveBeenCalledTimes(2);
    });

    it('can be called concurrently', async () => {
      await Promise.all([
        handleDeleteBundle('bundle-1', 'flight-001'),
        handleDeleteBundle('bundle-2', 'flight-002'),
      ]);
      expect(mockDeleteServiceFn).toHaveBeenCalledTimes(2);
    });
  });
});
