jest.mock('@/modules/prime-booking/components/services/components/SeatsandServices/seats-and-services', () => ({
  SeatsAndServices: ({ selectedSeats, onSeatSelect }: { selectedSeats?: Record<string, string>; onSeatSelect?: (seats: Record<string, string>) => void }) => (
    <div data-testid="seats-and-services-stub">
      <span>{selectedSeats ? Object.keys(selectedSeats).length : 0}</span>
      <button onClick={() => onSeatSelect?.({ A1: 'selected' })}>select</button>
    </div>
  ),
}))

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { SeatsAndServices } from '@/modules/prime-booking/components/services'

describe('services index', () => {
  it('exports SeatsAndServices from the module entry point', () => {
    expect(SeatsAndServices).toBeDefined()
    expect(typeof SeatsAndServices).toBe('function')
  })

  it('renders the stubbed SeatsAndServices component with selected seat count', () => {
    render(<SeatsAndServices selectedSeats={{ A1: 'selected', B2: 'selected' }} onSeatSelect={jest.fn()} />)
    expect(screen.getByTestId('seats-and-services-stub')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('calls onSeatSelect when the action button is clicked', () => {
    const onSeatSelect = jest.fn()
    render(<SeatsAndServices selectedSeats={{}} onSeatSelect={onSeatSelect} />)
    fireEvent.click(screen.getByRole('button', { name: 'select' }))
    expect(onSeatSelect).toHaveBeenCalledWith({ A1: 'selected' })
  })
})
