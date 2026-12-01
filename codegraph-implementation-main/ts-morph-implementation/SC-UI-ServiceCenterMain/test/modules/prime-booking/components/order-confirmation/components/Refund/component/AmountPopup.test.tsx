import { render, screen, fireEvent } from '@testing-library/react'
import AmountPopup from '@/modules/prime-booking/components/order-confirmation/components/Refund/component/AmountPopup'
import type { Amount } from '@/modules/prime-booking/components/order-confirmation/components/Refund/types/refund.type'

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/constantvalues', () => ({
  formatedText: {
    eticket: 'E-Ticket',
    refundable: 'Refundable',
    nonrefundable: 'Non-Refundable',
    refunded: 'Refunded',
  },
}))

const makeAmount = (baseFare: number, taxes: Amount['taxes'] = []): Amount => ({ baseFare, taxes })

const defaultProps = {
  amount: makeAmount(100, [{ value: 20, currencyCode: 'EUR', code: 'YQ', category: 'fuel' }]),
  currencyCode: 'EUR',
  serviceType: 'AIR',
  serviceTypeId: 'DOC-001',
  popupKey: 'test-popup',
  activePopup: null,
  onToggle: jest.fn(),
  onClose: jest.fn(),
  children: <span data-testid="trigger-icon">ℹ</span>,
}

describe('AmountPopup', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders children trigger', () => {
    render(<AmountPopup {...defaultProps} />)
    expect(screen.getByTestId('trigger-icon')).toBeInTheDocument()
  })

  it('does not show popup when activePopup does not match popupKey', () => {
    render(<AmountPopup {...defaultProps} activePopup="other-key" />)
    expect(screen.queryByText('Base Fare')).not.toBeInTheDocument()
  })

  it('shows popup content when activePopup matches popupKey', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" />)
    expect(screen.getByText('Base Fare')).toBeInTheDocument()
  })

  it('displays base fare value in popup', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" />)
    expect(screen.getByText('EUR 100.00')).toBeInTheDocument()
  })

  it('displays tax rows in popup', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" />)
    expect(screen.getByText(/YQ/)).toBeInTheDocument()
    expect(screen.getByText('EUR 20.00')).toBeInTheDocument()
  })

  it('displays total row', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" />)
    expect(screen.getByText('EUR 120.00')).toBeInTheDocument()
  })

  it('uses custom totalLabel when provided', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" totalLabel="Total Amount Paid" />)
    expect(screen.getByText('Total Amount Paid')).toBeInTheDocument()
  })

  it('uses default "Total" label when totalLabel not provided', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" />)
    expect(screen.getByText('Total')).toBeInTheDocument()
  })

  it('calls onToggle when trigger is clicked', () => {
    render(<AmountPopup {...defaultProps} />)
    fireEvent.click(screen.getByTestId('trigger-icon'))
    expect(defaultProps.onToggle).toHaveBeenCalledWith('test-popup', expect.any(Object))
  })

  it('calls onClose when close button is clicked', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" />)
    fireEvent.click(screen.getByText('✕'))
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1)
  })

  it('shows E-Ticket label when serviceType contains "ticket"', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" serviceType="E-TICKET" />)
    expect(screen.getByText('E-Ticket')).toBeInTheDocument()
  })

  it('shows serviceTypeId in popup header', () => {
    render(<AmountPopup {...defaultProps} activePopup="test-popup" />)
    expect(screen.getByText('DOC-001')).toBeInTheDocument()
  })

  it('handles amount with no taxes', () => {
    render(<AmountPopup {...defaultProps} amount={makeAmount(50)} activePopup="test-popup" />)
    expect(screen.getAllByText('EUR 50.00')).toHaveLength(2) // base fare and total both show same value
  })

  it('labels refundable tax category correctly', () => {
    const amount = makeAmount(100, [{ value: 10, currencyCode: 'EUR', code: 'DQ', category: 'refundable' }])
    render(<AmountPopup {...defaultProps} amount={amount} activePopup="test-popup" />)
    expect(screen.getByText(/Refundable/)).toBeInTheDocument()
  })

  it('labels non-refundable tax category correctly', () => {
    const amount = makeAmount(100, [{ value: 10, currencyCode: 'EUR', code: 'FI', category: 'fuel' }])
    render(<AmountPopup {...defaultProps} amount={amount} activePopup="test-popup" />)
    expect(screen.getByText(/Non-Refundable/)).toBeInTheDocument()
  })
})
