import React from 'react'
import { render, screen } from '@testing-library/react'
import { SeatTooltip } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/SeatTooltip'

jest.mock('./SeatTooltip.css', () => ({
  tooltipContainer: 'tooltipContainer',
  tooltipContent: 'tooltipContent',
  tooltipHeader: 'tooltipHeader',
  seatBadge: 'seatBadge',
  discountBadge: 'discountBadge',
  tooltipRow: 'tooltipRow',
  seatTypeText: 'seatTypeText',
  priceContainer: 'priceContainer',
  priceText: 'priceText',
  originalPriceText: 'originalPriceText',
  cabinText: 'cabinText',
  statusText: 'statusText',
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils', () => ({
  getToolTipStyle: jest.fn(() => ({ position: 'fixed', left: 100, top: 200, zIndex: 999999 })),
}))

const mockHoveredSeat = {
  content: {
    seatID: '12A',
    seatType: 'Free',
    cabinType: 'Economy',
    price: '€50',
    originalPrice: '€60',
    discount: '10% off',
    status: 'Available',
  },
  position: { x: 100, y: 200 },
  TooltipPosition: 'bottom',
}

describe('SeatTooltip', () => {
  it('renders seat ID', () => {
    render(<SeatTooltip {...mockHoveredSeat} />)
    expect(screen.getByText('12A')).toBeInTheDocument()
  })

  it('renders seat type', () => {
    render(<SeatTooltip {...mockHoveredSeat} />)
    expect(screen.getByText('Free')).toBeInTheDocument()
  })

  it('renders cabin type with Class suffix', () => {
    render(<SeatTooltip {...mockHoveredSeat} />)
    expect(screen.getByText('Economy Class')).toBeInTheDocument()
  })

  it('renders price', () => {
    render(<SeatTooltip {...mockHoveredSeat} />)
    expect(screen.getByText('€50')).toBeInTheDocument()
  })

  it('renders original price when provided', () => {
    render(<SeatTooltip {...mockHoveredSeat} />)
    expect(screen.getByText('€60')).toBeInTheDocument()
  })

  it('renders discount badge when discount is provided', () => {
    render(<SeatTooltip {...mockHoveredSeat} />)
    expect(screen.getByText('10% off')).toBeInTheDocument()
  })

  it('does not render discount badge when discount is null', () => {
    const noDiscount = { ...mockHoveredSeat, content: { ...mockHoveredSeat.content, discount: null } }
    render(<SeatTooltip {...noDiscount} />)
    expect(screen.queryByText('10% off')).not.toBeInTheDocument()
  })

  it('does not render original price when null', () => {
    const noOriginalPrice = { ...mockHoveredSeat, content: { ...mockHoveredSeat.content, originalPrice: null } }
    render(<SeatTooltip {...noOriginalPrice} />)
    expect(screen.queryByText('€60')).not.toBeInTheDocument()
  })

  it('renders status', () => {
    render(<SeatTooltip {...mockHoveredSeat} />)
    expect(screen.getByText('Available')).toBeInTheDocument()
  })
})
