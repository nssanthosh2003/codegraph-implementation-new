import { buildSeatsLeftPanelModel } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/buildSeatsLeftPanelModel'

describe('buildSeatsLeftPanelModel', () => {
  const seatMapData = {
    seatmaps: [
      {
        decks: [
          {
            seats: [
              {
                seatNumber: '1A',
                travelers: [{ id: 'P1', packServiceIds: ['B1'], prices: [{ total: 15, currencyCode: 'USD' }] }],
              },
              {
                seatNumber: '1B',
                travelers: [{ id: 'P2', packServiceIds: [], prices: [{ total: 0, currencyCode: 'USD' }] }],
              },
            ],
          },
        ],
      },
    ],
    services: {
      B1: {
        packDetails: { subServiceIds: [{ SKUs: { name: 'comfort combo' } }] },
        prices: { totalPrices: [{ total: 12.5, currencyCode: 'USD', discount: { originalTotal: 18 } }] },
      },
    },
  } as any

  const passengers = [
    { id: 'P1', firstName: 'John', lastName: 'Doe', type: 'ADT' },
    { id: 'P2', firstName: 'Jane', lastName: 'Roe', type: 'ADT' },
  ] as any

  const cartPassengers = [
    { id: 'P1', personalDetails: { loyaltyProgram: 'FF', memberId: '001' } },
    { id: 'P2', personalDetails: { loyaltyProgram: 'FF', memberId: '002' } },
  ] as any

  it('returns undefined when seat map is unavailable', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: { P1: { seatNumber: '1A', passengerId: 'P1' } },
      passengers,
      seatMapData: null,
      cartPassengers,
    })

    expect(result).toBeUndefined()
  })

  it('returns undefined when no selected passenger seats exist', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: {},
      passengers,
      seatMapData,
      cartPassengers,
    })

    expect(result).toBeUndefined()
  })

  it('builds panel model with bundle mapping and counts', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: {
        P1: { seatNumber: '1A', passengerId: 'P1', bundleId: 'B1' },
        P2: { seatNumber: '1B', passengerId: 'P2' },
      },
      passengers,
      seatMapData,
      cartPassengers,
    })

    expect(result).toBeDefined()
    expect(result?.routeLabel).toBe('A-B')
    expect(result?.totalSelectedSeatsCount).toBe(2)
    expect(result?.seatsWithBundlesCount).toBe(1)
    expect(result?.passengers[0].availableBundles[0].label).toBe('Comfort Combo')
  })

  it('falls back bundle label to bundle id when service details are missing', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: {
        P1: { seatNumber: '1A', passengerId: 'P1', bundleId: 'UNKNOWN-BUNDLE' },
      },
      passengers,
      seatMapData: {
        ...seatMapData,
        seatmaps: [
          {
            decks: [
              {
                seats: [
                  {
                    seatNumber: '1A',
                    travelers: [{ id: 'P1', packServiceIds: ['UNKNOWN-BUNDLE'], prices: [{ total: 15, currencyCode: 'USD' }] }],
                  },
                ],
              },
            ],
          },
        ],
        services: {
          'UNKNOWN-BUNDLE': {
            packDetails: { subServiceIds: [{ SKUs: { name: '' } }] },
            prices: { totalPrices: [{ total: 0, currencyCode: 'USD' }] },
          },
        },
      } as any,
      cartPassengers,
    })

    expect(result?.passengers[0].availableBundles[0]).toMatchObject({
      seatBundleId: 'UNKNOWN-BUNDLE',
      label: 'UNKNOWN-BUNDLE',
      originalTotal: undefined,
    })
  })

  it('returns undefined when selected seat exists but has no travelers', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: {
        P1: { seatNumber: '1A', passengerId: 'P1' },
      },
      passengers,
      seatMapData: {
        ...seatMapData,
        seatmaps: [
          {
            decks: [
              {
                seats: [{ seatNumber: '1A', travelers: [] }],
              },
            ],
          },
        ],
      } as any,
      cartPassengers,
    })

    expect(result).toBeUndefined()
  })

  it('returns undefined when selected passenger id does not exist in passenger list', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: {
        PX: { seatNumber: '1A', passengerId: 'PX' },
      },
      passengers,
      seatMapData: {
        ...seatMapData,
        seatmaps: [
          {
            decks: [
              {
                seats: [
                  {
                    seatNumber: '1A',
                    travelers: [{ id: 'PX', packServiceIds: ['B1'], prices: [{ total: 15, currencyCode: 'USD' }] }],
                  },
                ],
              },
            ],
          },
        ],
      } as any,
      cartPassengers,
    })

    expect(result).toBeUndefined()
  })

  it('filters null bundle ids and still builds passenger details', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: {
        P1: { seatNumber: '1A', passengerId: 'P1' },
      },
      passengers,
      seatMapData: {
        ...seatMapData,
        seatmaps: [
          {
            decks: [
              {
                seats: [
                  {
                    seatNumber: '1A',
                    travelers: [{ id: 'P1', packServiceIds: [null, 'B1'], prices: [{ total: 15, currencyCode: 'USD' }] }],
                  },
                ],
              },
            ],
          },
        ],
      } as any,
      cartPassengers,
    })

    expect(result?.passengers[0].availableBundles).toHaveLength(1)
    expect(result?.passengers[0].availableBundles[0].seatBundleId).toBe('B1')
  })

  it('creates frequent flyer as undefinedundefined when passenger details are missing in cart', () => {
    const result = buildSeatsLeftPanelModel({
      routeLabel: 'A-B',
      flightId: 'F1',
      selectedSeatsByPassenger: {
        P2: { seatNumber: '1B', passengerId: 'P2' },
      },
      passengers,
      seatMapData,
      cartPassengers: [{ id: 'P1', personalDetails: { loyaltyProgram: 'FF', memberId: '001' } }] as any,
    })

    expect(result?.passengers[0].frequentFlyerNo).toBe('undefinedundefined')
  })
})
