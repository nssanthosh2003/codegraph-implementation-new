import React from 'react';
import { render, screen } from '@testing-library/react';
import { NoSeatSelection } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/noseatselection';

describe('NoSeatSelection', () => {
  it('renders the main message', () => {
    render(<NoSeatSelection operatingName="Finnair" />);
    expect(screen.getByText('Seat selection is not available in this flight')).toBeInTheDocument();
  });

  it('renders the operating airline name', () => {
    render(<NoSeatSelection operatingName="Finnair" />);
    expect(screen.getByText(/Finnair/)).toBeInTheDocument();
  });

  it('renders operator note with correct text', () => {
    render(<NoSeatSelection operatingName="Lufthansa" />);
    expect(screen.getByText(/This flight is operated by Lufthansa/)).toBeInTheDocument();
  });

  it('renders with different operatingName', () => {
    render(<NoSeatSelection operatingName="British Airways" />);
    expect(screen.getByText(/British Airways/)).toBeInTheDocument();
  });
});
