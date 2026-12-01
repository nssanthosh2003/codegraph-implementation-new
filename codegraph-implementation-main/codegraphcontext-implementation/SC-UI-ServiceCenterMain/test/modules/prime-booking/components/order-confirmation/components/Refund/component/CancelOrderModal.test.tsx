import { render, screen, fireEvent } from '@testing-library/react'
import CancelOrderModal from '@/modules/prime-booking/components/order-confirmation/components/Refund/component/CancelOrderModal'

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
}))

const defaultProps = {
  isOpen: true,
  onKeepOrder: jest.fn(),
  onCancelOrder: jest.fn(),
}

describe('CancelOrderModal', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders nothing when isOpen is false', () => {
    render(<CancelOrderModal {...defaultProps} isOpen={false} />)
    expect(screen.queryByTestId('cancel_order_modal')).not.toBeInTheDocument()
  })

  it('renders modal when isOpen is true', () => {
    render(<CancelOrderModal {...defaultProps} />)
    expect(screen.getByTestId('cancel_order_modal')).toBeInTheDocument()
  })

  it('renders the confirmation title', () => {
    render(<CancelOrderModal {...defaultProps} />)
    expect(screen.getByText(/are you sure you want to/i)).toBeInTheDocument()
  })

  it('renders Keep order and Cancel order buttons', () => {
    render(<CancelOrderModal {...defaultProps} />)
    expect(screen.getByTestId('keep_order_button')).toBeInTheDocument()
    expect(screen.getByTestId('cancel_order_button')).toBeInTheDocument()
  })

  it('calls onKeepOrder when Keep order is clicked', () => {
    render(<CancelOrderModal {...defaultProps} />)
    fireEvent.click(screen.getByTestId('keep_order_button'))
    expect(defaultProps.onKeepOrder).toHaveBeenCalledTimes(1)
  })

  it('calls onCancelOrder when Cancel order is clicked', () => {
    render(<CancelOrderModal {...defaultProps} />)
    fireEvent.click(screen.getByTestId('cancel_order_button'))
    expect(defaultProps.onCancelOrder).toHaveBeenCalledTimes(1)
  })

  it('shows "Processing..." and disables button when isProcessing is true', () => {
    render(<CancelOrderModal {...defaultProps} isProcessing={true} />)
    const cancelBtn = screen.getByTestId('cancel_order_button')
    expect(cancelBtn).toBeDisabled()
    expect(cancelBtn).toHaveTextContent('Processing...')
  })

  it('shows "Cancel order" and is enabled when isProcessing is false', () => {
    render(<CancelOrderModal {...defaultProps} isProcessing={false} />)
    const cancelBtn = screen.getByTestId('cancel_order_button')
    expect(cancelBtn).not.toBeDisabled()
    expect(cancelBtn).toHaveTextContent('Cancel order')
  })

  it('has correct aria attributes for accessibility', () => {
    render(<CancelOrderModal {...defaultProps} />)
    const dialog = screen.getByTestId('cancel_order_modal')
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })
})
