import React from 'react';
import { render, screen } from '@testing-library/react';
import { FlightLabel } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/FlightLabel/FlightLabel';

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
  theme: {},
}));

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/FlightLabel/FlightLabel.css',
  () => ({
    segmentHeader: 'segmentHeader',
    segmentRouteContainer: 'segmentRouteContainer',
    segmentRouteCodes: 'segmentRouteCodes',
    segmentSeparator: 'segmentSeparator',
    segmentTimes: 'segmentTimes',
    segmentFlightNumber: 'segmentFlightNumber',
    segmentFareContainer: 'segmentFareContainer',
    servicesCountBadge: 'servicesCountBadge',
  }),
  { virtual: true }
);

const defaultProps = {
  departureCode: 'LHR',
  arrivalCode: 'JFK',
  segmentNumber: 1,
  departureTime: '10:00',
  arrivalTime: '14:30',
  flightNumber: 'AA100',
  servicesCount: 3,
};

describe('FlightLabel', () => {
  it('renders departure and arrival codes', () => {
    render(<FlightLabel {...defaultProps} />);
    expect(screen.getByText(/LHR - JFK/)).toBeInTheDocument();
  });

  it('renders segment number', () => {
    render(<FlightLabel {...defaultProps} />);
    expect(screen.getByText(/Segment 1/)).toBeInTheDocument();
  });

  it('renders departure and arrival times', () => {
    render(<FlightLabel {...defaultProps} />);
    expect(screen.getByText(/10:00/)).toBeInTheDocument();
    expect(screen.getByText(/14:30/)).toBeInTheDocument();
  });

  it('renders flight number', () => {
    render(<FlightLabel {...defaultProps} />);
    expect(screen.getByText('AA100')).toBeInTheDocument();
  });

  it('renders services count with padded zeros', () => {
    render(<FlightLabel {...defaultProps} servicesCount={3} />);
    expect(screen.getByText('03 services')).toBeInTheDocument();
  });

  it('pads single digit services count', () => {
    render(<FlightLabel {...defaultProps} servicesCount={1} />);
    expect(screen.getByText('01 services')).toBeInTheDocument();
  });

  it('renders double digit services count without padding', () => {
    render(<FlightLabel {...defaultProps} servicesCount={12} />);
    expect(screen.getByText('12 services')).toBeInTheDocument();
  });

  it('renders terminal when provided', () => {
    render(<FlightLabel {...defaultProps} terminal="T5" />);
    expect(screen.getByText(/Terminal T5/)).toBeInTheDocument();
  });

  it('does not render terminal when not provided', () => {
    render(<FlightLabel {...defaultProps} />);
    expect(screen.queryByText(/Terminal/)).not.toBeInTheDocument();
  });

  it('renders segment 2 for second flight', () => {
    render(<FlightLabel {...defaultProps} segmentNumber={2} />);
    expect(screen.getByText(/Segment 2/)).toBeInTheDocument();
  });

  it('renders zero services count as 00', () => {
    render(<FlightLabel {...defaultProps} servicesCount={0} />);
    expect(screen.getByText('00 services')).toBeInTheDocument();
  });

  it('renders without crashing with minimal props', () => {
    const { container } = render(<FlightLabel {...defaultProps} />);
    expect(container).toBeTruthy();
  });

  it('renders separator bullets', () => {
    render(<FlightLabel {...defaultProps} />);
    const separators = screen.getAllByText('•');
    expect(separators.length).toBeGreaterThanOrEqual(2);
  });
});
