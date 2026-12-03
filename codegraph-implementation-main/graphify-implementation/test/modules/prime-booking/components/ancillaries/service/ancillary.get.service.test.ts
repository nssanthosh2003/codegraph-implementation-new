import {
  getServicesCatalogue,
  getServicesCatalogueByOrderId,
  transformServicesCatalogue,
} from '@/modules/prime-booking/components/ancillaries/service/ancillary.get.service'
import { serviceCatalogueService } from '@/shared/services/serviceCatalogue/serviceCatalogueService'
import { postOrderServiceService } from '@/shared/services/postOrderService/postOrderServiceService'

jest.mock('@/shared/services/serviceCatalogue/serviceCatalogueService')
jest.mock('@/shared/services/postOrderService/postOrderServiceService')

const mockService = serviceCatalogueService as jest.Mocked<typeof serviceCatalogueService>
const mockPostOrderService = postOrderServiceService as jest.Mocked<typeof postOrderServiceService>

const buildResponse = (overrides: any = {}) => ({
  connections: [
    {
      passengers: [
        {
          id: 'P1',
          type: 'ADT',
          segments: [
            {
              flightId: 'F1',
              SKUs: [
                {
                  id: 'SKU1',
                  code: 'MEAL-1',
                  name: 'hot meal',
                  serviceCategory: 'Hot Meals',
                  unitType: 'Meals',
                  unitCapping: 2,
                  serviceCapping: 1,
                  oncePerPassengerPerFlight: false,
                  quota: 10,
                  price: { totalPrices: [{ totalAmount: 25, baseAmount: 25 }] },
                },
              ],
            },
          ],
          SKUs: [
            {
              id: 'SKU2',
              code: 'BAG-1',
              name: 'extra baggage',
              serviceCategory: 'Extra Baggage',
              unitType: 'Baggage',
              unitCapping: 1,
              serviceCapping: 1,
              oncePerPassengerPerFlight: true,
              quota: 5,
              price: { totalPrices: [{ totalAmount: 50, baseAmount: 50 }] },
            },
          ],
        },
      ],
    },
  ],
  datalist: {
    flights: {
      F1: {
        operatingAirlineCode: 'AA',
        departure: { locationCode: 'NYC' },
        arrival: { locationCode: 'LAX' },
      },
    },
    airline: { AA: { name: 'American Airlines' } },
    currency: { USD: { name: 'US Dollar', decimalPlaces: 2 } },
  },
  serviceTypes: [
    { unitType: 'Meals', unitLevel: 'Flight', categoryTypes: ['Hot Meals'] },
    { unitType: 'Baggage', unitLevel: 'Bound', categoryTypes: ['Extra Baggage'] },
  ],
  ...overrides,
})

afterEach(() => jest.clearAllMocks())

