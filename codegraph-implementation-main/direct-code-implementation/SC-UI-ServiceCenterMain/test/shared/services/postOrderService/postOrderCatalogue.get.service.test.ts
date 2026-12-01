import { getPostOrderServiceCatalogue } from '@/shared/services/postOrderService';
import { postOrderServiceService } from '@/shared/services/postOrderService/postOrderServiceService';

jest.mock('@/shared/services/postOrderService/postOrderServiceService', () => ({
  postOrderServiceService: {
    getServicesCatalogueByOrderId: jest.fn(),
  },
}));

const mockGetServicesCatalogueByOrderId = postOrderServiceService.getServicesCatalogueByOrderId as jest.Mock;

function buildResponse() {
  return {
    datalist: {
      currency: {
        EUR: { name: 'Euro', decimalPlaces: 2 },
      },
      flights: {
        f1: { departure: { locationCode: 'AAA' }, arrival: { locationCode: 'BBB' } },
        f2: { departure: { locationCode: 'CCC' }, arrival: { locationCode: 'DDD' } },
      },
    },
    connections: [
      {
        origin: 'AAA',
        destination: 'DDD',
        passengers: [
          {
            id: 'p1',
            SKUs: [
              {
                id: 'bound-bag',
                name: 'Bound Baggage',
                unitType: 'Baggage',
                serviceCategory: 'Baggage',
                price: { totalPrices: [{ totalAmount: 40 }] },
              },
            ],
            segments: [
              {
                flightId: 'f1',
                SKUs: [
                  {
                    id: 'meal-1',
                    name: 'Chicken Meal',
                    unitType: 'Meal',
                    serviceCategory: 'Meal',
                    price: { totalPrices: [{ totalAmount: 15 }] },
                  },
                  {
                    id: 'extra-1',
                    name: 'Priority Boarding',
                    unitType: 'Others',
                    serviceCategory: 'Extras',
                    price: { totalPrices: [{ totalAmount: 20 }] },
                  },
                ],
              },
              {
                flightId: 'f2',
                SKUs: [
                  {
                    id: 'bag-f2',
                    name: 'Segment Baggage',
                    unitType: 'Baggage',
                    serviceCategory: 'Baggage',
                    price: { totalPrices: [{ totalAmount: 35 }] },
                  },
                  {
                    id: 'meal-f2',
                    name: 'Vegan Meal',
                    unitType: 'Meal',
                    serviceCategory: 'Meal',
                    price: { totalPrices: [{ totalAmount: 12 }] },
                  },
                ],
              },
            ],
          },
          {
            id: 'p2',
            SKUs: [],
            segments: [
              {
                flightId: 'f1',
                SKUs: [
                  {
                    id: 'meal-p2',
                    name: 'P2 Meal',
                    unitType: 'Meal',
                    serviceCategory: 'Meal',
                    price: { totalPrices: [{ totalAmount: 11 }] },
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
}

describe('getPostOrderServiceCatalogue', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns meal services for selected passenger and flight segment', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue(buildResponse());

    const result = await getPostOrderServiceCatalogue('order-meals', 'p1', 'f1', 0, 'AAA-BBB', 'meals');

    expect(result).toEqual([
      expect.objectContaining({ id: 'meal-1', name: 'Chicken Meal', currencyCode: 'EUR' }),
    ]);
    expect(result.find((service) => service.id === 'meal-p2')).toBeUndefined();
    expect(result.find((service) => service.id === 'bound-bag')).toBeUndefined();
  });

  it('returns baggage for second segment using selected route fallback', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue(buildResponse());

    const result = await getPostOrderServiceCatalogue('order-bag', 'p1', 'unknown-flight', 0, 'CCC-DDD', 'baggage');

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'bag-f2' }),
        expect.objectContaining({ id: 'bound-bag' }),
      ])
    );
  });

  it('returns extras only for extras mode', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue(buildResponse());

    const result = await getPostOrderServiceCatalogue('order-extra', 'p1', 'f1', 0, 'AAA-BBB', 'extras');

    expect(result).toEqual([expect.objectContaining({ id: 'extra-1', name: 'Priority Boarding' })]);
    expect(result.find((service) => service.id === 'meal-1')).toBeUndefined();
    expect(result.find((service) => service.id === 'bound-bag')).toBeUndefined();
  });

  it('falls back to bound-level mode when strict passenger and flight match is empty', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue(buildResponse());

    const result = await getPostOrderServiceCatalogue('order-fallback', 'missing-passenger', 'f1', 0, 'AAA-BBB', 'baggage');

    expect(result).toEqual([expect.objectContaining({ id: 'bound-bag' })]);
  });

  it('returns an empty list when the catalogue contains no services', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue({
      datalist: {
        currency: {
          EUR: { name: 'Euro', decimalPlaces: 2 },
        },
      },
      connections: [],
    });

    const result = await getPostOrderServiceCatalogue('order-empty', 'p1', 'f1', 0, 'AAA-BBB', 'meals');

    expect(result).toEqual([]);
  });

  it('uses cached responses for repeated lookups on the same order id', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue(buildResponse());

    const first = await getPostOrderServiceCatalogue('order-cache', 'p1', 'f1', 0, 'AAA-BBB', 'meals');
    const second = await getPostOrderServiceCatalogue('order-cache', 'p1', 'f1', 0, 'AAA-BBB', 'meals');

    expect(first).toEqual(second);
    expect(mockGetServicesCatalogueByOrderId).toHaveBeenCalledTimes(1);
    expect(mockGetServicesCatalogueByOrderId).toHaveBeenCalledWith('order-cache');
  });
});