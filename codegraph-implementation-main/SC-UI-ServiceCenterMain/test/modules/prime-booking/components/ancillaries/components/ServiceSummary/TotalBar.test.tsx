import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'feature-id'),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn(() => ({ featureMapping: null, isFeatureMappingLoaded: false })),
}))

import TotalBar from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/Total'

describe('TotalBar', () => {
  const baseProps = {
    selectedServicesCount: 2,
    totalServicesAdded: 5,
    selectedAmount: 140,
    totalAmount: 350,
    currency: 'EUR',
    showDeleteButton: false,
    isDeleting: false,
    onDelete: jest.fn(),
  }

  afterEach(() => jest.clearAllMocks())

  it('renders total services added correctly', () => {
    render(<TotalBar {...baseProps} />)
    expect(screen.getByText(/2\/5/)).toBeInTheDocument()
  })

  it('renders total amount correctly', () => {
    render(<TotalBar {...baseProps} />)
    expect(screen.getByText(/EUR 140\.00\/EUR 350\.00/)).toBeInTheDocument()
  })

  it('does not render delete button when showDeleteButton is false', () => {
    render(<TotalBar {...baseProps} showDeleteButton={false} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders delete button when showDeleteButton is true', () => {
    render(<TotalBar {...baseProps} showDeleteButton={true} />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('calls onDelete when delete button is clicked', () => {
    const onDelete = jest.fn()
    render(<TotalBar {...baseProps} showDeleteButton={true} onDelete={onDelete} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('disables delete button when isDeleting is true', () => {
    render(<TotalBar {...baseProps} showDeleteButton={true} isDeleting={true} />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('shows correct selected count in delete button label', () => {
    render(<TotalBar {...baseProps} showDeleteButton={true} selectedServicesCount={3} />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Delete 3 selected services')
  })

  it('shows Delete (count) text in button', () => {
    render(<TotalBar {...baseProps} showDeleteButton={true} selectedServicesCount={2} />)
    expect(screen.getByText(/Delete \(2\)/)).toBeInTheDocument()
  })

  it('renders currency in amount display', () => {
    render(<TotalBar {...baseProps} currency="USD" selectedAmount={50} totalAmount={200} />)
    expect(screen.getByText(/USD 50\.00\/USD 200\.00/)).toBeInTheDocument()
  })

  it('renders with isDeleting defaulting to false', () => {
    render(<TotalBar {...baseProps} showDeleteButton={true} />)
    expect(screen.getByRole('button')).not.toBeDisabled()
  })

  it('shows plain total count and amount when no rows are selected', () => {
    render(
      <TotalBar
        {...baseProps}
        selectedServicesCount={0}
        totalServicesAdded={4}
        totalAmount={280}
      />,
    )

    expect(screen.getByText(/Total Services added :/)).toHaveTextContent('Total Services added : 4')
    expect(screen.getByText(/Total Services Amount :/)).toHaveTextContent('Total Services Amount : EUR 280.00')
  })

  it('renders manage-order totals without the added suffix and shows counts', () => {
    render(
      <TotalBar
        {...baseProps}
        isManageOrderFlow={true}
        pendingRowsCount={3}
        purchasedRowsCount={2}
        showDeleteButton={false}
      />,
    )

    expect(screen.getByText(/Total Services :/)).toHaveTextContent('Total Services : 2/5 (Pending 3, Purchased 2)')
    expect(screen.getByRole('button', { name: 'Modify in ARD' })).toBeInTheDocument()
  })

  it('calls onARDClick in manage-order flow', () => {
    const onARDClick = jest.fn()

    render(
      <TotalBar
        {...baseProps}
        isManageOrderFlow={true}
        showDeleteButton={false}
        onARDClick={onARDClick}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Modify in ARD' }))
    expect(onARDClick).toHaveBeenCalledTimes(1)
  })

  it('disables the manage-order delete button when no local rows are selected', () => {
    render(
      <TotalBar
        {...baseProps}
        isManageOrderFlow={true}
        showDeleteButton={false}
        locallyAddedSelectedCount={0}
      />,
    )

    expect(screen.getByRole('button', { name: 'Delete 0 selected services' })).toBeDisabled()
  })

  it('enables the manage-order delete button and uses the local selection count', () => {
    const onDelete = jest.fn()

    render(
      <TotalBar
        {...baseProps}
        isManageOrderFlow={true}
        showDeleteButton={false}
        locallyAddedSelectedCount={3}
        onDelete={onDelete}
      />,
    )

    const deleteButton = screen.getByRole('button', { name: 'Delete 3 selected services' })
    expect(deleteButton).not.toBeDisabled()
    fireEvent.click(deleteButton)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})
