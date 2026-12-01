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
  });
});
