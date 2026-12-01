import React from 'react'
import { render, screen } from '@testing-library/react'
import { StatusIndicator } from '@/modules/prime-booking/components/status-indicator/StatusIndicator'
import { useI18n } from '@/common/contexts/i18n-context'

jest.mock('@/common/contexts/i18n-context')
jest.mock('@/modules/prime-booking/components/status-indicator/StatusIndicator.css', () => ({}), { virtual: true })

const mockLabels = {
  primary_contact: 'Primary Contact',
  order_confirmation: 'Booking Complete',
  phone: 'Phone',
  email: 'Email',
  address: 'Address',
}

beforeEach(() => {
  ;(useI18n as jest.Mock).mockReturnValue({ labels: mockLabels })
})

const baseData = {
  primaryContact: { phone: '123456789', email: 'test@example.com', address: '1 Main St' },
  showBookingComplete: false,
}

describe('StatusIndicator', () => {
  it('renders primary contact heading', () => {
    render(<StatusIndicator data={baseData} />)
    expect(screen.getByText('Primary Contact')).toBeInTheDocument()
  })

  it('renders phone number', () => {
    render(<StatusIndicator data={baseData} />)
    expect(screen.getByText('123456789')).toBeInTheDocument()
  })

  it('renders email', () => {
    render(<StatusIndicator data={baseData} />)
    expect(screen.getByText('test@example.com')).toBeInTheDocument()
  })

  it('renders address', () => {
    render(<StatusIndicator data={baseData} />)
    expect(screen.getByText('1 Main St')).toBeInTheDocument()
  })

  it('does not render Booking Complete badge when showBookingComplete is false', () => {
    render(<StatusIndicator data={baseData} />)
    expect(screen.queryByText('Booking Complete')).not.toBeInTheDocument()
  })

  it('renders Booking Complete badge when showBookingComplete is true', () => {
    render(<StatusIndicator data={{ ...baseData, showBookingComplete: true }} />)
    expect(screen.getByText('Booking Complete')).toBeInTheDocument()
  })

  it('does not render phone section when phone is empty', () => {
    render(<StatusIndicator data={{ ...baseData, primaryContact: { ...baseData.primaryContact, phone: '' } }} />)
    expect(screen.queryByText('Phone')).not.toBeInTheDocument()
  })

  it('does not render email section when email is empty', () => {
    render(<StatusIndicator data={{ ...baseData, primaryContact: { ...baseData.primaryContact, email: '' } }} />)
    expect(screen.queryByText('Email')).not.toBeInTheDocument()
  })

  it('does not render address section when address is empty', () => {
    render(<StatusIndicator data={{ ...baseData, primaryContact: { ...baseData.primaryContact, address: '' } }} />)
    expect(screen.queryByText('Address')).not.toBeInTheDocument()
  })

  it('uses fallback labels when labels are undefined', () => {
    ;(useI18n as jest.Mock).mockReturnValue({ labels: undefined })
    render(<StatusIndicator data={{ ...baseData, showBookingComplete: true }} />)
    expect(screen.getByText('Primary Contact')).toBeInTheDocument()
    expect(screen.getByText('Booking Complete')).toBeInTheDocument()
  })
})
