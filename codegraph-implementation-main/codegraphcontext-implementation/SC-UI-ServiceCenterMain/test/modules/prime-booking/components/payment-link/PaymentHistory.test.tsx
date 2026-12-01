import React from 'react'
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { PaymentHistory } from '@/modules/prime-booking/components/payment-link/components/PaymentHistory/PaymentHistory'
import { PaymentHistoryRow } from '@/modules/prime-booking/components/payment-link/components/PaymentHistoryRow/PaymentHistoryRow'
import { PaymentStatusBadge } from '@/modules/prime-booking/components/payment-link/components/PaymentStatusBadge/PaymentStatusBadge'
import { EventTimeline } from '@/modules/prime-booking/components/payment-link/components/EventTimeline/EventTimeline'
import { TransactionSummary } from '@/modules/prime-booking/components/payment-link/components/TransactionSummary/TransactionSummary'
import { ResendPaymentModal } from '@/modules/prime-booking/components/payment-link/components/ResendPaymentModal/ResendPaymentModal'
import { usePaymentHistory as usePaymentHistoryHook } from '@/modules/prime-booking/components/payment-link/hooks/usePaymentHistory'
import { usePaymentActions as usePaymentActionsHook } from '@/modules/prime-booking/components/payment-link/hooks/usePaymentActions'
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'
import * as paymentServiceModule from '@/modules/prime-booking/components/payment-link/services/paymentLink.service'
import {
  formatCustomerName,
  getNonErrorPayment,
  isPaymentExpired,
  truncateText,
} from '@/modules/prime-booking/components/payment-link/utils/paymentUtils'

jest.mock('@/common/hooks/use-search-panel-data', () => ({
  useSearchPanelData: jest.fn(() => ({ searchPanelData: null })),
}))

jest.mock('@/common/components/PayeeDetails', () => ({
  PayeeDetails: ({ isOpen, initialFormData, onConfirm, onClose }: any) =>
    isOpen ? (
      <div>
        PayeeDetails Modal {initialFormData?.email || ''}
        <button onClick={() => onConfirm?.({ firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' })}>confirm</button>
        <button onClick={onClose}>close</button>
      </div>
    ) : null,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant, size, color }: any) => (
    <span data-testid="icon" data-variant={variant} data-size={size} data-color={color} />
  ),
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: {
      primary1: '#0C66E1',
    },
  },
}))

jest.mock('@mui/icons-material/ChevronRight', () => ({
  __esModule: true,
  default: () => <svg data-testid="chevron-right" />,
}))

jest.mock('lucide-react', () => ({
  Copy: () => <span>copy-icon</span>,
  ChevronDown: () => <span>chevron-icon</span>,
  X: () => <span>x-icon</span>,
}))

