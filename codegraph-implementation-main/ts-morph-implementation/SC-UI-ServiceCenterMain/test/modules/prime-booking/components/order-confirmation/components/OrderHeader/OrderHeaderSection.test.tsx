import React from 'react'
import { render, screen } from '@testing-library/react'
import OrderHeaderSection from '@/modules/prime-booking/components/order-confirmation/components/OrderHeader/OrderHeaderSection'

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_k: string, fallback: string) => fallback }),
}))

jest.mock('next-auth/react', () => ({
  useSession: () => ({ data: { user: { id: 'AGENT-001' } }, status: 'authenticated' }),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: any) => <span data-testid={`icon-${variant}`} />,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils', () => ({
  formatOrderHeaderDateTime: (value?: string | null) => (value ? `FMT:${value}` : 'N/A'),
}))

const baseOrder: any = {
  pnrId: 'SC-12345',
  orderId: 'PNR-ABC',
  paymentStatus: 'CREATED',
  paymentInfo: [],
  paymentDeadline: '2024-12-31T23:59:00Z',
  paidOn: null,
  createdChannel: 'WEB',
  createdTime: '2024-06-01T10:00:00Z',
  updatedTime: '2024-06-01T11:00:00Z',
}

describe('OrderHeaderSection', () => {
  it('renders pnr and order values', () => {
    render(<OrderHeaderSection orderConfirmation={baseOrder} />)
    expect(screen.getByTestId('order_orderid')).toHaveTextContent('SC-12345')
    expect(screen.getByText('PNR:')).toBeInTheDocument()
    expect(screen.getByText('PNR-ABC')).toBeInTheDocument()
  })

  it('shows pending status when paymentInfo is empty', () => {
    render(<OrderHeaderSection orderConfirmation={baseOrder} />)
    expect(screen.getByTestId('payment_status_pending')).toHaveTextContent('Pending')
  })

  it('shows paid status when paymentInfo exists', () => {
    render(<OrderHeaderSection orderConfirmation={{ ...baseOrder, paymentInfo: [{ id: 'p1' }] }} />)
    expect(screen.getByTestId('payment_status_pending')).toHaveTextContent('Paid')
  })

  it('shows Pay Before for unpaid orders', () => {
    render(<OrderHeaderSection orderConfirmation={baseOrder} />)
    expect(screen.getByText('Pay Before:')).toBeInTheDocument()
    expect(screen.getByTestId('payment_paybefore')).toHaveTextContent('FMT:2024-12-31T23:59:00Z')
  })

  it('shows Paid On for paid orders', () => {
    const paidOrder = {
      ...baseOrder,
      paymentInfo: [{ id: 'p1' }],
      paidOn: '2025-01-01T10:30:00Z',
    }

    render(<OrderHeaderSection orderConfirmation={paidOrder} />)
    expect(screen.getByTestId('payment_paidon')).toHaveTextContent('Paid On:')
    expect(screen.getByTestId('payment_paidon_value')).toHaveTextContent('FMT:2025-01-01T10:30:00Z')
  })

  it('renders pos value when createdChannel exists', () => {
    render(<OrderHeaderSection orderConfirmation={baseOrder} />)
    expect(screen.getByTestId('order_created_channel')).toHaveTextContent('WEB')
  })

  it('renders N/A for missing date fields', () => {
    render(<OrderHeaderSection orderConfirmation={{ ...baseOrder, createdTime: null, updatedTime: null }} />)
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0)
  })

  it('renders refresh button when onRefresh is provided', () => {
    render(<OrderHeaderSection orderConfirmation={baseOrder} onRefresh={jest.fn()} />)
    expect(screen.getByRole('button', { name: 'Refresh order' })).toBeInTheDocument()
  })

  it('renders Open in ARD link', () => {
    render(<OrderHeaderSection orderConfirmation={baseOrder} />)
    expect(screen.getByRole('link', { name: 'Open ARD Web Home in new tab' })).toBeInTheDocument()
  })

  it('renders header landmark', () => {
    render(<OrderHeaderSection orderConfirmation={baseOrder} />)
    expect(screen.getByRole('banner')).toHaveAttribute('aria-label', 'Order information header')
  })
})
