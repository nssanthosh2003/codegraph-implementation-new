import { mapPassengers, mapRefundData } from '@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundMapper'

// Mock Zustand stores accessed directly
jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}))

import { useRefundStore } from '@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore'
import { useGlobalStore } from '@/common/store/store/globalStore'

const mockGetRefundState = useRefundStore.getState as jest.Mock
const mockGetGlobalState = useGlobalStore.getState as jest.Mock

const makeTraveler = (overrides: any = {}) => ({
  travelerId: 'T1',
  travelDocuments: [
    {
      documentType: 'AIR',
      travelDocumentId: 'DOC-001',
      status: 'REFUNDABLE',
      paidAmount: {
        base: { value: 200 },
        taxes: [{ value: 30, currencyCode: 'EUR', code: 'YQ', category: 'fuel' }],
        total: { value: 230, currencyCode: 'EUR' },
      },
      usedAmount: {
        base: { value: 0 },
        taxes: [],
        total: { value: 0, currencyCode: 'EUR' },
      },
      refundAmounts: {
        base: { value: 180 },
        taxes: [],
        total: { value: 180, currencyCode: 'EUR' },
      },
      penalty: { value: 20 },
      refundMethodOptions: [
        {
          paymentDetails: [
            {
              paymentMethod: {
                paymentType: 'CREDIT_CARD',
                cardNumber: '****1234',
              },
            },
          ],
        },
      ],
    },
  ],
  ...overrides,
})

const makeOrderPassenger = (overrides: any = {}) => ({
  id: 'T1',
  passengerTypeCode: 'ADT',
  identityDetails: {
    firstName: 'John',
    lastName: 'Doe',
  },
  ...overrides,
})

describe('mapPassengers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns empty array when no travelers', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [] } })
    mockGetGlobalState.mockReturnValue({ retrieveOrderDetails: { response: { passengers: [] } } })
    expect(mapPassengers()).toEqual([])
  })

  it('returns empty array when eligibilitiesData is null', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: null })
    mockGetGlobalState.mockReturnValue({ retrieveOrderDetails: { response: { passengers: [] } } })
    expect(mapPassengers()).toEqual([])
  })

  it('maps a single traveler with matching order passenger', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapPassengers()
    expect(result).toHaveLength(1)
    expect(result[0].passengerID).toBe('T1')
    expect(result[0].firstName).toBe('John')
    expect(result[0].lastName).toBe('Doe')
    expect(result[0].passengerType).toBe('ADT')
  })

  it('maps traveler with empty name when no order passenger match', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [] } },
    })
    const result = mapPassengers()
    expect(result[0].firstName).toBe('')
    expect(result[0].lastName).toBe('')
  })

  it('maps multiple travelers', () => {
    const travelers = [
      makeTraveler({ travelerId: 'T1' }),
      makeTraveler({ travelerId: 'T2' }),
    ]
    const passengers = [
      makeOrderPassenger({ id: 'T1' }),
      makeOrderPassenger({ id: 'T2', identityDetails: { firstName: 'Jane', lastName: 'Smith' } }),
    ]
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers } },
    })
    const result = mapPassengers()
    expect(result).toHaveLength(2)
    expect(result[1].firstName).toBe('Jane')
  })

  it('handles retrieve order details without response wrapper', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { passengers: [makeOrderPassenger()] },
    })
    const result = mapPassengers()
    expect(result[0].firstName).toBe('John')
  })

  it('returns empty passengerType when passengerTypeCode missing', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: {
        response: {
          passengers: [{ id: 'T1', identityDetails: { firstName: 'Anna', lastName: 'Lee' } }],
        },
      },
    })
    const result = mapPassengers()
    expect(result[0].passengerType).toBe('')
  })
})