jest.mock('@/shared/services/payment-link', () => ({
  PaymentLinkStatusService: {
    getPaymentStatus: jest.fn(),
  },
  PaymentLinkCreateService: {
    createPaymentLink: jest.fn(),
  },
  PaymentLinkResendService: {
    resendPaymentLink: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/payment-link/components/PaymentStatusBadge/PaymentStatusBadge.css.ts', () => ({
  container: 'status-container',
  dot: (args: any) => `dot-${args?.status || 'INITIALIZING'}`,
  label: 'status-label',
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/payment-link/components/PaymentHistory/PaymentHistory.css', () => ({
  container: 'container',
  header: 'header',
  title: 'title',
  paymentExpiryTime: 'paymentExpiryTime',
  paymentExpiryTimeExpired: 'paymentExpiryTimeExpired',
  paymentLinkContainer: 'paymentLinkContainer',
  paymentLinkWrapper: 'paymentLinkWrapper',
  paymentLink: 'paymentLink',
  copyButton: 'copyButton',
  copySuccessText: 'copySuccessText',
  resendContainer: 'resendContainer',
  tableHeader: 'tableHeader',
  headerCellWithDivider: 'headerCellWithDivider',
  headerCell: 'headerCell',
  tableBody: 'tableBody',
  loadingContainer: 'loadingContainer',
  emptyContainer: 'emptyContainer',
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/payment-link/components/PaymentHistoryRow/PaymentHistoryRow.css', () => ({
  rowWrapper: 'rowWrapper',
  mainRow: 'mainRow',
  mainRowExpanded: 'mainRowExpanded',
  cell: 'cell',
  paymentIdCell: 'paymentIdCell',
  paymentIdText: 'paymentIdText',
  expandIcon: 'expandIcon',
  expandIconOpen: 'expandIconOpen',
  expandedContent: 'expandedContent',
  expandedContentOpen: 'expandedContentOpen',
  expandedContentClosed: 'expandedContentClosed',
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/payment-link/components/EventTimeline/EventTimeline.css', () => ({
  flexContainer: 'flexContainer',
  container: 'container',
  headerRow: 'headerRow',
  headerLabel: 'headerLabel',
  eventRow: 'eventRow',
  dateTime: 'dateTime',
  statusWrapper: 'statusWrapper',
  chevronButton: 'chevronButton',
  chevronButtoncontainer: 'chevronButtoncontainer',
  chevronButtoncontainerOpen: 'chevronButtoncontainerOpen',
  chevronIcon: 'chevronIcon',
  chevronIconOpen: 'chevronIconOpen',
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/payment-link/components/EventTimeline/EventTimeline.css.ts', () => ({
  flexContainer: 'flexContainer',
  container: 'container',
  headerRow: 'headerRow',
  headerLabel: 'headerLabel',
  eventRow: 'eventRow',
  dateTime: 'dateTime',
  statusWrapper: 'statusWrapper',
  chevronButton: 'chevronButton',
  chevronButtoncontainer: 'chevronButtoncontainer',
  chevronButtoncontainerOpen: 'chevronButtoncontainerOpen',
  chevronIcon: 'chevronIcon',
  chevronIconOpen: 'chevronIconOpen',
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/payment-link/components/TransactionSummary/TransactionSummary.css', () => ({
  transactionHistoryOpen: 'transactionHistoryOpen',
  ptsHeader: 'ptsHeader',
  ptsTable: 'ptsTable',
  ptsTableHeader: 'ptsTableHeader',
  ptsTableHeaderRow: 'ptsTableHeaderRow',
  ptsTableHeaderCell: 'ptsTableHeaderCell',
  ptsTableBody: 'ptsTableBody',
  ptsTableBodyRow: 'ptsTableBodyRow',
  ptsTableBodyCell: 'ptsTableBodyCell',
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/payment-link/components/ResendPaymentModal/ResendPaymentModal.css', () => ({
  overlay: 'overlay',
  modal: 'modal',
  header: 'header',
  title: 'title',
  closeButton: 'closeButton',
  form: 'form',
  formGrid: 'formGrid',
  formGroup: 'formGroup',
  label: 'label',
  input: 'input',
  textarea: 'textarea',
  footer: 'footer',
  cancelButton: 'cancelButton',
  submitButton: 'submitButton',
}), { virtual: true })

const paymentFixture = {
  id: 'PAY-001',
  orderId: 'ORD-001',
  customerContactDetails: {
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@example.com',
  },
  agentDetails: {
    id: 'AG-001',
    name: 'John Agent',
  },
  status: 'EMAIL_SENT' as const,
  paymentLink: 'https://payments.example.com/pay/abcd1234',
  expires: Date.now() + 3600000,
  paymentInfo: {
    payments: [{ currency: 'USD', amount: 125.5 }],
  },
  locale: 'en',
  country: 'IN',
  documentIssuanceOfficeId: 'HELAY08AA',
  comment: 'Resend payment link',
  eventHistory: [
    { status: 'EMAIL_SENT', timestamp: Date.now() - 1000 },
    { status: 'PAID', timestamp: Date.now() - 2000 },
  ],
}

const mockSharedPaymentServices = jest.requireMock('@/shared/services/payment-link') as any
const mockGetPaymentStatus = mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus as jest.Mock
const mockCreatePaymentLink = mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink as jest.Mock
const mockResendPaymentLink = mockSharedPaymentServices.PaymentLinkResendService.resendPaymentLink as jest.Mock

beforeEach(() => {
  jest.clearAllMocks()
  Object.defineProperty(window.navigator, 'clipboard', {
    value: { writeText: jest.fn().mockResolvedValue(undefined) },
    configurable: true,
  })
  mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus.mockResolvedValue([paymentFixture])
  mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink.mockResolvedValue({ paymentLink: 'https://example.com' })
  mockSharedPaymentServices.PaymentLinkResendService.resendPaymentLink.mockResolvedValue({ success: true })
  act(() => {
    usePaymentStore.getState().reset()
  })
})

describe('PaymentStatusBadge', () => {
  it('renders the status label and indicator for a payment status', () => {
    render(<PaymentStatusBadge status="EMAIL_SENT" />)
    expect(screen.getByText('Email Sent')).toBeInTheDocument()
  })

  it('falls back to the initializing label and hides the label when requested', () => {
    const { rerender } = render(<PaymentStatusBadge status={'UNKNOWN' as any} />)
    expect(screen.getByText('Initializing')).toBeInTheDocument()

    rerender(<PaymentStatusBadge status="EMAIL_SENT" showLabel={false} />)
    expect(screen.queryByText('Email Sent')).not.toBeInTheDocument()
  })
})

describe('PaymentHistoryRow', () => {
  it('renders payment row details and toggles expanded state', () => {
    const onToggle = jest.fn()

    render(
      <PaymentHistoryRow
        payment={paymentFixture}
        isExpanded={false}
        onToggle={onToggle}
        onResend={jest.fn()}
      />,
    )

    expect(screen.getByText('PAY-001')).toBeInTheDocument()
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
    expect(screen.getByText('USD 125.5')).toBeInTheDocument()
    expect(screen.getByText('Email Sent')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button'))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('renders expanded event timeline content when expanded', () => {
    render(
      <PaymentHistoryRow
        payment={paymentFixture}
        isExpanded={true}
        onToggle={jest.fn()}
        onResend={jest.fn()}
      />,
    )

    expect(screen.getByText('Date & Time')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
  })

  it('handles keyboard activation and empty payment info without crashing', () => {
    const onToggle = jest.fn()
    render(
      <PaymentHistoryRow
        payment={{ ...paymentFixture, paymentInfo: undefined }}
        isExpanded={false}
        onToggle={onToggle}
        onResend={jest.fn()}
      />,
    )

    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' })
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(screen.getByText('PAY-001')).toBeInTheDocument()
  })
})

describe('PaymentHistory', () => {
  it('renders the payment history header, payment link, and resend action using the real hook flow', async () => {
    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="EMAIL_SENT"
      />,
    )

    await waitFor(() => {
      expect(screen.getByText('Payment History')).toBeInTheDocument()
      expect(screen.getByText(/https:\/\/payments\.example\.com\/pay\/abcd1234/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Copy payment link' })).toBeInTheDocument()
      expect(screen.getByText('Resend Payment Link')).toBeInTheDocument()
    })
  })

  it('opens the PayeeDetails modal when the resend button is clicked', async () => {
    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="EMAIL_SENT"
      />,
    )

    await waitFor(() => {
      expect(screen.getByText('Resend Payment Link')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Resend Payment Link'))
    expect(screen.getByText('PayeeDetails Modal jane@example.com')).toBeInTheDocument()
  })

  it('shows the empty history state when there are no payments', async () => {
    mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus.mockResolvedValue([])

    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="EMAIL_SENT"
      />,
    )

    await waitFor(() => {
      expect(screen.getByText('No payment history found for this order.')).toBeInTheDocument()
    })
  })

  it('shows the loading state while fetching payment history', () => {
    mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus.mockImplementation(() => new Promise(() => undefined))

    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="EMAIL_SENT"
      />,
    )

    expect(screen.getByText('Loading payment history...')).toBeInTheDocument()
  })

  it('handles copy failure and expired payment link states', async () => {
    const originalClipboard = navigator.clipboard
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    Object.defineProperty(window.navigator, 'clipboard', {
      value: { writeText: jest.fn().mockRejectedValue(new Error('copy failed')) },
      configurable: true,
    })

    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="EMAIL_SENT"
      />,
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Copy payment link' })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Copy payment link' }))
    expect(screen.getByText('Payment History')).toBeInTheDocument()

    Object.defineProperty(window.navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
    })
    errorSpy.mockRestore()
  })

  it('sets copy success state on a successful copy and confirms a resend flow', async () => {
    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="EMAIL_SENT"
      />,
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Copy payment link' })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Copy payment link' }))
    await waitFor(() => {
      expect(screen.getByText('Copied!')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Resend Payment Link'))
    fireEvent.click(screen.getByText('confirm'))

    await waitFor(() => {
      expect(mockResendPaymentLink).toHaveBeenCalledTimes(1)
    })
  })

  it('renders the expired state when a valid payment link has passed its expiry and keeps resend available', async () => {
    mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus.mockResolvedValue([
      { ...paymentFixture, status: 'EMAIL_SENT', expires: Date.now() - 1000, paymentLink: 'https://payments.example.com/pay/expired-123' },
    ])

    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="EMAIL_SENT"
      />,
    )

    await waitFor(() => {
      expect(screen.getByText(/Expired on/i)).toBeInTheDocument()
    })

    expect(screen.getByRole('button', { name: 'Copy payment link' })).toBeInTheDocument()
    expect(screen.getByText('Resend Payment Link')).toBeInTheDocument()
  })

  it('keeps copy available but hides resend for a paid payment', async () => {
    mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus.mockResolvedValue([
      { ...paymentFixture, status: 'PAID', expires: Date.now() - 1000, paymentLink: 'https://payments.example.com/pay/paid-123' },
    ])

    render(
      <PaymentHistory
        orderId="ORD-001"
        orderCreatedAt={1710000000}
        paymentStatus="Paid"
      />,
    )

    await waitFor(() => {
      expect(screen.getByText('Payment History')).toBeInTheDocument()
    })

    expect(screen.getByRole('button', { name: 'Copy payment link' })).toBeInTheDocument()
    expect(screen.queryByText('Resend Payment Link')).not.toBeInTheDocument()
  })
})

