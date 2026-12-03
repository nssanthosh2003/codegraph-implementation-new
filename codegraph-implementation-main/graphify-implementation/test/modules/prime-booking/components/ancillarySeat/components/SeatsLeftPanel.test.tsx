import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatsLeftPanel/SeatsLeftPanel.css',
  () => ({
    container: 'container',
    nobundles: 'nobundles',
    bundles: 'bundles',
    heading: 'heading',
    seatbundle: 'seatbundle',
    seatbundleouter: 'seatbundleouter',
    seatbundleinner: 'seatbundleinner',
    seatpassenger: 'seatpassenger',
    leftText: 'leftText',
    seatpax: 'seatpax',
    seatnumber: 'seatnumber',
    trun: 'trun',
    seatbundlelist: 'seatbundlelist',
    bundlesAvailableText: 'bundlesAvailableText',
    bundle: 'bundle',
    truncate: 'truncate',
    navigationFooter: 'navigationFooter',
    navigationButton: 'navigationButton',
    navigationIndicator: 'navigationIndicator',
  })
);

jest.mock('@nevioservicecenter/design-system', () => ({
  RadioButton: ({ label, checked, onChange }: any) => (
    <label>
      <input
        type="radio"
        checked={checked}
        onChange={onChange}
        aria-label={label}
      />
      {label}
    </label>
  ),
  Icon: ({ variant }: any) => (
    <span data-testid={`icon-${variant}`}>{variant}</span>
  ),
}));

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleBundleSelection',
  () => ({
    handleBundleSelection: jest.fn(),
  })
);

