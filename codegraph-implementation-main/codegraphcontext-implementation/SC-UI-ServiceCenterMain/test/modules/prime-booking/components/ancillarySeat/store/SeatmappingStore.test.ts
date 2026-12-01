import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore';

const makeSelection = (flightId: string, seatNumber: string, passengerId = 'PAX-1') => ({
  selectedPassenger: passengerId,
  SelectionDetails: [{
    FlightId: flightId,
    seatData: [{ id: undefined, seatnumber: seatNumber, traveler: [] }],
    flightDetails: { id: flightId, origin: 'LHR', destination: 'JFK', label: flightId },
  }],
});

beforeEach(() => {
  UseSeatMappingStore.setState({
    SeatMappingData: null,
    SelectedSeats: {},
    UpdatedSelectedSeat: {},
    loading: false,
    error: null,
    selectedFlightLeg: 0,
  });
});

// ── setSeatMapData ────────────────────────────────────────────────────────────

describe('setSeatMapData', () => {
  it('stores wrapped data when data has no .data property', () => {
    const raw = { seatmaps: [] };
    UseSeatMappingStore.getState().setSeatMapData(raw);
    expect(UseSeatMappingStore.getState().SeatMappingData).toEqual({ data: raw });
  });

  it('stores data as-is when it already has .data property', () => {
    const wrapped = { data: { seatmaps: [] } };
    UseSeatMappingStore.getState().setSeatMapData(wrapped);
    expect(UseSeatMappingStore.getState().SeatMappingData).toEqual(wrapped);
  });

  it('sets error when data is null', () => {
    UseSeatMappingStore.getState().setSeatMapData(null);
    expect(UseSeatMappingStore.getState().error).toBe('Seat map data missing');
    expect(UseSeatMappingStore.getState().loading).toBe(false);
  });

  it('sets error when data is undefined', () => {
    UseSeatMappingStore.getState().setSeatMapData(undefined);
    expect(UseSeatMappingStore.getState().error).toBe('Seat map data missing');
  });

  it('clears error on successful set', () => {
    UseSeatMappingStore.setState({ error: 'old error' });
    UseSeatMappingStore.getState().setSeatMapData({ data: { seatmaps: [] } });
    expect(UseSeatMappingStore.getState().error).toBeNull();
  });
});

// ── setSelectedSeat ───────────────────────────────────────────────────────────

describe('setSelectedSeat', () => {
  it('adds new seat for passenger with no existing seats', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    const seat = UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f1');
    expect(seat?.seatData[0].seatnumber).toBe('12A');
  });

  it('replaces existing seat for same flight', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '14B'));
    const seat = UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f1');
    expect(seat?.seatData[0].seatnumber).toBe('14B');
  });

  it('adds seat for different flight without removing existing', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f2', '5B'));
    expect(UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f1')).not.toBeNull();
    expect(UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f2')).not.toBeNull();
  });
});

// ── removeSelectedSeat ────────────────────────────────────────────────────────

describe('removeSelectedSeat', () => {
  it('removes seat for specific flight', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    UseSeatMappingStore.getState().removeSelectedSeat('PAX-1', 'f1');
    expect(UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f1')).toBeNull();
  });

  it('removes passenger entry when no flights remain', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    UseSeatMappingStore.getState().removeSelectedSeat('PAX-1', 'f1');
    expect(UseSeatMappingStore.getState().SelectedSeats['PAX-1']).toBeUndefined();
  });

  it('does nothing when passenger has no seats', () => {
    expect(() => UseSeatMappingStore.getState().removeSelectedSeat('PAX-99', 'f1')).not.toThrow();
  });

  it('keeps other flights when removing one', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f2', '5B'));
    UseSeatMappingStore.getState().removeSelectedSeat('PAX-1', 'f1');
    expect(UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f2')).not.toBeNull();
  });
});

// ── removeSelectedSeatByFlight ────────────────────────────────────────────────

describe('removeSelectedSeatByFlight', () => {
  it('removes all passengers seats for a given flight', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A', 'PAX-1'));
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '13B', 'PAX-2'));
    UseSeatMappingStore.getState().removeSelectedSeatByFlight('f1');
    expect(UseSeatMappingStore.getState().SelectedSeats['PAX-1']).toBeUndefined();
    expect(UseSeatMappingStore.getState().SelectedSeats['PAX-2']).toBeUndefined();
  });

  it('keeps seats for other flights', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f2', '5B'));
    UseSeatMappingStore.getState().removeSelectedSeatByFlight('f1');
    expect(UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f2')).not.toBeNull();
  });
});

// ── getSelectedSeatByPassenger ────────────────────────────────────────────────