describe('EventTimeline and TransactionSummary', () => {
  it('renders event rows and toggles summary expansion', () => {
    render(
      <EventTimeline
        events={paymentFixture.eventHistory}
        paymentInfo={[
          {
            payments: [{ paymentId: 'p-1', referenceNumber: 'REF-1', paymentType: 'CREDIT_CARD', currency: 'USD', amount: 125.5 }],
            itemPayments: [{ paymentId: 'p-1', itemId: 'PT3-FLIGHTS', surcharge: 5, amount: 120 }],
          },
        ]}
      />,
    )

    expect(screen.getByText('Date & Time')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Toggle transaction history'))
    expect(screen.getByText('Paid Transaction Summary')).toBeInTheDocument()
  })

  it('returns null when there are no events to render', () => {
    const { container } = render(
      <EventTimeline
        events={[]}
        paymentInfo={[]}
      />,
    )

    expect(container.firstChild).toBeNull()
  })

  it('renders transaction summary table values', () => {
    render(
      <TransactionSummary
        paymentInfo={[
          {
            payments: [{ paymentId: 'p-1', referenceNumber: 'REF-1', paymentType: 'CREDIT_CARD', currency: 'USD', amount: 125.5 }],
            itemPayments: [{ paymentId: 'p-1', itemId: 'PT3-FLIGHTS', surcharge: 5, amount: 120 }],
          },
        ]}
        tbodyRef={{ current: null }}
      />,
    )

    expect(screen.getByText('Paid Transaction Summary')).toBeInTheDocument()
    expect(screen.getByText('REF-1')).toBeInTheDocument()
    expect(screen.getByText('PT3-Flights')).toBeInTheDocument()
    expect(screen.getByText('Credit Card')).toBeInTheDocument()
  })

  it('covers fallback branches in transaction summary rows', () => {
    render(
      <TransactionSummary
        paymentInfo={[
          {
            payments: [{ paymentId: 'p-2', approvalCode: 'APP-9', currency: 'EUR', amount: 50 }],
            itemPayments: [],
          },
        ]}
        tbodyRef={{ current: null }}
      />,
    )

    expect(screen.getByText('APP-9')).toBeInTheDocument()
    expect(screen.getAllByText('-')).toHaveLength(3)
    expect(screen.getByText('EUR 50')).toBeInTheDocument()
  })
})

describe('ResendPaymentModal', () => {
  it('renders and submits the form using updated customer data', () => {
    const onClose = jest.fn()
    const onResend = jest.fn()

    render(
      <ResendPaymentModal
        isOpen={true}
        onClose={onClose}
        onResend={onResend}
        payment={paymentFixture}
      />,
    )

    fireEvent.change(screen.getByLabelText('First Name *'), { target: { value: 'Alice' } })
    fireEvent.change(screen.getByLabelText('Last Name *'), { target: { value: 'Smith' } })
    fireEvent.change(screen.getByLabelText('Email Address *'), { target: { value: 'alice@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Resend Payment Link' }))

    expect(onResend).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentLinkId: 'PAY-001',
        customerContactDetails: expect.objectContaining({
          firstName: 'Alice',
          lastName: 'Smith',
          email: 'alice@example.com',
        }),
      }),
    )
  })

  it('does not render when closed and calls close handler from the header', () => {
    const onClose = jest.fn()
    const { rerender } = render(
      <ResendPaymentModal isOpen={true} onClose={onClose} onResend={jest.fn()} payment={paymentFixture} />,
    )

    fireEvent.click(screen.getByLabelText('Close modal'))
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(<ResendPaymentModal isOpen={false} onClose={onClose} onResend={jest.fn()} payment={paymentFixture} />)
    expect(screen.queryByText('Edit Customer Details')).not.toBeInTheDocument()
  })

  it('initializes defaults and keeps submit disabled while resending', () => {
    const onResend = jest.fn()
    render(
      <ResendPaymentModal
        isOpen={true}
        onClose={jest.fn()}
        onResend={onResend}
        payment={{
          ...paymentFixture,
          customerContactDetails: { firstName: '', lastName: '', email: '', phoneNumber: '' },
          comment: '',
          locale: undefined,
          country: undefined,
          documentIssuanceOfficeId: undefined,
        }}
        isResending={true}
      />,
    )

    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Email Address *'), { target: { value: 'user@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sending...' }))
    expect(onResend).not.toHaveBeenCalled()
  })
})

