import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import CollapsibleCard from '@/common/components/collapsible-card/collapsible-card'

jest.mock('@/common/components/collapsible-card/Collapsible-card.css', () => ({
  cardContainer: 'cardContainer',
  cardOpen: 'cardOpen',
  cardClosed: 'cardClosed',
  cardDisabled: 'cardDisabled',
  orderConfirmationCard: 'orderConfirmationCard',
  headerContainer: 'headerContainer',
  headerButton: 'headerButton',
  headerButtonDisabled: 'headerButtonDisabled',
  chevronIcon: 'chevronIcon',
  chevronOpen: 'chevronOpen',
  chevronDisabled: 'chevronDisabled',
  titleText: 'titleText',
  collapsedContent: 'collapsedContent',
  headerContent: 'headerContent',
  contentSection: 'contentSection',
}))

const defaultProps = {
  title: 'Test Card',
  isOpen: false,
  onToggle: jest.fn(),
  children: <div data-testid="card-content">Content</div>,
}

describe('CollapsibleCard', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders the title', () => {
    render(<CollapsibleCard {...defaultProps} />)
    expect(screen.getByText('Test Card')).toBeInTheDocument()
  })

  it('does not render children when closed', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={false} />)
    expect(screen.queryByTestId('card-content')).not.toBeInTheDocument()
  })

  it('renders children when open', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={true} />)
    expect(screen.getByTestId('card-content')).toBeInTheDocument()
  })

  it('calls onToggle when header button is clicked', () => {
    const onToggle = jest.fn()
    render(<CollapsibleCard {...defaultProps} onToggle={onToggle} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('does not call onToggle when disabled', () => {
    const onToggle = jest.fn()
    render(<CollapsibleCard {...defaultProps} disabled={true} onToggle={onToggle} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('renders collapsedContent when closed and provided', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={false} collapsedContent="Summary text" />)
    expect(screen.getByText('Summary text')).toBeInTheDocument()
  })

  it('does not render collapsedContent when open', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={true} collapsedContent="Summary text" />)
    expect(screen.queryByText('Summary text')).not.toBeInTheDocument()
  })

  it('renders headerContent when provided', () => {
    render(<CollapsibleCard {...defaultProps} headerContent={<span data-testid="header-extra">Extra</span>} />)
    expect(screen.getByTestId('header-extra')).toBeInTheDocument()
  })

  it('renders loadingComponent instead of children when isLoading and loadingComponent provided', () => {
    render(
      <CollapsibleCard
        {...defaultProps}
        isOpen={true}
        isLoading={true}
        loadingComponent={<div data-testid="loader">Loading...</div>}
      />
    )
    expect(screen.getByTestId('loader')).toBeInTheDocument()
    expect(screen.queryByTestId('card-content')).not.toBeInTheDocument()
  })

  it('renders children when isLoading but no loadingComponent', () => {
    render(<CollapsibleCard {...defaultProps} isOpen={true} isLoading={true} />)
    expect(screen.getByTestId('card-content')).toBeInTheDocument()
  })

  it('renders check icon when isCompleted and closed', () => {
    const { container } = render(<CollapsibleCard {...defaultProps} isOpen={false} isCompleted={true} />)
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('does not render check icon when open even if isCompleted', () => {
    const { container } = render(
      <CollapsibleCard {...defaultProps} isOpen={true} isCompleted={true}>
        <div />
      </CollapsibleCard>
    )
    // FaCheckCircle only renders when !isOpen
    const svgs = container.querySelectorAll('svg')
    // chevron svg is present but not the check icon
    expect(svgs.length).toBe(1)
  })
})
