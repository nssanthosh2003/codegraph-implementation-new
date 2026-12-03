import React from 'react';
import { render, screen } from '@testing-library/react';
import { SeatTooltip } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatTooltip';

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils',
  () => ({ getToolTipStyle: jest.fn(() => ({ position: 'fixed', left: 100, top: 200, zIndex: 999999 })) })
);

const baseProps = {
  content: {
    seatID: '12A',
    seatType: 'Free',
    cabinType: 'Economy',
    price: '€0',
    originalPrice: null,
    discount: null,
    status: 'AVAILABLE',
  },
  position: { x: 100, y: 200 },
  TooltipPosition: 'right',
};

describe('SeatTooltip', () => {
  it('renders seat ID', () => {
    render(<SeatTooltip {...(baseProps as any)} />);
    expect(screen.getByText('12A')).toBeInTheDocument();
  });

  it('renders seat type', () => {
    render(<SeatTooltip {...(baseProps as any)} />);
    expect(screen.getByText('Free')).toBeInTheDocument();
  });

  it('renders cabin type with "Class" suffix', () => {
    render(<SeatTooltip {...(baseProps as any)} />);
    expect(screen.getByText('Economy Class')).toBeInTheDocument();
  });

  it('renders price', () => {
    render(<SeatTooltip {...(baseProps as any)} />);
    expect(screen.getByText('€0')).toBeInTheDocument();
  });

  it('renders status', () => {
    render(<SeatTooltip {...(baseProps as any)} />);
    expect(screen.getByText('AVAILABLE')).toBeInTheDocument();
  });

  it('renders discount badge when discount is provided', () => {
    const props = { ...baseProps, content: { ...baseProps.content, discount: '10% OFF' } };
    render(<SeatTooltip {...(props as any)} />);
    expect(screen.getByText('10% OFF')).toBeInTheDocument();
  });

  it('does not render discount badge when discount is null', () => {
    render(<SeatTooltip {...(baseProps as any)} />);
    expect(screen.queryByText(/OFF/)).not.toBeInTheDocument();
  });

  it('renders original price when provided', () => {
    const props = { ...baseProps, content: { ...baseProps.content, originalPrice: '€20' } };
    render(<SeatTooltip {...(props as any)} />);
    expect(screen.getByText('€20')).toBeInTheDocument();
  });

  it('does not render original price when null', () => {
    render(<SeatTooltip {...(baseProps as any)} />);
    expect(screen.queryByText('€20')).not.toBeInTheDocument();
  });
});