describe('getSelectedSeatByPassenger', () => {
  it('returns null when passenger has no seats', () => {
    expect(UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f1')).toBeNull();
  });

  it('returns null when flight not found for passenger', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    expect(UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f99')).toBeNull();
  });

  it('returns seat data for correct passenger and flight', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    const result = UseSeatMappingStore.getState().getSelectedSeatByPassenger('PAX-1', 'f1');
    expect(result).not.toBeNull();
    expect(result.FlightId).toBe('f1');
  });
});

// ── getSelectedSeatsByFlight ──────────────────────────────────────────────────

describe('getSelectedSeatsByFlight', () => {
  it('returns empty object when no seats selected', () => {
    expect(UseSeatMappingStore.getState().getSelectedSeatsByFlight('f1')).toEqual({});
  });

  it('returns seat map keyed by passengerId for given flight', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    const result = UseSeatMappingStore.getState().getSelectedSeatsByFlight('f1');
    expect(result['PAX-1'].seatNumber).toBe('12A');
  });

  it('excludes seats from other flights', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f2', '5B'));
    const result = UseSeatMappingStore.getState().getSelectedSeatsByFlight('f1');
    expect(Object.keys(result)).toHaveLength(0);
  });
});

// ── UpdatedSelectedSeat actions ───────────────────────────────────────────────

describe('setUpdatedSelectedSeat', () => {
  it('adds new updated seat for passenger', () => {
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f1', '14B'));
    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat['PAX-1']).toBeDefined();
  });

  it('replaces existing updated seat for same flight', () => {
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f1', '14B'));
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f1', '15C'));
    const details = UseSeatMappingStore.getState().UpdatedSelectedSeat['PAX-1'].SelectionDetails;
    expect(details).toHaveLength(1);
    expect(details[0].seatData[0].seatnumber).toBe('15C');
  });

  it('adds new flight selection without removing existing', () => {
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f1', '14B'));
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f2', '5B'));
    const details = UseSeatMappingStore.getState().UpdatedSelectedSeat['PAX-1'].SelectionDetails;
    expect(details).toHaveLength(2);
  });
});

describe('removeUpdatedSelectedSeat', () => {
  it('removes updated seat for specific flight', () => {
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f1', '14B'));
    UseSeatMappingStore.getState().removeUpdatedSelectedSeat('PAX-1', 'f1');
    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat['PAX-1']).toBeUndefined();
  });

  it('does nothing when passenger has no updated seats', () => {
    expect(() => UseSeatMappingStore.getState().removeUpdatedSelectedSeat('PAX-99', 'f1')).not.toThrow();
  });

  it('keeps other flights when removing one', () => {
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f1', '14B'));
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f2', '5B'));
    UseSeatMappingStore.getState().removeUpdatedSelectedSeat('PAX-1', 'f1');
    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat['PAX-1']).toBeDefined();
  });
});

describe('clearUpdatedSelectedSeats', () => {
  it('clears all updated seats', () => {
    UseSeatMappingStore.getState().setUpdatedSelectedSeat(makeSelection('f1', '14B'));
    UseSeatMappingStore.getState().clearUpdatedSelectedSeats();
    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat).toEqual({});
  });
});

// ── resetSeatMappingStore ─────────────────────────────────────────────────────

describe('resetSeatMappingStore', () => {
  it('resets SeatMappingData, SelectedSeats, and UpdatedSelectedSeat', () => {
    UseSeatMappingStore.getState().setSelectedSeat(makeSelection('f1', '12A'));
    UseSeatMappingStore.getState().resetSeatMappingStore();
    const state = UseSeatMappingStore.getState();
    expect(state.SeatMappingData).toBeNull();
    expect(state.SelectedSeats).toEqual({});
    expect(state.UpdatedSelectedSeat).toEqual({});
  });
});

// ── setLoading / setError / setSelectedFlightSegment ─────────────────────────

describe('setLoading', () => {
  it('sets loading to true', () => {
    UseSeatMappingStore.getState().setLoading(true);
    expect(UseSeatMappingStore.getState().loading).toBe(true);
  });

  it('sets loading to false', () => {
    UseSeatMappingStore.getState().setLoading(false);
    expect(UseSeatMappingStore.getState().loading).toBe(false);
  });
});

describe('setError', () => {
  it('sets error message and loading to false', () => {
    UseSeatMappingStore.getState().setError('something went wrong');
    expect(UseSeatMappingStore.getState().error).toBe('something went wrong');
    expect(UseSeatMappingStore.getState().loading).toBe(false);
  });
});

describe('setSelectedFlightSegment', () => {
  it('updates selectedFlightLeg', () => {
    UseSeatMappingStore.getState().setSelectedFlightSegment(3);
    expect(UseSeatMappingStore.getState().selectedFlightLeg).toBe(3);
  });
});
