import React from 'react'
import { render, screen } from '@testing-library/react'
import { SeatTooltip } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatTooltip'

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils', () => ({
  getToolTipStyle: jest.fn(() => ({ top: 10, left: 20, position: 'fixed' })),
}))

describe('SeatTooltip', () => {
  it('renders tooltip content fields and discount/original price', () => {
    render(
      <SeatTooltip
        content={{
          seatID: '1A',
          seatType: 'Chargeable',
          cabinType: 'Economy',
          price: '$10',
          originalPrice: '$20',
          discount: '50% OFF',
          status: 'AVAILABLE',
        }}
        position={{ x: 1, y: 2 }}
        TooltipPosition="right"
      />,
    )

    expect(screen.getByText('1A')).toBeInTheDocument()
    expect(screen.getByText('50% OFF')).toBeInTheDocument()
    expect(screen.getByText('Chargeable')).toBeInTheDocument()
    expect(screen.getByText('$10')).toBeInTheDocument()
    expect(screen.getByText('$20')).toBeInTheDocument()
    expect(screen.getByText('Economy Class')).toBeInTheDocument()
    expect(screen.getByText('AVAILABLE')).toBeInTheDocument()
  })
})
