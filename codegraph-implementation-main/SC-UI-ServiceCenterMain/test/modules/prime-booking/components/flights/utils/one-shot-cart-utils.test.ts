import {
  setCartErrorCallback,
  getCartErrorMessage,
  clearCartErrorMessage,
  processOneShotCartResponse,
  extractCheckoutData,
  validateCartResponse,
} from '@/modules/prime-booking/components/flights/utils/one-shot-cart-utils';

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({
      setOneShotCartResponse: jest.fn(),
      setCheckoutData: jest.fn(),
      setPassengers: jest.fn(),
    })),
  },
}));

describe('one-shot-cart-utils', () => {
  beforeEach(() => {
    clearCartErrorMessage();
    jest.clearAllMocks();
  });

  describe('cart error message utilities', () => {
    it('should set and get cart error callback', () => {
      const callback = jest.fn();
      setCartErrorCallback(callback);
      expect(getCartErrorMessage()).toBeNull();
    });

    it('should return null initially', () => {
      expect(getCartErrorMessage()).toBeNull();
    });

    it('should clear cart error message', () => {
      clearCartErrorMessage();
      expect(getCartErrorMessage()).toBeNull();
    });
  });

  describe('validateCartResponse', () => {
    it('should return invalid for null response', () => {
      const result = validateCartResponse(null as any);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should return invalid when response property is missing', () => {
      const result = validateCartResponse({} as any);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Cart response missing "response" property');
    });

    it('should return invalid when checkoutId is missing', () => {
      const result = validateCartResponse({
        response: {
          passengers: [{ passengerId: 'P1', passengerTypeCode: 'ADT' }],
        },
      } as any);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Missing checkoutId in response');
    });

    it('should return invalid when passengers are missing', () => {
      const result = validateCartResponse({
        response: {
          checkoutId: 'CHK_001',
        },
      } as any);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Missing or invalid passengers array');
    });

    it('should return valid for complete response', () => {
      const result = validateCartResponse({
        response: {
          checkoutId: 'CHK_001',
          passengers: [{ passengerId: 'P1', passengerTypeCode: 'ADT' }],
        },
      } as any);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return invalid when passengers is not an array', () => {
      const result = validateCartResponse({
        response: {
          checkoutId: 'CHK_001',
          passengers: 'invalid',
        },
      } as any);
      expect(result.isValid).toBe(false);
    });
  });

  describe('extractCheckoutData', () => {
    it('should return default when cartResponse is null', () => {
      const result = extractCheckoutData(null as any);
      expect(result.checkoutId).toBeNull();
      expect(result.isSecureFlight).toBe(false);
      expect(result.passengers).toEqual([]);
      expect(result.airConnections).toEqual([]);
    });

    it('should return default when response is missing', () => {
      const result = extractCheckoutData({} as any);
      expect(result.checkoutId).toBeNull();
    });

    it('should extract checkoutId', () => {
      const result = extractCheckoutData({
        response: {
          checkoutId: 'CHK_123',
          passengers: [],
        },
      } as any);
      expect(result.checkoutId).toBe('CHK_123');
    });

    it('should extract isSecureFlight from response.air', () => {
      const result = extractCheckoutData({
        response: {
          checkoutId: 'CHK_123',
          air: { isSecureFlight: true },
          passengers: [],
        },
      } as any);
      expect(result.isSecureFlight).toBe(true);
    });

    it('should extract isSecureFlight from response directly', () => {
      const result = extractCheckoutData({
        response: {
          checkoutId: 'CHK_123',
          isSecureFlight: true,
          passengers: [],
        },
      } as any);
      expect(result.isSecureFlight).toBe(true);
    });

    it('should return false for isSecureFlight when not set', () => {
      const result = extractCheckoutData({
        response: {
          checkoutId: 'CHK_123',
          passengers: [],
        },
      } as any);
      expect(result.isSecureFlight).toBe(false);
    });

    it('should extract passengers', () => {
      const passengers = [{ passengerId: 'P1', passengerTypeCode: 'ADT' }];
      const result = extractCheckoutData({
        response: {
          checkoutId: 'CHK_123',
          passengers,
        },
      } as any);
      expect(result.passengers).toEqual(passengers);
    });

    it('should extract air connections', () => {
      const connections = [{ id: 'conn1' }];
      const result = extractCheckoutData({
        response: {
          checkoutId: 'CHK_123',
          air: { connections, isSecureFlight: false },
          passengers: [],
        },
      } as any);
      expect(result.airConnections).toEqual(connections);
    });
  });

  describe('processOneShotCartResponse', () => {
    it('should return failure for null response', () => {
      const result = processOneShotCartResponse(null as any);
      expect(result.success).toBe(false);
      expect(result.checkoutId).toBeNull();
    });

    it('should return failure when response property missing', () => {
      const result = processOneShotCartResponse({} as any);
      expect(result.success).toBe(false);
    });

    it('should process valid cart response', () => {
      const result = processOneShotCartResponse({
        response: {
          checkoutId: 'CHK_001',
          isSecureFlight: false,
          passengers: [],
        },
      } as any);
      expect(result.success).toBe(true);
      expect(result.checkoutId).toBe('CHK_001');
    });

    it('should extract isSecureFlight correctly', () => {
      const result = processOneShotCartResponse({
        response: {
          checkoutId: 'CHK_001',
          air: { isSecureFlight: true },
          passengers: [],
        },
      } as any);
      expect(result.isSecureFlight).toBe(true);
    });

    it('should call setCartErrorCallback on error', () => {
      const callback = jest.fn();
      setCartErrorCallback(callback);

      processOneShotCartResponse(null as any);
      expect(callback).toHaveBeenCalled();
    });

    it('should handle response without checkoutId', () => {
      const result = processOneShotCartResponse({
        response: {
          passengers: [],
        },
      } as any);
      expect(result.checkoutId).toBeNull();
      expect(result.success).toBe(true);
    });
  });
});
