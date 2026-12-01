import { handleBundleSelection } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleBundleSelection';

const mockSetSelectedSeat = jest.fn();
const mockGetSelectedSeatByPassenger = jest.fn();
const mockSelectedSeats = {};

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore',
  () => ({
    UseSeatMappingStore: {
      getState: jest.fn(),
    },
  })
);

import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore';

const mockGetState = (UseSeatMappingStore as any).getState as jest.Mock;

const buildSeatData = (overrides = {}) => ({
  id: 'seat-1',
  seatnumber: '12A',
  bundleId: undefined as string | undefined,
  traveler: [],
  ...overrides,
});

const buildSeatsByFlight = (overrides = {}) => ({
  FlightId: 'flight-001',
  operationAirline: 'AA',
  seatData: [buildSeatData()],
  flightDetails: {
    flightId: 'flight-001',
    origin: 'JFK',
    destination: 'LAX',
    label: 'JFK → LAX',
    operatingAirlineCode: 'AA',
    operatingAirline: 'American Airlines',
  },
  ...overrides,
});

const buildStoreState = (overrides = {}) => ({
  SelectedSeats: mockSelectedSeats,
  setSelectedSeat: mockSetSelectedSeat,
  getSelectedSeatByPassenger: mockGetSelectedSeatByPassenger,
  ...overrides,
});

