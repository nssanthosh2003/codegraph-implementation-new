import { confirmCancellation } from '@/modules/prime-booking/components/order-confirmation/components/Refund/services/confirmCancellationService'

jest.mock('@/shared/services/refund', () => ({
  RefundService: {
    cancellationAndRefund: jest.fn(),
  },
}))

import { RefundService } from '@/shared/services/refund'

const mockCancellationAndRefund = RefundService.cancellationAndRefund as jest.Mock

const makeEligibilitiesData = (overrides: any = {}) => ({
  orderId: 'ORDER-123',
  refundProposalReferences: [
    { refundProposalId: 'PROP-001' },
    { refundProposalId: 'PROP-002' },
  ],
  ...overrides,
})

describe('confirmCancellation', () => {
  beforeEach(() => jest.clearAllMocks())

  it('calls RefundService.cancellationAndRefund with correct args', async () => {
    mockCancellationAndRefund.mockResolvedValue({ travelers: [] })

    await confirmCancellation({ eligibilitiesData: makeEligibilitiesData() as any, lastName: 'Doe' })

    expect(mockCancellationAndRefund).toHaveBeenCalledWith('ORDER-123', 'Doe', ['PROP-001', 'PROP-002'])
  })

  it('returns the response from RefundService', async () => {
    const mockResponse = { travelers: [{ travelerId: 'T1', travelDocuments: [] }] }
    mockCancellationAndRefund.mockResolvedValue(mockResponse)

    const result = await confirmCancellation({
      eligibilitiesData: makeEligibilitiesData() as any,
      lastName: 'Smith',
    })

    expect(result).toEqual(mockResponse)
  })

  it('passes empty array when refundProposalReferences is missing', async () => {
    mockCancellationAndRefund.mockResolvedValue({})

    await confirmCancellation({
      eligibilitiesData: makeEligibilitiesData({ refundProposalReferences: undefined }) as any,
      lastName: 'Lee',
    })

    expect(mockCancellationAndRefund).toHaveBeenCalledWith('ORDER-123', 'Lee', [])
  })

  it('propagates errors from RefundService', async () => {
    mockCancellationAndRefund.mockRejectedValue(new Error('Network error'))

    await expect(
      confirmCancellation({ eligibilitiesData: makeEligibilitiesData() as any, lastName: 'Doe' })
    ).rejects.toThrow('Network error')
  })
})
