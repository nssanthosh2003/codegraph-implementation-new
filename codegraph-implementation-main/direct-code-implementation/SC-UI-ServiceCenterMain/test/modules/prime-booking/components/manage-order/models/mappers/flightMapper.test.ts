import { mapManageOrderOverviewTab } from '@/modules/prime-booking/components/manage-order/models/mappers/flightMapper';

const mockDataList = {
  location: {
    HEL: { cityName: 'Helsinki', cityCode: 'HEL', airportName: 'Helsinki-Vantaa Airport', countryCode: 'FI' },
    LHR: { cityName: 'London', cityCode: 'LON', airportName: 'Heathrow Airport', countryCode: 'GB' },
  },
  country: { FI: 'Finland', GB: 'Great Britain' },
  aircraft: { '320': 'Airbus A320' },
  airline: { AY: 'Finnair', BA: 'British Airways' },
  flights: {
    'FL001': {
      departure: { locationCode: 'HEL', dateTime: '2026-06-15T08:00:00', terminal: '2' },
      arrival: { locationCode: 'LHR', dateTime: '2026-06-15T10:30:00', terminal: '5' },
      marketingAirlineCode: 'AY',
      marketingFlightNumber: '101',
      aircraftCode: '320',
      operatingAirlineCode: 'AY',
      duration: 9000,
    },
  },
};

const mockResponse = {
  connections: [
    {
      originLocationCode: 'HEL',
      destinationLocationCode: 'LHR',
      duration: 9000,
      flights: [
        { id: 'FL001', fareFamilyCode: 'LIGHT', connectionTime: null },
      ],
    },
  ],
  dataList: mockDataList,
  passengers: [{ id: 'PAX1' }, { id: 'PAX2' }],
  seats: [],
};

describe('mapManageOrderOverviewTab', () => {
  it('returns an overviewTab with connections', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    expect(result.connections).toHaveLength(1);
  });

  it('maps connection origin and destination codes', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    const conn = result.connections[0];
    expect(conn.originCode).toBe('HEL');
    expect(conn.destinationCode).toBe('LHR');
  });

  it('resolves origin and destination names', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    const conn = result.connections[0];
    expect(conn.originName).toBe('Helsinki');
    expect(conn.destinationName).toBe('London');
  });

  it('maps connection duration', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    expect(result.connections[0].duration).toBe(9000);
  });

  it('maps flightTab segments', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    const segment = result.connections[0].flightTab[0];
    expect(segment.departureAirportCode).toBe('HEL');
    expect(segment.arrivalCode).toBe('LHR');
    expect(segment.fareFamilyCode).toBe('LIGHT');
  });

  it('maps flight data within segment', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    const segment = result.connections[0].flightTab[0];
    expect(segment.flight.id).toBe('FL001');
    expect(segment.flight.airlineCode).toBe('AY');
    expect(segment.flight.flightNumber).toBe(101);
    expect(segment.flight.aircraftName).toBe('Airbus A320');
    expect(segment.flight.operatorName).toBe('Finnair');
  });

  it('maps terminal as number', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    const segment = result.connections[0].flightTab[0];
    expect(segment.departureTerminal).toBe(2);
    expect(segment.arrivalTerminal).toBe(5);
  });

  it('maps passenger IDs', () => {
    const result = mapManageOrderOverviewTab(mockResponse);
    const segment = result.connections[0].flightTab[0];
    expect(segment.passengerTab).toEqual(['PAX1', 'PAX2']);
  });

  it('returns empty connections array when response has no connections', () => {
    const result = mapManageOrderOverviewTab({ ...mockResponse, connections: null });
    expect(result.connections).toHaveLength(0);
  });

  it('returns empty connections array when connections is not an array', () => {
    const result = mapManageOrderOverviewTab({ ...mockResponse, connections: {} });
    expect(result.connections).toHaveLength(0);
  });

  it('returns empty flightTab when flights is not an array', () => {
    const response = {
      ...mockResponse,
      connections: [{ ...mockResponse.connections[0], flights: null }],
    };
    const result = mapManageOrderOverviewTab(response);
    expect(result.connections[0].flightTab).toHaveLength(0);
  });

  it('handles missing flightData gracefully', () => {
    const response = {
      ...mockResponse,
      connections: [
        {
          ...mockResponse.connections[0],
          flights: [{ id: 'UNKNOWN_FLIGHT', fareFamilyCode: 'ECO', connectionTime: 3600 }],
        },
      ],
    };
    const result = mapManageOrderOverviewTab(response);
    const segment = result.connections[0].flightTab[0];
    expect(segment.flight.id).toBe('UNKNOWN_FLIGHT');
    expect(segment.flight.airlineCode).toBe('');
    expect(segment.layoverDetails).toBe('1h 0m');
  });

  it('maps seats for flights', () => {
    const response = {
      ...mockResponse,
      seats: [
        {
          id: 'SEAT001',
          flightId: 'FL001',
          seatSelections: [{ seatNumber: '12A', travelerId: 'PAX1' }],
        },
      ],
    };
    const result = mapManageOrderOverviewTab(response);
    const segment = result.connections[0].flightTab[0];
    expect(segment.seat).toHaveLength(1);
    expect(segment.seat[0].seatNumber).toBe('12A');
    expect(segment.seat[0].passengerId).toBe('PAX1');
  });

  it('falls back to locationCode as name when not in dataList', () => {
    const response = {
      ...mockResponse,
      connections: [
        {
          originLocationCode: 'XYZ',
          destinationLocationCode: 'ABC',
          duration: 1800,
          flights: [],
        },
      ],
    };
    const result = mapManageOrderOverviewTab(response);
    expect(result.connections[0].originName).toBe('XYZ');
    expect(result.connections[0].destinationName).toBe('ABC');
  });
});