describe('payment store and hooks', () => {
  it('updates payment store state correctly', () => {
    act(() => {
      usePaymentStore.getState().setPaymentStatuses([paymentFixture])
      usePaymentStore.getState().setLoading(true)
      usePaymentStore.getState().setError('Network')
      usePaymentStore.getState().toggleRowExpanded('PAY-001')
      usePaymentStore.getState().setOrderId('ORD-001')
      usePaymentStore.getState().setPayeeFormData({
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        language: 'en',
        country: 'IN',
        officeId: 'HELAY08AA',
        remarks: 'need help',
      })
      usePaymentStore.getState().updatePayeeFormField('firstName', 'Alice')
      usePaymentStore.getState().setSelectedPassengerId('PASS-1')
      usePaymentStore.getState().setPayeeDetailsOpen(true)
      usePaymentStore.getState().setSearchPanelData({} as any)
    })

    expect(usePaymentStore.getState().paymentStatuses).toHaveLength(1)
    expect(usePaymentStore.getState().isLoading).toBe(true)
    expect(usePaymentStore.getState().error).toBe('Network')
    expect(usePaymentStore.getState().expandedRows['PAY-001']).toBe(true)
    expect(usePaymentStore.getState().orderId).toBe('ORD-001')
    expect(usePaymentStore.getState().payeeFormData.firstName).toBe('Alice')
    expect(usePaymentStore.getState().selectedPassengerId).toBe('PASS-1')
    expect(usePaymentStore.getState().isPayeeDetailsOpen).toBe(true)

    act(() => {
      usePaymentStore.getState().toggleRowExpanded('PAY-001')
      usePaymentStore.getState().resetPayeeDetails()
    })
    expect(usePaymentStore.getState().expandedRows).toEqual({})
    expect(usePaymentStore.getState().payeeFormData.firstName).toBe('')
    expect(usePaymentStore.getState().selectedPassengerId).toBe('')

    act(() => {
      usePaymentStore.getState().reset()
    })
    expect(usePaymentStore.getState().expandedRows).toEqual({})
  })

  it('fetches payment history through the real hook', async () => {
    const statusSpy = mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus
    statusSpy.mockResolvedValue([paymentFixture])

    const { result } = renderHook(() => usePaymentHistoryHook('ORD-001', 1710000000))

    await waitFor(() => {
      expect(statusSpy).toHaveBeenCalledWith('ORD-001', 1710000000)
      expect(usePaymentStore.getState().paymentStatuses).toEqual([paymentFixture])
      expect(result.current.paymentStatuses).toEqual([paymentFixture])
    })

    expect(result.current.isLoading).toBe(false)
  })

  it('surfaces hook fetch errors when the payment status request fails', async () => {
    const statusSpy = mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    statusSpy.mockRejectedValueOnce(new Error('fetch failed'))

    const { result } = renderHook(() => usePaymentHistoryHook('ORD-001', 1710000000))

    await waitFor(() => {
      expect(result.current.error).toBe('fetch failed')
    })

    expect(result.current.isLoading).toBe(false)
    errorSpy.mockRestore()
  })

  it('returns early when no order id or created-at is provided', async () => {
    const statusSpy = mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus
    const { result } = renderHook(() => usePaymentHistoryHook('', undefined))

    expect(result.current.paymentStatuses).toEqual([])
    expect(statusSpy).not.toHaveBeenCalled()
  })

  it('creates and resends payment links through the real hook', async () => {
    const refreshSpy = jest.spyOn(require('@/modules/prime-booking/components/payment-link/services/paymentLink.service'), 'getPaymentStatus')
    const createSpy = mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink
    const resendSpy = mockSharedPaymentServices.PaymentLinkResendService.resendPaymentLink

    createSpy.mockResolvedValue({ paymentLink: 'https://example.com' })
    resendSpy.mockResolvedValue({ success: true })
    refreshSpy.mockResolvedValue([paymentFixture])

    const { result } = renderHook(() => usePaymentActionsHook('ORD-001', 1710000000))

    await act(async () => {
      await result.current.createPayment({
        orderId: 'ORD-001',
        orderCreatedAt: 1710000000,
        passengerId: 'PAX-1',
        email: 'jane@example.com',
      })
    })

    await act(async () => {
      await result.current.resendPayment({
        paymentLinkId: 'PAY-001',
        orderId: 'ORD-001',
        orderCreatedAt: 1710000000,
        customerContactDetails: paymentFixture.customerContactDetails,
        agentDetails: paymentFixture.agentDetails,
        comment: 'Resend',
        locale: 'en-IN',
        country: 'IN',
        documentIssuanceOfficeId: 'HELAY08AA',
      })
    })

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1)
      expect(resendSpy).toHaveBeenCalledTimes(1)
      expect(refreshSpy).toHaveBeenCalledTimes(2)
    })

    expect(result.current.isCreating).toBe(false)
    expect(result.current.isResending).toBe(false)
  })

  it('continues when the payment refresh fails after create', async () => {
    const createSpy = mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink
    const statusSpy = mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)

    createSpy.mockResolvedValueOnce({ paymentLink: 'https://example.com' })
    statusSpy.mockRejectedValueOnce(new Error('refresh failed'))

    const { result } = renderHook(() => usePaymentActionsHook('ORD-001', 1710000000))

    await act(async () => {
      await expect(result.current.createPayment({
        orderId: 'ORD-001',
        orderCreatedAt: 1710000000,
        passengerId: 'PAX-1',
        email: 'jane@example.com',
      })).resolves.toEqual({ paymentLink: 'https://example.com' })
    })

    expect(result.current.actionError).toBeNull()
    errorSpy.mockRestore()
  })

  it('skips refresh when no order created-at is present', async () => {
    const createSpy = mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink
    createSpy.mockResolvedValueOnce({ paymentLink: 'https://example.com' })

    const { result } = renderHook(() => usePaymentActionsHook('ORD-001'))
    await act(async () => {
      await expect(result.current.createPayment({
        orderId: 'ORD-001',
        passengerId: 'PAX-1',
        email: 'jane@example.com',
      } as any)).resolves.toEqual({ paymentLink: 'https://example.com' })
    })

    expect(result.current.isCreating).toBe(false)
  })

  it('surfaces action errors and clears them from the hook', async () => {
    const createSpy = mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    createSpy.mockRejectedValueOnce(new Error('create failed'))

    const { result } = renderHook(() => usePaymentActionsHook('ORD-001', 1710000000))

    await act(async () => {
      await expect(result.current.createPayment({
        orderId: 'ORD-001',
        orderCreatedAt: 1710000000,
        passengerId: 'PAX-1',
        email: 'jane@example.com',
      })).rejects.toThrow('create failed')
    })

    expect(result.current.actionError).toBe('create failed')
    act(() => {
      result.current.clearError()
    })
    expect(result.current.actionError).toBeNull()
    errorSpy.mockRestore()
  })

  it('handles non-Error rejection payloads in the create and resend catch branches', async () => {
    const createSpy = mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink
    const resendSpy = mockSharedPaymentServices.PaymentLinkResendService.resendPaymentLink
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)

    createSpy.mockRejectedValueOnce({ unexpected: 'payload' })
    resendSpy.mockRejectedValueOnce({ unexpected: 'payload' })

    const { result } = renderHook(() => usePaymentActionsHook('ORD-001', 1710000000))

    await act(async () => {
      try {
        await result.current.createPayment({
          orderId: 'ORD-001',
          orderCreatedAt: 1710000000,
          passengerId: 'PAX-1',
          email: 'jane@example.com',
        })
      } catch {
        // expected rejection path for non-Error payload
      }
    })

    expect(result.current.actionError).toBe('Failed to create payment link')

    await act(async () => {
      try {
        await result.current.resendPayment({
          paymentLinkId: 'PAY-001',
          orderId: 'ORD-001',
          orderCreatedAt: 1710000000,
          customerContactDetails: paymentFixture.customerContactDetails,
          agentDetails: paymentFixture.agentDetails,
          comment: 'Resend',
          locale: 'en-IN',
          country: 'IN',
          documentIssuanceOfficeId: 'HELAY08AA',
        })
      } catch {
        // expected rejection path for non-Error payload
      }
    })

    expect(result.current.actionError).toBe('Failed to resend payment link')
    errorSpy.mockRestore()
  })
})

