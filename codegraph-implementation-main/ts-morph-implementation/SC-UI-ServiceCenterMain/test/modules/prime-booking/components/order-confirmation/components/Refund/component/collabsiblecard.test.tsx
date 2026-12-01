import { render, screen, fireEvent } from '@testing-library/react'
import CollapsibleCard from '@/modules/prime-booking/components/order-confirmation/components/Refund/component/collabsiblecard'

jest.mock('@/common/lib/utils', () => ({
  cn: (...args: string[]) => args.filter(Boolean).join(' '),
}))

jest.mock('react-icons/fa', () => ({
  FaCheckCircle: () => <span data-testid="check-circle" />,
}))

const defaultProps = {
  title: <span>Test Title</span>,
  isOpen: true,
  onToggle: jest.fn(),
  children: <div data-testid="card-content">Content</div>,
}

describe('CollapsibleCard', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders title', () => {
    render(<CollapsibleCard {...defaultProps} />)
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })

  it('renders children when isOpen is true', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={true} />)
    expect(screen.getByTestId('card-content')).toBeInTheDocument()
  })

  it('does not render children when isOpen is false', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={false} />)
    expect(screen.queryByTestId('card-content')).not.toBeInTheDocument()
  })

  it('calls onToggle when header button is clicked', () => {
    render(<CollapsibleCard {...defaultProps} />)
    fireEvent.click(screen.getByRole('button'))
    expect(defaultProps.onToggle).toHaveBeenCalledTimes(1)
  })

  it('does not call onToggle when disabled', () => {
    render(<CollapsibleCard {...defaultProps} disabled={true} />)
    fireEvent.click(screen.getByRole('button'))
    expect(defaultProps.onToggle).not.toHaveBeenCalled()
  })

  it('renders headerContent when provided', () => {
    render(
      <CollapsibleCard {...defaultProps} headerContent={<div data-testid="header-content">Header</div>} />
    )
    expect(screen.getByTestId('header-content')).toBeInTheDocument()
  })

  it('renders collapsedContent when isOpen is false', () => {
    render(
      <CollapsibleCard
        {...defaultProps}
        isOpen={false}
        collapsedContent={<span data-testid="collapsed">Collapsed</span>}
      />
    )
    expect(screen.getByTestId('collapsed')).toBeInTheDocument()
  })

  it('does not render collapsedContent when isOpen is true', () => {
    render(
      <CollapsibleCard
        {...defaultProps}
        isOpen={true}
        collapsedContent={<span data-testid="collapsed">Collapsed</span>}
      />
    )
    expect(screen.queryByTestId('collapsed')).not.toBeInTheDocument()
  })

  it('shows check circle icon when isCompleted and not open', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={false} isCompleted={true} />)
    expect(screen.getByTestId('check-circle')).toBeInTheDocument()
  })

  it('does not show check circle when isOpen is true', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={true} isCompleted={true} />)
    expect(screen.queryByTestId('check-circle')).not.toBeInTheDocument()
  })

  it('renders loading component when isLoading and loadingComponent provided', () => {
    render(
      <CollapsibleCard
        {...defaultProps}
        isLoading={true}
        loadingComponent={<div data-testid="loading">Loading...</div>}
      />
    )
    expect(screen.getByTestId('loading')).toBeInTheDocument()
    expect(screen.queryByTestId('card-content')).not.toBeInTheDocument()
  })

  it('renders children when isLoading but no loadingComponent', () => {
    render(<CollapsibleCard {...defaultProps} isLoading={true} />)
    expect(screen.getByTestId('card-content')).toBeInTheDocument()
  })

  it('hides chevron icon when isPassengerDetails is true', () => {
    const { container } = render(<CollapsibleCard {...defaultProps} isPassengerDetails={true} />)
    // ChevronDown from lucide is not rendered when isPassengerDetails=true
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })
})
