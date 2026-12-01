import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import NotificationBanner from '@/common/components/NotificationBanner/NotificationBanner'

jest.mock('@/common/components/cart-component/custom-icons', () => ({
  CloseSmallIcon: () => <span data-testid="close-icon" />,
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}))

jest.mock('@/common/components/NotificationBanner/NotificationBanner.css', () => ({
  banner: 'banner',
  contentContainer: 'contentContainer',
  alertIcon: 'alertIcon',
  messageText: 'messageText',
  readMoreLink: 'readMoreLink',
  closeButton: 'closeButton',
}))

describe('NotificationBanner', () => {
  it('renders the banner with alert message', () => {
    render(<NotificationBanner />)
    expect(screen.getByRole('region')).toBeInTheDocument()
    expect(screen.getByText(/Finnish Aviation Union/)).toBeInTheDocument()
  })

  it('renders the Read more link', () => {
    render(<NotificationBanner />)
    expect(screen.getByText('Read more')).toBeInTheDocument()
  })

  it('renders the close button with aria-label', () => {
    render(<NotificationBanner />)
    expect(screen.getByRole('button', { name: 'Close notification banner' })).toBeInTheDocument()
  })

  it('hides the banner when close button is clicked', () => {
    render(<NotificationBanner />)
    fireEvent.click(screen.getByRole('button', { name: 'Close notification banner' }))
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })

  it('has correct aria-label on the region', () => {
    render(<NotificationBanner />)
    expect(screen.getByRole('region')).toHaveAttribute('aria-label', 'Flight disruption alert')
  })
})
