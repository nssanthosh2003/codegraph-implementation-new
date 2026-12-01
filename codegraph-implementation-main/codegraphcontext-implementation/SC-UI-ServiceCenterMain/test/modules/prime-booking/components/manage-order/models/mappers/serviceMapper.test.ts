import { mapManageOrderServicesTab } from '@/modules/prime-booking/components/manage-order/models/mappers/serviceMapper';

const mockPassenger = {
  id: 'PAX1',
  passengerTypeCode: 'ADT',
  identityDetails: { title: 'MR', firstName: 'John', lastName: 'Doe' },
};

const mockServiceWithTotalPrice = {
  quantity: 1,
  description: 'Extra Baggage 20kg',
  statusCode: 'CONFIRMED',
  travelerId: 'PAX1',
  flightIds: ['FL001'],
  price: { totalPrices: [{ totalAmount: '25.00', currencyCode: 'EUR' }] },
};

const mockServiceWithUnitPrice = {
  quantity: 2,
  name: 'In-flight wifi service',
  statusCode: 'KK',
  travelerId: 'PAX2',
  flightIds: ['FL002'],
  price: {
    unitPrices: [{ prices: [{ totalAmount: '10.00', currencyCode: 'USD' }] }],
  },
};

const mockResponse = {
  passengers: [mockPassenger],
  services: [mockServiceWithTotalPrice],
  dataList: {},
};

describe('mapManageOrderServicesTab', () => {
  it('returns services tab with passenger info', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.passenger.firstName).toBe('John');
    expect(result.passenger.type).toBe('ADT');
  });

  it('maps services array correctly', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.services).toHaveLength(1);
  });

  it('maps service count', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.services[0].count).toBe(1);
  });

  it('maps service name in proper case', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    // formatManageOrderProperCase capitalizes first letter of each word boundary;
    // '20kg' -> '20kg' since '2' starts the word, not 'k'
    expect(result.services[0].serviceName).toBe('Extra Baggage 20kg');
  });

  it('maps service status from statusCode', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.services[0].status).toBe('Confirmed');
  });

  it('maps service price from totalPrices', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.services[0].price).toBe(25);
  });

  it('maps service currencyCode from totalPrices', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.services[0].currencyCode).toBe('EUR');
  });

  it('maps travelerId and flightIds', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.services[0].travelerId).toBe('PAX1');
    expect(result.services[0].flightIds).toEqual(['FL001']);
  });

  it('maps category from baggage keyword', () => {
    const result = mapManageOrderServicesTab(mockResponse);
    expect(result.services[0].category).toBe('Baggage');
  });

  it('maps category from wifi keyword via name field', () => {
    const response = { ...mockResponse, services: [mockServiceWithUnitPrice] };
    const result = mapManageOrderServicesTab(response);
    expect(result.services[0].category).toBe('Internet');
  });

  it('maps service price from unitPrices', () => {
    const response = { ...mockResponse, services: [mockServiceWithUnitPrice] };
    const result = mapManageOrderServicesTab(response);
    expect(result.services[0].price).toBe(10);
    expect(result.services[0].currencyCode).toBe('USD');
  });

  it('maps service with KK status to Confirmed', () => {
    const response = { ...mockResponse, services: [mockServiceWithUnitPrice] };
    const result = mapManageOrderServicesTab(response);
    expect(result.services[0].status).toBe('Confirmed');
  });

  it('returns empty services array when services is empty', () => {
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [] });
    expect(result.services).toHaveLength(0);
  });

  it('returns empty passenger when no passengers', () => {
    const result = mapManageOrderServicesTab({ ...mockResponse, passengers: [] });
    expect(result.passenger.firstName).toBe('');
    expect(result.passenger.type).toBe('');
  });

  it('handles service with no price data (returns 0)', () => {
    const service = { quantity: 1, description: 'Mystery service', statusCode: 'PENDING' };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service] });
    expect(result.services[0].price).toBe(0);
    expect(result.services[0].currencyCode).toBe('');
  });

  it('handles service with baseAmount fallback in totalPrices', () => {
    const service = {
      quantity: 1,
      description: 'Lounge access',
      statusCode: 'CONFIRMED',
      price: { totalPrices: [{ baseAmount: '50.00', currencyCode: 'GBP' }] },
    };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service] });
    expect(result.services[0].price).toBe(50);
  });

  it('handles service with baseAmount fallback in unitPrices', () => {
    const service = {
      quantity: 1,
      description: 'Priority boarding',
      statusCode: 'CONFIRMED',
      price: { unitPrices: [{ prices: [{ baseAmount: '15.00', currencyCode: 'EUR' }] }] },
    };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service] });
    expect(result.services[0].price).toBe(15);
  });

  it('handles service with price.currencyCode fallback', () => {
    const service = {
      quantity: 1,
      description: 'Meal service',
      statusCode: 'CONFIRMED',
      price: { currencyCode: 'SEK' },
    };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service] });
    expect(result.services[0].currencyCode).toBe('SEK');
  });

  it('handles service with categoryType property', () => {
    const service = {
      quantity: 1,
      categoryType: 'Meals',
      description: 'Vegetarian meal',
      statusCode: 'CONFIRMED',
      price: {},
    };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service] });
    expect(result.services[0].category).toBe('Meals');
  });

  // ─── code field mapping (root-cause fix) ─────────────────────────────────────

  it('maps service code field from service.code', () => {
    const service = {
      ...mockServiceWithTotalPrice,
      code: 'BCML',
    };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service] });
    expect(result.services[0].code).toBe('BCML');
  });

  it('maps service code as empty string when service.code is absent', () => {
    const service = { ...mockServiceWithTotalPrice };
    // Ensure code is not present
    const { code: _omit, ...serviceWithoutCode } = service as any;
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [serviceWithoutCode] });
    expect(result.services[0].code).toBe('');
  });

  it('maps service code as empty string when service.code is null', () => {
    const service = { ...mockServiceWithTotalPrice, code: null };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service as any] });
    expect(result.services[0].code).toBe('');
  });

  it('maps service code preserving the original value', () => {
    const service = { ...mockServiceWithTotalPrice, code: 'PRCS' };
    const result = mapManageOrderServicesTab({ ...mockResponse, services: [service] });
    expect(result.services[0].code).toBe('PRCS');
  });

  it('maps multiple services each with their own code', () => {
    const services = [
      { ...mockServiceWithTotalPrice, code: 'BCML', travelerId: 'PAX1' },
      { ...mockServiceWithUnitPrice, code: 'PRCS', travelerId: 'PAX2' },
    ];
    const result = mapManageOrderServicesTab({ ...mockResponse, services });
    expect(result.services[0].code).toBe('BCML');
    expect(result.services[1].code).toBe('PRCS');
  });
});