describe('mapRefundData', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns empty array when no travelers', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [] } })
    mockGetGlobalState.mockReturnValue({ retrieveOrderDetails: { response: { passengers: [] } } })
    expect(mapRefundData()).toEqual([])
  })

  it('maps a traveler with one travel document', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result).toHaveLength(1)
    expect(result[0].passengerId).toBe('T1')
    expect(result[0].firstName).toBe('John')
    expect(result[0].services).toHaveLength(1)
  })

  it('maps service type from travelDocument', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].serviceType).toBe('AIR')
    expect(result[0].services[0].serviceTypeId).toBe('DOC-001')
  })

  it('maps paidAmount correctly', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].totalAmount.baseFare).toBe(200)
    expect(result[0].services[0].totalAmount.taxes).toHaveLength(1)
  })

  it('labels taxes listed in refundAmounts as refundable when category is blank', () => {
    const traveler = makeTraveler({
      travelDocuments: [{
        ...makeTraveler().travelDocuments[0],
        paidAmount: {
          base: { value: 200 },
          taxes: [
            { value: 6.27, currencyCode: 'EUR', code: 'DQ', category: '' },
            { value: 12.31, currencyCode: 'EUR', code: 'FI', category: '' },
          ],
          total: { value: 218.58, currencyCode: 'EUR' },
        },
        refundAmounts: {
          base: { value: 200 },
          taxes: [{ value: 6.27, currencyCode: 'EUR', code: 'DQ', category: '' }],
          total: { value: 206.27, currencyCode: 'EUR' },
        },
      }],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({ retrieveOrderDetails: { passengers: [] } })

    const service = mapRefundData()[0].services[0]
    expect(service.totalAmount.taxes.map((tax) => tax.category)).toEqual(['refundable', ''])
    expect(service.refundedAmount.taxes[0].category).toBe('refundable')
  })

  it('maps penalty amount correctly', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].penalityAmount.baseFare).toBe(20)
  })

  it('maps payment method correctly', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].payment.paymentType).toBe('CREDIT_CARD')
    expect(result[0].services[0].payment.cardNumber).toBe('****1234')
  })

  it('maps document with no refundMethodOptions', () => {
    const traveler = makeTraveler({
      travelDocuments: [
        {
          ...makeTraveler().travelDocuments[0],
          refundMethodOptions: [],
          penalty: null,
        },
      ],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].payment.paymentType).toBe('')
    expect(result[0].services[0].penalityAmount.baseFare).toBe(0)
  })

  it('maps document with no nested paymentDetails', () => {
    const traveler = makeTraveler({
      travelDocuments: [
        {
          ...makeTraveler().travelDocuments[0],
          refundMethodOptions: [{ paymentDetails: [] }],
        },
      ],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].payment.paymentType).toBe('')
  })

  it('maps status correctly', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].status).toBe('REFUNDABLE')
  })

  it('maps empty taxes array when no taxes present', () => {
    const traveler = makeTraveler({
      travelDocuments: [
        {
          ...makeTraveler().travelDocuments[0],
          paidAmount: { base: { value: 100 }, taxes: [], total: { value: 100, currencyCode: 'EUR' } },
        },
      ],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].totalAmount.taxes).toEqual([])
  })

  it('handles multiple travel documents per traveler', () => {
    const traveler = makeTraveler({
      travelDocuments: [
        { ...makeTraveler().travelDocuments[0], travelDocumentId: 'DOC-001' },
        { ...makeTraveler().travelDocuments[0], travelDocumentId: 'DOC-002', documentType: 'BAGGAGE' },
      ],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services).toHaveLength(2)
    expect(result[0].services[1].serviceType).toBe('BAGGAGE')
  })

  it('maps nonRefundableAmount when present on document', () => {
    const traveler = makeTraveler({
      travelDocuments: [{
        ...makeTraveler().travelDocuments[0],
        nonRefundableAmount: {
          base: { value: 50 },
          taxes: [],
          total: { value: 50, currencyCode: 'EUR' },
        },
      }],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].hasNonRefundableAmount).toBe(true)
    expect(result[0].services[0].nonRefundableAmount.baseFare).toBe(50)
  })

  it('sets hasNonRefundableAmount false and baseFare 0 when nonRefundableAmount absent', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].hasNonRefundableAmount).toBe(false)
    expect(result[0].services[0].nonRefundableAmount.baseFare).toBe(0)
  })

  it('subtracts penalty from refundedAmount baseFare', () => {
    // penalty=20, refundAmounts.base=180 → refundedAmount.baseFare = max(0, 180-20) = 160
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].refundedAmount.baseFare).toBe(160)
  })

  it('clamps refundedAmount baseFare to 0 when penalty exceeds refund base', () => {
    const traveler = makeTraveler({
      travelDocuments: [{
        ...makeTraveler().travelDocuments[0],
        refundAmounts: { base: { value: 10 }, taxes: [], total: { value: 10, currencyCode: 'EUR' } },
        penalty: { value: 50 },
      }],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].refundedAmount.baseFare).toBe(0)
  })

  it('uses paidAmount.total.currencyCode when paidAmount.total is present', () => {
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [makeTraveler()] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].currencycode).toBe('EUR')
  })

  it('falls back to refundAmounts.total.currencyCode when paidAmount.total is missing', () => {
    const traveler = makeTraveler({
      travelDocuments: [{
        ...makeTraveler().travelDocuments[0],
        paidAmount: { base: { value: 100 }, taxes: [] },
        refundAmounts: { base: { value: 80 }, taxes: [], total: { value: 80, currencyCode: 'USD' } },
      }],
    })
    mockGetRefundState.mockReturnValue({ eligibilitiesData: { travelers: [traveler] } })
    mockGetGlobalState.mockReturnValue({
      retrieveOrderDetails: { response: { passengers: [makeOrderPassenger()] } },
    })
    const result = mapRefundData()
    expect(result[0].services[0].currencycode).toBe('USD')
  })
})
