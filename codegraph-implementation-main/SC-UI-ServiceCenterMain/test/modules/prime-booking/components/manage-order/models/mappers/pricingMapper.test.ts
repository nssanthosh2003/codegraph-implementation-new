import {
  mapManageOrderFareSummary,
  calculateManageOrderSeatsTotal,
  calculateManageOrderServicesTotal,
} from '@/modules/prime-booking/components/manage-order/models/mappers/pricingMapper';

const mockPriceResponse = {
  price: {
    totalPrices: [
      {
        base: { value: '200.00', currencyCode: 'EUR' },
        totalTaxes: { value: '50.00', currencyCode: 'EUR' },
        totalFees: { value: '10.00', currencyCode: 'EUR' },
        total: { currencyCode: 'EUR' },
      },
    ],
  },
  seats: [],
  services: [],
};

describe('mapManageOrderFareSummary', () => {
  it('returns correct fare summary with all amounts', () => {
    const result = mapManageOrderFareSummary(mockPriceResponse);
    expect(result.flightFare).toBe(200);
    expect(result.fareTaxes).toBe(50);
    expect(result.additionalCharges).toBe(10);
    expect(result.currencyCode).toBe('EUR');
  });

  it('calculates total as sum of all components', () => {
    const result = mapManageOrderFareSummary(mockPriceResponse);
    expect(result.total).toBe(260); // 200 + 50 + 10 + 0 (seats) + 0 (services)
  });

  it('includes seat and service amounts in total', () => {
    const response = {
      ...mockPriceResponse,
      seats: [
        {
          price: {
            totalPrices: [{ totalAmount: '30.00', totalTaxes: '5.00' }],
          },
        },
      ],
      services: [
        {
          quantity: 1,
          price: {
            totalPrices: [{ totalAmount: '20.00', totalTaxes: '3.00' }],
          },
        },
      ],
    };
    const result = mapManageOrderFareSummary(response);
    expect(result.seats).toBe(30);
    expect(result.services).toBe(20);
    expect(result.seatsTaxes).toBe(5);
    expect(result.servicesTaxes).toBe(3);
  });

  it('returns empty fare summary when price is null', () => {
    const result = mapManageOrderFareSummary({ price: null, seats: [], services: [] });
    expect(result.total).toBe(0);
    expect(result.flightFare).toBe(0);
    expect(result.currencyCode).toBe('');
  });

  it('returns empty fare summary when totalPrices is empty', () => {
    const result = mapManageOrderFareSummary({ price: { totalPrices: [] }, seats: [], services: [] });
    expect(result.total).toBe(0);
  });

  it('uses base currencyCode as fallback when total currencyCode is missing', () => {
    const response = {
      ...mockPriceResponse,
      price: {
        totalPrices: [
          {
            base: { value: '100.00', currencyCode: 'USD' },
            totalTaxes: { value: '10.00' },
            totalFees: { value: '0.00' },
          },
        ],
      },
    };
    const result = mapManageOrderFareSummary(response);
    expect(result.currencyCode).toBe('USD');
  });
});

describe('calculateManageOrderSeatsTotal', () => {
  it('returns zero for empty array', () => {
    expect(calculateManageOrderSeatsTotal([])).toEqual({ amount: 0, taxes: 0 });
  });

  it('returns zero for null input', () => {
    expect(calculateManageOrderSeatsTotal(null as any)).toEqual({ amount: 0, taxes: 0 });
  });

  it('sums seat amounts from totalPrices', () => {
    const seats = [
      { price: { totalPrices: [{ totalAmount: '50.00', totalTaxes: '5.00' }] } },
      { price: { totalPrices: [{ totalAmount: '40.00', totalTaxes: '4.00' }] } },
    ];
    const result = calculateManageOrderSeatsTotal(seats);
    expect(result.amount).toBe(90);
    expect(result.taxes).toBe(9);
  });

  it('uses baseAmount as fallback when totalAmount missing', () => {
    const seats = [
      { price: { totalPrices: [{ baseAmount: '30.00', totalTaxes: '0.00' }] } },
    ];
    const result = calculateManageOrderSeatsTotal(seats);
    expect(result.amount).toBe(30);
  });

  it('sums from unitPrices when totalPrices not available', () => {
    const seats = [
      {
        price: {
          unitPrices: [
            {
              prices: [{ totalAmount: '25.00', totalTaxes: '2.50' }],
            },
          ],
        },
      },
    ];
    const result = calculateManageOrderSeatsTotal(seats);
    expect(result.amount).toBe(25);
    expect(result.taxes).toBe(2.5);
  });

  it('handles seats with no price data', () => {
    const seats = [{ price: null }, { someOtherProp: true }];
    const result = calculateManageOrderSeatsTotal(seats as any);
    expect(result.amount).toBe(0);
    expect(result.taxes).toBe(0);
  });
});

describe('calculateManageOrderServicesTotal', () => {
  it('returns zero for empty array', () => {
    expect(calculateManageOrderServicesTotal([])).toEqual({ amount: 0, taxes: 0 });
  });

  it('returns zero for null input', () => {
    expect(calculateManageOrderServicesTotal(null as any)).toEqual({ amount: 0, taxes: 0 });
  });

  it('multiplies by quantity from totalPrices', () => {
    const services = [
      {
        quantity: 2,
        price: { totalPrices: [{ totalAmount: '15.00', totalTaxes: '1.50' }] },
      },
    ];
    const result = calculateManageOrderServicesTotal(services);
    expect(result.amount).toBe(30);
    expect(result.taxes).toBe(3);
  });

  it('defaults to quantity 1 if quantity not provided', () => {
    const services = [
      {
        price: { totalPrices: [{ totalAmount: '10.00', totalTaxes: '1.00' }] },
      },
    ];
    const result = calculateManageOrderServicesTotal(services);
    expect(result.amount).toBe(10);
  });

  it('uses unitPrices when totalPrices not available', () => {
    const services = [
      {
        quantity: 1,
        price: {
          unitPrices: [{ prices: [{ totalAmount: '8.00', totalTaxes: '0.80' }] }],
        },
      },
    ];
    const result = calculateManageOrderServicesTotal(services);
    expect(result.amount).toBe(8);
    expect(result.taxes).toBe(0.8);
  });

  it('uses baseAmount as fallback in totalPrices', () => {
    const services = [
      {
        quantity: 1,
        price: { totalPrices: [{ baseAmount: '12.00', totalTaxes: '0.00' }] },
      },
    ];
    const result = calculateManageOrderServicesTotal(services);
    expect(result.amount).toBe(12);
  });

  it('uses baseAmount fallback in unitPrices', () => {
    const services = [
      {
        quantity: 1,
        price: { unitPrices: [{ prices: [{ baseAmount: '7.00', totalTaxes: '0.00' }] }] },
      },
    ];
    const result = calculateManageOrderServicesTotal(services);
    expect(result.amount).toBe(7);
  });
});
