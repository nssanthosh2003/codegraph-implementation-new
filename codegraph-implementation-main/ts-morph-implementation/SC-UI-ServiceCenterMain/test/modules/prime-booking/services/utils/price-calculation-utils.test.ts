let seatPriceByPassenger: Record<string, number> = {}
let selectionByPassenger: Record<string, any> = {}

jest.mock('@/modules/prime-booking/components/services/store/seatmapsStore', () => ({
  useSeatMapStore: {
    getState: () => ({
      getPassengerTotalPrice: (passengerId: string) => seatPriceByPassenger[passengerId],
    }),
  },
}))

jest.mock('@/modules/prime-booking/components/services/store/seat-service-store', () => ({
  useSeatServiceStore: {
    getState: () => ({
      getPassengerSelection: (passengerId: string) => selectionByPassenger[passengerId],
    }),
  },
}))

import { calculateTotalPrice } from '@/modules/prime-booking/components/services/utils/price-calculation-utils'

describe('price-calculation-utils', () => {
  beforeEach(() => {
    seatPriceByPassenger = {}
    selectionByPassenger = {}
  })

  it('returns zero when there are no passengers', () => {
    const result = calculateTotalPrice([], [{ tabName: 'Wifi', rawUnitType: 'wifi' }])
    expect(result).toBe(0)
  })

  it('excludes INF passengers from total', () => {
    seatPriceByPassenger = { P1: 100, INF1: 999 }
    selectionByPassenger = {
      P1: { wifi: [{ price: 20 }] },
      INF1: { wifi: [{ price: 999 }] },
    }

    const result = calculateTotalPrice(
      [
        { id: 'P1', type: 'ADT' },
        { id: 'INF1', type: 'INF' },
      ],
      [{ tabName: 'Wifi', rawUnitType: 'wifi' }]
    )

    expect(result).toBe(120)
  })

  it('sums seat and dynamic service prices for one passenger', () => {
    seatPriceByPassenger = { P1: 40 }
    selectionByPassenger = {
      P1: {
        wifi: [{ price: 10 }, { price: 5 }],
        meals: [{ price: 20 }],
      },
    }

    const result = calculateTotalPrice(
      [{ id: 'P1', type: 'ADT' }],
      [
        { tabName: 'Wifi', rawUnitType: 'wifi' },
        { tabName: 'Meals', rawUnitType: 'meals' },
      ]
    )

    expect(result).toBe(75)
  })

  it('treats missing seat price and missing selection as zero', () => {
    const result = calculateTotalPrice(
      [{ id: 'P1', type: 'ADT' }],
      [{ tabName: 'Wifi', rawUnitType: 'wifi' }]
    )

    expect(result).toBe(0)
  })

  it('ignores non-array values in dynamic storage keys', () => {
    seatPriceByPassenger = { P1: 10 }
    selectionByPassenger = {
      P1: {
        wifi: 'invalid',
        meals: null,
      },
    }

    const result = calculateTotalPrice(
      [{ id: 'P1', type: 'ADT' }],
      [
        { tabName: 'Wifi', rawUnitType: 'wifi' },
        { tabName: 'Meals', rawUnitType: 'meals' },
      ]
    )

    expect(result).toBe(10)
  })

  it('handles multiple passengers with mixed selections', () => {
    seatPriceByPassenger = { P1: 30, P2: 50 }
    selectionByPassenger = {
      P1: { wifi: [{ price: 5 }], meals: [{ price: 10 }] },
      P2: { wifi: [{ price: 20 }], meals: [] },
    }

    const result = calculateTotalPrice(
      [
        { id: 'P1', type: 'ADT' },
        { id: 'P2', type: 'CHD' },
      ],
      [
        { tabName: 'Wifi', rawUnitType: 'wifi' },
        { tabName: 'Meals', rawUnitType: 'meals' },
      ]
    )

    expect(result).toBe(115)
  })

  it('treats missing service price as zero inside service arrays', () => {
    seatPriceByPassenger = { P1: 15 }
    selectionByPassenger = {
      P1: {
        wifi: [{}, { price: 5 }, { price: 0 }],
      },
    }

    const result = calculateTotalPrice(
      [{ id: 'P1', type: 'ADT' }],
      [{ tabName: 'Wifi', rawUnitType: 'wifi' }]
    )

    expect(result).toBe(20)
  })
})
