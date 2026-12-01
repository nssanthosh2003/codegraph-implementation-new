import { mapOrderConfirmationToDisplayRows } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/orderConfirmationSummaryMapper'

describe('orderConfirmationSummaryMapper', () => {
  it('maps seats and services into display rows', () => {
    const result = mapOrderConfirmationToDisplayRows({
      overviewTab: {
        connections: [
          {
            flightTab: [
              {
                flight: { id: 'F1', airlineCode: 'AY', flightNumber: '237' },
                departureAirportCode: 'LHR',
                arrivalCode: 'HEL',
                seat: [
                  {
                    id: 'SEAT1',
                    seatNumber: '12A',
                    statusCode: 'RQST',
                    price: 20,
                    currencyCode: 'EUR',
                    flightId: 'F1',
                    passengerId: 'P1',
                  },
                ],
              },
            ],
          },
        ],
      },
      passenger: {
        P1: {
          firstName: 'John',
          lastName: 'Doe',
          type: 'ADT',
        },
      },
      servicesTab: {
        services: [
          {
            travelerId: 'P1',
            category: 'Meals',
            categoryType: 'Meal',
            serviceName: 'Hot Meal',
            price: 15,
            count: 2,
            currencyCode: 'EUR',
            flightIds: ['F1'],
            code: 'MEAL1',
          },
        ],
      },
    } as any)

    expect(result).toEqual([
      expect.objectContaining({
        id: 'seat-SEAT1',
        passengerName: 'John Doe',
        serviceCategory: 'Seat',
        serviceName: 'Seat (12A)',
        flight: 'AY237',
        boundSegment: 'LHR-HEL',
      }),
      expect.objectContaining({
        id: 'svc-P1-Meals-F1',
        passengerName: 'John Doe',
        serviceCategory: 'Meals',
        serviceName: 'Hot Meal',
        quantity: 2,
        type: 'MEAL1',
      }),
    ])
  })

  it('falls back gracefully when passengers or flight data are missing', () => {
    const result = mapOrderConfirmationToDisplayRows({
      overviewTab: {
        connections: [
          {
            flightTab: [
              {
                flight: { id: 'F1', airlineCode: 'AY', flightNumber: '237' },
                departureAirportCode: 'LHR',
                arrivalCode: 'HEL',
                seat: [
                  {
                    id: 'SEAT1',
                    seatNumber: '12A',
                    statusCode: 'RQST',
                    flightId: 'F1',
                    passengerId: 'UNKNOWN',
                  },
                ],
              },
            ],
          },
        ],
      },
      passenger: {},
      servicesTab: {
        services: [
          {
            travelerId: 'UNKNOWN',
            category: 'Meals',
            serviceName: 'Hot Meal',
            price: 15,
            count: 1,
            currencyCode: 'EUR',
            flightIds: ['UNKNOWN-FLIGHT'],
          },
        ],
      },
    } as any)

    expect(result[0]).toEqual(
      expect.objectContaining({
        passengerName: '',
        passengerType: '',
        boundSegment: 'LHR-HEL',
      }),
    )
    expect(result[1]).toEqual(
      expect.objectContaining({
        passengerName: '',
        boundSegment: 'UNKNOWN-FLIGHT',
        flight: '',
      }),
    )
  })
})