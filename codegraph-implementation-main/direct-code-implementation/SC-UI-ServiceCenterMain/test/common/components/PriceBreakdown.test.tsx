import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { PriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown'
import { TaxBreakdown } from '@/common/components/PriceBreakdown/TaxBreakdown/TaxBreakdown'
import { PassengerPriceBreakdown, TotalPriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown.model'

jest.mock('@nevioservicecenter/design-system', () => ({
  Card: ({ children, header }: { children: React.ReactNode; header: React.ReactNode }) => (
    <div>
      <div data-testid="card-header">{header}</div>
      <div data-testid="card-body">{children}</div>
    </div>
  ),
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
}))

jest.mock('@/common/components/ui/loading-spinner', () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner" />,
}))

const mockOnClose = jest.fn()

const basePassenger: PassengerPriceBreakdown = {
  name: 'John Doe',
  passengerType: 'ADT',
  flights: {
    pricebreakdown: {
      base: 'EUR 100.00',
      total: 'EUR 120.00',
      totalTaxes: 'EUR 20.00',
      taxes: [
        { name: 'YQ', amount: 'EUR 10.00' },
        { name: 'GB', amount: 'EUR 10.00' },
      ],
    },
  },
  seats: [],
  services: []
}

const totalPriceBreakdown: TotalPriceBreakdown = {
  flightsBaseFare: 'EUR 0',
  flightsFees: 'EUR 0',
  flightsTax: 'EUR 0',
  flightsSurcharge: 'EUR 0',
  travelExtras: 'EUR 0',
  grandTotal: 'EUR 0'
}

const defaultProps = {
  isOpen: true,
  onClose: mockOnClose,
  loading: false,
  passengers: [basePassenger],
  total: totalPriceBreakdown
}

describe('PriceBreakdown', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders nothing when isOpen is false', () => {
    const { container } = render(<PriceBreakdown {...defaultProps} isOpen={false} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders loading spinner when loading is true', () => {
    render(<PriceBreakdown {...defaultProps} loading={true} />)
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })

  it('renders error message when error is provided', () => {
    render(<PriceBreakdown {...defaultProps} error="Something went wrong" />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('does not render loading spinner or error when data is ready', () => {
    render(<PriceBreakdown {...defaultProps} />)
    expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument()
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument()
  })

  it('renders passenger name and type', () => {
    render(<PriceBreakdown {...defaultProps} />)
    expect(screen.getByText('John Doe | ADT')).toBeInTheDocument()
  })

  it('renders flight base price', () => {
    render(<PriceBreakdown {...defaultProps} />)
    expect(screen.getByText('EUR 100.00')).toBeInTheDocument()
  })


  it('does not render travel extras section when seats and services are empty', () => {
    render(<PriceBreakdown {...defaultProps} />)
    expect(screen.queryByText('Travel extras')).not.toBeInTheDocument()
  })

  it('renders seat in travel extras section', () => {
    const passenger: PassengerPriceBreakdown = {
      ...basePassenger,
      seats: { count: 2, total: 'EUR 15.00'},
    }
    render(<PriceBreakdown {...defaultProps} passengers={[passenger]} />)
    expect(screen.getByText('Seats And Services')).toBeInTheDocument()
  })

  it('renders service in travel extras section', () => {
    const passenger: PassengerPriceBreakdown = {
      ...basePassenger,
      services: [{ name: 'Extra Baggage', quantity: 2, flight: 'LH100', pricebreakdown: { base: 'EUR 30.00', total: 'EUR 30.00', totalTaxes: 'EUR 0.00', taxes: [] } }],
    }
    render(<PriceBreakdown {...defaultProps} passengers={[passenger]} />)
    expect(screen.getByText('Seats And Services')).toBeInTheDocument()
  })

  it('renders multiple passengers', () => {
    const secondPassenger: PassengerPriceBreakdown = { ...basePassenger, name: 'Jane Smith', passengerType: 'CHD' }
    render(<PriceBreakdown {...defaultProps} passengers={[basePassenger, secondPassenger]} />)
    expect(screen.getByText('John Doe | ADT')).toBeInTheDocument()
    expect(screen.getByText('Jane Smith | CHD')).toBeInTheDocument()
  })

  it('calls onClose when close button in header is clicked', () => {
    render(<PriceBreakdown {...defaultProps} />)
    const closeButtons = screen.getAllByRole('button')
    fireEvent.click(closeButtons[0])
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  // === TESTS FOR BOTTOM SUMMARY SECTION CHANGES ===

  it('renders Flight Base Fare label and value', () => {
    const total = { ...totalPriceBreakdown, flightsBaseFare: 'EUR 300.00' }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.getByText('Flight Base Fare')).toBeInTheDocument()
    expect(screen.getByText('EUR 300.00')).toBeInTheDocument()
  })

  it('renders Flight Fees label and value when present', () => {
    const total = { ...totalPriceBreakdown, flightsFees: 'EUR 25.00' }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.getByText('Flight Fees')).toBeInTheDocument()
    expect(screen.getByText('EUR 25.00')).toBeInTheDocument()
  })

  it('does not render Flight Fees row when flightsFees is falsy', () => {
    const total = { ...totalPriceBreakdown, flightsFees: undefined }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.queryByText('Flight Fees')).not.toBeInTheDocument()
  })

  it('renders Flight Tax label and value when present', () => {
    const total = { ...totalPriceBreakdown, flightsTax: 'EUR 75.00' }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.getByText('Flight Tax')).toBeInTheDocument()
    expect(screen.getByText('EUR 75.00')).toBeInTheDocument()
  })

  it('does not render Flight Tax row when flightsTax is falsy', () => {
    const total = { ...totalPriceBreakdown, flightsTax: undefined }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.queryByText('Flight Tax')).not.toBeInTheDocument()
  })

  it('renders Flight Surcharge label and value when present', () => {
    const total = { ...totalPriceBreakdown, flightsSurcharge: 'EUR 15.00' }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.getByText('Flight Surcharge')).toBeInTheDocument()
    expect(screen.getByText('EUR 15.00')).toBeInTheDocument()
  })

  it('does not render Flight Surcharge row when flightsSurcharge is falsy', () => {
    const total = { ...totalPriceBreakdown, flightsSurcharge: undefined }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.queryByText('Flight Surcharge')).not.toBeInTheDocument()
  })

  it('renders Seats & Services label and value when present', () => {
    const total = { ...totalPriceBreakdown, travelExtras: 'EUR 50.00' }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.getByText('Seats & Services', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('EUR 50.00')).toBeInTheDocument()
  })

  it('does not render Seats & Services row when travelExtras is falsy', () => {
    const total = { ...totalPriceBreakdown, travelExtras: undefined }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.queryByText('Seats & Services', { exact: false })).not.toBeInTheDocument()
  })

  it('renders Grand Total label and value', () => {
    const total = { ...totalPriceBreakdown, grandTotal: 'EUR 465.00' }
    render(<PriceBreakdown {...defaultProps} total={total} />)
    expect(screen.getByText('Grand Total')).toBeInTheDocument()
    expect(screen.getByText('EUR 465.00')).toBeInTheDocument()
  })
})

