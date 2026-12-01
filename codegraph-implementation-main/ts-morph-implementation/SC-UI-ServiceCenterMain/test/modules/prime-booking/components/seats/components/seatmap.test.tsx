import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import Seatmap from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/seatmap'
import { useManageOrderStore } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore'

jest.mock('../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore', () => ({
  useManageOrderStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/legend', () => ({
  Legend: () => <div data-testid="legend" />,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/components/SingleFlightSeatMap', () => ({
  SingleFlightSeatMap: ({ currentFlight, selectedpassenger }: any) => (
    <div data-testid="single-flight-seatmap">
      {currentFlight.flightId}-{selectedpassenger}
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/addSeat', () => ({
  HandleAddSeat: jest.fn(() => Promise.resolve()),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, testId, loading, disabled }: any) => (
    <button data-testid={testId} onClick={onClick} disabled={disabled}>
      {loading ? 'Loading...' : children}
    </button>
  ),
  Toaster: ({ showToaster, content }: any) =>
    showToaster ? <div data-testid="toaster">{content}</div> : null,
}))

jest.mock('./SeatPage.css', () => ({
  ButtonContainer: 'buttonContainer',
}))

const mockFlight = {
  flightId: 'FL001',
  origin: 'LHR',
  destination: 'DEL',
  marketingAirlineCode: 'AI',
  marketingAirlineNumber: '101',
  operationAirlineName: 'Air India',
  aircraftName: 'Boeing 777',
}

const mockPassengers = [
  { passengerId: 'PAX1', firstName: 'John', lastName: 'Doe', passengerType: 'ADT', title: 'Mr' },
]

describe('Seatmap', () => {
  const clearSelectedSeats = jest.fn()

  beforeEach(() => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      passengers: mockPassengers,
      clearSelectedSeats,
    })
  })

  it('renders null when no flight provided', () => {
    const { container } = render(<Seatmap />)
    expect(container.firstChild).toBeNull()
  })

  it('renders Legend when flight is provided', () => {
    render(<Seatmap flight={mockFlight} activePassengerId="PAX1" />)
    expect(screen.getByTestId('legend')).toBeInTheDocument()
  })

  it('renders SingleFlightSeatMap with correct props', () => {
    render(<Seatmap flight={mockFlight} activePassengerId="PAX1" />)
    expect(screen.getByTestId('single-flight-seatmap').textContent).toBe('FL001-PAX1')
  })

  it('renders Cancel and Add Seat buttons', () => {
    render(<Seatmap flight={mockFlight} activePassengerId="PAX1" />)
    expect(screen.getByTestId('cancel seat')).toBeInTheDocument()
    expect(screen.getByTestId('Add seat')).toBeInTheDocument()
  })

  it('calls clearSelectedSeats when Cancel is clicked', () => {
    render(<Seatmap flight={mockFlight} activePassengerId="PAX1" />)
    fireEvent.click(screen.getByTestId('cancel seat'))
    expect(clearSelectedSeats).toHaveBeenCalled()
  })

  it('uses first passenger when activePassengerId is not provided', () => {
    render(<Seatmap flight={mockFlight} />)
    expect(screen.getByTestId('single-flight-seatmap').textContent).toContain('PAX1')
  })
})
