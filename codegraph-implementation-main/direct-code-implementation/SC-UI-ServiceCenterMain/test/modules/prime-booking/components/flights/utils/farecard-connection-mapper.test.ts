import {
  mapFareCardToConnection,
} from '@/modules/prime-booking/components/flights/utils/farecard-connection-mapper';

const mockSegment: any = {
  depatureLocationCode: 'JFK',
  arrivalLocationCode: 'LAX',
  depatureCityName: 'New York',
  arrivalCityName: 'Los Angeles',
  depatureFormatedDate: '10 May 2026',
  depatureFormatedTime: '10:00',
  depatureFormatedDay: 'Mon',
  arrivalFormatedDate: '10 May 2026',
  arrivalFormatedTime: '16:00',
  arrivalFormatedDay: 'Mon',
  marketingAirlineCode: 'AA',
  operatorAirlineCode: 'AA',
  operatorAirlineName: 'American Airlines',
  marketingFlightNumber: '101',
  depatureOperatorCode: 'AA',
  arrivalOperatorCode: 'AA',
  depatureOperatorName: 'American Airlines',
  aircraftCode: '738',
  aircraftName: 'Boeing 737',
};

const mockFlightOption: any = {
  segments: [mockSegment],
  formattedDuration: '6h 00m',
  daysIndication: '',
};

const mockSKU: any = {
  SKUId: 'sku123',
  SKUName: 'Economy Basic',
  prices: {
    totalPrices: [{ totalFare: 500, curCode: 'USD' }],
  },
};

const mockConnections: any[] = [
  {
    origin: 'JFK',
    destination: 'LAX',
    response: [mockFlightOption],
    request: {},
    selectedFlightId: null,
    refresh: false,
    passengerData: [
      { passengerCode: 'ADT', passengerCounts: '2' },
      { passengerCode: 'CHD', passengerCounts: '1' },
    ],
  },
];