describe('handleBundleSelection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetState.mockReturnValue(buildStoreState());
    mockGetSelectedSeatByPassenger.mockReturnValue(buildSeatsByFlight());
  });

  describe('store access', () => {
    it('calls UseSeatMappingStore.getState()', () => {
      handleBundleSelection('pax-1', 'flight-001');
      expect(mockGetState).toHaveBeenCalledTimes(1);
    });

    it('calls getSelectedSeatByPassenger with passengerId and flightId', () => {
      handleBundleSelection('pax-1', 'flight-001');
      expect(mockGetSelectedSeatByPassenger).toHaveBeenCalledWith('pax-1', 'flight-001');
    });

    it('calls getSelectedSeatByPassenger with the correct passengerId', () => {
      handleBundleSelection('pax-abc', 'flight-001');
      expect(mockGetSelectedSeatByPassenger).toHaveBeenCalledWith('pax-abc', 'flight-001');
    });

    it('calls getSelectedSeatByPassenger with the correct flightId', () => {
      handleBundleSelection('pax-1', 'flight-xyz');
      expect(mockGetSelectedSeatByPassenger).toHaveBeenCalledWith('pax-1', 'flight-xyz');
    });
  });

  describe('setSelectedSeat call', () => {
    it('calls setSelectedSeat once', () => {
      handleBundleSelection('pax-1', 'flight-001');
      expect(mockSetSelectedSeat).toHaveBeenCalledTimes(1);
    });

    it('passes selectedPassenger correctly', () => {
      handleBundleSelection('pax-1', 'flight-001');
      expect(mockSetSelectedSeat).toHaveBeenCalledWith(
        expect.objectContaining({ selectedPassenger: 'pax-1' })
      );
    });

    it('wraps updatedFlightSelection in SelectionDetails array', () => {
      handleBundleSelection('pax-1', 'flight-001');
      const call = mockSetSelectedSeat.mock.calls[0][0];
      expect(Array.isArray(call.SelectionDetails)).toBe(true);
      expect(call.SelectionDetails).toHaveLength(1);
    });

    it('preserves top-level seatsByFlight properties (FlightId, operationAirline, flightDetails)', () => {
      const original = buildSeatsByFlight({
        FlightId: 'flight-001',
        operationAirline: 'AA',
      });
      mockGetSelectedSeatByPassenger.mockReturnValue(original);

      handleBundleSelection('pax-1', 'flight-001');

      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].FlightId).toBe('flight-001');
      expect(SelectionDetails[0].operationAirline).toBe('AA');
    });
  });

  describe('bundleId assignment on seatData', () => {
    it('sets bundleId on each seatData entry when bundleId is provided', () => {
      handleBundleSelection('pax-1', 'flight-001', 'bundle-abc');
      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].seatData[0].bundleId).toBe('bundle-abc');
    });

    it('sets bundleId to undefined on each seatData entry when bundleId is omitted', () => {
      handleBundleSelection('pax-1', 'flight-001');
      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].seatData[0].bundleId).toBeUndefined();
    });

    it('sets bundleId to undefined when bundleId is explicitly undefined', () => {
      handleBundleSelection('pax-1', 'flight-001', undefined);
      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].seatData[0].bundleId).toBeUndefined();
    });

    it('maps bundleId onto all seatData entries', () => {
      const seat1 = buildSeatData({ id: 'seat-1', seatnumber: '12A' });
      const seat2 = buildSeatData({ id: 'seat-2', seatnumber: '12B' });
      mockGetSelectedSeatByPassenger.mockReturnValue(
        buildSeatsByFlight({ seatData: [seat1, seat2] })
      );

      handleBundleSelection('pax-1', 'flight-001', 'bundle-xyz');

      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].seatData[0].bundleId).toBe('bundle-xyz');
      expect(SelectionDetails[0].seatData[1].bundleId).toBe('bundle-xyz');
    });

    it('preserves other seatData fields when spreading', () => {
      const seat = buildSeatData({ id: 'seat-99', seatnumber: '5C' });
      mockGetSelectedSeatByPassenger.mockReturnValue(
        buildSeatsByFlight({ seatData: [seat] })
      );

      handleBundleSelection('pax-1', 'flight-001', 'bundle-1');

      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].seatData[0].id).toBe('seat-99');
      expect(SelectionDetails[0].seatData[0].seatnumber).toBe('5C');
    });

    it('does not mutate the original seatData array', () => {
      const originalSeat = buildSeatData({ bundleId: 'old-bundle' });
      const original = buildSeatsByFlight({ seatData: [originalSeat] });
      mockGetSelectedSeatByPassenger.mockReturnValue(original);

      handleBundleSelection('pax-1', 'flight-001', 'new-bundle');

      expect(originalSeat.bundleId).toBe('old-bundle');
    });

    it('handles empty seatData array', () => {
      mockGetSelectedSeatByPassenger.mockReturnValue(
        buildSeatsByFlight({ seatData: [] })
      );

      handleBundleSelection('pax-1', 'flight-001', 'bundle-1');

      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].seatData).toEqual([]);
    });

    it('handles multiple seatData entries with no bundleId', () => {
      const seats = [
        buildSeatData({ id: 'seat-1' }),
        buildSeatData({ id: 'seat-2' }),
        buildSeatData({ id: 'seat-3' }),
      ];
      mockGetSelectedSeatByPassenger.mockReturnValue(
        buildSeatsByFlight({ seatData: seats })
      );

      handleBundleSelection('pax-1', 'flight-001');

      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      SelectionDetails[0].seatData.forEach((s: any) => {
        expect(s.bundleId).toBeUndefined();
      });
    });
  });

  describe('spread behaviour on updatedFlightSelection', () => {
    it('does not mutate the original seatsByFlight object', () => {
      const original = buildSeatsByFlight({ FlightId: 'flight-001' });
      mockGetSelectedSeatByPassenger.mockReturnValue(original);

      handleBundleSelection('pax-1', 'flight-001', 'bundle-new');

      expect(original.FlightId).toBe('flight-001');
      expect(original.seatData[0].bundleId).toBeUndefined();
    });

    it('creates a new object for SelectionDetails[0]', () => {
      const original = buildSeatsByFlight();
      mockGetSelectedSeatByPassenger.mockReturnValue(original);

      handleBundleSelection('pax-1', 'flight-001', 'bundle-1');

      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0]).not.toBe(original);
    });
  });

  describe('input edge cases', () => {
    it('handles passengerId with special characters', () => {
      handleBundleSelection('pax/1@test', 'flight-001', 'bundle-1');
      expect(mockGetSelectedSeatByPassenger).toHaveBeenCalledWith('pax/1@test', 'flight-001');
    });

    it('handles empty passengerId', () => {
      handleBundleSelection('', 'flight-001', 'bundle-1');
      expect(mockSetSelectedSeat).toHaveBeenCalledWith(
        expect.objectContaining({ selectedPassenger: '' })
      );
    });

    it('handles empty flightId', () => {
      handleBundleSelection('pax-1', '', 'bundle-1');
      expect(mockGetSelectedSeatByPassenger).toHaveBeenCalledWith('pax-1', '');
    });

    it('handles empty bundleId string', () => {
      handleBundleSelection('pax-1', 'flight-001', '');
      const [{ SelectionDetails }] = mockSetSelectedSeat.mock.calls[0];
      expect(SelectionDetails[0].seatData[0].bundleId).toBe('');
    });

    it('can be called multiple times without interference', () => {
      handleBundleSelection('pax-1', 'flight-001', 'bundle-A');
      handleBundleSelection('pax-2', 'flight-002', 'bundle-B');

      expect(mockGetSelectedSeatByPassenger).toHaveBeenCalledTimes(2);
      expect(mockSetSelectedSeat).toHaveBeenCalledTimes(2);

      expect(mockSetSelectedSeat.mock.calls[0][0].selectedPassenger).toBe('pax-1');
      expect(mockSetSelectedSeat.mock.calls[1][0].selectedPassenger).toBe('pax-2');
    });
  });

  describe('return value', () => {
    it('returns undefined (no explicit return)', () => {
      const result = handleBundleSelection('pax-1', 'flight-001', 'bundle-1');
      expect(result).toBeUndefined();
    });
  });
});
