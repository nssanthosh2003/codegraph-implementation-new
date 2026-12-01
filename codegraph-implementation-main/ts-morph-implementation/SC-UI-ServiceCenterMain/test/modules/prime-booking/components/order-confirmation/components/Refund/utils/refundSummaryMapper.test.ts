import { mapRefundSummary, mapRefundResponseSummary } from '@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundSummaryMapper'
import type { EligiblitiesResponse } from '@/shared/services/refundEligibilites/api.models'

const makeTotalRefund = (overrides: any = {}) => ({
  totalPaidAmount: { total: { value: 500, currencyCode: 'EUR', decimalPlaces: 2 } },
  totalUsedAmount: { total: { value: 100, currencyCode: 'EUR', decimalPlaces: 2 } },
  totalPenalty: { total: { value: 50, currencyCode: 'EUR', decimalPlaces: 2 } },
  totalRefundAmounts: { total: { value: 350, currencyCode: 'EUR', decimalPlaces: 2 } },
  ...overrides,
})

const makeResponse = (totalRefund?: any, dictionaries?: any): EligiblitiesResponse =>
  ({ totalRefund, dictionaries } as any)

const DEFAULT_SUMMARY = {
  totalAmountPaid: 0,
  totalAmountUsed: 0,
  totalPenalty: 0,
  totalNonRefundable: 0,
  totalRefund: 0,
  currencyCode: 'EUR',
  decimalPlaces: 2,
}

