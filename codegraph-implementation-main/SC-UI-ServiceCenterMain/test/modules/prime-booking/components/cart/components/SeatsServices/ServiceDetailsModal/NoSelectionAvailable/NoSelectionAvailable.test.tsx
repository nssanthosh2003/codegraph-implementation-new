import React from 'react'
import { render, screen } from '@testing-library/react'
import NoSelectionAvailable from '@/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/NoSelectionAvailable/NoSelectionAvailable'

describe('NoSelectionAvailable', () => {
  it('renders the type in the bold heading text', () => {
    render(<NoSelectionAvailable type="Seat" />)
    expect(screen.getByText('Seat selection is not available in this flight')).toBeInTheDocument()
  })

  it('renders the airline name when provided', () => {
    render(<NoSelectionAvailable type="Service" airlineName="Test Airways" />)
    expect(screen.getByText('This flight is operated by Test Airways')).toBeInTheDocument()
  })

  it('renders gracefully when airlineName is not provided', () => {
    render(<NoSelectionAvailable type="Service" />)
    expect(screen.getByText('This flight is operated by')).toBeInTheDocument()
  })

  it('renders a different type value correctly', () => {
    render(<NoSelectionAvailable type="Meal" airlineName="Air Test" />)
    expect(screen.getByText('Meal selection is not available in this flight')).toBeInTheDocument()
    expect(screen.getByText('This flight is operated by Air Test')).toBeInTheDocument()
  })

  it('renders both text elements in the document', () => {
    const { container } = render(<NoSelectionAvailable type="Seat" airlineName="Demo Air" />)
    expect(container.querySelectorAll('span')).toHaveLength(2)
  })

  it('renders an empty type gracefully', () => {
    render(<NoSelectionAvailable type="" airlineName="Demo Air" />)
    expect(screen.getByText('selection is not available in this flight')).toBeInTheDocument()
  })
})