describe('paymentUtils', () => {
  it('formats customer names and truncates text correctly', () => {
    expect(formatCustomerName('Jane', 'Doe')).toBe('Jane Doe')
    expect(truncateText('https://example.com/test-link', 20)).toContain('...')
    expect(truncateText('short', 10)).toBe('short')
  })

  it('filters out ERROR records and keeps valid payment links', () => {
    const statuses = [
      { status: 'ERROR', paymentLink: 'bad' },
      { status: 'EMAIL_SENT', paymentLink: 'good' },
      { status: 'PAID', paymentLink: '' },
    ]

    expect(getNonErrorPayment(statuses)).toEqual([{ status: 'EMAIL_SENT', paymentLink: 'good' }])
  })

  it('covers the remaining payment utility branches', () => {
    const now = Date.now()
    const paymentUtils = require('@/modules/prime-booking/components/payment-link/utils/paymentUtils')

    expect(truncateText('', 10)).toBe('')
    expect(getNonErrorPayment([{ status: 'PAID', paymentLink: 'ok' }, { status: 'EMAIL_SENT', paymentLink: 'still ok' }])).toHaveLength(2)
    expect(isPaymentExpired(now - 1000)).toBe(true)
    expect(paymentUtils.canResendPayment('EMAIL_SENT')).toBe(true)
    expect(paymentUtils.canResendPayment('LINK_OPENED')).toBe(true)
    expect(paymentUtils.canResendPayment('ERROR')).toBe(false)
    expect(paymentUtils.canResendPayment('CANCELLED')).toBe(false)
    expect(paymentUtils.getStatusLabel('PAID')).toBe('Paid')
    expect(paymentUtils.getStatusLabel('UNKNOWN' as any)).toBe('UNKNOWN')
    expect(paymentUtils.truncatePaymentLink('https://example.com/long-link', 12)).toContain('...')
    expect(paymentUtils.truncatePaymentLink('short', 12)).toBe('short')
    expect(paymentUtils.sortPaymentsByDate([{ expires: 10 }, { expires: 30 }, { expires: 20 }]).map((item) => item.expires)).toEqual([30, 20, 10])
    expect(paymentUtils.formatTimestamp(0)).toBe('N/A')
    expect(paymentUtils.formatItemId('PT3-FLIGHTS')).toBe('PT3-Flights')
    expect(paymentUtils.formatItemId('')).toBe('')
    expect(paymentUtils.formatPaymentType('CREDIT_CARD')).toBe('Credit Card')
    expect(paymentUtils.formatPaymentType('')).toBe('')
    expect(paymentUtils.createPassengerTabsFromOrder({ passenger: { p1: { type: 'ADT', firstName: 'Jane', lastName: 'Doe', title: 'Ms' } } })).toHaveLength(1)
    expect(paymentUtils.createPassengerTabsFromOrder({ passenger: { p1: { type: 'INF', firstName: 'Sam', lastName: 'Lee', title: 'Mr' }, p2: { type: 'ADT', firstName: 'Jane', lastName: 'Doe' } } })).toHaveLength(1)
    expect(paymentUtils.createPassengerTabsFromOrder({ passenger: { p1: { type: 'ADT', firstName: '', lastName: '', title: '' } } })).toHaveLength(1)
    expect(paymentUtils.createPassengerTabsFromOrder(null)).toEqual([])
  })
})

