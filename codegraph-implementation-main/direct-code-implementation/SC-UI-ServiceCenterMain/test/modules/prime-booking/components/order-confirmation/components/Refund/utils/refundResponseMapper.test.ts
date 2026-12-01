import { mapRefundResponse } from '@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundResponseMapper'
import type { RefundResponseData } from '@/modules/prime-booking/components/order-confirmation/components/Refund/types/refundResult.type'

const makeTraveler = (overrides: any = {}) => ({
  travelerId: 'T1',
  travelDocuments: [
    {
      travelDocumentId: 'DOC-001',
      documentType: 'AIR',
      status: 'REFUNDED',
      paidAmount: { total: { value: 230, currencyCode: 'EUR' } },
    },
  ],
  ...overrides,
})

const makePassenger = (overrides: any = {}) => ({
  id: 'T1',
  passengerTypeCode: 'ADT',
  identityDetails: { firstName: 'John', lastName: 'Doe' },
  ...overrides,
})

describe('mapRefundResponse', () => {
  it('returns empty array when travelers is empty', () => {
    const result = mapRefundResponse({ travelers: [] }, [])
    expect(result).toEqual([])
  })

  it('returns empty array when travelers is null/undefined', () => {
    const result = mapRefundResponse({} as RefundResponseData, [])
    expect(result).toEqual([])
  })

  it('maps a single traveler with matching passenger', () => {
    const result = mapRefundResponse({ travelers: [makeTraveler()] }, [makePassenger()])
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('T1')
    expect(result[0].firstName).toBe('John')
    expect(result[0].lastName).toBe('Doe')
    expect(result[0].passengerType).toBe('ADT')
  })

  it('maps empty name when no matching passenger', () => {
    const result = mapRefundResponse({ travelers: [makeTraveler()] }, [])
    expect(result[0].firstName).toBe('')
    expect(result[0].lastName).toBe('')
    expect(result[0].passengerType).toBe('')
  })

  it('maps document fields correctly', () => {
    const result = mapRefundResponse({ travelers: [makeTraveler()] }, [makePassenger()])
    const doc = result[0].documents[0]
    expect(doc.id).toBe('DOC-001')
    expect(doc.type).toBe('AIR')
    expect(doc.status).toBe('REFUNDED')
    expect(doc.amountPaid).toBe(230)
    expect(doc.currencyCode).toBe('EUR')
  })

  it('defaults amountPaid to 0 when total is null', () => {
    const traveler = makeTraveler({
      travelDocuments: [{ ...makeTraveler().travelDocuments[0], paidAmount: { total: null } }],
    })
    const result = mapRefundResponse({ travelers: [traveler] }, [makePassenger()])
    expect(result[0].documents[0].amountPaid).toBe(0)
  })

  it('defaults currencyCode to empty string when missing', () => {
    const traveler = makeTraveler({
      travelDocuments: [{ ...makeTraveler().travelDocuments[0], paidAmount: { total: { value: 100 } } }],
    })
    const result = mapRefundResponse({ travelers: [traveler] }, [makePassenger()])
    expect(result[0].documents[0].currencyCode).toBe('')
  })

  it('maps multiple travelers', () => {
    const travelers = [makeTraveler({ travelerId: 'T1' }), makeTraveler({ travelerId: 'T2' })]
    const passengers = [makePassenger({ id: 'T1' }), makePassenger({ id: 'T2', identityDetails: { firstName: 'Jane', lastName: 'Smith' } })]
    const result = mapRefundResponse({ travelers }, passengers)
    expect(result).toHaveLength(2)
    expect(result[1].firstName).toBe('Jane')
  })

  it('maps multiple documents per traveler', () => {
    const traveler = makeTraveler({
      travelDocuments: [
        { travelDocumentId: 'DOC-001', documentType: 'AIR', status: 'REFUNDED', paidAmount: { total: { value: 100, currencyCode: 'EUR' } } },
        { travelDocumentId: 'DOC-002', documentType: 'BAGGAGE', status: 'REFUNDED', paidAmount: { total: { value: 50, currencyCode: 'EUR' } } },
      ],
    })
    const result = mapRefundResponse({ travelers: [traveler] }, [makePassenger()])
    expect(result[0].documents).toHaveLength(2)
    expect(result[0].documents[1].type).toBe('BAGGAGE')
  })

  it('uses passengerTypeCode from matching passenger', () => {
    const result = mapRefundResponse(
      { travelers: [makeTraveler()] },
      [makePassenger({ passengerTypeCode: 'CHD' })]
    )
    expect(result[0].passengerType).toBe('CHD')
  })
})
