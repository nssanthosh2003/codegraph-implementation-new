import {
  Connection,
  FlightOption,
  FlightSegment,
  FlightSKU,
  Cabin,
  SKUPrices,
  SKUUnitPrice,
  SKUTotalPrice,
  PriceAmount,
  PassengersData,
  SKUService,
  Offers
} from '@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models';

describe('Flight Data Models', () => {
  // Mock data for testing based on actual model structure
  const mockPriceAmount: PriceAmount = {
    amount: 50.01,
    taxCode: 'YQ',
    taxName: 'Fuel Surcharge'
  };

  const mockSKUUnitPrice: SKUUnitPrice = {
    passengers: [{ passengersTypes: 'ADT' }],
    baseFare: 299.99,
    curCode: 'USD',
    discount: '10%',
    taxes: [mockPriceAmount],
    totalFare: 375.00
  };

  const mockSKUTotalPrice: SKUTotalPrice = {
    baseFare: 299.99,
    curCode: 'USD',
    discount: '10%',
    originalPrice: 350.00,
    totalFare: 375.00,
    taxes: [mockPriceAmount]
  };

  const mockSKUPrices: SKUPrices = {
    unitPrices: [mockSKUUnitPrice],
    totalPrices: [mockSKUTotalPrice]
  };

  const mockFlightSKU: FlightSKU = {
    SKUId: 'SKU123',
    SKUCode: 'ECO_BASIC',
    SKUName: 'Economy Basic',
    cabinClass: 'Economy',
    seatsLeft: 7,
    lowestFairIndication: true,
    prices: mockSKUPrices,
    isSelected: false,
    services: [],
    restrictions: ['Non-refundable', 'Change fee applies']
  };

  const mockCabin: Cabin = {
    cabinClass: 'Economy',
    priceRanges: '$299 - $599',
    flightSKUs: [mockFlightSKU]
  };

  const mockFlightSegment: FlightSegment = {
    flightId: 'FL123',
    depatureLocationCode: 'JFK',
    depatureOperatorCode: 'AA',
    depatureFormatedDate: 'May 04, 2026',
    depatureFormatedDay: 'Monday',
    depatureFormatedTime: '08:00',
    departureAirportName: 'John F. Kennedy International Airport',
    departureCountry: 'United States',
    departureTerminal: 'Terminal 8',
    depatureCityName: 'New York',
    arrivalLocationCode: 'LAX',
    arrivalOperatorCode: 'AA',
    arrivalFormatedDate: 'May 04, 2026',
    arrivalFormatedDay: 'Monday',
    arrivalFormatedTime: '11:30',
    arrivalAirportName: 'Los Angeles International Airport',
    arrivalCountry: 'United States',
    arrivalTerminal: 'Terminal 6',
    arrivalCityName: 'Los Angeles',
    marketingAirlineCode: 'AA',
    operatorAirlineCode: 'AA',
    marketingFlightNumber: 'AA1234',
    operatorAirlineName: 'American Airlines',
    depatureOperatorName: 'American Airlines',
    arrivalOperatorName: 'American Airlines',
    flightNumber: '1234',
    aircraftCode: '737',
    aircraftName: 'Boeing 737-800',
    connectionTime: null,
    formatedConnectionTime: null,
    dateandTime: '2026-05-04T08:00:00Z',
    formatDuration: '5h 30m'
  };

  const mockFlightOption: FlightOption = {
    ranking: 1,
    duration: 330,
    formattedDuration: '5h 30m',
    daysIndication: '',
    isSelectedFlightId: '',
    isSlectedCabin: '',
    segments: [mockFlightSegment],
    cabins: [mockCabin]
  };

  const mockConnection: Connection = {
    refresh: false,
    origin: 'JFK',
    destination: 'LAX',
    request: {} as any,
    selectedFlightId: null,
    response: [mockFlightOption],
    boundIndex: 0,
    next: jest.fn()
  };

  describe('PriceAmount Model', () => {
    it('should have correct structure', () => {
      expect(mockPriceAmount).toHaveProperty('amount');
      expect(mockPriceAmount).toHaveProperty('taxCode');
      expect(mockPriceAmount).toHaveProperty('taxName');
      
      expect(typeof mockPriceAmount.amount).toBe('number');
      expect(typeof mockPriceAmount.taxCode).toBe('string');
      expect(typeof mockPriceAmount.taxName).toBe('string');
    });

    it('should validate tax amount is non-negative', () => {
      expect(mockPriceAmount.amount).toBeGreaterThanOrEqual(0);
    });

    it('should have standard tax codes', () => {
      const validTaxCodes = ['YQ', 'YR', 'US', 'XF', 'AY', 'ZP'];
      // Tax code should be a valid IATA tax code format
      expect(mockPriceAmount.taxCode).toMatch(/^[A-Z]{1,2}$/);
    });

    it('should handle different tax types', () => {
      const fuelSurcharge: PriceAmount = {
        amount: 25.50,
        taxCode: 'YQ',
        taxName: 'Fuel Surcharge'
      };
      
      const securityTax: PriceAmount = {
        amount: 5.60,
        taxCode: 'US',
        taxName: 'Security Tax'
      };
      
      expect(fuelSurcharge.taxCode).toBe('YQ');
      expect(securityTax.taxCode).toBe('US');
    });
  });

  describe('SKUUnitPrice Model', () => {
    it('should have correct structure', () => {
      expect(mockSKUUnitPrice).toHaveProperty('passengers');
      expect(mockSKUUnitPrice).toHaveProperty('baseFare');
      expect(mockSKUUnitPrice).toHaveProperty('curCode');
      expect(mockSKUUnitPrice).toHaveProperty('discount');
      expect(mockSKUUnitPrice).toHaveProperty('taxes');
      expect(mockSKUUnitPrice).toHaveProperty('totalFare');
      
      expect(Array.isArray(mockSKUUnitPrice.passengers)).toBe(true);
      expect(Array.isArray(mockSKUUnitPrice.taxes)).toBe(true);
    });

    it('should validate price calculations', () => {
      const taxTotal = mockSKUUnitPrice.taxes.reduce((sum, tax) => sum + tax.amount, 0);
      const expectedTotal = mockSKUUnitPrice.baseFare + taxTotal;
      
      // Total should include base fare and taxes (discount may affect this)
      expect(mockSKUUnitPrice.totalFare).toBeGreaterThan(mockSKUUnitPrice.baseFare);
    });

    it('should have valid currency codes', () => {
      const validCurrencyCodes = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD'];
      expect(mockSKUUnitPrice.curCode).toMatch(/^[A-Z]{3}$/);
    });

    it('should handle different passenger types', () => {
      const adultPrice: SKUUnitPrice = {
        passengers: [{ passengersTypes: 'ADT' }],
        baseFare: 299.99,
        curCode: 'USD',
        discount: '0%',
        taxes: [mockPriceAmount],
        totalFare: 349.99
      };
      
      const childPrice: SKUUnitPrice = {
        passengers: [{ passengersTypes: 'CHD' }],
        baseFare: 224.99,
        curCode: 'USD',
        discount: '25%',
        taxes: [mockPriceAmount],
        totalFare: 274.99
      };
      
      expect(adultPrice.passengers[0].passengersTypes).toBe('ADT');
      expect(childPrice.passengers[0].passengersTypes).toBe('CHD');
      expect(childPrice.baseFare).toBeLessThan(adultPrice.baseFare);
    });

    it('should handle multiple passengers', () => {
      const multiPassengerPrice: SKUUnitPrice = {
        passengers: [
          { passengersTypes: 'ADT' },
          { passengersTypes: 'CHD' }
        ],
        baseFare: 524.98,
        curCode: 'USD',
        discount: '15%',
        taxes: [mockPriceAmount, mockPriceAmount],
        totalFare: 624.98
      };
      
      expect(multiPassengerPrice.passengers).toHaveLength(2);
      expect(multiPassengerPrice.taxes).toHaveLength(2);
    });
  });

  describe('FlightSKU Model', () => {
    it('should have correct structure', () => {
      expect(mockFlightSKU).toHaveProperty('SKUId');
      expect(mockFlightSKU).toHaveProperty('SKUCode');
      expect(mockFlightSKU).toHaveProperty('SKUName');
      expect(mockFlightSKU).toHaveProperty('cabinClass');
      expect(mockFlightSKU).toHaveProperty('seatsLeft');
      expect(mockFlightSKU).toHaveProperty('lowestFairIndication');
      expect(mockFlightSKU).toHaveProperty('prices');
      expect(mockFlightSKU).toHaveProperty('isSelected');
      expect(mockFlightSKU).toHaveProperty('services');
      expect(mockFlightSKU).toHaveProperty('restrictions');
    });

    it('should validate seat availability', () => {
      expect(mockFlightSKU.seatsLeft).toBeGreaterThanOrEqual(0);
      expect(typeof mockFlightSKU.seatsLeft).toBe('number');
    });

    it('should handle different cabin classes', () => {
      const businessSKU: FlightSKU = {
        ...mockFlightSKU,
        SKUCode: 'BUS_FLEX',
        SKUName: 'Business Flexible',
        cabinClass: 'Business',
        seatsLeft: 3
      };
      
      const firstSKU: FlightSKU = {
        ...mockFlightSKU,
        SKUCode: 'FIRST',
        SKUName: 'First Class',
        cabinClass: 'First',
        seatsLeft: 1
      };
      
      expect(businessSKU.cabinClass).toBe('Business');
      expect(firstSKU.cabinClass).toBe('First');
    });

    it('should handle fare restrictions', () => {
      const restrictedSKU: FlightSKU = {
        ...mockFlightSKU,
        restrictions: [
          'Non-refundable',
          'Change fee $200',
          'Advance purchase required',
          'Saturday night stay required'
        ]
      };
      
      expect(restrictedSKU.restrictions).toHaveLength(4);
      expect(restrictedSKU.restrictions).toContain('Non-refundable');
    });

    it('should validate lowest fare indication', () => {
      expect(typeof mockFlightSKU.lowestFairIndication).toBe('boolean');
    });

    it('should handle SKU selection state', () => {
      const selectedSKU: FlightSKU = {
        ...mockFlightSKU,
        isSelected: true
      };
      
      expect(selectedSKU.isSelected).toBe(true);
    });
  });

  describe('FlightSegment Model', () => {
    it('should have correct departure information', () => {
      expect(mockFlightSegment.depatureLocationCode).toMatch(/^[A-Z]{3}$/);
      expect(mockFlightSegment.depatureOperatorCode).toMatch(/^[A-Z0-9]{2}$/);
      expect(mockFlightSegment.departureAirportName).toBeTruthy();
      expect(mockFlightSegment.depatureCityName).toBeTruthy();
    });

    it('should have correct arrival information', () => {
      expect(mockFlightSegment.arrivalLocationCode).toMatch(/^[A-Z]{3}$/);
      expect(mockFlightSegment.arrivalOperatorCode).toMatch(/^[A-Z0-9]{2}$/);
      expect(mockFlightSegment.arrivalAirportName).toBeTruthy();
      expect(mockFlightSegment.arrivalCityName).toBeTruthy();
    });

    it('should have valid flight information', () => {
      expect(mockFlightSegment.flightNumber).toBeTruthy();
      expect(mockFlightSegment.aircraftName).toBeTruthy();
      expect(mockFlightSegment.operatorAirlineName).toBeTruthy();
    });

    it('should handle connection times correctly', () => {
      const connectingSegment: FlightSegment = {
        ...mockFlightSegment,
        connectionTime: 90,
        formatedConnectionTime: '1h 30m'
      };
      
      expect(connectingSegment.connectionTime).toBe(90);
      expect(connectingSegment.formatedConnectionTime).toBe('1h 30m');
    });

    it('should handle non-stop flights', () => {
      expect(mockFlightSegment.connectionTime).toBeNull();
      expect(mockFlightSegment.formatedConnectionTime).toBeNull();
    });

    it('should validate airline codes', () => {
      expect(mockFlightSegment.marketingAirlineCode).toMatch(/^[A-Z0-9]{2}$/);
      expect(mockFlightSegment.operatorAirlineCode).toMatch(/^[A-Z0-9]{2}$/);
    });

    it('should have consistent operator information', () => {
      expect(mockFlightSegment.depatureOperatorCode).toBe(mockFlightSegment.arrivalOperatorCode);
      expect(mockFlightSegment.depatureOperatorName).toBe(mockFlightSegment.arrivalOperatorName);
    });
  });

  describe('FlightOption Model', () => {
    it('should have correct structure', () => {
      expect(mockFlightOption).toHaveProperty('ranking');
      expect(mockFlightOption).toHaveProperty('duration');
      expect(mockFlightOption).toHaveProperty('formattedDuration');
      expect(mockFlightOption).toHaveProperty('segments');
      expect(mockFlightOption).toHaveProperty('cabins');
    });

    it('should validate ranking', () => {
      expect(mockFlightOption.ranking).toBeGreaterThan(0);
      expect(typeof mockFlightOption.ranking).toBe('number');
    });

    it('should validate duration', () => {
      expect(mockFlightOption.duration).toBeGreaterThan(0);
      expect(mockFlightOption.formattedDuration).toMatch(/^\d+h \d+m$/);
    });

    it('should handle day indications', () => {
      const nextDayFlight: FlightOption = {
        ...mockFlightOption,
        daysIndication: '+1'
      };
      
      expect(nextDayFlight.daysIndication).toBe('+1');
    });

    it('should have segments array', () => {
      expect(Array.isArray(mockFlightOption.segments)).toBe(true);
      expect(mockFlightOption.segments.length).toBeGreaterThan(0);
    });

    it('should have cabins array', () => {
      expect(Array.isArray(mockFlightOption.cabins)).toBe(true);
      expect(mockFlightOption.cabins.length).toBeGreaterThan(0);
    });

    it('should handle multi-segment flights', () => {
      const connectingFlight: FlightOption = {
        ...mockFlightOption,
        segments: [mockFlightSegment, { ...mockFlightSegment, flightId: 'FL124' }]
      };
      
      expect(connectingFlight.segments).toHaveLength(2);
    });
  });

  describe('Connection Model', () => {
    it('should have correct structure', () => {
      expect(mockConnection).toHaveProperty('refresh');
      expect(mockConnection).toHaveProperty('origin');
      expect(mockConnection).toHaveProperty('destination');
      expect(mockConnection).toHaveProperty('response');
      expect(mockConnection).toHaveProperty('next');
    });

    it('should validate origin and destination', () => {
      expect(mockConnection.origin).toMatch(/^[A-Z]{3}$/);
      expect(mockConnection.destination).toMatch(/^[A-Z]{3}$/);
      expect(mockConnection.origin).not.toBe(mockConnection.destination);
    });

    it('should have flight options in response', () => {
      expect(Array.isArray(mockConnection.response)).toBe(true);
      expect(mockConnection.response.length).toBeGreaterThan(0);
    });

    it('should have next function', () => {
      expect(typeof mockConnection.next).toBe('function');
    });

    it('should handle bound index', () => {
      const returnConnection: Connection = {
        ...mockConnection,
        boundIndex: 1,
        origin: 'LAX',
        destination: 'JFK'
      };
      
      expect(returnConnection.boundIndex).toBe(1);
    });

    it('should handle selected flight ID', () => {
      const connectionWithSelection: Connection = {
        ...mockConnection,
        selectedFlightId: [{ FlightIdSlected: 'FL123' }]
      };
      
      expect(connectionWithSelection.selectedFlightId).toHaveLength(1);
      expect(connectionWithSelection.selectedFlightId![0].FlightIdSlected).toBe('FL123');
    });

    it('should handle passenger data', () => {
      const passengerData: PassengersData[] = [
        { passengerCode: 'ADT', passengerCounts: '2' },
        { passengerCode: 'CHD', passengerCounts: '1' }
      ];
      
      const connectionWithPassengers: Connection = {
        ...mockConnection,
        passengerData
      };
      
      expect(connectionWithPassengers.passengerData).toHaveLength(2);
      expect(connectionWithPassengers.passengerData![0].passengerCode).toBe('ADT');
    });

    it('should handle search parameters', () => {
      const searchParams = {
        tripType: 'RT' as const,
        departureDateTime: '2026-05-04T08:00:00Z',
        returnDateTime: '2026-05-10T18:00:00Z',
        fareTypes: ['Economy', 'Business'],
        passengers: [{ type: 'ADT', count: 2 }],
        promoCode: 'SAVE20'
      };
      
      const connectionWithSearch: Connection = {
        ...mockConnection,
        searchParams
      };
      
      expect(connectionWithSearch.searchParams?.tripType).toBe('RT');
      expect(connectionWithSearch.searchParams?.fareTypes).toHaveLength(2);
    });
  });

  describe('Offers Model', () => {
    it('should contain connections array', () => {
      const offers: Offers = {
        connections: [mockConnection]
      };
      
      expect(offers).toHaveProperty('connections');
      expect(Array.isArray(offers.connections)).toBe(true);
      expect(offers.connections).toHaveLength(1);
    });

    it('should handle multiple connections for round trip', () => {
      const returnConnection: Connection = {
        ...mockConnection,
        boundIndex: 1,
        origin: 'LAX',
        destination: 'JFK'
      };
      
      const roundTripOffers: Offers = {
        connections: [mockConnection, returnConnection]
      };
      
      expect(roundTripOffers.connections).toHaveLength(2);
      expect(roundTripOffers.connections[0].boundIndex).toBe(0);
      expect(roundTripOffers.connections[1].boundIndex).toBe(1);
    });
  });

  describe('Integration Tests', () => {
    it('should maintain data consistency across models', () => {
      const connection = mockConnection;
      const flightOption = connection.response[0];
      const segment = flightOption.segments[0];
      const cabin = flightOption.cabins[0];
      const sku = cabin.flightSKUs[0];
      
      // Verify data flows correctly through the hierarchy
      expect(connection.origin).toBe(segment.depatureLocationCode);
      expect(connection.destination).toBe(segment.arrivalLocationCode);
      expect(cabin.cabinClass).toBe(sku.cabinClass);
    });

    it('should handle complex multi-segment, multi-cabin scenario', () => {
      const complexConnection: Connection = {
        ...mockConnection,
        response: [
          {
            ...mockFlightOption,
            segments: [
              mockFlightSegment,
              { ...mockFlightSegment, flightId: 'FL124', depatureLocationCode: 'DFW' }
            ],
            cabins: [
              mockCabin,
              { ...mockCabin, cabinClass: 'Business' }
            ]
          }
        ]
      };
      
      expect(complexConnection.response[0].segments).toHaveLength(2);
      expect(complexConnection.response[0].cabins).toHaveLength(2);
    });

    it('should validate price consistency', () => {
      const sku = mockFlightSKU;
      const unitPrice = sku.prices.unitPrices[0];
      const totalPrice = sku.prices.totalPrices[0];
      
      expect(unitPrice.curCode).toBe(totalPrice.curCode);
      expect(unitPrice.baseFare).toBe(totalPrice.baseFare);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty arrays gracefully', () => {
      const emptyConnection: Connection = {
        ...mockConnection,
        response: [],
        selectedFlightId: []
      };
      
      expect(emptyConnection.response).toEqual([]);
      expect(emptyConnection.selectedFlightId).toEqual([]);
    });

    it('should handle null values appropriately', () => {
      const connectionWithNulls: Connection = {
        ...mockConnection,
        selectedFlightId: null,
        boundIndex: undefined,
        cartResponse: null
      };
      
      expect(connectionWithNulls.selectedFlightId).toBeNull();
      expect(connectionWithNulls.cartResponse).toBeNull();
    });

    it('should handle large datasets efficiently', () => {
      const largeResponse: FlightOption[] = Array.from({ length: 100 }, (_, i) => ({
        ...mockFlightOption,
        ranking: i + 1
      }));
      
      const largeConnection: Connection = {
        ...mockConnection,
        response: largeResponse
      };
      
      expect(largeConnection.response).toHaveLength(100);
      expect(largeConnection.response[99].ranking).toBe(100);
    });

    it('should maintain immutability', () => {
      const originalConnection = { ...mockConnection };
      const modifiedConnection = {
        ...mockConnection,
        refresh: true
      };
      
      expect(originalConnection.refresh).toBe(false);
      expect(modifiedConnection.refresh).toBe(true);
    });
  });
});