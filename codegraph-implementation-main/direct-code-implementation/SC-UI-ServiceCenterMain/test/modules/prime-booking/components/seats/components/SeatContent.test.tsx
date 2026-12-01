import React from 'react'
import { render, screen } from '@testing-library/react'
import SeatContent from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/SeatContent'
import { useManageOrderStore } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore'

jest.mock('../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore', () => ({
  useManageOrderStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/components/Leftpassengerpanel', () => ({
  __esModule: true,
  default: ({ passengers, activePassengerId, onPassengerSelect }: any) => (
    <div data-testid="left-panel">
      {passengers.map((p: any) => (
        <div key={p.passengerId} onClick={() => onPassengerSelect(p.passengerId)}>
          {p.firstName}
        </div>
      ))}
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/components/seatmap', () => ({
  __esModule: true,
  default: ({ activePassengerId, flight }: any) => (
    <div data-testid="seatmap">
      {activePassengerId}-{flight?.flightId}
    </div>
  ),
}))

jest.mock('./SeatPage.css', () => ({
  PopBodyConatiner: 'popBody',
  RightSeatPanel: 'rightPanel',
}))

const mockPassengers = [
  { passengerId: 'PAX1', firstName: 'John', lastName: 'Doe', passengerType: 'ADT', title: 'Mr' },
  { passengerId: 'PAX2', firstName: 'Jane', lastName: 'Smith', passengerType: 'ADT', title: 'Ms' },
]

const mockFlight = {
  flightId: 'FL001',
  origin: 'LHR',
  destination: 'DEL',
  marketingAirlineCode: 'AI',
  marketingAirlineNumber: '101',
  operationAirlineName: 'Air India',
  aircraftName: 'Boeing 777',
}

describe('SeatContent', () => {
  beforeEach(() => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({
      passengers: mockPassengers,
    })
  })

  it('renders LeftPassengerPanel', () => {
    render(<SeatContent flight={mockFlight} />)
    expect(screen.getByTestId('left-panel')).toBeInTheDocument()
  })

  it('renders Seatmap', () => {
    render(<SeatContent flight={mockFlight} />)
    expect(screen.getByTestId('seatmap')).toBeInTheDocument()
  })

  it('sets first passenger as active by default', () => {
    render(<SeatContent flight={mockFlight} />)
    expect(screen.getByTestId('seatmap').textContent).toContain('PAX1')
  })

  it('renders with no flight prop', () => {
    render(<SeatContent />)
    expect(screen.getByTestId('left-panel')).toBeInTheDocument()
  })

  it('renders with empty passengers', () => {
    ;(useManageOrderStore.getState as jest.Mock).mockReturnValue({ passengers: [] })
    render(<SeatContent flight={mockFlight} />)
    expect(screen.getByTestId('left-panel')).toBeInTheDocument()
  })
})
