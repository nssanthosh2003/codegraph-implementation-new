import React from 'react';
import { render, screen } from '@testing-library/react';
import InnerFlightDetails from '@/modules/prime-booking/components/order-confirmation/components/MainContent/InnerFlightDetails/InnerFlightDetails';

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant, ...props }: any) => (
    <div data-testid="icon" data-variant={variant} {...props}>{variant}</div>
  )
}));

jest.mock('@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils', () => ({
  orderConfirmationUtils: {},
  formatDateTimeWithDay: jest.fn((dt: string) => (dt ? `Formatted: ${dt}` : 'N/A')),
  toProperCase: jest.fn((text: string) => text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : ''),
}));

jest.mock('@/modules/prime-booking/components/order-confirmation/models/apiMapper', () => ({
  formatLocationDisplay: jest.fn((airportName: string, countryName: string, terminal?: number) => {
    const parts = [airportName, countryName].filter(Boolean);
    const base = parts.join(', ');
    return terminal ? `${base}, T${terminal}` : base;
  })
}));

const baseFlight = {
  id: 'FL001',
  airlineCode: 'AY',
  flightNumber: 101,
  aircraftType: '320',
  aircraftName: 'Airbus A320',
  operator: 'AY',
  operatorName: 'Finnair',
  duration: '2h 30m'
};

const baseSegment = {
  departureAirportCode: 'HEL',
  departureDateTime: '2024-03-15T10:00:00',
  departureTerminal: 2,
  departureAirportName: 'Helsinki Airport',
  departureLocationName: 'Helsinki',
  departureCountryName: 'Finland',
  departureCityCode: 'HEL',
  arrivalCode: 'LHR',
  arrivalDateTime: '2024-03-15T12:30:00',
  arrivalTerminal: 5,
  arrivalAirportName: 'Heathrow Airport',
  arrivalLocationName: 'London',
  arrivalCountryName: 'United Kingdom',
  arrivalCityCode: 'LON',
  fareFamilyCode: 'ECONOMY',
  services: [],
  passengerTab: [],
  flight: baseFlight,
  layoverDetails: '',
  seat: []
};

const mockOrderConfirmation = {} as any;

const defaultProps = {
  flight: baseSegment as any,
  connectionIndex: 0,
  flightIndex: 0,
  layoverDisplay: '',
  orderConfirmation: mockOrderConfirmation
};

