import { mapRetrieveOrderToDisplayRows } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper'

describe('retrieveOrderSummaryMapper', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('maps retrieve-order seats and services into display rows', () => {
    const result = mapRetrieveOrderToDisplayRows({
      dataList: {
        flights: {
          F1: {
            departure: { locationCode: 'LHR' },
            arrival: { locationCode: 'HEL' },
            marketingAirlineCode: 'AY',
            marketingFlightNumber: '237',
          },
        },
      },
      passengers: [
        {
          id: 'P1',
          passengerTypeCode: 'ADT',
          identityDetails: { firstName: 'John', lastName: 'Doe' },
        },
      ],
      seats: [
        {
          id: 'SEAT1',
          flightId: 'F1',
          paymentStatus: 'PAID',
          price: {
            unitPrices: [
              {
                travelerIds: ['P1'],
                prices: [{ totalAmount: 20, currencyCode: 'EUR' }],
              },
            ],
          },
          seatSelections: [{ travelerId: 'P1', seatNumber: '12A' }],
        },
      ],
      services: [
        {
          travelerId: 'P1',
          code: 'MEAL1',
          categoryType: 'Meals',
          description: 'Hot Meal',
          quantity: 2,
          paymentStatus: 'PENDING',
          flightIds: ['F1'],
          price: { totalPrices: [{ totalAmount: 15, currencyCode: 'EUR' }] },
        },
      ],
    } as any)

    expect(result).toEqual([
      expect.objectContaining({
        id: 'seat-SEAT1-P1',
        passengerName: 'John Doe',
        serviceName: 'Chargeable Seat (12A)',
        paymentStatus: 'PAID',
        boundSegment: 'LHR-HEL',
        flight: 'AY237',
      }),
      expect.objectContaining({
        id: 'svc-P1-MEAL1-F1',
        passengerName: 'John Doe',
        serviceCategory: 'Meals',
        serviceName: 'Hot Meal',
        quantity: 2,
        paymentStatus: 'PENDING',
      }),
    ])
  })

  it('supports wrapped response input and missing optional data', () => {
    const result = mapRetrieveOrderToDisplayRows({
      response: {
        dataList: { flights: {} },
        passengers: [],
        seats: [
          {
            id: 'SEAT1',
            flightId: 'F1',
            seatSelections: [{ travelerId: 'P1', seatNumber: '14C' }],
          },
        ],
        services: [
          {
            travelerId: 'P2',
            code: 'BAG1',
            type: 'Baggage',
            name: 'Extra Bag',
            quantity: 1,
            flightIds: [],
          },
        ],
      },
    } as any)

    expect(result[0]).toEqual(
      expect.objectContaining({
        passengerName: 'P1',
        serviceName: 'Free Seat (14C)',
        boundSegment: 'F1',
        flight: '',
        currency: '',
      }),
    )
    expect(result[1]).toEqual(
      expect.objectContaining({
        passengerName: 'P2',
        serviceCategory: 'Baggage',
        serviceName: 'Extra Bag',
        flightId: '',
      }),
    )
  })
})