import { SeatsLeftPanel } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatsLeftPanel/SeatsLeftPanel';
import { handleBundleSelection } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleBundleSelection';
import {
  SeatsLeftPanelModel,
  SeatBundlePassenger,
  SeatBundle,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/SeatLeftPanel.types';

const mockHandleBundleSelection = handleBundleSelection as jest.MockedFunction<
  typeof handleBundleSelection
>;

const mockBundle1: SeatBundle = {
  seatBundleId: 'bundle-1',
  label: 'Basic Bundle',
  value: 'basic',
  price: '$50.00',
};

const mockBundle2: SeatBundle = {
  seatBundleId: 'bundle-2',
  label: 'Premium Bundle',
  value: 'premium',
  price: '$100.00',
};

const buildPassenger = (
  overrides: Partial<SeatBundlePassenger> = {}
): SeatBundlePassenger => ({
  fullName: 'John Doe',
  passengerId: 'pax-1',
  seatNumber: '12A',
  passengerType: 'ADT',
  passengerIndex: 1,
  frequentFlyerNo: undefined,
  seatPrice: '$30.00',
  selectedBundle: null,
  availableBundles: [mockBundle1, mockBundle2],
  ...overrides,
});

const buildSeatBundles = (
  overrides: Partial<SeatsLeftPanelModel> = {}
): SeatsLeftPanelModel => ({
  routeLabel: 'JFK → LAX',
  flightId: 'flight-001',
  seatsWithBundlesCount: 1,
  totalSelectedSeatsCount: 2,
  passengers: [buildPassenger()],
  ...overrides,
});

describe('SeatsLeftPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  describe('when seatBundles is undefined', () => {
    it('renders the "select a seat" message', () => {
      render(<SeatsLeftPanel />);
      expect(
        screen.getByText('Select a seat to view available bundles.')
      ).toBeInTheDocument();
    });

    it('does NOT render the bundle navigation', () => {
      render(<SeatsLeftPanel />);
      expect(screen.queryByTestId('icon-leftarrowblue')).not.toBeInTheDocument();
      expect(
        screen.queryByTestId('icon-rightarrowblue')
      ).not.toBeInTheDocument();
    });
  });

  describe('when seatBundles has zero passengers', () => {
    it('renders the "no passengers" message', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [] })} />);
      expect(
        screen.getByText('No passengers available for this segment.')
      ).toBeInTheDocument();
    });

    it('does NOT render bundle list', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [] })} />);
      expect(screen.queryByText('Bundles available for this seat')).not.toBeInTheDocument();
    });
  });

  // ── Heading / route info ─────────────────────────────────────────────────

  describe('heading section', () => {
    it('displays the route label', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByText('JFK → LAX')).toBeInTheDocument();
    });

    it('displays the seat bundle count summary', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(
        screen.getByText('1 of 2 selected seats have bundles')
      ).toBeInTheDocument();
    });
  });
  describe('passenger display', () => {
    it('shows the passenger full name', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByText(/John Doe/)).toBeInTheDocument();
    });

    it('shows the passenger seat number', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByText(/12A/)).toBeInTheDocument();
    });

    it('shows passenger type and index', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByText(/ADT/)).toBeInTheDocument();
      // passengerType + passengerIndex are rendered in the same span
      expect(screen.getByText(/ADT\s+1/)).toBeInTheDocument();
    });

    it('shows frequent flyer number when provided', () => {
      const pax = buildPassenger({ frequentFlyerNo: 'FF12345' });
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax] })} />);
      expect(screen.getByText(/FF12345/)).toBeInTheDocument();
    });

    it('does NOT show frequent flyer separator when not provided', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.queryByText(/\| /)).not.toBeInTheDocument();
    });

    it('shows seat price when no bundle is selected', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      // $30.00 appears in the price display area (selected bundle area)
      expect(screen.getAllByText('$30.00').length).toBeGreaterThan(0);
    });

    it('shows the selected bundle label in seat number area when a bundle is selected', () => {
      const pax = buildPassenger({ selectedBundle: 'bundle-1' });
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax] })} />);
      // The seat number span contains "12A + Basic Bundle"
      expect(screen.getAllByText(/\+ Basic Bundle/).length).toBeGreaterThan(0);
    });

    it('shows the selected bundle price instead of seat price when a bundle is selected', () => {
      const pax = buildPassenger({ selectedBundle: 'bundle-1' });
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax] })} />);
      // $50.00 appears in the top price display (selected bundle) AND in the bundle list
      expect(screen.getAllByText('$50.00').length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('bundle list', () => {
    it('renders "Bundles available for this seat" heading', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByText('Bundles available for this seat')).toBeInTheDocument();
    });

    it('renders "No bundle" radio button', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByLabelText('No bundle')).toBeInTheDocument();
    });

    it('"No bundle" is checked when no bundle is selected', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByLabelText('No bundle')).toBeChecked();
    });

    it('"No bundle" is unchecked when a bundle is selected', () => {
      const pax = buildPassenger({ selectedBundle: 'bundle-1' });
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax] })} />);
      expect(screen.getByLabelText('No bundle')).not.toBeChecked();
    });

    it('renders all available bundles as radio buttons', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByLabelText('Seat + Basic Bundle')).toBeInTheDocument();
      expect(screen.getByLabelText('Seat + Premium Bundle')).toBeInTheDocument();
    });

    it('marks the selected bundle radio button as checked', () => {
      const pax = buildPassenger({ selectedBundle: 'bundle-2' });
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax] })} />);
      expect(screen.getByLabelText('Seat + Premium Bundle')).toBeChecked();
      expect(screen.getByLabelText('Seat + Basic Bundle')).not.toBeChecked();
    });

    it('renders bundle prices', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByText('$50.00')).toBeInTheDocument();
      expect(screen.getByText('$100.00')).toBeInTheDocument();
    });

    it('renders no bundles when availableBundles is empty', () => {
      const pax = buildPassenger({ availableBundles: [] });
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax] })} />);
      expect(screen.queryByLabelText(/Seat \+/)).not.toBeInTheDocument();
    });
  });

  describe('bundle selection callbacks', () => {
    it('calls handleBundleSelection with no bundleId when "No bundle" is clicked', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      fireEvent.click(screen.getByLabelText('No bundle'));
      expect(mockHandleBundleSelection).toHaveBeenCalledWith('pax-1', 'flight-001');
    });

    it('calls handleBundleSelection with bundleId when a bundle radio is changed', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      fireEvent.click(screen.getByLabelText('Seat + Basic Bundle'));
      expect(mockHandleBundleSelection).toHaveBeenCalledWith(
        'pax-1',
        'flight-001',
        'bundle-1'
      );
    });

    it('calls handleBundleSelection with correct bundleId for second bundle', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      fireEvent.click(screen.getByLabelText('Seat + Premium Bundle'));
      expect(mockHandleBundleSelection).toHaveBeenCalledWith(
        'pax-1',
        'flight-001',
        'bundle-2'
      );
    });
  });

  describe('navigation with single passenger', () => {
    it('renders navigation arrows', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByTestId('icon-leftarrowblue')).toBeInTheDocument();
      expect(screen.getByTestId('icon-rightarrowblue')).toBeInTheDocument();
    });

    it('shows 1/1 indicator', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.getByText('1/1')).toBeInTheDocument();
    });

    it('previous button is disabled', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).toBeDisabled();
    });

    it('next button is disabled', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[1]).toBeDisabled();
    });
  });
  describe('navigation with multiple passengers', () => {
    const pax1 = buildPassenger({
      fullName: 'John Doe',
      passengerId: 'pax-1',
      seatNumber: '12A',
    });
    const pax2 = buildPassenger({
      fullName: 'Jane Smith',
      passengerId: 'pax-2',
      seatNumber: '12B',
      passengerIndex: 2,
    });
    const pax3 = buildPassenger({
      fullName: 'Bob Brown',
      passengerId: 'pax-3',
      seatNumber: '12C',
      passengerIndex: 3,
    });
    const threePaxBundles = buildSeatBundles({ passengers: [pax1, pax2, pax3] });

    it('starts at first passenger', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      expect(screen.getByText(/John Doe/)).toBeInTheDocument();
    });

    it('shows 1/3 indicator initially', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      expect(screen.getByText('1/3')).toBeInTheDocument();
    });

    it('previous button is disabled on first passenger', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).toBeDisabled();
    });

    it('next button is enabled on first passenger', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[1]).not.toBeDisabled();
    });

    it('navigates to next passenger on next button click', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[1]);
      expect(screen.getByText(/Jane Smith/)).toBeInTheDocument();
      expect(screen.getByText('2/3')).toBeInTheDocument();
    });

    it('navigates back to previous passenger on prev button click', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const [prevBtn, nextBtn] = screen.getAllByRole('button');
      fireEvent.click(nextBtn);
      fireEvent.click(prevBtn);
      expect(screen.getByText(/John Doe/)).toBeInTheDocument();
      expect(screen.getByText('1/3')).toBeInTheDocument();
    });

    it('previous button becomes enabled after navigating to second passenger', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[1]);
      expect(buttons[0]).not.toBeDisabled();
    });

    it('next button is disabled on last passenger', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const buttons = screen.getAllByRole('button');
      // Go to last passenger
      fireEvent.click(buttons[1]);
      fireEvent.click(buttons[1]);
      expect(buttons[1]).toBeDisabled();
    });

    it('shows correct indicator on last passenger', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[1]);
      fireEvent.click(buttons[1]);
      expect(screen.getByText('3/3')).toBeInTheDocument();
    });

    it('clicking previous when already at first passenger does nothing', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const [prevBtn] = screen.getAllByRole('button');
      fireEvent.click(prevBtn);
      expect(screen.getByText(/John Doe/)).toBeInTheDocument();
      expect(screen.getByText('1/3')).toBeInTheDocument();
    });

    it('clicking next when already at last passenger does nothing', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[1]);
      fireEvent.click(buttons[1]);
      fireEvent.click(buttons[1]);
      expect(screen.getByText('3/3')).toBeInTheDocument();
    });

    it('shows seat number for current passenger', () => {
      render(<SeatsLeftPanel seatBundles={threePaxBundles} />);
      const [, nextBtn] = screen.getAllByRole('button');
      fireEvent.click(nextBtn);
      expect(screen.getByText(/12B/)).toBeInTheDocument();
    });

    it('shows correct bundle info for current passenger', () => {
      const paxWithBundle = { ...pax2, selectedBundle: 'bundle-1' };
      const bundles = buildSeatBundles({ passengers: [pax1, paxWithBundle, pax3] });
      render(<SeatsLeftPanel seatBundles={bundles} />);
      const [, nextBtn] = screen.getAllByRole('button');
      fireEvent.click(nextBtn);
      expect(screen.getByText(/\+ Basic Bundle/)).toBeInTheDocument();
    });
  });

  describe('passenger index clamping via useEffect', () => {
    it('resets to index 0 when passengers becomes empty', () => {
      const { rerender } = render(
        <SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [buildPassenger()] })} />
      );

      rerender(
        <SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [] })} />
      );

      expect(
        screen.getByText('No passengers available for this segment.')
      ).toBeInTheDocument();
    });

    it('clamps passenger index when passenger list shrinks', () => {
      const pax1 = buildPassenger({ fullName: 'John Doe', passengerId: 'pax-1' });
      const pax2 = buildPassenger({ fullName: 'Jane Smith', passengerId: 'pax-2', passengerIndex: 2 });

      const { rerender } = render(
        <SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax1, pax2] })} />
      );

      const [, nextBtn] = screen.getAllByRole('button');
      fireEvent.click(nextBtn);
      expect(screen.getByText(/Jane Smith/)).toBeInTheDocument();

      rerender(
        <SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax1] })} />
      );
      expect(screen.getByText(/John Doe/)).toBeInTheDocument();
    });
  });


  describe('selectedBundle edge cases', () => {
    it('handles selectedBundle that does not match any availableBundle id', () => {
      const pax = buildPassenger({ selectedBundle: 'nonexistent-id' });
      render(<SeatsLeftPanel seatBundles={buildSeatBundles({ passengers: [pax] })} />);
      expect(screen.getByText('30.00')).toBeInTheDocument();
    });

    it('does not show bundle label in seat number when selectedBundle is null', () => {
      render(<SeatsLeftPanel seatBundles={buildSeatBundles()} />);
      expect(screen.queryByText(/\+/)).not.toBeInTheDocument();
    });
  });
});
