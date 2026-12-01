import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import LeftPassengerPanel from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/Leftpassengerpanel'

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}))

jest.mock('./SeatPage.css', () => ({
  Leftpassengerpanel: 'leftPanel',
  LeftPanelHeader: 'leftPanelHeader',
  passengerHeaderTitle: 'passengerHeaderTitle',
  LeftPanelBody: 'leftPanelBody',
  passengerInfoContainer: 'passengerInfoContainer',
  passengerInfoContainerActive: 'passengerInfoContainerActive',
  passengerTitle: 'passengerTitle',
  passengerType: 'passengerType',
}))

const mockPassengers = [
  { passengerId: 'PAX1', firstName: 'John', lastName: 'Doe', passengerType: 'ADT', title: 'Mr' },
  { passengerId: 'PAX2', firstName: 'Jane', lastName: 'Smith', passengerType: 'ADT', title: 'Ms' },
]

describe('LeftPassengerPanel', () => {
  it('renders passenger names', () => {
    render(
      <LeftPassengerPanel
        passengers={mockPassengers}
        activePassengerId="PAX1"
        onPassengerSelect={jest.fn()}
      />
    )
    expect(screen.getByText(/John/)).toBeInTheDocument()
    expect(screen.getByText(/Jane/)).toBeInTheDocument()
  })

  it('shows "Passengers (2)" for multiple passengers', () => {
    render(
      <LeftPassengerPanel
        passengers={mockPassengers}
        activePassengerId="PAX1"
        onPassengerSelect={jest.fn()}
      />
    )
    expect(screen.getByText('Passengers (2)')).toBeInTheDocument()
  })

  it('shows "Passenger 1" for single passenger', () => {
    render(
      <LeftPassengerPanel
        passengers={[mockPassengers[0]]}
        activePassengerId="PAX1"
        onPassengerSelect={jest.fn()}
      />
    )
    expect(screen.getByText('Passenger 1')).toBeInTheDocument()
  })

  it('calls onPassengerSelect when a passenger is clicked', () => {
    const onSelect = jest.fn()
    render(
      <LeftPassengerPanel
        passengers={mockPassengers}
        activePassengerId="PAX1"
        onPassengerSelect={onSelect}
      />
    )
    fireEvent.click(screen.getByText(/Jane/))
    expect(onSelect).toHaveBeenCalledWith('PAX2')
  })

  it('renders passenger type with counter', () => {
    render(
      <LeftPassengerPanel
        passengers={mockPassengers}
        activePassengerId="PAX1"
        onPassengerSelect={jest.fn()}
      />
    )
    expect(screen.getByText('ADT 1')).toBeInTheDocument()
    expect(screen.getByText('ADT 2')).toBeInTheDocument()
  })

  it('renders empty list when no passengers', () => {
    render(
      <LeftPassengerPanel
        passengers={[]}
        onPassengerSelect={jest.fn()}
      />
    )
    expect(screen.queryByText(/ADT/)).not.toBeInTheDocument()
  })

  it('renders title with first and last name', () => {
    render(
      <LeftPassengerPanel
        passengers={[mockPassengers[0]]}
        activePassengerId="PAX1"
        onPassengerSelect={jest.fn()}
      />
    )
    expect(screen.getByText('Mr.John Doe')).toBeInTheDocument()
  })
})
