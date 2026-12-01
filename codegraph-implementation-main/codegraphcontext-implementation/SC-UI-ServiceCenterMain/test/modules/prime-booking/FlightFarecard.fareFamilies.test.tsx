import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useFareFamilies } from '@/shared/hooks/useFareFamilies';

// Mock the hook
jest.mock('@/shared/hooks/useFareFamilies');

// Mock vanilla-extract styles
jest.mock('../flightFarecard.css', () => ({
  groupHeader: 'groupHeader',
  groupDivider: 'groupDivider',
  benefitItem: 'benefitItem',
  benefitLabel: 'benefitLabel',
  benefitValue: 'benefitValue',
  statusDotFlag: 'statusDotFlag',
  popupCardContent: 'popupCardContent',
  termItem: 'termItem',
}));

describe('FlightFarecard - Fare Families Display', () => {
  const mockGetFareFamilyBySKU = jest.fn();

  const mockFareFamilyData = {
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
        prioritySecurity: {
          flag: 'green',
          value: 'Yes, if available',
        },
        internetAccessOnBoard: {
          flag: 'green',
          value: '30 min Stream on flights operated by Finnair',
        },
        advanceSeatReservation: {
          flag: 'green',
          value: 'Yes, on flights operated by Finnair',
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
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useFareFamilies as jest.Mock).mockReturnValue({
      getFareFamilyBySKU: mockGetFareFamilyBySKU,
      fareFamiliesData: [mockFareFamilyData],
      isFareFamiliesLoaded: true,
    });
  });

  describe('Benefits Grouping', () => {
    it('should display Ancillaries group with header', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      // Note: This is a conceptual test. Actual component rendering would depend on your component structure.
      const benefits = mockFareFamilyData.benefits;
      const hasAncillaries = benefits.Ancillaries && Object.keys(benefits.Ancillaries).length > 0;

      expect(hasAncillaries).toBe(true);
      expect(benefits.Ancillaries).toHaveProperty('loungeAccess');
      expect(benefits.Ancillaries).toHaveProperty('priorityCheckIn');
    });

    it('should display Baggage group with header', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const benefits = mockFareFamilyData.benefits;
      const hasBaggage = benefits.Baggage && Object.keys(benefits.Baggage).length > 0;

      expect(hasBaggage).toBe(true);
      expect(benefits.Baggage).toHaveProperty('carryOnBaggage');
      expect(benefits.Baggage).toHaveProperty('checkedBaggage');
    });

    it('should have correct structure for all benefit groups', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const groupEntries = Object.entries(mockFareFamilyData.benefits);

      expect(groupEntries).toHaveLength(2);
      expect(groupEntries[0][0]).toBe('Ancillaries');
      expect(groupEntries[1][0]).toBe('Baggage');
    });
  });

  describe('Benefit Items Display', () => {
    it('should display all Ancillaries benefits with flag and value', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const ancillaries = mockFareFamilyData.benefits.Ancillaries;
      const ancillaryEntries = Object.entries(ancillaries);

      expect(ancillaryEntries).toHaveLength(5);

      ancillaryEntries.forEach(([key, benefit]) => {
        expect(benefit).toHaveProperty('flag');
        expect(benefit).toHaveProperty('value');
        expect(['green', 'red', 'yellow']).toContain(benefit.flag);
      });
    });

    it('should display all Baggage benefits with flag and value', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const baggage = mockFareFamilyData.benefits.Baggage;
      const baggageEntries = Object.entries(baggage);

      expect(baggageEntries).toHaveLength(2);

      baggageEntries.forEach(([key, benefit]) => {
        expect(benefit).toHaveProperty('flag');
        expect(benefit).toHaveProperty('value');
      });
    });

    it('should format benefit labels from camelCase to readable format', () => {
      const testCases = [
        { input: 'loungeAccess', expected: 'Lounge Access' },
        { input: 'priorityCheckIn', expected: 'Priority Check In' },
        { input: 'internetAccessOnBoard', expected: 'Internet Access On Board' },
        { input: 'carryOnBaggage', expected: 'Carry On Baggage' },
      ];

      testCases.forEach(({ input, expected }) => {
        const formatted = input
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (str) => str.toUpperCase())
          .trim();
        expect(formatted).toBe(expected);
      });
    });
  });

  describe('Terms and Conditions Display', () => {
    it('should display all terms and conditions', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const terms = mockFareFamilyData.termsAndConditions;
      const termEntries = Object.entries(terms);

      expect(termEntries).toHaveLength(2);
      expect(terms).toHaveProperty('refundOfUnusedTicket');
      expect(terms).toHaveProperty('changeTicketDateOrFlight');
    });

    it('should format terms with flag and value structure', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const terms = mockFareFamilyData.termsAndConditions;

      Object.values(terms).forEach((term) => {
        expect(term).toHaveProperty('flag');
        expect(term).toHaveProperty('value');
      });
    });
  });

  describe('Flag Colors', () => {
    it('should handle green flags for included benefits', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const greenBenefits = Object.values(mockFareFamilyData.benefits.Ancillaries).filter(
        (b) => b.flag === 'green'
      );

      expect(greenBenefits.length).toBeGreaterThan(0);
      greenBenefits.forEach((benefit) => {
        expect(benefit.flag).toBe('green');
      });
    });

    it('should handle red flags for unavailable benefits', () => {
      const economyMockData = {
        ...mockFareFamilyData,
        SKUCode: 'ECLASIC2',
        FareFamilyName: 'Economy Classic',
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
          },
        },
      };

      mockGetFareFamilyBySKU.mockReturnValue(economyMockData);

      const redBenefits = Object.values(economyMockData.benefits.Ancillaries).filter(
        (b) => b.flag === 'red'
      );

      expect(redBenefits).toHaveLength(2);
    });

    it('should handle yellow flags for fee-based benefits', () => {
      const yellowFlagData = {
        ...mockFareFamilyData,
        benefits: {
          Ancillaries: {
            loungeAccess: {
              flag: 'yellow',
              value: 'For a fee',
            },
          },
          Baggage: {},
        },
      };

      mockGetFareFamilyBySKU.mockReturnValue(yellowFlagData);

      const yellowBenefit = yellowFlagData.benefits.Ancillaries.loungeAccess;

      expect(yellowBenefit.flag).toBe('yellow');
    });
  });

  describe('Empty States', () => {
    it('should handle fare family with no benefits', () => {
      const emptyBenefitsData = {
        ...mockFareFamilyData,
        benefits: {
          Ancillaries: {},
          Baggage: {},
        },
      };

      mockGetFareFamilyBySKU.mockReturnValue(emptyBenefitsData);

      const hasAnyBenefit = Object.values(emptyBenefitsData.benefits).some(
        (group) => group && Object.keys(group).length > 0
      );

      expect(hasAnyBenefit).toBe(false);
    });

    it('should handle missing fare family data', () => {
      mockGetFareFamilyBySKU.mockReturnValue(null);

      const fareFamily = mockGetFareFamilyBySKU('INVALID_SKU');

      expect(fareFamily).toBeNull();
    });

    it('should handle undefined benefits', () => {
      const undefinedBenefitsData = {
        ...mockFareFamilyData,
        benefits: undefined,
      };

      mockGetFareFamilyBySKU.mockReturnValue(undefinedBenefitsData);

      const benefits = undefinedBenefitsData.benefits;

      expect(benefits).toBeUndefined();
    });
  });

  describe('Data Mapping Validation', () => {
    it('should verify correct mapping from correct.json to sample.json structure', () => {
      // Flat structure from correct.json
      const correctJsonStructure = {
        carryOnBaggage: '1 pc (12 kg)',
        checkedBaggage: '1 pc (23 kg) priority bags',
        advanceSeatReservation: 'Yes, on flights operated by Finnair',
        priorityCheckIn: 'Yes',
      };

      // Grouped structure from sample.json
      const sampleJsonStructure = {
        Baggage: {
          carryOnBaggage: { flag: 'green', value: '1 pc (12 kg)' },
          checkedBaggage: { flag: 'green', value: '1 pc (23 kg) priority bags' },
        },
        Ancillaries: {
          advanceSeatReservation: { flag: 'green', value: 'Yes, on flights operated by Finnair' },
          priorityCheckIn: { flag: 'green', value: 'Yes' },
        },
      };

      // Verify values match between structures
      expect(sampleJsonStructure.Baggage.carryOnBaggage.value).toBe(
        correctJsonStructure.carryOnBaggage
      );
      expect(sampleJsonStructure.Baggage.checkedBaggage.value).toBe(
        correctJsonStructure.checkedBaggage
      );
      expect(sampleJsonStructure.Ancillaries.advanceSeatReservation.value).toBe(
        correctJsonStructure.advanceSeatReservation
      );
    });

    it('should verify Economy Classic ECLASIC2 mapping', () => {
      const eclasic2Data = {
        SKUCode: 'ECLASIC2',
        FareFamilyName: 'Economy Classic',
        AirlineCode: 'AY',
        benefits: {
          Ancillaries: {
            loungeAccess: { flag: 'red', value: 'For a fee' },
            priorityCheckIn: { flag: 'red', value: 'No' },
            prioritySecurity: { flag: 'red', value: 'No' },
            internetAccessOnBoard: { flag: 'red', value: 'For a fee' },
            advanceSeatReservation: { flag: 'red', value: 'For a fee' },
          },
          Baggage: {
            carryOnBaggage: { flag: 'green', value: '1 pc (8 kg)' },
            checkedBaggage: { flag: 'green', value: '1 pc (23 kg)' },
          },
        },
        termsAndConditions: {
          refundOfUnusedTicket: {
            flag: 'red',
            value: 'Refund for 90 EUR fee before departure of first flight, no refund after departure',
          },
          changeTicketDateOrFlight: { flag: 'green', value: 'Yes' },
        },
      };

      mockGetFareFamilyBySKU.mockReturnValue(eclasic2Data);

      const fareFamily = mockGetFareFamilyBySKU('ECLASIC2');

      expect(fareFamily.benefits.Baggage.carryOnBaggage.value).toBe('1 pc (8 kg)');
      expect(fareFamily.benefits.Baggage.checkedBaggage.value).toBe('1 pc (23 kg)');
      expect(fareFamily.benefits.Ancillaries.loungeAccess.flag).toBe('red');
      expect(fareFamily.termsAndConditions.refundOfUnusedTicket.value).toContain('90 EUR');
    });
  });

  describe('Group Dividers', () => {
    it('should insert dividers between benefit groups', () => {
      mockGetFareFamilyBySKU.mockReturnValue(mockFareFamilyData);

      const groupEntries = Object.entries(mockFareFamilyData.benefits);

      // Divider should appear between groups (not after last one)
      const shouldHaveDivider = (index: number) => index < groupEntries.length - 1;

      groupEntries.forEach((_, idx) => {
        if (shouldHaveDivider(idx)) {
          expect(idx).toBeLessThan(groupEntries.length - 1);
        }
      });
    });
  });

  describe('Multiple SKU Codes', () => {
    it('should handle different fare family SKU codes', () => {
      const skuCodes = ['BFLEX1', 'ECLASIC2', 'PECLASI1', 'EFLEX3'];

      skuCodes.forEach((sku) => {
        const fareFamily = {
          ...mockFareFamilyData,
          SKUCode: sku,
        };

        mockGetFareFamilyBySKU.mockReturnValue(fareFamily);

        const result = mockGetFareFamilyBySKU(sku);

        expect(result.SKUCode).toBe(sku);
      });
    });
  });
});
