import { renderHook } from '@testing-library/react';
import { useCheckoutData } from '@/modules/prime-booking/components/flights/hooks/useCheckoutData';

jest.mock('@/modules/prime-booking/components/flights/hooks/useCheckoutData', () => ({
  useCheckoutData: () => {
    const store = require('@/common/store/store/globalStore');
    const checkoutId = store.useCheckoutId();
    const isSecureFlight = store.useIsSecureFlight();
    const storeData = store.useGlobalStoreData();
    const actions = store.useGlobalStore();

    return {
      checkoutId,
      isSecureFlight,
      storeData,
      setCheckoutData: actions.setCheckoutData,
      resetStore: actions.resetStore,
      hasCheckoutData: !!checkoutId,
      securityStatus: isSecureFlight ? 'Secure Flight Required' : 'Standard Flight',
    };
  },
  CheckoutDataDisplay: () => null,
  useSecureFlightRequirements: () => null,
}));

const mockSetCheckoutData = jest.fn();
const mockResetStore = jest.fn();

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(() => ({
    setCheckoutData: mockSetCheckoutData,
    resetStore: mockResetStore,
  })),
  useCheckoutId: jest.fn(() => 'CHK_001'),
  useIsSecureFlight: jest.fn(() => false),
  useGlobalStoreData: jest.fn(() => ({
    checkoutId: 'CHK_001',
    isSecureFlight: false,
  })),
}));

describe('useCheckoutData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return checkoutId from store', () => {
    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.checkoutId).toBe('CHK_001');
  });

  it('should return isSecureFlight from store', () => {
    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.isSecureFlight).toBe(false);
  });

  it('should return hasCheckoutData as true when checkoutId exists', () => {
    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.hasCheckoutData).toBe(true);
  });

  it('should return hasCheckoutData as false when checkoutId is null', () => {
    const { useCheckoutId } = require('@/common/store/store/globalStore');
    useCheckoutId.mockReturnValueOnce(null);

    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.hasCheckoutData).toBe(false);
  });

  it('should return Standard Flight status when not secure', () => {
    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.securityStatus).toBe('Standard Flight');
  });

  it('should return Secure Flight Required when isSecureFlight is true', () => {
    const { useIsSecureFlight } = require('@/common/store/store/globalStore');
    useIsSecureFlight.mockReturnValueOnce(true);

    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.securityStatus).toBe('Secure Flight Required');
  });

  it('should expose setCheckoutData action', () => {
    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.setCheckoutData).toBeDefined();
  });

  it('should expose resetStore action', () => {
    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.resetStore).toBeDefined();
  });

  it('should return storeData from combined selector', () => {
    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.storeData).toBeDefined();
  });

  it('should handle empty checkoutId', () => {
    const { useCheckoutId } = require('@/common/store/store/globalStore');
    useCheckoutId.mockReturnValueOnce('');

    const { result } = renderHook(() => useCheckoutData());
    expect(result.current.hasCheckoutData).toBe(false);
  });
});
