import { getDesignSystemSeatType } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTypesutils'

const makeSeat = (status: string, characteristics: string[] = []) => ({
  cabin: 'eco',
  seatNumber: '12A',
  coordinates: { x: 12, y: 0 },
  travelers: [
    {
      id: 'PAX1',
      seatAvailabilityStatus: status,
      seatCharacteristicsCodes: characteristics,
      prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 },
    },
  ],
})

describe('getDesignSystemSeatType', () => {
  it('returns free for available seat with no special characteristics', () => {
    expect(getDesignSystemSeatType(makeSeat('Available'))).toBe('free')
  })

  it('returns extraLegRoom for available seat with L characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('Available', ['L']))).toBe('extraLegRoom')
  })

  it('returns accessible for available seat with H characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('Available', ['H']))).toBe('accessible')
  })

  it('returns bassinet for available seat with B characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('Available', ['B']))).toBe('bassinet')
  })

  it('returns paid for available seat with CH characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('Available', ['CH']))).toBe('paid')
  })

  it('returns notAvailable for blocked seat', () => {
    expect(getDesignSystemSeatType(makeSeat('Blocked'))).toBe('notAvailable')
  })

  it('returns notAvailable for occupied seat', () => {
    expect(getDesignSystemSeatType(makeSeat('Occupied'))).toBe('notAvailable')
  })

  it('returns free for unknown status', () => {
    expect(getDesignSystemSeatType(makeSeat('Unknown'))).toBe('free')
  })

  it('handles case-insensitive status', () => {
    expect(getDesignSystemSeatType(makeSeat('available'))).toBe('free')
    expect(getDesignSystemSeatType(makeSeat('BLOCKED'))).toBe('notAvailable')
  })

  it('returns free when travelers array is empty', () => {
    const seat = { cabin: 'eco', seatNumber: '12A', coordinates: { x: 12, y: 0 }, travelers: [] }
    expect(getDesignSystemSeatType(seat as any)).toBe('free')
  })
})
