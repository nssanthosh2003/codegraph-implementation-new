import {
  mapFareSummary,
  calculateSeatsTotal,
  calculateTotalFees,
  calculateServicesTotal,
  validatePriceValue,
  calculatePriceBreakdownPercentages,
  formatPriceForDisplay,
} from '@/modules/prime-booking/components/order-confirmation/models/mappers/pricingMapper'

// ─── helpers ────────────────────────────────────────────────────────────────

const makeTotalPrice = (overrides: any = {}) => ({
  base: { value: '200' },
  totalTaxes: { value: '30' },
  total: { value: '230', currencyCode: 'EUR' },
  ...overrides,
})

const makeResponse = (overrides: any = {}) => ({
  price: {
    totalPrices: [makeTotalPrice()],
    unitPrices: [],
  },
  seats: [],
  services: [],
  ...overrides,
})

// ─── mapFareSummary ──────────────────────────────────────────────────────────

describe('mapFareSummary', () => {
  it('returns empty fare summary when price is missing', () => {
    const result = mapFareSummary({})
    expect(result.total).toBe(0)
    expect(result.currencyCode).toBe('')
  })

  it('returns empty fare summary when totalPrices is empty', () => {
    const result = mapFareSummary({ price: { totalPrices: [] } })
    expect(result.total).toBe(0)
  })

  it('returns empty fare summary when totalPrices[0] is missing', () => {
    const result = mapFareSummary({ price: { totalPrices: [null] } })
    expect(result.total).toBe(0)
  })

  it('maps basic fare summary', () => {
    const result = mapFareSummary(makeResponse())
    expect(result.flightFare).toBe(200)
    expect(result.fareTaxes).toBe(30)
    expect(result.currencyCode).toBe('EUR')
  })

  it('adds seats amount to total', () => {
    const response = makeResponse({
      seats: [
        { price: { totalPrices: [{ baseAmount: '50', totalTaxes: '5' }] } },
      ],
    })
    const result = mapFareSummary(response)
    expect(result.seats).toBe(50)
  })

  it('adds services amount to total', () => {
    const response = makeResponse({
      services: [
        { quantity: 2, price: { totalPrices: [{ baseAmount: '25', totalTaxes: '3' }] } },
      ],
    })
    const result = mapFareSummary(response)
    expect(result.services).toBe(50)
  })

  it('picks currencyCode from base when total has none', () => {
    const response = makeResponse({
      price: {
        totalPrices: [{ base: { value: '100', currencyCode: 'GBP' }, totalTaxes: { value: '10' }, total: { value: '110' } }],
        unitPrices: [],
      },
    })
    const result = mapFareSummary(response)
    expect(result.currencyCode).toBe('GBP')
  })

  it('calculated total includes all components', () => {
    const response = makeResponse()
    const result = mapFareSummary(response)
    expect(result.total).toBe(result.flightFare + result.seats + result.services +
      result.fareTaxes + result.seatsTaxes + result.servicesTaxes + result.additionalCharges)
  })
})

// ─── calculateSeatsTotal ────────────────────────────────────────────────────

describe('calculateSeatsTotal', () => {
  it('returns zeros for null input', () => {
    expect(calculateSeatsTotal(null as any)).toEqual({ amount: 0, taxes: 0 })
  })

  it('returns zeros for empty array', () => {
    expect(calculateSeatsTotal([])).toEqual({ amount: 0, taxes: 0 })
  })

  it('returns zeros for non-array input', () => {
    expect(calculateSeatsTotal('invalid' as any)).toEqual({ amount: 0, taxes: 0 })
  })

  it('sums totalPrices structure', () => {
    const seats = [
      { price: { totalPrices: [{ baseAmount: '100', totalTaxes: '10' }] } },
      { price: { totalPrices: [{ baseAmount: '80', totalTaxes: '8' }] } },
    ]
    const result = calculateSeatsTotal(seats)
    expect(result.amount).toBe(180)
    expect(result.taxes).toBe(18)
  })

  it('falls back to baseAmount when totalAmount missing', () => {
    const seats = [{ price: { totalPrices: [{ baseAmount: '90', totalTaxes: '9' }] } }]
    const result = calculateSeatsTotal(seats)
    expect(result.amount).toBe(90)
  })

  it('sums unitPrices structure', () => {
    const seats = [
      {
        price: {
          unitPrices: [
            { prices: [{ baseAmount: '60', totalTaxes: '6' }] },
          ],
        },
      },
    ]
    const result = calculateSeatsTotal(seats)
    expect(result.amount).toBe(60)
    expect(result.taxes).toBe(6)
  })

  it('handles seat with no price property', () => {
    const seats = [{ noPrice: true }]
    const result = calculateSeatsTotal(seats as any)
    expect(result.amount).toBe(0)
    expect(result.taxes).toBe(0)
  })
})

