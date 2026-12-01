import {
  getSearchedPassengers,
  getAvailableFareTypes,
  getAvailablePassengerTypes,
  getAvailableDiscountCodes,
  getAvailableLoyaltyPrograms,
  getAvailablePromocodes,
  getFilteredPassengerTypes
} from '@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-data-utils';
import { FlightSearchFormData, AdditionalPassengerData } from '@/modules/prime-booking/components/flights/components/flight-search/models/flight-search.model';

describe('Flight Search Data Utils', () => {
  const mockSearchPanelData = {
    passengertypes: [
      { code: 'ADT', name: 'Adult', count: 9 },
      { code: 'CHD', name: 'Child', count: 8 },
      { code: 'INF', name: 'Infant', count: 1 }
    ],
    faretype: [
      { cffcode: 'EC', farename: 'Economy' },
      { cffcode: 'BC', farename: 'Business' },
      { cffcode: 'FC', farename: 'First Class' }
    ],
    ptcdiscountcodes: [
      {
        discountcode: 'SENIOR',
        name: 'Senior Discount',
        passengertypes: [{ code: 'ADT' }]
      },
      {
        discountcode: 'CHILD',
        name: 'Child Discount',
        passengertypes: [{ code: 'CHD' }]
      }
    ],
    frequentflyerprograms: [
      { companycode: 'AA', name: 'American Airlines' },
      { companycode: 'DL', name: 'Delta' }
    ],
    promoCode: [
      { code: 'SUMMER2026' },
      { code: 'WINTER2026' }
    ]
  };

  describe('getSearchedPassengers', () => {
    it('should build searched passengers for primary passenger', () => {
      const primaryPassenger: FlightSearchFormData = {
        from: 'JFK',
        to: 'LAX',
        departureDate: '2026-06-01',
        returnDate: '',
        isRoundTrip: false,
        adults: 2,
        children: 0,
        infants: 0,
        classTypes: ['Economy'],
        guestType: 'Adult',
        count: 2,
        discountCode: '',
        loyaltyProgram: '',
        memberId: ''
      };

      const result = getSearchedPassengers(mockSearchPanelData, primaryPassenger, []);

      expect(result.ADT).toBeDefined();
      expect(result.ADT).toHaveLength(2);
      expect(result.ADT[0].name).toBe('Adult');
      expect(result.ADT[0].type).toBe('ADT');
    });

    it('should include frequent flyer details when provided', () => {
      const primaryPassenger: FlightSearchFormData = {
        from: 'JFK',
        to: 'LAX',
        departureDate: '2026-06-01',
        returnDate: '',
        isRoundTrip: false,
        adults: 1,
        children: 0,
        infants: 0,
        classTypes: ['Economy'],
        guestType: 'Adult',
        count: 1,
        discountCode: '',
        loyaltyProgram: 'AA',
        memberId: '123456'
      };

      const result = getSearchedPassengers(mockSearchPanelData, primaryPassenger, []);

      expect(result.ADT[0].frequentFlyer).toBeDefined();
      expect(result.ADT[0].frequentFlyer?.companycode).toBe('AA');
      expect(result.ADT[0].frequentFlyer?.cardNumber).toBe('123456');
    });

    it('should include discount code when provided', () => {
      const primaryPassenger: FlightSearchFormData = {
        from: 'JFK',
        to: 'LAX',
        departureDate: '2026-06-01',
        returnDate: '',
        isRoundTrip: false,
        adults: 1,
        children: 0,
        infants: 0,
        classTypes: ['Economy'],
        guestType: 'Adult',
        count: 1,
        discountCode: 'SENIOR',
        loyaltyProgram: '',
        memberId: ''
      };

      const result = getSearchedPassengers(mockSearchPanelData, primaryPassenger, []);

      expect(result.ADT[0].discountCode).toBe('SENIOR');
    });

    it('should handle additional passengers', () => {
      const primaryPassenger: FlightSearchFormData = {
        from: 'JFK',
        to: 'LAX',
        departureDate: '2026-06-01',
        returnDate: '',
        isRoundTrip: false,
        adults: 1,
        children: 0,
        infants: 0,
        classTypes: ['Economy'],
        guestType: 'Adult',
        count: 1,
        discountCode: '',
        loyaltyProgram: '',
        memberId: ''
      };

      const additionalPassengers: AdditionalPassengerData[] = [
        {
          guestType: 'Child',
          count: 2,
          discountCode: 'CHILD',
          loyaltyProgram: '',
          memberId: ''
        }
      ];

      const result = getSearchedPassengers(mockSearchPanelData, primaryPassenger, additionalPassengers);

      expect(result.ADT).toHaveLength(1);
      expect(result.CHD).toBeDefined();
      expect(result.CHD).toHaveLength(2);
      expect(result.CHD[0].discountCode).toBe('CHILD');
    });

    it('should merge passengers of same type', () => {
      const primaryPassenger: FlightSearchFormData = {
        from: 'JFK',
        to: 'LAX',
        departureDate: '2026-06-01',
        returnDate: '',
        isRoundTrip: false,
        adults: 2,
        children: 0,
        infants: 0,
        classTypes: ['Economy'],
        guestType: 'Adult',
        count: 2,
        discountCode: '',
        loyaltyProgram: '',
        memberId: ''
      };

      const additionalPassengers: AdditionalPassengerData[] = [
        {
          guestType: 'Adult',
          count: 1,
          discountCode: 'SENIOR',
          loyaltyProgram: '',
          memberId: ''
        }
      ];

      const result = getSearchedPassengers(mockSearchPanelData, primaryPassenger, additionalPassengers);

      expect(result.ADT).toHaveLength(3);
      expect(result.ADT[0].discountCode).toBe('');
      expect(result.ADT[2].discountCode).toBe('SENIOR');
    });

    it('should handle passengers without frequent flyer', () => {
      const primaryPassenger: FlightSearchFormData = {
        from: 'JFK',
        to: 'LAX',
        departureDate: '2026-06-01',
        returnDate: '',
        isRoundTrip: false,
        adults: 1,
        children: 0,
        infants: 0,
        classTypes: ['Economy'],
        guestType: 'Adult',
        count: 1,
        discountCode: '',
        loyaltyProgram: '',
        memberId: ''
      };

      const result = getSearchedPassengers(mockSearchPanelData, primaryPassenger, []);

      expect(result.ADT[0].frequentFlyer).toBeUndefined();
    });
  });

  describe('getAvailableFareTypes', () => {
    it('should return fare types from search panel data', () => {
      const result = getAvailableFareTypes(mockSearchPanelData);

      expect(result).toHaveLength(3);
      expect(result[0].code).toBe('EC');
      expect(result[0].name).toBe('Economy');
      expect(result[0].cffcode).toBe('EC');
    });

    it('should return empty array when faretype is missing', () => {
      const result = getAvailableFareTypes({});
      expect(result).toEqual([]);
    });

    it('should return empty array when faretype is null', () => {
      const result = getAvailableFareTypes({ faretype: null });
      expect(result).toEqual([]);
    });

    it('should return empty array when faretype is undefined', () => {
      const result = getAvailableFareTypes({ faretype: undefined });
      expect(result).toEqual([]);
    });

    it('should handle empty faretype array', () => {
      const result = getAvailableFareTypes({ faretype: [] });
      expect(result).toEqual([]);
    });
  });

  describe('getAvailablePassengerTypes', () => {
    it('should return passenger types from search panel data', () => {
      const result = getAvailablePassengerTypes(mockSearchPanelData);

      expect(result).toHaveLength(3);
      expect(result[0].code).toBe('ADT');
      expect(result[0].name).toBe('Adult');
      expect(result[0].count).toBe(9);
    });

    it('should return empty array when passengertypes is missing', () => {
      const result = getAvailablePassengerTypes({});
      expect(result).toEqual([]);
    });

    it('should return empty array when passengertypes is null', () => {
      const result = getAvailablePassengerTypes({ passengertypes: null });
      expect(result).toEqual([]);
    });

    it('should return empty array when passengertypes is undefined', () => {
      const result = getAvailablePassengerTypes({ passengertypes: undefined });
      expect(result).toEqual([]);
    });

    it('should handle empty passengertypes array', () => {
      const result = getAvailablePassengerTypes({ passengertypes: [] });
      expect(result).toEqual([]);
    });
  });

  describe('getAvailableDiscountCodes', () => {
    it('should return discount codes for Adult passenger type', () => {
      const result = getAvailableDiscountCodes(mockSearchPanelData, 'Adult');

      expect(result).toHaveLength(1);
      expect(result[0].code).toBe('SENIOR');
      expect(result[0].name).toBe('Senior Discount');
    });

    it('should return discount codes for Child passenger type', () => {
      const result = getAvailableDiscountCodes(mockSearchPanelData, 'Child');

      expect(result).toHaveLength(1);
      expect(result[0].code).toBe('CHILD');
      expect(result[0].name).toBe('Child Discount');
    });

    it('should return empty array when no discount codes available for passenger type', () => {
      const result = getAvailableDiscountCodes(mockSearchPanelData, 'Infant');
      expect(result).toEqual([]);
    });

    it('should return empty array when ptcdiscountcodes is missing', () => {
      const result = getAvailableDiscountCodes({}, 'Adult');
      expect(result).toEqual([]);
    });

    it('should return empty array when ptcdiscountcodes is null', () => {
      const result = getAvailableDiscountCodes({ ptcdiscountcodes: null }, 'Adult');
      expect(result).toEqual([]);
    });

    it('should return empty array when passenger type is not found', () => {
      const result = getAvailableDiscountCodes(mockSearchPanelData, 'Unknown');
      expect(result).toEqual([]);
    });
  });

  describe('getAvailableLoyaltyPrograms', () => {
    it('should return loyalty programs from search panel data', () => {
      const result = getAvailableLoyaltyPrograms(mockSearchPanelData);

      expect(result).toHaveLength(2);
      expect(result[0].code).toBe('AA');
      expect(result[0].name).toBe('American Airlines');
    });

    it('should return empty array when frequentflyerprograms is missing', () => {
      const result = getAvailableLoyaltyPrograms({});
      expect(result).toEqual([]);
    });

    it('should return empty array when frequentflyerprograms is null', () => {
      const result = getAvailableLoyaltyPrograms({ frequentflyerprograms: null });
      expect(result).toEqual([]);
    });

    it('should return empty array when frequentflyerprograms is undefined', () => {
      const result = getAvailableLoyaltyPrograms({ frequentflyerprograms: undefined });
      expect(result).toEqual([]);
    });

    it('should handle empty frequentflyerprograms array', () => {
      const result = getAvailableLoyaltyPrograms({ frequentflyerprograms: [] });
      expect(result).toEqual([]);
    });
  });

  describe('getAvailablePromocodes', () => {
    it('should return promo codes from search panel data', () => {
      const result = getAvailablePromocodes(mockSearchPanelData);

      expect(result).toHaveLength(2);
      expect(result[0].code).toBe('SUMMER2026');
      expect(result[1].code).toBe('WINTER2026');
    });

    it('should return empty array when promoCode is missing', () => {
      const result = getAvailablePromocodes({});
      expect(result).toEqual([]);
    });

    it('should return empty array when promoCode is null', () => {
      const result = getAvailablePromocodes({ promoCode: null });
      expect(result).toEqual([]);
    });

    it('should return empty array when promoCode is undefined', () => {
      const result = getAvailablePromocodes({ promoCode: undefined });
      expect(result).toEqual([]);
    });

    it('should handle empty promoCode array', () => {
      const result = getAvailablePromocodes({ promoCode: [] });
      expect(result).toEqual([]);
    });
  });

  describe('Edge Cases', () => {
    it('should handle null search panel data', () => {
      const result = getAvailableFareTypes(null);
      expect(result).toEqual([]);
    });

    it('should handle undefined search panel data', () => {
      const result = getAvailablePassengerTypes(undefined);
      expect(result).toEqual([]);
    });

    it('should handle search panel data with missing passenger type codes', () => {
      const invalidData = {
        passengertypes: [
          { name: 'Adult', count: 9 }
        ]
      };
      const result = getAvailablePassengerTypes(invalidData);
      expect(result[0].code).toBeUndefined();
    });

    it('should handle loyalty program without company code', () => {
      const invalidData = {
        frequentflyerprograms: [
          { name: 'Test Program' }
        ]
      };
      const result = getAvailableLoyaltyPrograms(invalidData);
      expect(result[0].code).toBeUndefined();
    });

    it('should handle promo code without code field', () => {
      const invalidData = {
        promoCode: [
          { name: 'Test Promo' }
        ]
      };
      const result = getAvailablePromocodes(invalidData);
      expect(result[0].code).toBeUndefined();
    });

    it('should handle discount codes with empty passenger types array', () => {
      const invalidData = {
        passengertypes: [{ code: 'ADT', name: 'Adult' }],
        ptcdiscountcodes: [
          {
            discountcode: 'TEST',
            name: 'Test Discount',
            passengertypes: []
          }
        ]
      };
      const result = getAvailableDiscountCodes(invalidData, 'Adult');
      expect(result).toEqual([]);
    });
  });

  describe('passenger ordering and filtering', () => {
    const filteringData = {
      passengertypes: [
        { code: 'ZZZ', name: 'Other', count: 2 },
        { code: 'INS', name: 'Infant Seat', count: 2 },
        { code: 'INF', name: 'Infant', count: 2 },
        { code: 'C15', name: 'Teen', count: 4 },
        { code: 'CHD', name: 'Child', count: 8 },
        { code: 'ADT', name: 'Adult', count: 9 },
      ],
    };

    const flightSearch = {
      guestType: 'Adult',
      count: 1,
    } as FlightSearchFormData;

    it('sorts known passenger codes before unknown codes', () => {
      expect(getAvailablePassengerTypes(filteringData).map((item) => item.code))
        .toEqual(['ADT', 'CHD', 'C15', 'INF', 'INS', 'ZZZ']);
    });

    it('returns no filtered types without passenger configuration', () => {
      expect(getFilteredPassengerTypes({}, flightSearch, [])).toEqual([]);
    });

    it('returns all passenger types below the non-infant limit', () => {
      expect(getFilteredPassengerTypes(filteringData, flightSearch, []))
        .toHaveLength(6);
    });

    it('returns only infant types at the nine-passenger limit', () => {
      const result = getFilteredPassengerTypes(
        filteringData,
        { ...flightSearch, count: 8 },
        [{
          guestType: 'Child',
          count: 1,
          discountCode: '',
          loyaltyProgram: '',
          memberId: '',
        }],
      );

      expect(result.map((item) => item.code)).toEqual(['INF', 'INS']);
    });

    it('does not count infant passengers toward the limit', () => {
      const result = getFilteredPassengerTypes(
        filteringData,
        { ...flightSearch, guestType: 'Infant', count: 9 },
        [{
          guestType: 'Infant Seat',
          count: 9,
          discountCode: '',
          loyaltyProgram: '',
          memberId: '',
        }],
      );

      expect(result).toHaveLength(6);
    });

    it('excludes the currently edited passenger from the capacity total', () => {
      const additionalPassengers = [
        {
          guestType: 'Child',
          count: 8,
          discountCode: '',
          loyaltyProgram: '',
          memberId: '',
        },
      ];

      expect(getFilteredPassengerTypes(filteringData, flightSearch, additionalPassengers))
        .toHaveLength(2);
      expect(getFilteredPassengerTypes(filteringData, flightSearch, additionalPassengers, 0))
        .toHaveLength(6);
    });

    it('ignores additional passengers without a type or count', () => {
      expect(getFilteredPassengerTypes(filteringData, flightSearch, [
        {
          guestType: '',
          count: undefined as any,
          discountCode: '',
          loyaltyProgram: '',
          memberId: '',
        },
      ])).toHaveLength(6);
    });
  });

  describe('loyalty sorting', () => {
    it('places Finnair first by code', () => {
      const result = getAvailableLoyaltyPrograms({
        frequentflyerprograms: [
          { companycode: 'BA', name: 'British Airways' },
          { companycode: 'AY', name: 'Other Label' },
        ],
      });

      expect(result[0].code).toBe('AY');
    });

    it('places Finnair first by name and sorts remaining names', () => {
      const result = getAvailableLoyaltyPrograms({
        frequentflyerprograms: [
          { companycode: 'ZZ', name: 'Zulu' },
          { companycode: 'FX', name: 'Finnair Plus' },
          { companycode: 'AA', name: 'Alpha' },
        ],
      });

      expect(result.map((item) => item.code)).toEqual(['FX', 'AA', 'ZZ']);
    });
  });
});
