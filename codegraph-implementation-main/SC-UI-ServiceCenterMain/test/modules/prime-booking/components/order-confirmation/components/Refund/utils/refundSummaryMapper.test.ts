import { mapRefundSummary } from '@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundSummaryMapper'
import type { EligiblitiesResponse } from '@/shared/services/refundEligibilites/api.models'

const makeTotalRefund = (overrides: any = {}) => ({
  totalPaidAmount: { total: { value: 500, currencyCode: 'EUR', decimalPlaces: 2 } },
  totalUsedAmount: { total: { value: 100, currencyCode: 'EUR', decimalPlaces: 2 } },
  totalPenalty: { total: { value: 50, currencyCode: 'EUR', decimalPlaces: 2 } },
  totalRefundAmounts: { total: { value: 350, currencyCode: 'EUR', decimalPlaces: 2 } },
  ...overrides,
})

const makeResponse = (totalRefund?: any): EligiblitiesResponse =>
  ({ totalRefund } as any)

describe('mapRefundSummary', () => {
  describe('null / undefined input', () => {
    it('returns default summary when eligibilitiesData is null', () => {
      const result = mapRefundSummary(null)
      expect(result).toEqual({
        totalAmountPaid: 0,
        totalAmountUsed: 0,
        totalPenalty: 0,
        totalRefund: 0,
        currencyCode: 'EUR',
        decimalPlaces: 2,
      })
    })

    it('returns default summary when eligibilitiesData is undefined', () => {
      const result = mapRefundSummary(undefined)
      expect(result).toEqual({
        totalAmountPaid: 0,
        totalAmountUsed: 0,
        totalPenalty: 0,
        totalRefund: 0,
        currencyCode: 'EUR',
        decimalPlaces: 2,
      })
    })

    it('returns default summary when totalRefund is missing', () => {
      const result = mapRefundSummary(makeResponse(undefined))
      expect(result.totalAmountPaid).toBe(0)
      expect(result.currencyCode).toBe('EUR')
    })

    it('returns default summary when totalRefund is null', () => {
      const result = mapRefundSummary(makeResponse(null))
      expect(result.totalRefund).toBe(0)
    })
  })

  describe('happy path', () => {
    it('maps totalAmountPaid correctly', () => {
      const result = mapRefundSummary(makeResponse(makeTotalRefund()))
      expect(result.totalAmountPaid).toBe(500)
    })

    it('maps totalAmountUsed correctly', () => {
      const result = mapRefundSummary(makeResponse(makeTotalRefund()))
      expect(result.totalAmountUsed).toBe(100)
    })

    it('maps totalPenalty correctly', () => {
      const result = mapRefundSummary(makeResponse(makeTotalRefund()))
      expect(result.totalPenalty).toBe(50)
    })

    it('maps totalRefund correctly', () => {
      const result = mapRefundSummary(makeResponse(makeTotalRefund()))
      expect(result.totalRefund).toBe(350)
    })

    it('maps currencyCode from totalRefundAmounts', () => {
      const result = mapRefundSummary(makeResponse(makeTotalRefund()))
      expect(result.currencyCode).toBe('EUR')
    })

    it('maps decimalPlaces from totalRefundAmounts', () => {
      const result = mapRefundSummary(makeResponse(makeTotalRefund()))
      expect(result.decimalPlaces).toBe(2)
    })

    it('maps zero values correctly', () => {
      const totalRefund = makeTotalRefund({
        totalPaidAmount: { total: { value: 0, currencyCode: 'USD', decimalPlaces: 2 } },
        totalUsedAmount: { total: { value: 0, currencyCode: 'USD', decimalPlaces: 2 } },
        totalPenalty: { total: { value: 0, currencyCode: 'USD', decimalPlaces: 2 } },
        totalRefundAmounts: { total: { value: 0, currencyCode: 'USD', decimalPlaces: 2 } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalAmountPaid).toBe(0)
      expect(result.totalRefund).toBe(0)
    })
  })

  describe('currency code fallback', () => {
    it('falls back to totalPaidAmount currencyCode when totalRefundAmounts is missing', () => {
      const totalRefund = {
        totalPaidAmount: { total: { value: 300, currencyCode: 'GBP', decimalPlaces: 2 } },
        totalUsedAmount: { total: { value: 0, currencyCode: 'GBP', decimalPlaces: 2 } },
        totalPenalty: { total: { value: 0, currencyCode: 'GBP', decimalPlaces: 2 } },
      }
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.currencyCode).toBe('GBP')
    })

    it('defaults currencyCode to EUR when all currency sources are missing', () => {
      const totalRefund = {
        totalPaidAmount: { total: { value: 100 } },
        totalUsedAmount: { total: { value: 0 } },
        totalPenalty: { total: { value: 0 } },
        totalRefundAmounts: { total: { value: 80 } },
      }
      const result = mapRefundSummary(makeResponse(totalRefund as any))
      expect(result.currencyCode).toBe('EUR')
    })
  })

  describe('decimalPlaces fallback', () => {
    it('falls back to totalPaidAmount decimalPlaces when totalRefundAmounts.decimalPlaces missing', () => {
      const totalRefund = {
        totalPaidAmount: { total: { value: 300, currencyCode: 'EUR', decimalPlaces: 3 } },
        totalUsedAmount: { total: { value: 0, currencyCode: 'EUR', decimalPlaces: 3 } },
        totalPenalty: { total: { value: 0 } },
        totalRefundAmounts: { total: { value: 280, currencyCode: 'EUR' } },
      }
      const result = mapRefundSummary(makeResponse(totalRefund as any))
      expect(result.decimalPlaces).toBe(3)
    })

    it('defaults decimalPlaces to 2 when all sources missing', () => {
      const totalRefund = {
        totalPaidAmount: { total: { value: 100, currencyCode: 'EUR' } },
        totalUsedAmount: { total: { value: 0, currencyCode: 'EUR' } },
        totalPenalty: { total: { value: 0 } },
        totalRefundAmounts: { total: { value: 80, currencyCode: 'EUR' } },
      }
      const result = mapRefundSummary(makeResponse(totalRefund as any))
      expect(result.decimalPlaces).toBe(2)
    })
  })

  describe('missing sub-fields', () => {
    it('uses 0 when totalPaidAmount.total.value is missing', () => {
      const totalRefund = makeTotalRefund({
        totalPaidAmount: { total: { currencyCode: 'EUR' } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalAmountPaid).toBe(0)
    })

    it('uses 0 when totalUsedAmount.total.value is missing', () => {
      const totalRefund = makeTotalRefund({
        totalUsedAmount: { total: { currencyCode: 'EUR' } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalAmountUsed).toBe(0)
    })

    it('uses 0 when totalPenalty.total.value is missing', () => {
      const totalRefund = makeTotalRefund({
        totalPenalty: { total: { currencyCode: 'EUR' } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalPenalty).toBe(0)
    })

    it('uses 0 when totalRefundAmounts.total.value is missing', () => {
      const totalRefund = makeTotalRefund({
        totalRefundAmounts: { total: { currencyCode: 'EUR' } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalRefund).toBe(0)
    })

    it('handles completely empty totalRefund object', () => {
      const result = mapRefundSummary(makeResponse({}))
      expect(result.totalAmountPaid).toBe(0)
      expect(result.totalAmountUsed).toBe(0)
      expect(result.totalPenalty).toBe(0)
      expect(result.totalRefund).toBe(0)
      expect(result.currencyCode).toBe('EUR')
      expect(result.decimalPlaces).toBe(2)
    })
  })

  describe('USD currency', () => {
    it('maps USD correctly', () => {
      const totalRefund = makeTotalRefund({
        totalPaidAmount: { total: { value: 1000, currencyCode: 'USD', decimalPlaces: 2 } },
        totalRefundAmounts: { total: { value: 800, currencyCode: 'USD', decimalPlaces: 2 } },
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
        totalPaidAmount: { total: { value: 999999.99, currencyCode: 'EUR', decimalPlaces: 2 } },
        totalRefundAmounts: { total: { value: 888888.88, currencyCode: 'EUR', decimalPlaces: 2 } },
      })
      const result = mapRefundSummary(makeResponse(totalRefund))
      expect(result.totalAmountPaid).toBeCloseTo(999999.99)
      expect(result.totalRefund).toBeCloseTo(888888.88)
    })
  })
})