// ─── calculateTotalFees ─────────────────────────────────────────────────────

describe('calculateTotalFees', () => {
  it('returns 0 for null input', () => {
    expect(calculateTotalFees(null as any)).toBe(0)
  })

  it('returns 0 for empty array', () => {
    expect(calculateTotalFees([])).toBe(0)
  })

  it('returns 0 when prices have no totalFees', () => {
    const unitPrices = [{ prices: [{ totalAmount: '100' }] }]
    expect(calculateTotalFees(unitPrices)).toBe(0)
  })

  it('sums totalFees from unit prices', () => {
    const unitPrices = [
      { prices: [{ totalFees: { value: '15' } }] },
      { prices: [{ totalFees: { value: '10' } }] },
    ]
    expect(calculateTotalFees(unitPrices)).toBe(25)
  })

  it('handles unit price with multiple prices', () => {
    const unitPrices = [
      { prices: [{ totalFees: { value: '5' } }, { totalFees: { value: '7' } }] },
    ]
    expect(calculateTotalFees(unitPrices)).toBe(12)
  })

  it('skips unit prices with no prices array', () => {
    const unitPrices = [{ noPrices: true }, { prices: [{ totalFees: { value: '20' } }] }]
    expect(calculateTotalFees(unitPrices as any)).toBe(20)
  })
})

// ─── calculateServicesTotal ─────────────────────────────────────────────────

describe('calculateServicesTotal', () => {
  it('returns zeros for empty array', () => {
    expect(calculateServicesTotal([])).toEqual({ amount: 0, taxes: 0 })
  })

  it('returns zeros for null input', () => {
    expect(calculateServicesTotal(null as any)).toEqual({ amount: 0, taxes: 0 })
  })

  it('applies quantity multiplier with totalPrices', () => {
    const services = [
      { quantity: 3, price: { totalPrices: [{ baseAmount: '20', totalTaxes: '2' }] } },
    ]
    const result = calculateServicesTotal(services)
    expect(result.amount).toBe(60)
    expect(result.taxes).toBe(6)
  })

  it('defaults quantity to 1 when missing', () => {
    const services = [{ price: { totalPrices: [{ baseAmount: '50', totalTaxes: '5' }] } }]
    const result = calculateServicesTotal(services)
    expect(result.amount).toBe(50)
  })

  it('uses unitPrices structure when totalPrices missing', () => {
    const services = [
      {
        quantity: 1,
        price: {
          unitPrices: [{ prices: [{ totalAmount: '35', totalTaxes: '3' }] }],
          unitPrices: [{ prices: [{ baseAmount: '35', totalTaxes: '3' }] }],
        },
      },
    ]
    const result = calculateServicesTotal(services)
    expect(result.amount).toBe(35)
    expect(result.taxes).toBe(3)
  })

  it('handles service with no price', () => {
    const result = calculateServicesTotal([{ name: 'test' }] as any)
    expect(result.amount).toBe(0)
  })
})

// ─── validatePriceValue ─────────────────────────────────────────────────────