describe('TaxBreakdown', () => {
  const datalist = [
    { name: 'YQ', amount: 'EUR 10.00' },
    { name: 'GB', amount: 'EUR 10.00' },
  ]

  it('renders total amount', () => {
    render(<TaxBreakdown total="EUR 20.00" datalist={datalist} />)
    expect(screen.getByText('EUR 20.00')).toBeInTheDocument()
  })

  it('does not show tax list by default', () => {
    render(<TaxBreakdown total="EUR 20.00" datalist={datalist} />)
    expect(screen.queryByText('YQ')).not.toBeInTheDocument()
  })

  it('shows tax list when toggle button is clicked', () => {
    render(<TaxBreakdown total="EUR 20.00" datalist={datalist} />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByText('YQ')).toBeInTheDocument()
    expect(screen.getByText('GB')).toBeInTheDocument()
    expect(screen.getAllByText('EUR 10.00')).toHaveLength(2)
  })

  it('sets aria-expanded to false by default', () => {
    render(<TaxBreakdown total="EUR 20.00" datalist={datalist} />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
  })

  it('sets aria-expanded to true when open', () => {
    render(<TaxBreakdown total="EUR 20.00" datalist={datalist} />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
  })

  it('hides tax list when toggled closed again', () => {
    render(<TaxBreakdown total="EUR 20.00" datalist={datalist} />)
    const btn = screen.getByRole('button')
    fireEvent.click(btn)
    fireEvent.click(btn)
    expect(screen.queryByText('YQ')).not.toBeInTheDocument()
  })


  it('renders empty list when datalist is empty', () => {
    render(<TaxBreakdown total="EUR 0.00" datalist={[]} />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByText('EUR 0.00')).toBeInTheDocument()
    expect(screen.getByRole('button').nextSibling).toBeInTheDocument()
  })
})

