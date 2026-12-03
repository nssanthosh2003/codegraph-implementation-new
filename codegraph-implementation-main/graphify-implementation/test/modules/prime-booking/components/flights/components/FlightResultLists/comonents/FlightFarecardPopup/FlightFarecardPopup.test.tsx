import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { FlightFarecardPopup } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecardPopup/FlightFarecardPopup'

describe('FlightFarecardPopup', () => {
  const onClose = jest.fn()
  const flightOption = {
    segments: [{ flightNumber: 'AA100', airlineCode: 'AA', aircraft: 'A320', flightTime: '3h', originAirport: 'JFK', departureTime: '09:00', destinationAirport: 'LAX', arrivalTime: '12:00', connectionTime: '1h' }],
    cabins: [{ flightSKUs: [{ basePrice: 100, taxes: 20, totalPrice: 120, fareClass: 'Economy' }] }],
  } as any

  beforeEach(() => jest.clearAllMocks())

  it('does not render while closed', () => {
    render(<FlightFarecardPopup flightOption={flightOption} isOpen={false} onClose={onClose} />)
    expect(screen.queryByText('Flight Details')).not.toBeInTheDocument()
  })

  it('renders flight, route, and pricing details while open', () => {
    render(<FlightFarecardPopup flightOption={flightOption} isOpen onClose={onClose} />)
    expect(screen.getByText('AA100')).toBeInTheDocument()
    expect(screen.getByText('JFK - 09:00')).toBeInTheDocument()
    expect(screen.getByText('$120')).toBeInTheDocument()
  })

  it('closes from close control and overlay without bubbling container clicks', () => {
    const { container } = render(<FlightFarecardPopup flightOption={flightOption} isOpen onClose={onClose} />)
    fireEvent.click(screen.getByRole('button'))
    fireEvent.click(container.firstChild as Element)
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('uses fallback values and hides pricing without data', () => {
    render(<FlightFarecardPopup flightOption={{ segments: [{}], cabins: [] } as any} isOpen onClose={onClose} />)
    expect(screen.getAllByText('N/A')).not.toHaveLength(0)
    expect(screen.queryByText('Pricing Details')).not.toBeInTheDocument()
  })
})