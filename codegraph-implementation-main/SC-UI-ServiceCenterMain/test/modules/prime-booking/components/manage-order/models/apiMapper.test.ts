import { mapManageOrderToConfirmation } from '@/modules/prime-booking/components/manage-order/models/apiMapper';

const mockApiResponse = {
  response: {
    id: 'ORDER123',
    pnrId: 'PNR456',
    creationDateTime: '2026-05-01T10:00:00Z',
    paymentTimeLimit: '2026-06-01T12:00:00Z',
    connections: [
      {
        originLocationCode: 'HEL',
        destinationLocationCode: 'LHR',
        duration: 9000,
        flights: [
          {
            id: 'FL001',
            fareFamilyCode: 'LIGHT',
            connectionTime: null,
          },
        ],
      },
    ],
    passengers: [
      {
        id: 'PAX1',
        passengerTypeCode: 'ADT',
        identityDetails: { title: 'MR', firstName: 'John', lastName: 'Doe' },
        contactDetails: {
          address: [{ isPrimary: true, streetAddress: '1 Main St', city: 'Helsinki', country: 'FI' }],
          mobile: [{ isPrimary: true, number: '+358401234567' }],
          email: [{ isPrimary: true, emailAddress: 'john.doe@example.com' }],
        },
      },
    ],
    services: [
      {
        quantity: 1,
        description: 'Extra baggage 20kg',
        statusCode: 'CONFIRMED',
        travelerId: 'PAX1',
        flightIds: ['FL001'],
        price: { totalPrices: [{ totalAmount: '25.00', currencyCode: 'EUR' }] },
      },
    ],
    seats: [],
    price: {
      totalPrices: [
        {
          base: { value: '200.00', currencyCode: 'EUR' },
          totalTaxes: { value: '40.00' },
          totalFees: { value: '5.00' },
          total: { currencyCode: 'EUR' },
        },
      ],
    },
    dataList: {
      location: {
        HEL: { cityName: 'Helsinki', cityCode: 'HEL', airportName: 'Helsinki-Vantaa Airport', countryCode: 'FI' },
        LHR: { cityName: 'London', cityCode: 'LON', airportName: 'Heathrow Airport', countryCode: 'GB' },
      },
      country: { FI: 'Finland', GB: 'Great Britain' },
      aircraft: {},
      airline: { AY: 'Finnair' },
      flights: {
        FL001: {
          departure: { locationCode: 'HEL', dateTime: '2026-06-15T08:00:00', terminal: '2' },
          arrival: { locationCode: 'LHR', dateTime: '2026-06-15T10:30:00', terminal: '5' },
          marketingAirlineCode: 'AY',
          marketingFlightNumber: '101',
          aircraftCode: '320',
          duration: 9000,
        },
      },
    },
  },
  warnings: [],
};

describe('mapManageOrderToConfirmation', () => {
  it('returns null for null input', () => {
    expect(mapManageOrderToConfirmation(null)).toBeNull();
  });

  it('returns null when response is missing', () => {
    expect(mapManageOrderToConfirmation({})).toBeNull();
    expect(mapManageOrderToConfirmation({ warnings: [] })).toBeNull();
  });

  it('returns a valid ManageOrderConfirmationModel', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse);
    expect(result).not.toBeNull();
  });

  it('maps orderId and pnrId', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.orderId).toBe('ORDER123');
    expect(result.pnrId).toBe('PNR456');
  });

  it('maps static agent and channel fields', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.agentId).toBe('API-Agent');
    expect(result.createdChannel).toBe('Finnair Channel');
  });

  it('maps createdTime from creationDateTime', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.createdTime).toBe('2026-05-01T10:00:00Z');
  });

  it('maps paymentDeadline from paymentTimeLimit', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.paymentDeadline).toBe('2026-06-01T12:00:00Z');
  });

  it('falls back to expirationDateTime for paymentDeadline', () => {
    const response = {
      response: {
        ...mockApiResponse.response,
        paymentTimeLimit: null,
        expirationDateTime: '2026-06-15T00:00:00Z',
      },
      warnings: [],
    };
    const result = mapManageOrderToConfirmation(response)!;
    expect(result.paymentDeadline).toBe('2026-06-15T00:00:00Z');
  });

  it('maps paymentStatus to Pending', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.paymentStatus).toBe('Pending');
  });

  it('maps overviewTab with connections', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.overviewTab.connections).toHaveLength(1);
    expect(result.overviewTab.connections[0].originCode).toBe('HEL');
  });

  it('maps passengers record', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.passenger['PAX1']).toBeDefined();
    expect(result.passenger['PAX1'].firstName).toBe('John');
  });

  it('maps servicesTab', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.servicesTab.services).toHaveLength(1);
    expect(result.servicesTab.services[0].serviceName).toBeTruthy();
  });

  it('maps fareSummary', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.fareSummary.flightFare).toBe(200);
    expect(result.fareSummary.currencyCode).toBe('EUR');
  });

  it('maps primaryContact', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.primaryContact).not.toBeNull();
    expect(result.primaryContact!.name.firstName).toBe('John');
  });

  it('maps sidebarData', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.sidebarData).toBeDefined();
    expect(result.sidebarData.locations.from).toBe('HEL');
    expect(result.sidebarData.locations.to).toBe('LHR');
  });

  it('maps warnings array', () => {
    const response = {
      ...mockApiResponse,
      warnings: [{ code: 'W001', message: 'Some warning', title: 'Warning' }],
    };
    const result = mapManageOrderToConfirmation(response)!;
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0].code).toBe('W001');
    expect(result.warnings[0].message).toBe('Some warning');
  });

  it('returns empty warnings array when warnings is not array', () => {
    const response = { ...mockApiResponse, warnings: null };
    const result = mapManageOrderToConfirmation(response)!;
    expect(result.warnings).toEqual([]);
  });

  it('maps empty priceBreakdownPerPassenger', () => {
    const result = mapManageOrderToConfirmation(mockApiResponse)!;
    expect(result.priceBreakdownPerPassenger).toEqual([]);
  });

  it('returns null when mapping throws an error', () => {
    // Provide data that causes an error inside the try block
    const badResponse = {
      response: {
        id: 'BAD',
        // connections is provided but dataList is missing keys to prevent crash
        get connections() { throw new Error('forced error'); }
      },
    };
    const result = mapManageOrderToConfirmation(badResponse);
    expect(result).toBeNull();
  });
});