describe('InnerFlightDetails', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('Null guard', () => {
    it('returns null when flight.flight is undefined', () => {
      const { container } = render(
        <InnerFlightDetails {...defaultProps} flight={{ ...baseSegment, flight: undefined as any }} />
      );
      expect(container.firstChild).toBeNull();
    });

    it('returns null when flight.flight is null', () => {
      const { container } = render(
        <InnerFlightDetails {...defaultProps} flight={{ ...baseSegment, flight: null as any }} />
      );
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Basic Rendering', () => {
    it('renders without crashing', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByTestId('flight_bound1_flight1_departure')).toBeInTheDocument();
    });

    it('renders departure location code', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('HEL')).toBeInTheDocument();
    });

    it('renders arrival location code', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('LHR')).toBeInTheDocument();
    });

    it('renders flight duration', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('2h 30m')).toBeInTheDocument();
    });

    it('renders airline code and flight number', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('AY101')).toBeInTheDocument();
    });

    it('renders aircraft name', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Airbus A320')).toBeInTheDocument();
    });

    it('renders operator name', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Operated by Finnair')).toBeInTheDocument();
    });

    it('renders formatted departure datetime', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Formatted: 2024-03-15T10:00:00')).toBeInTheDocument();
    });

    it('renders formatted arrival datetime', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Formatted: 2024-03-15T12:30:00')).toBeInTheDocument();
    });
  });

  describe('Test IDs', () => {
    it('generates correct test ids for bound1 flight1', () => {
      render(<InnerFlightDetails {...defaultProps} connectionIndex={0} flightIndex={0} />);
      expect(screen.getByTestId('flight_bound1_flight1_departure')).toBeInTheDocument();
      expect(screen.getByTestId('flight_bound1_flight1_airline')).toBeInTheDocument();
      expect(screen.getByTestId('flight_bound1_flight1_arrival')).toBeInTheDocument();
    });

    it('generates correct test ids for bound2 flight3', () => {
      render(<InnerFlightDetails {...defaultProps} connectionIndex={1} flightIndex={2} />);
      expect(screen.getByTestId('flight_bound2_flight3_departure')).toBeInTheDocument();
      expect(screen.getByTestId('flight_bound2_flight3_airline')).toBeInTheDocument();
      expect(screen.getByTestId('flight_bound2_flight3_arrival')).toBeInTheDocument();
    });

    it('generates correct test ids for bound5 flight2', () => {
      render(<InnerFlightDetails {...defaultProps} connectionIndex={4} flightIndex={1} />);
      expect(screen.getByTestId('flight_bound5_flight2_departure')).toBeInTheDocument();
      expect(screen.getByTestId('flight_bound5_flight2_airline')).toBeInTheDocument();
      expect(screen.getByTestId('flight_bound5_flight2_arrival')).toBeInTheDocument();
    });
  });

  describe('Location Display', () => {
    it('renders departure location with airport, country and terminal', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Helsinki airport, Finland, T2')).toBeInTheDocument();
    });

    it('renders arrival location with airport, country and terminal', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Heathrow airport, United kingdom, T5')).toBeInTheDocument();
    });

    it('falls back to departureLocationName when departureAirportName is absent', () => {
      const segment = { ...baseSegment, departureAirportName: undefined };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByText('Helsinki, Finland, T2')).toBeInTheDocument();
    });

    it('falls back to arrivalLocationName when arrivalAirportName is absent', () => {
      const segment = { ...baseSegment, arrivalAirportName: undefined };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByText('London, United kingdom, T5')).toBeInTheDocument();
    });

    it('handles missing country names without crashing', () => {
      const segment = { ...baseSegment, departureCountryName: undefined as any, arrivalCountryName: undefined as any };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByTestId('flight_bound1_flight1_departure')).toBeInTheDocument();
    });
  });

  describe('Aircraft Name Fallback', () => {
    it('uses aircraftName when available', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Airbus A320')).toBeInTheDocument();
    });

    it('falls back to aircraftType when aircraftName is absent', () => {
      const segment = { ...baseSegment, flight: { ...baseFlight, aircraftName: undefined } };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByText('320')).toBeInTheDocument();
    });
  });

  describe('Operator Name Fallback', () => {
    it('uses operatorName when available', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Operated by Finnair')).toBeInTheDocument();
    });

    it('falls back to operator when operatorName is absent', () => {
      const segment = { ...baseSegment, flight: { ...baseFlight, operatorName: undefined } };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByText('Operated by AY')).toBeInTheDocument();
    });
  });

  describe('Layover Display', () => {
    it('does not render layover when layoverDisplay is empty', () => {
      render(<InnerFlightDetails {...defaultProps} layoverDisplay="" />);
      expect(screen.queryByTestId('flight_bound1_flight1_layover')).not.toBeInTheDocument();
    });

    it('does not render layover when layoverDisplay is undefined', () => {
      render(<InnerFlightDetails {...defaultProps} layoverDisplay={undefined as any} />);
      expect(screen.queryByTestId('flight_bound1_flight1_layover')).not.toBeInTheDocument();
    });

    it('renders layover badge when layoverDisplay is provided', () => {
      render(<InnerFlightDetails {...defaultProps} layoverDisplay="2h 30m Layover in London" />);
      expect(screen.getByTestId('flight_bound1_flight1_layover')).toBeInTheDocument();
    });

    it('renders layover text content', () => {
      render(<InnerFlightDetails {...defaultProps} layoverDisplay="1h 45m Layover in Paris" />);
      expect(screen.getByText('1h 45m Layover in Paris')).toBeInTheDocument();
    });

    it('renders timer icon in layover badge', () => {
      render(<InnerFlightDetails {...defaultProps} layoverDisplay="2h Layover" />);
      const icons = screen.getAllByTestId('icon');
      expect(icons.some(i => i.getAttribute('data-variant') === 'timer')).toBe(true);
    });

    it('generates correct layover test id for bound2 flight1', () => {
      render(<InnerFlightDetails {...defaultProps} connectionIndex={1} flightIndex={0} layoverDisplay="1h Layover" />);
      expect(screen.getByTestId('flight_bound2_flight1_layover')).toBeInTheDocument();
    });
  });

  describe('Seats Section', () => {
    it('shows unavailable message when seat array is empty', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getByText('Seat is not Assigned')).toBeInTheDocument();
    });

    it('renders seat icon when no seats available', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      const icons = screen.getAllByTestId('icon');
      expect(icons.some(i => i.getAttribute('data-variant') === 'seat')).toBe(true);
    });

    it('renders seat numbers when seats are present', () => {
      const segment = {
        ...baseSegment,
        seat: [
          { id: 's1', seatNumber: '12A', flightId: 'FL001', passengerId: 'P1' },
          { id: 's2', seatNumber: '12B', flightId: 'FL001', passengerId: 'P2' }
        ]
      };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByText('12A')).toBeInTheDocument();
      expect(screen.getByText('12B')).toBeInTheDocument();
    });

    it('renders correct seat count for single seat', () => {
      const segment = { ...baseSegment, seat: [{ id: 's1', seatNumber: '14C', flightId: 'FL001', passengerId: 'P1' }] };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByText('1x Seats')).toBeInTheDocument();
    });

    it('renders correct seat count for multiple seats', () => {
      const segment = {
        ...baseSegment,
        seat: [
          { id: 's1', seatNumber: '1A', flightId: 'FL001', passengerId: 'P1' },
          { id: 's2', seatNumber: '1B', flightId: 'FL001', passengerId: 'P2' },
          { id: 's3', seatNumber: '1C', flightId: 'FL001', passengerId: 'P3' }
        ]
      };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.getByText('3x Seats')).toBeInTheDocument();
    });

    it('renders orderseat icon when seats are available', () => {
      const segment = { ...baseSegment, seat: [{ id: 's1', seatNumber: '10D', flightId: 'FL001', passengerId: 'P1' }] };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      const icons = screen.getAllByTestId('icon');
      expect(icons.some(i => i.getAttribute('data-variant') === 'orderseat')).toBe(true);
    });

    it('renders seat badge with correct test id for flightIndex 0', () => {
      const segment = { ...baseSegment, seat: [{ id: 's1', seatNumber: '22F', flightId: 'FL001', passengerId: 'P1' }] };
      render(<InnerFlightDetails {...defaultProps} flightIndex={0} flight={segment as any} />);
      expect(screen.getByTestId('selectedSeats1')).toBeInTheDocument();
    });

    it('renders seat badge with correct test id for flightIndex 2', () => {
      const segment = { ...baseSegment, seat: [{ id: 's1', seatNumber: '5A', flightId: 'FL001', passengerId: 'P1' }] };
      render(<InnerFlightDetails {...defaultProps} flightIndex={2} flight={segment as any} />);
      expect(screen.getByTestId('selectedSeats3')).toBeInTheDocument();
    });

    it('does not render unavailable message when seats exist', () => {
      const segment = { ...baseSegment, seat: [{ id: 's1', seatNumber: '7B', flightId: 'FL001', passengerId: 'P1' }] };
      render(<InnerFlightDetails {...defaultProps} flight={segment as any} />);
      expect(screen.queryByText('Seat is not Assigned')).not.toBeInTheDocument();
    });
  });

  describe('Timeline Structure', () => {
    it('renders pipe separators in flight details', () => {
      render(<InnerFlightDetails {...defaultProps} />);
      expect(screen.getAllByText('|').length).toBeGreaterThanOrEqual(2);
    });
  });
});
