import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import OrderNavigationTabs from '@/modules/prime-booking/components/order-confirmation/components/OrderNavigation/OrderNavigationTabs'

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}))

describe('OrderNavigationTabs', () => {
  it('renders only Products and Payment tabs', () => {
    render(<OrderNavigationTabs navbarTab="Products" />)
    expect(screen.getByRole('tab', { name: 'Products' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Payment' })).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Contact' })).not.toBeInTheDocument()
  })

  it('marks active tab with aria-selected true', () => {
    render(<OrderNavigationTabs navbarTab="Payment" />)
    expect(screen.getByRole('tab', { name: 'Payment' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Products' })).toHaveAttribute('aria-selected', 'false')
  })

  it('sets tabIndex 0 only for active tab', () => {
    render(<OrderNavigationTabs navbarTab="Products" />)
    expect(screen.getByRole('tab', { name: 'Products' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'Payment' })).toHaveAttribute('tabindex', '-1')
  })

  it('calls onTabChange when tab is clicked', () => {
    const onTabChange = jest.fn()
    render(<OrderNavigationTabs navbarTab="Products" onTabChange={onTabChange} />)

    fireEvent.click(screen.getByRole('tab', { name: 'Payment' }))
    expect(onTabChange).toHaveBeenCalledWith('Payment')
  })

  it('supports keyboard navigation with ArrowRight and ArrowLeft', () => {
    render(<OrderNavigationTabs navbarTab="Products" />)

    const productsTab = screen.getByRole('tab', { name: 'Products' })
    productsTab.focus()
    fireEvent.keyDown(productsTab, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Payment' })).toHaveFocus()

    const paymentTab = screen.getByRole('tab', { name: 'Payment' })
    fireEvent.keyDown(paymentTab, { key: 'ArrowLeft' })
    expect(screen.getByRole('tab', { name: 'Products' })).toHaveFocus()
  })
})
