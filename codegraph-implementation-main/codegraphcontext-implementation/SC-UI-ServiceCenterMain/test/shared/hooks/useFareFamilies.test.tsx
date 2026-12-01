import { renderHook } from '@testing-library/react';
import { useFareFamilies } from '@/shared/hooks/useFareFamilies';
import { useGlobalStore } from '@/common/store/store';
import { FareFamiliesResponse } from '@/modules/prime-booking/components/flights/models/FlightResultLists/fareFamilies.models';

// Mock the global store
jest.mock('@/common/store/store', () => ({
  useGlobalStore: jest.fn(),
}));

describe('useFareFamilies Hook', () => {
  const mockFareFamiliesData: FareFamiliesResponse = [
    {
      SKUCode: 'BFLEX1',
      FareFamilyName: 'Business Flex',
      AirlineCode: 'AY',
      benefits: {
        Ancillaries: {
          loungeAccess: {
            flag: 'green',
            value: 'Yes, if available',
          },
          priorityCheckIn: {
            flag: 'green',
            value: 'Yes',
          },
        },
        Baggage: {
          carryOnBaggage: {
            flag: 'green',
            value: '1 pc (12 kg)',
          },
          checkedBaggage: {
            flag: 'green',
            value: '1 pc (23 kg) priority bags',
          },
        },
      },
      termsAndConditions: {
        refundOfUnusedTicket: {
          flag: 'green',
          value: 'Yes',
        },
        changeTicketDateOrFlight: {
          flag: 'green',
          value: 'Yes',
        },
      },
    },
    {
      SKUCode: 'ECLASIC2',
      FareFamilyName: 'Economy Classic',
      AirlineCode: 'AY',
      benefits: {
        Ancillaries: {
          loungeAccess: {
            flag: 'red',
            value: 'For a fee',
          },
          priorityCheckIn: {
            flag: 'red',
            value: 'No',
          },
        },
        Baggage: {
          carryOnBaggage: {
            flag: 'green',
            value: '1 pc (8 kg)',
          },
          checkedBaggage: {
            flag: 'green',
            value: '1 pc (23 kg)',
          },
        },
      },
      termsAndConditions: {
        refundOfUnusedTicket: {
          flag: 'red',
          value: 'Refund for 90 EUR fee before departure of first flight, no refund after departure',
        },
        changeTicketDateOrFlight: {
          flag: 'green',
          value: 'Yes',
        },
      },
    },
    {
      SKUCode: 'PECLASI1',
      FareFamilyName: 'Premium Economy Classic',
      AirlineCode: 'AY',
      benefits: {
        Ancillaries: {
          internetAccessOnBoard: {
            flag: 'red',
            value: 'For a fee',
          },
        },
        Baggage: {
          carryOnBaggage: {
            flag: 'green',
            value: '2 pc (8 kg)',
          },
        },
      },
      termsAndConditions: {
        refundOfUnusedTicket: {
          flag: 'red',
          value: 'Refund for 90 EUR fee before departure of first flight, no refund after departure',
        },
      },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getFareFamilyBySKU', () => {
    it('should return fare family data for valid SKU code', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('BFLEX1');

      expect(fareFamily).toBeDefined();
      expect(fareFamily?.SKUCode).toBe('BFLEX1');
      expect(fareFamily?.FareFamilyName).toBe('Business Flex');
      expect(fareFamily?.AirlineCode).toBe('AY');
    });

    it('should return fare family with correct benefits structure', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('ECLASIC2');

      expect(fareFamily?.benefits).toHaveProperty('Ancillaries');
      expect(fareFamily?.benefits).toHaveProperty('Baggage');
      expect(fareFamily?.benefits.Ancillaries.loungeAccess).toEqual({
        flag: 'red',
        value: 'For a fee',
      });
      expect(fareFamily?.benefits.Baggage.carryOnBaggage).toEqual({
        flag: 'green',
        value: '1 pc (8 kg)',
      });
    });

    it('should return fare family with correct termsAndConditions', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('PECLASI1');

      expect(fareFamily?.termsAndConditions.refundOfUnusedTicket).toEqual({
        flag: 'red',
        value: 'Refund for 90 EUR fee before departure of first flight, no refund after departure',
      });
    });

    it('should return null for invalid SKU code', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('INVALID_SKU');

      expect(fareFamily).toBeNull();
    });

    it('should return null when fare families data is empty', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: [],
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('BFLEX1');

      expect(fareFamily).toBeNull();
    });

    it('should handle case-sensitive SKU codes', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamilyUpper = result.current.getFareFamilyBySKU('BFLEX1');
      const fareFamilyLower = result.current.getFareFamilyBySKU('bflex1');

      expect(fareFamilyUpper).toBeDefined();
      expect(fareFamilyLower).toBeNull();
    });
  });

  describe('fareFamiliesData', () => {
    it('should return all fare families data', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      expect(result.current.fareFamiliesData).toHaveLength(3);
      expect(result.current.fareFamiliesData[0].SKUCode).toBe('BFLEX1');
      expect(result.current.fareFamiliesData[1].SKUCode).toBe('ECLASIC2');
      expect(result.current.fareFamiliesData[2].SKUCode).toBe('PECLASI1');
    });

    it('should return empty array when no data loaded', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: [],
        isFareFamiliesLoaded: false,
      });

      const { result } = renderHook(() => useFareFamilies());

      expect(result.current.fareFamiliesData).toEqual([]);
    });
  });

  describe('isFareFamiliesLoaded', () => {
    it('should return true when fare families are loaded', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      expect(result.current.isFareFamiliesLoaded).toBe(true);
    });

    it('should return false when fare families are not loaded', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: [],
        isFareFamiliesLoaded: false,
      });

      const { result } = renderHook(() => useFareFamilies());

      expect(result.current.isFareFamiliesLoaded).toBe(false);
    });
  });

  describe('Multiple SKU Lookups', () => {
    it('should handle multiple consecutive lookups', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily1 = result.current.getFareFamilyBySKU('BFLEX1');
      const fareFamily2 = result.current.getFareFamilyBySKU('ECLASIC2');
      const fareFamily3 = result.current.getFareFamilyBySKU('PECLASI1');

      expect(fareFamily1?.SKUCode).toBe('BFLEX1');
      expect(fareFamily2?.SKUCode).toBe('ECLASIC2');
      expect(fareFamily3?.SKUCode).toBe('PECLASI1');
    });
  });

  describe('Benefits Group Validation', () => {
    it('should have proper Ancillaries group structure', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('BFLEX1');

      expect(fareFamily?.benefits.Ancillaries).toBeDefined();
      expect(typeof fareFamily?.benefits.Ancillaries).toBe('object');
      expect(fareFamily?.benefits.Ancillaries.loungeAccess).toHaveProperty('flag');
      expect(fareFamily?.benefits.Ancillaries.loungeAccess).toHaveProperty('value');
    });

    it('should have proper Baggage group structure', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('BFLEX1');

      expect(fareFamily?.benefits.Baggage).toBeDefined();
      expect(typeof fareFamily?.benefits.Baggage).toBe('object');
      expect(fareFamily?.benefits.Baggage.carryOnBaggage).toHaveProperty('flag');
      expect(fareFamily?.benefits.Baggage.carryOnBaggage).toHaveProperty('value');
    });
  });

  describe('Flag Color Validation', () => {
    it('should correctly identify green flags (included benefits)', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('BFLEX1');

      expect(fareFamily?.benefits.Ancillaries.priorityCheckIn.flag).toBe('green');
      expect(fareFamily?.benefits.Baggage.carryOnBaggage.flag).toBe('green');
    });

    it('should correctly identify red flags (not available or fees)', () => {
      (useGlobalStore as unknown as jest.Mock).mockReturnValue({
        fareFamiliesData: mockFareFamiliesData,
        isFareFamiliesLoaded: true,
      });

      const { result } = renderHook(() => useFareFamilies());

      const fareFamily = result.current.getFareFamilyBySKU('ECLASIC2');

      expect(fareFamily?.benefits.Ancillaries.loungeAccess.flag).toBe('red');
      expect(fareFamily?.termsAndConditions.refundOfUnusedTicket.flag).toBe('red');
    });
  });
});
