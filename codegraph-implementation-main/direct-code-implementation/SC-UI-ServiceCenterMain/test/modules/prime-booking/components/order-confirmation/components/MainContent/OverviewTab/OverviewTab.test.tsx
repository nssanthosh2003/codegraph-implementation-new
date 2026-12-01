import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import OverviewTab from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/OverviewTab'

const mockUseLayoverCalculation = jest.fn(() => '2h 30m')

jest.mock('lucide-react', () => ({
  ChevronUp: ({ size, className, ...props }: any) => (
    <div data-testid="chevron-up" data-size={size} className={className} {...props}>
      up
    </div>
  ),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant, ...props }: any) => <div data-testid="icon" data-variant={variant} {...props} />,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/hooks/useLayoverCalculation', () => ({
  useLayoverCalculation: (...args: any[]) => mockUseLayoverCalculation(...args),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/ServiceInfo', () => ({
  ServiceInfo: ({ flightId }: any) => <div data-testid="service-info">Service Info - FlightId: {flightId}</div>,
}))

const orderConfirmation: any = {
  overviewTab: {
    connections: [
      {
        originCode: 'NYC',
        destinationCode: 'LAX',
        originName: 'New York',
        destinationName: 'Los Angeles',
        duration: 'PT6H30M',
        flightTab: [
          {
            flight: { id: 'FL123', airlineCode: 'AA', flightNumber: '100' },
            departureDateTime: '2025-06-15T10:00:00',
            arrivalDateTime: '2025-06-15T16:30:00',
            departureAirportCode: 'JFK',
            arrivalCode: 'LAX',
            fareFamilyCode: 'ECONOMY',
            seat: [],
          },
        ],
      },
      {
        originCode: 'LAX',
        destinationCode: 'ORD',
        originName: 'Los Angeles',
        destinationName: 'Chicago',
        duration: 'PT4H15M',
        flightTab: [
          {
            flight: { id: 'FL456', airlineCode: 'UA', flightNumber: '200' },
            departureDateTime: '2025-06-20T08:00:00',
            arrivalDateTime: '2025-06-20T14:15:00',
            departureAirportCode: 'LAX',
            arrivalCode: 'ORD',
            fareFamilyCode: 'BUSINESS',
            seat: [],
          },
        ],
      },
    ],
  },
  passenger: {
    p1: { type: 'ADT', title: 'MR', firstName: 'JOHN', lastName: 'DOE' },
  },
  servicesTab: { services: [] },
}

describe('OverviewTab', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders overall route header and bound headers', () => {
    render(<OverviewTab orderConfirmation={orderConfirmation} />)
    expect(screen.getAllByTestId('icon').length).toBeGreaterThan(0)
    expect(screen.getByTestId('flight_bound1_header')).toBeInTheDocument()
    expect(screen.getByTestId('flight_bound2_header')).toBeInTheDocument()
  })

  it('renders flight labels for expanded connections by default', () => {
    render(<OverviewTab orderConfirmation={orderConfirmation} />)
    expect(screen.getByText(/JFK - LAX/)).toBeInTheDocument()
    expect(screen.getByText(/LAX - ORD/)).toBeInTheDocument()
  })

  it('renders service info per segment', () => {
    render(<OverviewTab orderConfirmation={orderConfirmation} />)
    expect(screen.getByText('Service Info - FlightId: FL123')).toBeInTheDocument()
    expect(screen.queryByText('Service Info - FlightId: FL456')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('flight_bound2_header'))
    expect(screen.getByText('Service Info - FlightId: FL456')).toBeInTheDocument()
  })

  it('collapses and expands a connection when header is clicked', () => {
    render(<OverviewTab orderConfirmation={orderConfirmation} />)

    const header = screen.getByTestId('flight_bound1_header')
    expect(screen.getByText('Service Info - FlightId: FL123')).toBeInTheDocument()

    fireEvent.click(header)
    expect(screen.queryByText('Service Info - FlightId: FL123')).not.toBeInTheDocument()

    fireEvent.click(header)
    expect(screen.getByText('Service Info - FlightId: FL123')).toBeInTheDocument()
  })

  it('invokes layover hook through flight data processing', () => {
    render(<OverviewTab orderConfirmation={orderConfirmation} />)
    expect(mockUseLayoverCalculation).toHaveBeenCalled()
  })

  it('handles empty connections list safely', () => {
    const emptyOrder = { ...orderConfirmation, overviewTab: { connections: [] } }
    render(<OverviewTab orderConfirmation={emptyOrder} />)
    expect(screen.queryByTestId('flight_bound1_header')).not.toBeInTheDocument()
  })

  it('skips segments without flight object', () => {
    const badOrder = {
      ...orderConfirmation,
      overviewTab: {
        connections: [
          {
            originCode: 'NYC',
            destinationCode: 'LAX',
            duration: 'PT1H',
            flightTab: [{ flight: null }],
          },
        ],
      },
    }

    render(<OverviewTab orderConfirmation={badOrder} />)
    expect(screen.getByTestId('flight_bound1_header')).toBeInTheDocument()
    expect(screen.queryByTestId('service-info')).not.toBeInTheDocument()
  })
})
