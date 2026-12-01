jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore',
  () => ({ UseSeatMappingStore: { getState: jest.fn() } })
);

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/PassengerTabStore',
  () => ({ UsePassengerTabList: { getState: jest.fn(() => ({ Activepassenger: 'PAX-1' })) } })
);

import {
  getNextPax,
  createseatHighlights,
  findAdjacentSeat,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion';

const getSeatMappingState = () =>
  jest.requireMock(
    '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
  ).UseSeatMappingStore.getState as jest.Mock;

const passengers = [
  { id: 'PAX-1', firstName: 'John', lastName: 'Doe', passengertype: 'ADT', title: 'Mr' },
  { id: 'PAX-2', firstName: 'Jane', lastName: 'Smith', passengertype: 'ADT', title: 'Ms' },
];

const makeSeat = (seatNumber: string, x: number, y: number, status = 'available') => ({
  seatNumber,
  cabin: 'eco',
  coordinates: { x, y },
  travelers: [{ id: 'PAX-1', seatAvailabilityStatus: status, seatCharacteristicsCodes: [], prices: null }],
});

describe('getNextPax', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns first passenger without a seat', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    expect(getNextPax(passengers, 'f1')?.id).toBe('PAX-2');
  });

  it('returns null when all passengers have seats', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [] })),
    });
    expect(getNextPax(passengers, 'f1')).toBeNull();
  });

  it('returns first passenger when none have seats', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatByPassenger: jest.fn(() => null),
    });
    expect(getNextPax(passengers, 'f1')?.id).toBe('PAX-1');
  });
});

describe('createseatHighlights', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns a function', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => null),
    });
    const fn = createseatHighlights('f1', [], passengers, jest.fn());
    expect(typeof fn).toBe('function');
  });

  it('does not throw when seat is not found', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => null),
    });
    const fn = createseatHighlights('f1', [], passengers, jest.fn());
    expect(() => fn('99Z')).not.toThrow();
  });

  it('calls setSuggestionSeat with adjacent seats when seat is found', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => null),
    });
    const seats = [makeSeat('1A', 1, 0), makeSeat('1B', 1, 1), makeSeat('1C', 1, 2)];
    const setSuggestionSeat = jest.fn();
    const fn = createseatHighlights('f1', seats, passengers, setSuggestionSeat);
    fn('1A');
    expect(setSuggestionSeat).toHaveBeenCalled();
  });

  it('updates currentSuggestedSeats and calls setSuggestionSeat with suggestions array', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    const seats = [makeSeat('1A', 1, 0), makeSeat('1B', 1, 1), makeSeat('1C', 1, 2)];
    const setSuggestionSeat = jest.fn();
    const fn = createseatHighlights('f1', seats, passengers, setSuggestionSeat);
    fn('1A');
    const called = setSuggestionSeat.mock.calls[0][0];
    expect(Array.isArray(called)).toBe(true);
    expect(called).toContain('1B');
  });
});

describe('findAdjacentSeat', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns empty array when all passengers have seats', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [] })),
    });
    const seats = [makeSeat('1A', 1, 0), makeSeat('1B', 1, 1)];
    expect(findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats)).toEqual([]);
  });

  it('returns empty array when selected seat index not found', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => null),
    });
    const seats = [makeSeat('1B', 1, 1)];
    expect(findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats)).toEqual([]);
  });

  it('suggests adjacent available seat to the right', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    const seats = [makeSeat('1A', 1, 0), makeSeat('1B', 1, 1), makeSeat('1C', 1, 2)];
    const result = findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats);
    expect(result).toContain('1B');
  });

  it('returns empty array when no seats in same row', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn(() => null),
    });
    const seats = [makeSeat('1A', 1, 0)];
    const result = findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats);
    expect(result).toEqual([]);
  });

  it('skips occupied seats when suggesting', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    const seats = [
      makeSeat('1A', 1, 0),
      makeSeat('1B', 1, 1, 'occupied'),
      makeSeat('1C', 1, 2),
    ];
    const result = findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats);
    expect(result).not.toContain('1B');
  });

  it('suggests seat to the left when right is not available', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    const seats = [
      makeSeat('1A', 1, 0),
      makeSeat('1B', 1, 1),
      makeSeat('1C', 1, 2, 'occupied'),
    ];
    const result = findAdjacentSeat(makeSeat('1B', 1, 1) as any, 'f1', passengers, seats);
    expect(result).toContain('1A');
  });

  it('skips blocked seat that is not exit row', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    const blockedSeat = {
      seatNumber: '1B',
      cabin: 'eco',
      coordinates: { x: 1, y: 1 },
      travelers: [{ id: 'PAX-1', seatAvailabilityStatus: 'blocked', seatCharacteristicsCodes: [], prices: null }],
    };
    const seats = [makeSeat('1A', 1, 0), blockedSeat as any, makeSeat('1C', 1, 2)];
    const result = findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats);
    expect(result).not.toContain('1B');
  });

  it('allows blocked exit row seat when adults present', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    const exitSeat = {
      seatNumber: '1B',
      cabin: 'eco',
      coordinates: { x: 1, y: 1 },
      travelers: [{ id: 'PAX-1', seatAvailabilityStatus: 'blocked', seatCharacteristicsCodes: ['E'], prices: null }],
    };
    const seats = [makeSeat('1A', 1, 0), exitSeat as any];
    const result = findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats);
    expect(result).toContain('1B');
  });

  it('returns empty when gap exists between selected and adjacent seat', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    // y=0 and y=3 with no y=1,y=2 seats — gap exists
    const seats = [makeSeat('1A', 1, 0), makeSeat('1D', 1, 3)];
    const result = findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats);
    expect(result).toEqual([]);
  });

  it('skips seat already taken by another passenger in currentFlightSeats', () => {
    // paxhasSeat = true because '1B' is already in currentFlightSeats
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ 'PAX-2': { seatNumber: '1B' } })),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    const seats = [makeSeat('1A', 1, 0), makeSeat('1B', 1, 1), makeSeat('1C', 1, 2)];
    const result = findAdjacentSeat(makeSeat('1A', 1, 0) as any, 'f1', passengers, seats);
    expect(result).not.toContain('1B');
    expect(result).toContain('1C');
  });

  it('handles left gap — stops left traversal when gap found', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
      getSelectedSeatByPassenger: jest.fn((id: string) =>
        id === 'PAX-1' ? { seatData: [] } : null
      ),
    });
    // y=0 has gap before y=3 (no y=1,y=2) — left traversal from y=3 should stop
    const seats = [makeSeat('1A', 1, 0), makeSeat('1D', 1, 3), makeSeat('1E', 1, 4)];
    const result = findAdjacentSeat(makeSeat('1D', 1, 3) as any, 'f1', passengers, seats);
    expect(result).toContain('1E');
    expect(result).not.toContain('1A');
  });
});