describe('farecard-connection-mapper', () => {
  describe('mapFareCardToConnection', () => {
    it('should map flight option to Connection format', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result).toBeDefined();
      expect(result.origin).toBe('JFK');
      expect(result.destination).toBe('LAX');
    });

    it('should map departure and arrival location codes', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result.depatureLocationCode).toBe('JFK');
      expect(result.arrivalLocationCode).toBe('LAX');
    });

    it('should include farecard with SKU name and price', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result.farecard).toBeDefined();
      expect(result.farecard?.SKUName).toBe('Economy Basic');
      expect(result.farecard?.totalPrice).toBe(500);
      expect(result.farecard?.curCode).toBe('USD');
    });

    it('should extract stops from multiple segments', () => {
      const multiSegOption: any = {
        ...mockFlightOption,
        segments: [
          { ...mockSegment, arrivalLocationCode: 'ORD' },
          { ...mockSegment, depatureLocationCode: 'ORD', arrivalLocationCode: 'LAX' },
        ],
      };
      const result = mapFareCardToConnection(multiSegOption, mockSKU, 0, mockConnections);
      expect(result.stopsCode).toContain('ORD');
    });

    it('should use connection origin when available', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result.origin).toBe('JFK');
    });

    it('should use segment origin when no connection provided', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, undefined);
      expect(result.depatureLocationCode).toBe('JFK');
    });

    it('should map passenger data correctly', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result.passengersCount).toBeDefined();
      expect(Array.isArray(result.passengersCount)).toBe(true);
    });

    it('should handle empty connections array', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, []);
      expect(result).toBeDefined();
      expect(result.depatureLocationCode).toBe('JFK');
    });

    it('should handle SKU without price data', () => {
      const skuNoPrice: any = { SKUId: 'sku1', SKUName: 'Economy' };
      const result = mapFareCardToConnection(mockFlightOption, skuNoPrice, 0, mockConnections);
      expect(result.farecard?.totalPrice).toBe(0);
      expect(result.farecard?.curCode).toBe('');
    });

    it('should include response from original connection', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result.response).toBeDefined();
    });

    it('should map formatted date/time fields', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result.depatureFormatedDate).toBe('10 May 2026');
      expect(result.depatureFormatedTime).toBe('10:00');
      expect(result.arrivalFormatedDate).toBe('10 May 2026');
    });

    it('should handle segment with no operator names', () => {
      const segNoOperator: any = {
        ...mockSegment,
        depatureOperatorName: null,
        depatureOperatorCode: null,
        arrivalOperatorName: null,
        arrivalOperatorCode: null,
      };
      const optionNoOps: any = { segments: [segNoOperator], formattedDuration: '6h' };
      const result = mapFareCardToConnection(optionNoOps, mockSKU, 0, mockConnections);
      expect(result.operators).toBeDefined();
    });

    it('should map formatted duration', () => {
      const result = mapFareCardToConnection(mockFlightOption, mockSKU, 0, mockConnections);
      expect(result.formattedTotalDuration).toBe('6h 00m');
    });

    it('uses the requested connection index and handles sparse segments', () => {
      const connections = [
        { ...mockConnections[0], origin: 'JFK', destination: 'LAX' },
        { ...mockConnections[0], origin: 'LAX', destination: 'SFO' },
      ] as any[]
      const result = mapFareCardToConnection({ segments: [{}], formattedDuration: '1h' }, { SKUId: 'S1', SKUName: 'Basic' } as any, 1, connections)
      expect(result.origin).toBe('LAX')
      expect(result.destination).toBe('SFO')
    })

    it('handles sparse flight options and passengerData variants', () => {
      const sparseConnections = [{ origin: 'A', destination: 'B', passengerData: null, response: [] }] as any[]
      const result = mapFareCardToConnection({ segments: [], formattedDuration: '' } as any, null as any, 0, sparseConnections)
      expect(result).toBeDefined()
      expect(result.passengersCount).toEqual([])
    })

    it('handles an option with no segments, no connection, and no selected SKU', () => {
      const result = mapFareCardToConnection({ segments: undefined } as any, undefined as any, 3)
      expect(result.origin).toBe('')
      expect(result.destination).toBe('')
      expect(result.stopsCode).toEqual([])
      expect(result.operators).toEqual([])
      expect(result.flightNumbers).toEqual([])
      expect(result.passengersCount).toEqual([])
      expect(result.farecard).toMatchObject({ SKUName: '', SKUCode: '', totalPrice: 0, curCode: '' })
    })

    it('applies operator precedence and filters invalid passenger counts', () => {
      const option = {
        segments: [{
          depatureOperatorName: '', depatureOperatorCode: '',
          arrivalOperatorName: '', arrivalOperatorCode: 'ZZ',
          operatorAirlineName: 'Operating Airline', marketingAirlineCode: 'MK',
          marketingFlightNumber: '', flightNumber: '123',
        }],
        formattedDuration: '2h',
      }
      const current = {
        ...mockConnections[0],
        passengerData: [
          { passengerCode: '', passengerCounts: '2' },
          { passengerCode: 'ADT', passengerCounts: '0' },
          { passengerCode: 'CHD', passengerCounts: '3' },
        ],
      }
      const result = mapFareCardToConnection(option as any, {
        SKUName: 'Promo', SKUCode: 'P',
        prices: { totalPrices: [{ totalFare: 75, originalPrice: 100, curCode: 'EUR' }] },
      } as any, 0, [current])

      expect(result.operators).toEqual([
        { operatorsName: 'Operating Airline', operatorCode: 'ZZ', operatorType: 'arrival' },
      ])
      expect(result.flightNumbers[0]).toMatchObject({ flightoperatorcode: 'MK', operatorNumbers: '123' })
      expect(result.passengersCount).toEqual([{ passengerTypes: 'CHD', passengerCounts: 3 }])
      expect(result.farecard).toEqual({ SKUName: 'Promo', SKUCode: 'P', totalPrice: 75, curCode: 'EUR' })
    })
  });
});
