import React from 'react'
import { render, screen } from '@testing-library/react'
import { NoSeatSelection } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/noseatselection'

jest.mock('./noselection.css', () => ({
  flightSection: 'flightSection',
  noSeatsAvailable: 'noSeatsAvailable',
  noSeatsMessage: 'noSeatsMessage',
  mainMessage: 'mainMessage',
  operatorNote: 'operatorNote',
}))

describe('NoSeatSelection', () => {
  it('renders the main message', () => {
    render(<NoSeatSelection operatingName="Air India" />)
    expect(screen.getByText('Seat selection is not available in this flight')).toBeInTheDocument()
  })

  it('renders the operating name', () => {
    render(<NoSeatSelection operatingName="Air India" />)
    expect(screen.getByText(/Air India/)).toBeInTheDocument()
  })

  it('renders operator note with correct text', () => {
    render(<NoSeatSelection operatingName="Emirates" />)
    expect(screen.getByText('This flight is operated by Emirates.')).toBeInTheDocument()
  })

  it('renders with different operating names', () => {
    render(<NoSeatSelection operatingName="Lufthansa" />)
    expect(screen.getByText(/Lufthansa/)).toBeInTheDocument()
  })

  it('renders without crashing for empty operating name', () => {
    render(<NoSeatSelection operatingName="" />)
    expect(screen.getByText('Seat selection is not available in this flight')).toBeInTheDocument()
  })
})
