jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore',
  () => ({ UseSeatMappingStore: { getState: jest.fn() } })
);

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils',
  () => ({ checkPassengerHasConfirmedSeat: jest.fn(() => false) })
);

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion',
  () => ({ getNextPax: jest.fn(() => null) })
);

import {
  checkSeatAvailabilityForPassenger,
  getPassengerInitials,
  getSeatText,
  handleSeatClick,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleSeatSelection';

const getSeatMappingState = () =>
  jest.requireMock(
    '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
  ).UseSeatMappingStore.getState as jest.Mock;

const getCheckConfirmed = () =>
  jest.requireMock(
    '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils'
  ).checkPassengerHasConfirmedSeat as jest.Mock;

const getNextPax = () =>
  jest.requireMock(
    '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion'
  ).getNextPax as jest.Mock;

const passengers = [
  { id: 'PAX-1', firstName: 'John', lastName: 'Doe', passengertype: 'ADT', title: 'Mr' },
  { id: 'PAX-2', firstName: 'Jane', lastName: 'Smith', passengertype: 'ADT', title: 'Ms' },
];

const currentFlight = { id: 'f1', departure: 'LHR', arrival: 'CDG' } as any;

const makeSeat = (seatNumber: string, travelerId = 'PAX-1') => ({
  seatNumber,
  cabin: 'eco',
  coordinates: { x: 1, y: 0 },
  travelers: [{ id: travelerId, seatAvailabilityStatus: 'available', seatCharacteristicsCodes: [], prices: null }],
});

describe('checkSeatAvailabilityForPassenger', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns available true when no other passenger has the seat', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ 'PAX-1': { seatNumber: '12A' } })),
    });
    expect(checkSeatAvailabilityForPassenger('12A', 'f1', 'PAX-1').available).toBe(true);
  });

  it('returns available false with occupiedBy when another passenger has the seat', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ 'PAX-2': { seatNumber: '12A' } })),
    });
    const result = checkSeatAvailabilityForPassenger('12A', 'f1', 'PAX-1');
    expect(result.available).toBe(false);
    expect(result.occupiedBy).toBe('PAX-2');
  });

  it('returns available true when seat is taken by current passenger', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({ 'PAX-1': { seatNumber: '12A' } })),
    });
    expect(checkSeatAvailabilityForPassenger('12A', 'f1', 'PAX-1').available).toBe(true);
  });

  it('returns available true when no seats selected for flight', () => {
    getSeatMappingState().mockReturnValue({
      getSelectedSeatsByFlight: jest.fn(() => ({})),
    });
    expect(checkSeatAvailabilityForPassenger('12A', 'f1', 'PAX-1').available).toBe(true);
  });
});

describe('getPassengerInitials', () => {
  it('returns correct initials for first passenger', () => {
    expect(getPassengerInitials('PAX-1', passengers)).toBe('JD');
  });

  it('returns correct initials for second passenger', () => {
    expect(getPassengerInitials('PAX-2', passengers)).toBe('JS');
  });
});

describe('getSeatText', () => {
  it('returns passenger initials when selectedpassenger is set', () => {
    expect(getSeatText('PAX-1', passengers, false, '$')).toBe('JD');
  });

  it('returns currency symbol when no passenger and shouldShowCurrency is true', () => {
    expect(getSeatText('', passengers, true, '€')).toBe('€');
  });

  it('returns empty string when no passenger and shouldShowCurrency is false', () => {
    expect(getSeatText('', passengers, false, '$')).toBe('');
  });
});

describe('handleSeatClick', () => {
  const removeSelectedSeat = jest.fn();
  const setSelectedSeat = jest.fn();
  const setUpdatedSelectedSeat = jest.fn();
  const getSelectedSeatByPassenger = jest.fn();

  const baseSeatMappingState = () => ({
    removeSelectedSeat,
    setSelectedSeat,
    setUpdatedSelectedSeat,
    getSelectedSeatByPassenger,
    UpdatedSelectedSeat: {},
    SelectedSeats: {},
  });

  beforeEach(() => {
    jest.clearAllMocks();
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getSelectedSeatByPassenger.mockReturnValue(null);
    getCheckConfirmed().mockReturnValue(false);
  });

  it('returns false when traveler not found for passenger', () => {
    const seats = [makeSeat('12A', 'PAX-99')];
    const result = handleSeatClick(seats, '12A', currentFlight, 'PAX-1', passengers, []);
    expect(result).toBe(false);
  });

  it('removes seat and returns false when seat is already selected', () => {
    getSelectedSeatByPassenger.mockReturnValue({ seatData: [{ seatnumber: '12A' }] });
    const seats = [makeSeat('12A', 'PAX-1')];
    const result = handleSeatClick(seats, '12A', currentFlight, 'PAX-1', passengers, []);
    expect(removeSelectedSeat).toHaveBeenCalledWith('PAX-1', 'f1');
    expect(result).toBe(false);
  });

  it('calls setSelectedSeat when seat is not currently selected', () => {
    getSelectedSeatByPassenger.mockReturnValue(null);
    const seats = [makeSeat('12A', 'PAX-1')];
    handleSeatClick(seats, '12A', currentFlight, 'PAX-1', passengers, []);
    expect(setSelectedSeat).toHaveBeenCalled();
  });

  it('calls setUpdatedSelectedSeat when passenger has confirmed seat', () => {
    getCheckConfirmed().mockReturnValue(true);
    getSelectedSeatByPassenger.mockReturnValue(null);
    const seats = [makeSeat('12A', 'PAX-1')];
    handleSeatClick(seats, '12A', currentFlight, 'PAX-1', passengers, []);
    expect(setUpdatedSelectedSeat).toHaveBeenCalled();
  });

  it('uses nextPax when seat is suggested and multiple passengers', () => {
    getNextPax().mockReturnValue({ id: 'PAX-2' });
    const seats = [{ ...makeSeat('12A'), travelers: [{ id: 'PAX-2', seatAvailabilityStatus: 'available', seatCharacteristicsCodes: [], prices: null }] }];
    handleSeatClick(seats, '12A', currentFlight, 'PAX-1', passengers, ['12A']);
    expect(setSelectedSeat).toHaveBeenCalledWith(
      expect.objectContaining({ selectedPassenger: 'PAX-2' })
    );
  });

  it('keeps selectedpassenger when seat is suggested but getNextPax returns null (covers L27 if-branch)', () => {
    // getNextPax returns null — targetPassengerId stays as selectedpassenger
    getNextPax().mockReturnValue(null);
    const seats = [makeSeat('12A', 'PAX-1')];
    handleSeatClick(seats, '12A', currentFlight, 'PAX-1', passengers, ['12A']);
    // setSelectedSeat should be called with PAX-1 (original selectedpassenger)
    expect(setSelectedSeat).toHaveBeenCalledWith(
      expect.objectContaining({ selectedPassenger: 'PAX-1' })
    );
  });

  it('returns true when all passengers already have seats after selection', () => {
    // getSelectedSeatByPassenger returns a seat for every passenger — hits the else branch at L72
    getSelectedSeatByPassenger.mockReturnValue({ seatData: [{ seatnumber: '12A' }] });
    // First call (passengerseat check) returns different seat so isCurrentSeatSelected=false
    getSelectedSeatByPassenger
      .mockReturnValueOnce(null)          // passengerseat check — not currently selected
      .mockReturnValue({ seatData: [] }); // remaining passengers check — all have seats
    const seats = [makeSeat('12A', 'PAX-1')];
    const result = handleSeatClick(seats, '12A', currentFlight, 'PAX-1', passengers, []);
    expect(result).toBe(true);
  });
});