describe('mapRefundSummary', () => {
  describe('null / undefined input', () => {
    it('returns default summary when eligibilitiesData is null', () => {
      expect(mapRefundSummary(null)).toEqual(DEFAULT_SUMMARY)
    })

    it('returns default summary when eligibilitiesData is undefined', () => {
      expect(mapRefundSummary(undefined)).toEqual(DEFAULT_SUMMARY)
    })

    it('returns default summary when totalRefund is missing', () => {
      const result = mapRefundSummary(makeResponse(undefined))
      expect(result.totalAmountPaid).toBe(0)
      expect(result.currencyCode).toBe('EUR')
    })

    it('returns default summary when totalRefund is null', () => {
      expect(mapRefundSummary(makeResponse(null)).totalRefund).toBe(0)
    })
  })

  describe('happy path', () => {
    it('maps totalAmountPaid correctly', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund())).totalAmountPaid).toBe(500)
    })

    it('maps totalAmountUsed correctly', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund())).totalAmountUsed).toBe(100)
    })

    it('maps totalPenalty correctly', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund())).totalPenalty).toBe(50)
    })

    it('maps totalRefund correctly', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund())).totalRefund).toBe(350)
    })

    it('maps currencyCode from totalRefundAmounts', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund())).currencyCode).toBe('EUR')
    })

    it('maps decimalPlaces from dictionaries.currency', () => {
      const result = mapRefundSummary(makeResponse(makeTotalRefund(), { currency: { decimalPlaces: 3 } }))
      expect(result.decimalPlaces).toBe(3)
    })

    it('defaults decimalPlaces to 2 when dictionaries missing', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund())).decimalPlaces).toBe(2)
    })

    it('maps zero values correctly', () => {
      const totalRefund = makeTotalRefund({
        totalPaidAmount: { total: { value: 0, currencyCode: 'USD' } },
        totalRefundAmounts: { total: { value: 0, currencyCode: 'USD' } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalAmountPaid).toBe(0)
      expect(result.totalRefund).toBe(0)
    })
  })

  describe('totalNonRefundable', () => {
    it('sums totalTaxes and totalFees from totalNonRefundableAmount', () => {
      const totalRefund = makeTotalRefund({
        totalNonRefundableAmount: {
          totalTaxes: { value: 30 },
          totalFees: { value: 20 },
        },
      })
      expect(mapRefundSummary(makeResponse(totalRefund)).totalNonRefundable).toBe(50)
    })

    it('defaults to 0 when totalNonRefundableAmount is missing', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund())).totalNonRefundable).toBe(0)
    })

    it('handles partial totalNonRefundableAmount (only totalTaxes)', () => {
      const totalRefund = makeTotalRefund({
        totalNonRefundableAmount: { totalTaxes: { value: 15 } },
      })
      expect(mapRefundSummary(makeResponse(totalRefund)).totalNonRefundable).toBe(15)
    })
  })

  describe('currency code fallback', () => {
    it('falls back to totalPaidAmount currencyCode when totalRefundAmounts is missing', () => {
      const totalRefund = {
        totalPaidAmount: { total: { value: 300, currencyCode: 'GBP' } },
        totalUsedAmount: { total: { value: 0 } },
        totalPenalty: { total: { value: 0 } },
      }
      expect(mapRefundSummary(makeResponse(totalRefund)).currencyCode).toBe('GBP')
    })

    it('defaults currencyCode to EUR when all currency sources are missing', () => {
      const totalRefund = {
        totalPaidAmount: { total: { value: 100 } },
        totalUsedAmount: { total: { value: 0 } },
        totalPenalty: { total: { value: 0 } },
        totalRefundAmounts: { total: { value: 80 } },
      }
      expect(mapRefundSummary(makeResponse(totalRefund as any)).currencyCode).toBe('EUR')
    })
  })

  describe('missing sub-fields', () => {
    it('uses 0 when totalPaidAmount.total.value is missing', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund({ totalPaidAmount: { total: { currencyCode: 'EUR' } } }))).totalAmountPaid).toBe(0)
    })

    it('uses 0 when totalUsedAmount.total.value is missing', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund({ totalUsedAmount: { total: { currencyCode: 'EUR' } } }))).totalAmountUsed).toBe(0)
    })

    it('uses 0 when totalPenalty.total.value is missing', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund({ totalPenalty: { total: { currencyCode: 'EUR' } } }))).totalPenalty).toBe(0)
    })

    it('uses 0 when totalRefundAmounts.total.value is missing', () => {
      expect(mapRefundSummary(makeResponse(makeTotalRefund({ totalRefundAmounts: { total: { currencyCode: 'EUR' } } }))).totalRefund).toBe(0)
    })

    it('handles completely empty totalRefund object', () => {
      expect(mapRefundSummary(makeResponse({}))).toEqual(DEFAULT_SUMMARY)
    })
  })

  describe('USD currency', () => {
    it('maps USD correctly', () => {
      const totalRefund = makeTotalRefund({
        totalPaidAmount: { total: { value: 1000, currencyCode: 'USD' } },
        totalRefundAmounts: { total: { value: 800, currencyCode: 'USD' } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.currencyCode).toBe('USD')
      expect(result.totalAmountPaid).toBe(1000)
      expect(result.totalRefund).toBe(800)
    })
  })

  describe('large values', () => {
    it('handles large monetary values', () => {
      const totalRefund = makeTotalRefund({
        totalPaidAmount: { total: { value: 999999.99, currencyCode: 'EUR' } },
        totalRefundAmounts: { total: { value: 888888.88, currencyCode: 'EUR' } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalAmountPaid).toBeCloseTo(999999.99)
      expect(result.totalRefund).toBeCloseTo(888888.88)
    })
  })
})

describe('mapRefundResponseSummary', () => {
  const makeRefundResponse = (overrides: any = {}) => ({
    totalRefund: {
      totalPaidAmount: { total: { value: 400, currencyCode: 'EUR' } },
      totalUsedAmount: { total: { value: 50, currencyCode: 'EUR' } },
      totalRefundAmounts: { total: { value: 300, currencyCode: 'EUR' } },
    },
    dictionaries: { currency: { decimalPlaces: 2 } },
    ...overrides,
  })

  it('maps totalAmountPaid from refund response', () => {
    expect(mapRefundResponseSummary(makeRefundResponse() as any).totalAmountPaid).toBe(400)
  })

  it('maps totalAmountUsed from refund response', () => {
    expect(mapRefundResponseSummary(makeRefundResponse() as any).totalAmountUsed).toBe(50)
  })

  it('maps totalRefund from refund response', () => {
    expect(mapRefundResponseSummary(makeRefundResponse() as any).totalRefund).toBe(300)
  })

  it('maps currencyCode from totalRefundAmounts', () => {
    expect(mapRefundResponseSummary(makeRefundResponse() as any).currencyCode).toBe('EUR')
  })

  it('maps decimalPlaces from dictionaries', () => {
    expect(mapRefundResponseSummary(makeRefundResponse() as any).decimalPlaces).toBe(2)
  })

  it('returns zeros for null input', () => {
    const result = mapRefundResponseSummary(null)
    expect(result.totalAmountPaid).toBe(0)
    expect(result.totalRefund).toBe(0)
    expect(result.currencyCode).toBe('')
  })

  it('returns zeros for undefined input', () => {
    const result = mapRefundResponseSummary(undefined)
    expect(result.totalAmountPaid).toBe(0)
  })

  it('sums totalNonRefundable from totalTaxes and totalFees', () => {
    const response = makeRefundResponse({
      totalRefund: {
        ...makeRefundResponse().totalRefund,
        totalNonRefundableAmount: { totalTaxes: { value: 10 }, totalFees: { value: 5 } },
      },
    })
    expect(mapRefundResponseSummary(response as any).totalNonRefundable).toBe(15)
  })

  it('always returns totalPenalty as 0', () => {
    expect(mapRefundResponseSummary(makeRefundResponse() as any).totalPenalty).toBe(0)
  })

  it('defaults decimalPlaces to 2 when dictionaries missing', () => {
    const response = { totalRefund: makeRefundResponse().totalRefund }
    expect(mapRefundResponseSummary(response as any).decimalPlaces).toBe(2)
  })
})