describe('validatePriceValue', () => {
  it('returns 0 for null', () => {
    expect(validatePriceValue(null)).toBe(0)
  })

  it('returns 0 for undefined', () => {
    expect(validatePriceValue(undefined)).toBe(0)
  })

  it('uses fallback for null', () => {
    expect(validatePriceValue(null, 99)).toBe(99)
  })

  it('parses string number', () => {
    expect(validatePriceValue('42.5')).toBe(42.5)
  })

  it('handles numeric input', () => {
    expect(validatePriceValue(100)).toBe(100)
  })

  it('returns fallback for NaN string', () => {
    expect(validatePriceValue('not-a-number', 5)).toBe(5)
  })

  it('returns 0 for empty string', () => {
    expect(validatePriceValue('')).toBe(0)
  })

  it('handles zero correctly', () => {
    expect(validatePriceValue(0)).toBe(0)
  })

  it('handles negative values', () => {
    expect(validatePriceValue(-50)).toBe(-50)
  })
})

// ─── calculatePriceBreakdownPercentages ────────────────────────────────────

describe('calculatePriceBreakdownPercentages', () => {
  const makeSummary = (overrides: any = {}) => ({
    total: 1000,
    flightFare: 600,
    seats: 100,
    services: 50,
    fareTaxes: 150,
    servicesTaxes: 50,
    seatsTaxes: 30,
    additionalCharges: 20,
    currencyCode: 'EUR',
    ...overrides,
  })

  it('calculates flightFare percentage', () => {
    const result = calculatePriceBreakdownPercentages(makeSummary())
    expect(result.flightFarePercentage).toBe(60)
  })

  it('calculates seats percentage', () => {
    const result = calculatePriceBreakdownPercentages(makeSummary())
    expect(result.seatsPercentage).toBe(10)
  })

  it('calculates services percentage', () => {
    const result = calculatePriceBreakdownPercentages(makeSummary())
    expect(result.servicesPercentage).toBe(5)
  })

  it('calculates taxes percentage (combined)', () => {
    const result = calculatePriceBreakdownPercentages(makeSummary())
    expect(result.taxesPercentage).toBe(23)
  })

  it('calculates fees percentage', () => {
    const result = calculatePriceBreakdownPercentages(makeSummary())
    expect(result.feesPercentage).toBe(2)
  })

  it('handles zero total without dividing by zero', () => {
    const result = calculatePriceBreakdownPercentages(makeSummary({ total: 0 }))
    expect(result.flightFarePercentage).toBeDefined()
    expect(Number.isFinite(result.flightFarePercentage)).toBe(true)
  })
})

// ─── formatPriceForDisplay ──────────────────────────────────────────────────

describe('formatPriceForDisplay', () => {
  it('formats EUR amount', () => {
    const result = formatPriceForDisplay(100, 'EUR', 'en-US')
    expect(result).toContain('100')
  })

  it('formats USD amount', () => {
    const result = formatPriceForDisplay(250.5, 'USD', 'en-US')
    expect(result).toContain('250')
  })

  it('formats JPY without decimals', () => {
    const result = formatPriceForDisplay(1500, 'JPY', 'en-US')
    expect(result).not.toContain('.')
    expect(result).toContain('1')
  })

  it('defaults currencyCode to USD', () => {
    const result = formatPriceForDisplay(100)
    expect(result).toBeTruthy()
    expect(result).toContain('100')
  })

  it('defaults locale to en-US', () => {
    const result = formatPriceForDisplay(100, 'EUR')
    expect(result).toBeTruthy()
  })

  it('returns fallback string when Intl fails', () => {
    const result = formatPriceForDisplay(100, 'INVALID_CURRENCY')
    expect(typeof result).toBe('string')
    expect(result).toContain('100')
  })

  it('handles zero amount', () => {
    const result = formatPriceForDisplay(0, 'EUR', 'en-US')
    expect(result).toContain('0')
  })

  it('handles negative amount', () => {
    const result = formatPriceForDisplay(-50, 'USD', 'en-US')
    expect(result).toContain('50')
  })
})
