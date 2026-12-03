import {
  mapServicesTab,
  mapServices,
} from '@/modules/prime-booking/components/order-confirmation/models/mappers/serviceMapper';

const baseResponse = {
  passengers: [
    {
      id: 'PAX1',
      passengerTypeCode: 'ADT',
      identityDetails: { title: 'MR', firstName: 'John', lastName: 'Doe' },
    },
  ],
  services: [],
  dataList: {},
};

// ─── mapServicesTab ──────────────────────────────────────────────────────────

describe('order-confirmation mapServicesTab', () => {
  it('extracts travelerId and flightIds from unitPrices when top-level fields are missing', () => {
    const response = {
      ...baseResponse,
      services: [
        {
          quantity: 1,
          code: 'MEAL_CODE_100',
          description: 'Meal Choice',
          statusCode: 'KK',
          price: {
            unitPrices: [
              {
                travelerIds: ['PAX1'],
                flightIds: ['FLT-1'],
                prices: [{ totalAmount: 10, currencyCode: 'EUR' }],
              },
            ],
          },
        },
      ],
    };

    const result = mapServicesTab(response);
    expect(result.services[0].travelerId).toBe('PAX1');
    expect(result.services[0].flightIds).toEqual(['FLT-1']);
    expect(result.services[0].code).toBe('MEAL_CODE_100');
  });

  it('extracts service code and flightIds from parameters when not present elsewhere', () => {
    const response = {
      ...baseResponse,
      services: [
        {
          quantity: 1,
          description: 'Checked Bag',
          statusCode: 'CONFIRMED',
          travelerId: 'PAX1',
          parameters: [
            { code: 'serviceCode', value: 'BAG_CODE_22' },
            { code: 'flightIds', value: 'FLT-2, FLT-3' },
          ],
          price: { totalPrices: [{ totalAmount: 20, currencyCode: 'EUR' }] },
        },
      ],
    };

    const result = mapServicesTab(response);
    expect(result.services[0].code).toBe('BAG_CODE_22');
    expect(result.services[0].flightIds).toEqual(['FLT-2', 'FLT-3']);
  });

  it('returns empty services array when no services provided', () => {
    const result = mapServicesTab({ ...baseResponse, services: [] });
    expect(result.services).toEqual([]);
  });

  it('maps passenger data from first passenger', () => {
    const result = mapServicesTab(baseResponse);
    expect(result.passenger.firstName).toBe('John');
    expect(result.passenger.lastName).toBe('Doe');
    expect(result.passenger.title).toBe('MR');
    expect(result.passenger.type).toBe('ADT');
  });

  it('returns empty passenger when passengers array is empty', () => {
    const result = mapServicesTab({ ...baseResponse, passengers: [] });
    expect(result.passenger.firstName).toBe('');
    expect(result.passenger.lastName).toBe('');
  });

  it('maps service status via KK code', () => {
    const response = {
      ...baseResponse,
      services: [{ quantity: 1, code: 'SVC1', description: 'Meal', statusCode: 'KK', travelerId: 'PAX1', flightIds: ['F1'] }],
    };
    const result = mapServicesTab(response);
    expect(result.services[0].status).toBe('Confirmed');
  });

  it('maps service status via CONFIRMED code', () => {
    const response = {
      ...baseResponse,
      services: [{ quantity: 1, code: 'SVC2', description: 'Baggage', statusCode: 'CONFIRMED', travelerId: 'PAX1', flightIds: ['F2'] }],
    };
    const result = mapServicesTab(response);
    expect(result.services[0].status).toBe('Confirmed');
  });

  it('maps service with direct flightIds array', () => {
    const response = {
      ...baseResponse,
      services: [{ quantity: 2, code: 'SVC3', description: 'Extra legroom seat', statusCode: 'KK', travelerId: 'PAX1', flightIds: ['FLT-A', 'FLT-B'] }],
    };
    const result = mapServicesTab(response);
    expect(result.services[0].flightIds).toEqual(['FLT-A', 'FLT-B']);
    expect(result.services[0].count).toBe(2);
  });

  it('extracts price from totalPrices structure', () => {
    const response = {
      ...baseResponse,
      services: [{
        quantity: 1,
        description: 'Luggage',
        statusCode: 'KK',
        travelerId: 'PAX1',
        price: { totalPrices: [{ totalAmount: 45, currencyCode: 'EUR' }] },
      }],
    };
    const result = mapServicesTab(response);
    expect(result.services[0].price).toBe(45);
    expect(result.services[0].currencyCode).toBe('EUR');
  });

  it('categorises meal service correctly', () => {
    const response = {
      ...baseResponse,
      services: [{ quantity: 1, description: 'Chicken meal', statusCode: 'KK', travelerId: 'PAX1' }],
    };
    const result = mapServicesTab(response);
    expect(result.services[0].category).toBe('Meals');
  });

  it('uses formatProperCase on service description', () => {
    const response = {
      ...baseResponse,
      services: [{ quantity: 1, description: 'CHECKED BAGGAGE', statusCode: 'KK', travelerId: 'PAX1' }],
    };
    const result = mapServicesTab(response);
    expect(result.services[0].serviceName).toBe('Checked Baggage');
  });
});

// ─── mapServices ─────────────────────────────────────────────────────────────

describe('mapServices', () => {
  it('returns empty array for non-array input', () => {
    expect(mapServices(null as any)).toEqual([]);
    expect(mapServices(undefined as any)).toEqual([]);
    expect(mapServices('string' as any)).toEqual([]);
  });

  it('returns empty array for empty array', () => {
    expect(mapServices([])).toEqual([]);
  });

  it('maps multiple services', () => {
    const services = [
      { quantity: 1, description: 'Meal', statusCode: 'KK', travelerId: 'T1', flightIds: ['F1'] },
      { quantity: 2, description: 'Baggage', statusCode: 'CONFIRMED', travelerId: 'T1', flightIds: ['F2'] },
    ];
    const result = mapServices(services);
    expect(result).toHaveLength(2);
  });

  it('uses categoryType from service when available', () => {
    const services = [{ quantity: 1, description: 'Something', categoryType: 'CustomCategory', statusCode: 'KK' }];
    const result = mapServices(services);
    expect(result[0].category).toBe('CustomCategory');
    expect(result[0].categoryType).toBe('CustomCategory');
  });

  it('handles service with no description or name', () => {
    const services = [{ quantity: 1, statusCode: 'KK' }];
    const result = mapServices(services);
    expect(result[0].serviceName).toBe('');
  });

  it('extracts service price from unitPrices', () => {
    const services = [{
      quantity: 1,
      description: 'WiFi',
      statusCode: 'KK',
      price: { unitPrices: [{ prices: [{ totalAmount: 15 }] }] },
    }];
    const result = mapServices(services);
    expect(result[0].price).toBe(15);
  });

  it('returns 0 for price when no price structure exists', () => {
    const services = [{ quantity: 1, description: 'Free service', statusCode: 'KK' }];
    const result = mapServices(services);
    expect(result[0].price).toBe(0);
  });
});