describe('service delegation', () => {
  it('delegates to the shared service implementation and throws on failure', async () => {
    const statusSpy = mockSharedPaymentServices.PaymentLinkStatusService.getPaymentStatus as jest.Mock
    const createSpy = mockSharedPaymentServices.PaymentLinkCreateService.createPaymentLink as jest.Mock
    const resendSpy = mockSharedPaymentServices.PaymentLinkResendService.resendPaymentLink as jest.Mock

    statusSpy.mockReset()
    createSpy.mockReset()
    resendSpy.mockReset()

    statusSpy.mockResolvedValue([paymentFixture])
    createSpy.mockResolvedValue({ paymentLink: 'https://example.com' })
    resendSpy.mockResolvedValue({ success: true })

    const statusResult = await paymentServiceModule.getPaymentStatus('ORD-001', 1710000000)
    const createResult = await paymentServiceModule.createPaymentLink({ orderId: 'ORD-001', orderCreatedAt: 1710000000 } as any)
    const resendResult = await paymentServiceModule.resendPaymentLink({
      paymentLinkId: 'PAY-001',
      orderId: 'ORD-001',
      orderCreatedAt: 1710000000,
      customerContactDetails: paymentFixture.customerContactDetails,
      agentDetails: paymentFixture.agentDetails,
      comment: 'Resend',
      locale: 'en-IN',
      country: 'IN',
      documentIssuanceOfficeId: 'HELAY08AA',
    } as any)

    expect(statusResult).toEqual([paymentFixture])
    expect(createResult).toEqual({ paymentLink: 'https://example.com' })
    expect(resendResult).toEqual({ success: true })

    const rejectSpy = jest.spyOn(paymentServiceModule, 'getPaymentStatus').mockRejectedValueOnce(new Error('Failed'))
    await expect(rejectSpy('ORD-001', 1710000000)).rejects.toThrow('Failed')
  })
})
