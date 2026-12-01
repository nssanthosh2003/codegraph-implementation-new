import React from 'react'
import { render, screen } from '@testing-library/react'
import { NoSeatSelection } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/noseatselection'

describe('NoSeatSelection', () => {
  it('renders unavailable seat message with operator name', () => {
    render(<NoSeatSelection operatingName="Air Test" />)

    expect(screen.getByText('Seat selection is not available in this flight')).toBeInTheDocument()
    expect(screen.getByText('This flight is operated by Air Test.')).toBeInTheDocument()
  })
})
