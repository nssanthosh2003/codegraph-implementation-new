import { render, screen } from '@testing-library/react'

import RefundPanelContent from '@/modules/prime-booking/components/order-confirmation/components/Refund/component/RefundPanelContent'
import type { RefundResponseData } from '@/modules/prime-booking/components/order-confirmation/components/Refund/types/refundResult.type'

interface MockRefundState {
  isRefundCompleted: boolean
  refundResponse: RefundResponseData | null
}

interface MockGlobalState {
  retrieveOrderDetails: unknown
}

let mockRefundState: MockRefundState
let mockGlobalState: MockGlobalState

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: (selector: (state: MockRefundState) => unknown) => selector(mockRefundState),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (selector: (state: MockGlobalState) => unknown) => selector(mockGlobalState),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/component/RefundResultTable', () => ({
  __esModule: true,
  default: ({ refundData }: { refundData: RefundResponseData }) => (
    <div data-testid="refund-result-table">
      {refundData.travelers?.[0]?.travelerId}
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/component/RefundedDataTable', () => ({
  __esModule: true,
  default: ({ cancellationType }: { cancellationType?: string }) => (
    <div data-testid="refunded-data-table">{cancellationType}</div>
  ),
}))

const retrieveRefundData: RefundResponseData = {
  travelers: [
    {
      travelerId: 'PT1',
      travelDocuments: [],
    },
  ],
}

const flowRefundData: RefundResponseData = {
  travelers: [
    {
      travelerId: 'FLOW-PT1',
      travelDocuments: [],
    },
  ],
}

describe('RefundPanelContent', () => {
  beforeEach(() => {
    mockRefundState = {
      isRefundCompleted: false,
      refundResponse: null,
    }
    mockGlobalState = {
      retrieveOrderDetails: null,
    }
  })

  it('shows retrieved traveler refund data for a refunded order', () => {
    mockGlobalState.retrieveOrderDetails = {
      response: {
        paymentStatus: 'refunded',
        refundAmount: retrieveRefundData,
      },
    }

    render(<RefundPanelContent cancellationType="cancel-refund" />)

    expect(screen.getByTestId('refund-result-table')).toHaveTextContent('PT1')
    expect(screen.queryByTestId('refunded-data-table')).not.toBeInTheDocument()
  })

  it('keeps the eligibility table when retrieved refund travelers are missing', () => {
    mockGlobalState.retrieveOrderDetails = {
      response: {
        paymentStatus: 'refunded',
        refundAmount: { travelers: [] },
      },
    }

    render(<RefundPanelContent cancellationType="ancillary-refund" />)

    expect(screen.getByTestId('refunded-data-table')).toHaveTextContent('ancillary-refund')
    expect(screen.queryByTestId('refund-result-table')).not.toBeInTheDocument()
  })

  it('shows the pending message for a manage-order response', () => {
    mockGlobalState.retrieveOrderDetails = {
      response: {
        paymentStatus: 'pending',
        refundAmount: retrieveRefundData,
      },
    }

    render(<RefundPanelContent />)

    expect(screen.getByText('Payment is pending for this order')).toBeInTheDocument()
    expect(screen.queryByTestId('refund-result-table')).not.toBeInTheDocument()
    expect(screen.queryByTestId('refunded-data-table')).not.toBeInTheDocument()
  })

  it('shows the pending message for an order-confirmation status', () => {
    render(<RefundPanelContent paymentStatus="PENDING" />)

    expect(screen.getByText('Payment is pending for this order')).toBeInTheDocument()
    expect(screen.queryByTestId('refunded-data-table')).not.toBeInTheDocument()
  })

  it('shows the eligibility table for a paid order without completed refund data', () => {
    render(<RefundPanelContent paymentStatus="paid" />)

    expect(screen.getByTestId('refunded-data-table')).toBeInTheDocument()
    expect(screen.queryByText('Payment is pending for this order')).not.toBeInTheDocument()
  })

  it('prefers the completed refund-flow response', () => {
    mockRefundState = {
      isRefundCompleted: true,
      refundResponse: flowRefundData,
    }
    mockGlobalState.retrieveOrderDetails = {
      response: {
        paymentStatus: 'refunded',
        refundAmount: retrieveRefundData,
      },
    }

    render(<RefundPanelContent />)

    expect(screen.getByTestId('refund-result-table')).toHaveTextContent('FLOW-PT1')
  })
})
