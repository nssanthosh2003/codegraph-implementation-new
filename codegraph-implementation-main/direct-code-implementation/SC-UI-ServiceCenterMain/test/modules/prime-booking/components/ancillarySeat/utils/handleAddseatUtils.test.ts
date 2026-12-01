jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore',
  () => ({ UseSeatMappingStore: { getState: jest.fn() } })
);

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: { getState: jest.fn() },
}));

jest.mock('@/shared/services/addSeat', () => ({
  AddSeat: { addSeat: jest.fn() },
}));

import { HandleAddSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleAddseatUtils';

const getSeatMappingState = () =>
  jest.requireMock(
    '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
  ).UseSeatMappingStore.getState as jest.Mock;

const getGlobalState = () =>
  jest.requireMock('@/common/store/store/globalStore').useGlobalStore.getState as jest.Mock;

const getAddSeat = () =>
  jest.requireMock('@/shared/services/addSeat').AddSeat.addSeat as jest.Mock;

const baseSelectedSeats = {
  'PAX-1': {
    SelectionDetails: [
      { FlightId: 'f1', seatData: [{ seatnumber: '12A', traveler: [{ id: 'PAX-1' }] }] },
    ],
  },
};

const baseGlobalState = (overrides = {}) => ({
  checkoutId: 'co-1',
  setConfirmedSeats: jest.fn(),
  getConfirmedSeatsByFlightId: jest.fn(() => []),
  ConfirmedSeats: { Seat: [] },
  ...overrides,
});

const baseSeatMappingState = (overrides = {}) => ({
  SelectedSeats: baseSelectedSeats,
  getSelectedSeatByPassenger: jest.fn(() => ({
    seatData: [{ traveler: [{ prices: [{ total: 50 }] }] }],
  })),
  ...overrides,
});

describe('HandleAddSeat', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls setIsLoading(false) and returns early when no flights to process (all already confirmed)', async () => {
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(
      baseGlobalState({
        ConfirmedSeats: { Seat: [[{ flightID: 'f1', seatID: 's1', seat: [] }]] },
        getConfirmedSeatsByFlightId: jest.fn(() => [{ seatNumber: '12A' }]),
      })
    );
    const setIsLoading = jest.fn();
    await HandleAddSeat(setIsLoading);
    expect(getAddSeat()).not.toHaveBeenCalled();
    expect(setIsLoading).toHaveBeenCalledWith(false);
  });

  it('calls AddSeat.addSeat and setConfirmedSeats when flights need processing', async () => {
    const setConfirmedSeats = jest.fn();
    const appendConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState({ 
      setConfirmedSeats,
      appendConfirmedSeat,
      sortConfirmedSeats
    }));
    getAddSeat().mockResolvedValue({
      data: [
        {
          id: 'seat-1',
          flightId: 'f1',
          seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }],
        },
      ],
    });

    const setIsLoading = jest.fn();
    await HandleAddSeat(setIsLoading);

    expect(getAddSeat()).toHaveBeenCalledWith(
      expect.objectContaining({ checkoutId: 'co-1' })
    );
    expect(appendConfirmedSeat).toHaveBeenCalled();
    expect(sortConfirmedSeats).toHaveBeenCalled();
    expect(setIsLoading).toHaveBeenCalledWith(false);
  });

  it('maps price from getSelectedSeatByPassenger into confirmed seats', async () => {
    const appendConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState({ 
      appendConfirmedSeat,
      sortConfirmedSeats
    }));
    getAddSeat().mockResolvedValue({
      data: [
        {
          id: 'seat-1',
          flightId: 'f1',
          seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }],
        },
      ],
    });

    await HandleAddSeat();

    expect(appendConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        seat: expect.arrayContaining([
          expect.objectContaining({
            price: 50
          })
        ])
      })
    );
  });

  it('returns early when SelectedSeats is empty', async () => {
    getSeatMappingState().mockReturnValue(baseSeatMappingState({ SelectedSeats: {} }));
    getGlobalState().mockReturnValue(baseGlobalState());
    const setIsLoading = jest.fn();
    await HandleAddSeat(setIsLoading);
    expect(getAddSeat()).not.toHaveBeenCalled();
    expect(setIsLoading).toHaveBeenCalledWith(false);
  });

  it('calls setIsLoading(false) in finally even when addSeat throws', async () => {
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState());
    getAddSeat().mockRejectedValue(new Error('network error'));
    
    const setIsLoading = jest.fn();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    // The function should catch errors and not re-throw them
    await HandleAddSeat(setIsLoading);
    
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
    consoleSpy.mockRestore();
  });

  it('works without setIsLoading optional param', async () => {
    getSeatMappingState().mockReturnValue(baseSeatMappingState({ SelectedSeats: {} }));
    getGlobalState().mockReturnValue(baseGlobalState());
    await expect(HandleAddSeat()).resolves.toBeUndefined();
  });

  it('processes all flights when ConfirmedSeats is empty', async () => {
    const setConfirmedSeats = jest.fn();
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(
      baseGlobalState({ setConfirmedSeats, ConfirmedSeats: { Seat: [] } })
    );
    getAddSeat().mockResolvedValue({
      data: [
        {
          id: 'seat-1',
          flightId: 'f1',
          seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }],
        },
      ],
    });
    await HandleAddSeat();
    expect(getAddSeat()).toHaveBeenCalled();
  });

  it('processes all flights when ConfirmedSeats.Seat is null', async () => {
    const setConfirmedSeats = jest.fn();
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(
      baseGlobalState({ setConfirmedSeats, ConfirmedSeats: null })
    );
    getAddSeat().mockResolvedValue({
      data: [
        {
          id: 'seat-1',
          flightId: 'f1',
          seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }],
        },
      ],
    });
    await HandleAddSeat();
    expect(getAddSeat()).toHaveBeenCalled();
  });

  it('adds flight to flightsToProcess when ConfirmedSeats exist but not for that flight', async () => {
    const setConfirmedSeats = jest.fn();
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    // ConfirmedSeats has seats for f99 but not f1 — so f1 should be processed
    getGlobalState().mockReturnValue(
      baseGlobalState({
        setConfirmedSeats,
        ConfirmedSeats: { Seat: [[{ flightID: 'f99', seatID: 's0', seat: [] }]] },
        getConfirmedSeatsByFlightId: jest.fn(() => []),
      })
    );
    getAddSeat().mockResolvedValue({
      data: [{ id: 'seat-1', flightId: 'f1', seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] }],
    });
    await HandleAddSeat();
    expect(getAddSeat()).toHaveBeenCalled();
  });

  it('excludes seats for flights not in flightsToProcess (covers false branch of flightsToProcess.has)', async () => {
    // PAX-1 has f1 (confirmed, skip) and f2 (not confirmed, process)
    // Only f2 should be in traveller payload — f1 selection is excluded
    const setConfirmedSeats = jest.fn();
    getSeatMappingState().mockReturnValue(
      baseSeatMappingState({
        SelectedSeats: {
          'PAX-1': {
            SelectionDetails: [
              { FlightId: 'f1', seatData: [{ seatnumber: '12A', traveler: [{ id: 'PAX-1' }] }] },
              { FlightId: 'f2', seatData: [{ seatnumber: '5B', traveler: [{ id: 'PAX-1' }] }] },
            ],
          },
        },
      })
    );
    getGlobalState().mockReturnValue(
      baseGlobalState({
        setConfirmedSeats,
        ConfirmedSeats: { Seat: [[{ flightID: 'f1', seatID: 's1', seat: [] }]] },
        // f1 already confirmed, f2 not confirmed
        getConfirmedSeatsByFlightId: jest.fn((id: string) => id === 'f1' ? [{ seatNumber: '12A' }] : []),
      })
    );
    getAddSeat().mockResolvedValue({
      data: [{ id: 'seat-2', flightId: 'f2', seat: [{ seatNumber: '5B', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] }],
    });
    await HandleAddSeat();
    const callArg = getAddSeat().mock.calls[0][0];
    // Only f2 seat should be in the payload
    expect(callArg.traveller[0].seat[0].flightId).toBe('f2');
    expect(callArg.traveller[0].seat).toHaveLength(1);
  });

  it('returns early when no valid seat selections to process (line 88 coverage)', async () => {
    // Setup scenario where flights need processing but passengers have no seat data 
    const setIsLoading = jest.fn();
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    
    getSeatMappingState().mockReturnValue(
      baseSeatMappingState({
        SelectedSeats: {
          'PAX-1': {
            SelectionDetails: [
              { FlightId: 'f1', seatData: undefined }, // No seatData
            ],
          },
          'PAX-2': {
            SelectionDetails: [
              { FlightId: 'f1', seatData: [] }, // Empty seatData array
            ],
          },
        },
      })
    );
    getGlobalState().mockReturnValue(
      baseGlobalState({
        ConfirmedSeats: { Seat: [] }, // No confirmed seats, so f1 needs processing
        getConfirmedSeatsByFlightId: jest.fn(() => []), // No confirmed seats for f1
      })
    );

    await HandleAddSeat(setIsLoading);

    expect(consoleSpy).toHaveBeenCalledWith('No valid seat selections to process');
    expect(getAddSeat()).not.toHaveBeenCalled();
    expect(setIsLoading).toHaveBeenCalledWith(false);
    
    consoleSpy.mockRestore();
  });

  it('covers hasActualSeatData filtering logic (lines 117-121 coverage)', async () => {
    // Test the filteredResponseData logic that checks for actual seat data
    const appendConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(
      baseGlobalState({
        appendConfirmedSeat,
        sortConfirmedSeats,
        // Mock confirmed seats with actual seat data for f1, should filter out
        getConfirmedSeatsByFlightId: jest.fn((flightId: string) => 
          flightId === 'f1' ? [{ seat: [{ seatNumber: '12A' }] }] : []
        )
      })
    );
    
    // Return data for both f1 (should be filtered out) and f2 (should be processed)
    getAddSeat().mockResolvedValue({
      data: [
        { 
          id: 'seat-1', 
          flightId: 'f1', 
          seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] 
        },
        { 
          id: 'seat-2', 
          flightId: 'f2', 
          seat: [{ seatNumber: '5B', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] 
        },
      ],
    });

    await HandleAddSeat();

    // Should only process f2 since f1 has actual seat data already
    expect(appendConfirmedSeat).toHaveBeenCalledTimes(1);
    expect(appendConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({ flightID: 'f2' })
    );
  });

  it('calls SetAddSeatDisable in finally block (line 143 coverage)', async () => {
    const SetAddSeatDisable = jest.fn();
    const setIsLoading = jest.fn();
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState());
    getAddSeat().mockResolvedValue({
      data: [
        { id: 'seat-1', flightId: 'f1', seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] }
      ],
    });

    await HandleAddSeat(setIsLoading, SetAddSeatDisable);

    expect(SetAddSeatDisable).toHaveBeenCalledWith(true);
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
  });

  it('calls SetAddSeatDisable even when API throws error', async () => {
    const SetAddSeatDisable = jest.fn();
    const setIsLoading = jest.fn();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState());
    getAddSeat().mockRejectedValue(new Error('API Error'));

    await HandleAddSeat(setIsLoading, SetAddSeatDisable);

    expect(SetAddSeatDisable).toHaveBeenCalledWith(true);
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
    
    consoleSpy.mockRestore();
  });

  it('handles error scenarios with setApiError and setShowToaster', async () => {
    const setApiError = jest.fn();
    const setShowToaster = jest.fn();
    const setIsLoading = jest.fn();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState());
    getAddSeat().mockRejectedValue(new Error('Network Error'));

    await HandleAddSeat(setIsLoading, undefined, setApiError, setShowToaster);

    expect(setApiError).toHaveBeenCalledWith('Network Error');
    expect(setShowToaster).toHaveBeenCalledWith(true);
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
    
    consoleSpy.mockRestore();
  });

  it('handles non-Error exceptions in catch block', async () => {
    const setApiError = jest.fn();
    const setShowToaster = jest.fn();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState());
    getAddSeat().mockRejectedValue('String error');

    await HandleAddSeat(undefined, undefined, setApiError, setShowToaster);

    expect(setApiError).toHaveBeenCalledWith('Failed to add seat selection. Please try again.');
    expect(setShowToaster).toHaveBeenCalledWith(true);
    
    consoleSpy.mockRestore();
  });

  // TODO: Fix mocking issues for these edge case tests
  it.skip('processes flights with noSelection=true and empty seat array (lines 39,49 coverage)', async () => {
    const appendConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(
      baseGlobalState({
        appendConfirmedSeat,
        sortConfirmedSeats,
        ConfirmedSeats: { Seat: [] },
        getConfirmedSeatsByFlightId: jest.fn(() => [{ noSelection: true, seat: [] }]), // noSelection=true, empty seats
      })
    );
    getAddSeat().mockResolvedValue({
      data: [{ id: 'seat-1', flightId: 'f1', seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] }],
    });

    await HandleAddSeat();

    expect(appendConfirmedSeat).toHaveBeenCalled();
    expect(sortConfirmedSeats).toHaveBeenCalled();
  });

  it.skip('processes flights with noSelection=false and empty seat array (lines 43,49 coverage)', async () => {
    const appendConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(
      baseGlobalState({
        appendConfirmedSeat,
        sortConfirmedSeats,
        ConfirmedSeats: { Seat: [] },
        getConfirmedSeatsByFlightId: jest.fn(() => [{ noSelection: false, seat: [] }]), // noSelection=false, empty seats
      })
    );
    getAddSeat().mockResolvedValue({
      data: [{ id: 'seat-1', flightId: 'f1', seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] }],
    });

    await HandleAddSeat();

    expect(appendConfirmedSeat).toHaveBeenCalled();
    expect(sortConfirmedSeats).toHaveBeenCalled();
  });

  it('handles when SetAddSeatDisable is undefined in finally block (line 143 edge case)', async () => {
    const setIsLoading = jest.fn();
    
    getSeatMappingState().mockReturnValue(baseSeatMappingState());
    getGlobalState().mockReturnValue(baseGlobalState());
    getAddSeat().mockResolvedValue({
      data: [{ id: 'seat-1', flightId: 'f1', seat: [{ seatNumber: '12A', travelerId: 'PAX-1', seatCharacteristics: [], isExempted: false, isChargeable: true }] }],
    });

    // Call without SetAddSeatDisable parameter (undefined)
    await HandleAddSeat(setIsLoading);

    expect(setIsLoading).toHaveBeenCalledWith(false);
    // Should not throw error even though SetAddSeatDisable is undefined
  });
});
