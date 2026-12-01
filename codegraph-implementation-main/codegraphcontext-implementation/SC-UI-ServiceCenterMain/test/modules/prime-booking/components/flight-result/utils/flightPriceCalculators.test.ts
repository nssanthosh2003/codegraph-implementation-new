import {
  calculateLowestPricesByCabinClass,
  calculateLowestPrices,
} from '@/modules/prime-booking/components/flight-result/utils/flightPriceCalculators'

// ── helpers ─────────────────────────────────────────────────────────────────

const makeSKU = (cabinClass: string, paxID: string | string[], totalAmount: number, SKUCode?: string) => ({
  cabinClass,
  SKUCode: SKUCode ?? cabinClass,
  prices: {
    unitPrices: [
      {
        paxID: paxID,
        prices: { totalAmount },
      },
    ],
  },
})

const makeProduct = (skus: any[]) => ({ flightSKUs: skus })

// ── calculateLowestPricesByCabinClass ────────────────────────────────────────

describe('calculateLowestPricesByCabinClass', () => {
  it('returns all nulls for empty array', () => {
    const result = calculateLowestPricesByCabinClass([])
    expect(result).toEqual({ economy: null, business: null, firstClass: null, premiumEconomy: null })
  })

  it('returns all nulls for null input', () => {
    const result = calculateLowestPricesByCabinClass(null as any)
    expect(result).toEqual({ economy: null, business: null, firstClass: null, premiumEconomy: null })
  })

  it('returns all nulls for non-array input', () => {
    const result = calculateLowestPricesByCabinClass('invalid' as any)
    expect(result).toEqual({ economy: null, business: null, firstClass: null, premiumEconomy: null })
  })

  it('calculates lowest economy price from PAX1', () => {
    const products = [
      makeProduct([makeSKU('Economy', 'PAX1', 300)]),
      makeProduct([makeSKU('Economy', 'PAX1', 200)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.economy).toBe(200)
  })

  it('calculates lowest business price from PAX1', () => {
    const products = [
      makeProduct([makeSKU('Business', 'PAX1', 1000)]),
      makeProduct([makeSKU('Business', 'PAX1', 800)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.business).toBe(800)
  })

  it('calculates lowest first class price', () => {
    const products = [
      makeProduct([makeSKU('First Class', 'PAX1', 3000)]),
      makeProduct([makeSKU('First Class', 'PAX1', 2500)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.firstClass).toBe(2500)
  })

  it('calculates lowest premium economy price', () => {
    const products = [
      makeProduct([makeSKU('Premium Economy', 'PAX1', 600)]),
      makeProduct([makeSKU('Premium Economy', 'PAX1', 550)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.premiumEconomy).toBe(550)
  })

  it('ignores non-PAX1 paxIDs', () => {
    const products = [
      makeProduct([makeSKU('Economy', 'PAX2', 100)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.economy).toBeNull()
  })

  it('handles paxID as array with PAX1', () => {
    const products = [
      makeProduct([makeSKU('Economy', ['PAX1', 'PAX2'], 250)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.economy).toBe(250)
  })

  it('accepts ADT-prefixed paxID', () => {
    const products = [
      makeProduct([makeSKU('Business', 'ADT1', 900)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.business).toBe(900)
  })

  it('ignores prices with value 0', () => {
    const products = [
      makeProduct([makeSKU('Economy', 'PAX1', 0)]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.economy).toBeNull()
  })

  it('handles FIRSTMERC SKUCode as first class', () => {
    const products = [
      makeProduct([makeSKU('Other', 'PAX1', 4000, 'FIRSTMERC')]),
    ]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.firstClass).toBe(4000)
  })

  it('returns null for missing cabin class data', () => {
    const products = [makeProduct([makeSKU('Economy', 'PAX1', 300)])]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result.business).toBeNull()
    expect(result.firstClass).toBeNull()
    expect(result.premiumEconomy).toBeNull()
  })

  it('handles products with no flightSKUs', () => {
    const products = [{ id: 'flight1' }]
    const result = calculateLowestPricesByCabinClass(products)
    expect(result).toEqual({ economy: null, business: null, firstClass: null, premiumEconomy: null })
  })
})

// ── calculateLowestPrices ────────────────────────────────────────────────────

const makeFlightWithSKU = (cabinClass: string, totalAmount: number) => ({
  flightSKUs: [
    {
      cabinClass,
      prices: {
        unitPrices: [{ prices: { totalAmount } }],
      },
    },
  ],
})

describe('calculateLowestPrices', () => {
  it('returns all nulls for empty array', () => {
    const result = calculateLowestPrices([])
    expect(result.economy).toBeNull()
    expect(result.business).toBeNull()
    expect(result.firstClass).toBeNull()
  })

  it('returns all nulls for null input', () => {
    const result = calculateLowestPrices(null as any)
    expect(result.economy).toBeNull()
    expect(result.business).toBeNull()
    expect(result.firstClass).toBeNull()
  })

  it('returns all nulls for non-array input', () => {
    const result = calculateLowestPrices('bad' as any)
    expect(result.economy).toBeNull()
  })

  it('calculates minimum economy price', () => {
    const flights = [
      makeFlightWithSKU('eco', 400),
      makeFlightWithSKU('eco', 300),
    ]
    const result = calculateLowestPrices(flights)
    expect(result.economy).toBe(300)
  })

  it('calculates minimum business price', () => {
    const flights = [
      makeFlightWithSKU('business', 1200),
      makeFlightWithSKU('business', 900),
    ]
    const result = calculateLowestPrices(flights)
    expect(result.business).toBe(900)
  })

  it('calculates minimum first class price', () => {
    const flights = [
      makeFlightWithSKU('first', 3000),
      makeFlightWithSKU('first', 2200),
    ]
    const result = calculateLowestPrices(flights)
    expect(result.firstClass).toBe(2200)
  })

  it('sets economyAllSame=true when all economy prices are equal', () => {
    const flights = [makeFlightWithSKU('eco', 300), makeFlightWithSKU('eco', 300)]
    const result = calculateLowestPrices(flights)
    expect(result.economyAllSame).toBe(true)
  })

  it('sets economyAllSame=false when economy prices differ', () => {
    const flights = [makeFlightWithSKU('eco', 300), makeFlightWithSKU('eco', 400)]
    const result = calculateLowestPrices(flights)
    expect(result.economyAllSame).toBe(false)
  })

  it('sets businessAllSame=false when prices differ', () => {
    const flights = [makeFlightWithSKU('business', 800), makeFlightWithSKU('business', 900)]
    const result = calculateLowestPrices(flights)
    expect(result.businessAllSame).toBe(false)
  })

  it('returns false for allSame flags when no prices exist', () => {
    const result = calculateLowestPrices([])
    expect(result.economyAllSame).toBe(false)
    expect(result.businessAllSame).toBe(false)
    expect(result.firstClassAllSame).toBe(false)
  })
})