describe('getServicesCatalogue', () => {
  it('calls serviceCatalogueService with the checkoutId', async () => {
    mockService.getServicesCatalogue.mockResolvedValue(buildResponse())

    await getServicesCatalogue('CKO123')

    expect(mockService.getServicesCatalogue).toHaveBeenCalledWith('CKO123')
  })

  it('rejects when the API call fails', async () => {
    mockService.getServicesCatalogue.mockRejectedValue(new Error('Network error'))

    await expect(getServicesCatalogue('CKO123')).rejects.toThrow('Network error')
  })

  it('maps the response to the current ServiceCatalogue shape', async () => {
    mockService.getServicesCatalogue.mockResolvedValue(buildResponse())

    const result = await getServicesCatalogue('CKO123')

    expect(result).toMatchObject({
      serviceInventory: expect.any(Array),
      serviceTypes: ['Meals', 'Baggage'],
      serviceCategories: expect.any(Array),
      serviceAvailabilityMap: expect.any(Object),
      currencyDetails: { code: 'USD', name: 'US Dollar', decimalPlaces: 2 },
      serviceTypeLevelMap: expect.objectContaining({ Meals: 'Segment', Baggage: 'Bound', Seats: 'Segment' }),
      serviceTypeCategoryMap: expect.objectContaining({ Meals: ['Hot Meals'], Baggage: ['Extra Baggage'] }),
      flightAirlineMap: expect.objectContaining({ F1: { code: 'AA', name: 'American Airlines' } }),
    })
  })

  it('builds segment and bound level services in serviceInventory', async () => {
    mockService.getServicesCatalogue.mockResolvedValue(buildResponse())

    const { serviceInventory } = await getServicesCatalogue('CKO123')

    expect(serviceInventory).toHaveLength(2)
    expect(serviceInventory).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'SKU1', code: 'MEAL-1', flightId: 'F1', passengerId: 'P1', type: 'Meals', quantity: 0 }),
        expect.objectContaining({ id: 'SKU2', code: 'BAG-1', flightId: '*', passengerId: 'P1', type: 'Baggage', quantity: 0 }),
      ]),
    )
  })

  it('marks service availability for segment and bound levels', async () => {
    mockService.getServicesCatalogue.mockResolvedValue(buildResponse())

    const { serviceAvailabilityMap } = await getServicesCatalogue('CKO123')

    expect(serviceAvailabilityMap.F1.Meals).toBe(true)
    expect(serviceAvailabilityMap['0'].Baggage).toBe(true)
  })

  it('returns empty serviceInventory and serviceCategories when connections is empty', async () => {
    mockService.getServicesCatalogue.mockResolvedValue(buildResponse({ connections: [] }))

    const { serviceInventory, serviceCategories } = await getServicesCatalogue('CKO123')

    expect(serviceInventory).toHaveLength(0)
    expect(serviceCategories).toHaveLength(0)
  })

  it('includes only the supported service type map entries', async () => {
    mockService.getServicesCatalogue.mockResolvedValue(buildResponse())

    const { serviceTypeLevelMap } = await getServicesCatalogue('CKO123')

    expect(serviceTypeLevelMap.Seats).toBe('Segment')
    expect(serviceTypeLevelMap.Meals).toBe('Segment')
    expect(serviceTypeLevelMap.Baggage).toBe('Bound')
  })

  it('calls getServicesCatalogueByOrderId with orderId and lastName params', async () => {
    mockPostOrderService.getServicesCatalogueByOrderId.mockResolvedValue(buildResponse())

    await getServicesCatalogueByOrderId('ORD123', 'DOE')

    expect(mockPostOrderService.getServicesCatalogueByOrderId).toHaveBeenCalledWith('ORD123', {
      lastName: 'DOE',
    })
  })

  it('maps post-order service response into ServiceCatalogue shape', async () => {
    mockPostOrderService.getServicesCatalogueByOrderId.mockResolvedValue(buildResponse())

    const result = await getServicesCatalogueByOrderId('ORD123', 'DOE')

    expect(result.serviceInventory.length).toBe(2)
    expect(result.serviceTypeCategoryMap.Meals).toEqual(['Hot Meals'])
    expect(result.serviceTypeLevelMap.Meals).toBe('Segment')
  })

  it('skips segment services for INF and INS passengers while keeping bound-level services', () => {
    const response = buildResponse({
      connections: [
        {
          passengers: [
            {
              id: 'P-INF',
              type: 'INF',
              segments: [
                {
                  flightId: 'F1',
                  SKUs: [
                    {
                      id: 'SKU-INF-SEG',
                      code: 'MEAL-INF',
                      name: 'inf meal',
                      serviceCategory: 'Hot Meals',
                      unitType: 'Meals',
                      price: { totalPrices: [{ totalAmount: 10, baseAmount: 10 }] },
                    },
                  ],
                },
              ],
              SKUs: [
                {
                  id: 'SKU-INF-BOUND',
                  code: 'BAG-INF',
                  name: 'inf bound bag',
                  serviceCategory: 'Extra Baggage',
                  unitType: 'Baggage',
                  price: { totalPrices: [{ totalAmount: 20, baseAmount: 20 }] },
                },
              ],
            },
            {
              id: 'P-INS',
              type: 'INS',
              segments: [
                {
                  flightId: 'F2',
                  SKUs: [
                    {
                      id: 'SKU-INS-SEG',
                      code: 'MEAL-INS',
                      name: 'ins meal',
                      serviceCategory: 'Hot Meals',
                      unitType: 'Meals',
                      price: { totalPrices: [{ totalAmount: 10, baseAmount: 10 }] },
                    },
                  ],
                },
              ],
              SKUs: [
                {
                  id: 'SKU-INS-BOUND',
                  code: 'BAG-INS',
                  name: 'ins bound bag',
                  serviceCategory: 'Extra Baggage',
                  unitType: 'Baggage',
                  price: { totalPrices: [{ totalAmount: 20, baseAmount: 20 }] },
                },
              ],
            },
          ],
        },
      ],
    })

    const result = transformServicesCatalogue(response as any)

    expect(result.serviceInventory).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'SKU-INF-BOUND', flightId: '*' }),
        expect.objectContaining({ id: 'SKU-INS-BOUND', flightId: '*' }),
      ]),
    )
    expect(result.serviceInventory).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'SKU-INF-SEG' }),
        expect.objectContaining({ id: 'SKU-INS-SEG' }),
      ]),
    )
    expect(result.serviceAvailabilityMap.F1).toBeUndefined()
    expect(result.serviceAvailabilityMap.F2).toBeUndefined()
  })

  it('builds airline map fallback with marketing code and empty airline name when missing in datalist', () => {
    const response = buildResponse({
      datalist: {
        flights: {
          F1: {
            marketingAirlineCode: 'BB',
            departure: { locationCode: 'LAX' },
            arrival: { locationCode: 'SFO' },
          },
          F2: {
            departure: { locationCode: 'SFO' },
            arrival: { locationCode: 'SEA' },
          },
        },
        airline: {},
        currency: { USD: { name: 'US Dollar', decimalPlaces: 2 } },
      },
    })

    const result = transformServicesCatalogue(response as any)

    expect(result.flightAirlineMap.F1).toEqual({ code: 'BB', name: '' })
    expect(result.flightAirlineMap.F2).toEqual({ code: '', name: '' })
  })

  it('maps currency and discount fallback values when discount fields are partial', () => {
    const response = buildResponse({
      datalist: {
        ...buildResponse().datalist,
        currency: { EUR: { name: 'Euro', decimalPlaces: 2 } },
      },
      connections: [
        {
          passengers: [
            {
              id: 'P1',
              type: 'ADT',
              segments: [
                {
                  flightId: 'F1',
                  SKUs: [
                    {
                      id: 'SKU-D1',
                      code: 'MEAL-D1',
                      name: 'discount meal',
                      serviceCategory: 'Hot Meals',
                      unitType: 'Meals',
                      price: {
                        totalPrices: [
                          {
                            totalAmount: 15,
                            baseAmount: 10,
                            discount: {
                              discountCodes: ['DISC10'],
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              ],
              SKUs: [],
            },
          ],
        },
      ],
    })

    const result = transformServicesCatalogue(response as any)

    expect(result.currencyDetails).toEqual({ code: 'EUR', name: 'Euro', decimalPlaces: 2 })
    expect(result.serviceInventory[0].price.discount).toEqual({
      discountCode: null,
      discountCodes: ['DISC10'],
      originalTotal: null,
      originalBase: null,
      originalTotalTaxes: null,
    })
  })

  it('uses default price and capping fallback values when sku metadata is missing', () => {
    const response = buildResponse({
      connections: [
        {
          passengers: [
            {
              id: 'P9',
              type: 'ADT',
              segments: [
                {
                  flightId: 'F1',
                  SKUs: [
                    {
                      id: 'SKU-FALLBACK',
                      code: 'GEN-1',
                      name: 'generic service',
                      serviceCategory: 'Misc',
                      unitType: 'Meals',
                    },
                  ],
                },
              ],
              SKUs: [],
            },
          ],
        },
      ],
    })

    const result = transformServicesCatalogue(response as any)
    const fallbackService = result.serviceInventory.find((service) => service.id === 'SKU-FALLBACK')

    expect(fallbackService).toMatchObject({
      unitCapping: 1,
      oncePerPassengerPerFlight: false,
      quota: null,
      price: {
        totalAmount: 0,
        baseAmount: 0,
        discount: null,
      },
    })
  })
})