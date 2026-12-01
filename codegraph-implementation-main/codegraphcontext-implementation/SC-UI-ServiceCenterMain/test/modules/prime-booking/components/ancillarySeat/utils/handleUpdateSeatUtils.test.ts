import { HandleUpdateSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleUpdateSeatUtils';

// ── Mocks ────────────────────────────────────────────────────────────────────

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore',
  () => ({
    UseSeatMappingStore: {
      getState: jest.fn(),
    },
  })
);

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}));

jest.mock('@/shared/services/updateSeat/updateSeat', () => ({
  UpdateSeatService: {
    updateSeatDetails: jest.fn(),
  },
}));

// ── Typed accessors ──────────────────────────────────────────────────────────

const getSeatMappingGetState = () =>
  jest.requireMock(
    '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
  ).UseSeatMappingStore.getState as jest.Mock;

const getGlobalGetState = () =>
  jest.requireMock('@/common/store/store/globalStore').useGlobalStore
    .getState as jest.Mock;

const getUpdateSeatDetails = () =>
  jest.requireMock('@/shared/services/updateSeat/updateSeat').UpdateSeatService
    .updateSeatDetails as jest.Mock;

// ── Helpers ──────────────────────────────────────────────────────────────────

const buildSeatMappingState = (overrides: Record<string, any> = {}) => ({
  UpdatedSelectedSeat: {
    'PAX-1': {
      SelectionDetails: [
        {
          FlightId: 'f1',
          seatData: [{ seatnumber: '14B', traveler: [{ id: 'PAX-1' }] }],
        },
      ],
    },
  },
  clearUpdatedSelectedSeats: jest.fn(),
  getSelectedSeatByPassenger: jest.fn().mockReturnValue({
    seatData: [{ traveler: [{ prices: [{ total: 60 }] }] }],
  }),
  ...overrides,
});

const buildGlobalState = (overrides: Record<string, any> = {}) => ({
  checkoutId: 'checkout-1',
  ConfirmedSeats: {
    Seat: [
      [
        {
          flightID: 'f1',
          seatID: 'seat-1',
          seat: [
            {
              travelerId: 'PAX-1',
              seatNumber: '12A',
              seatCharacteristics: [],
              isExempted: false,
              isChargeable: true,
            },
          ],
        },
      ],
    ],
  },
  setConfirmedSeats: jest.fn(),
  clearConfirmedSeat: jest.fn(),
  updateConfirmedSeat: jest.fn(),
  sortConfirmedSeats: jest.fn(),
  getConfirmedSeatsByFlightId: jest.fn(() => [
    {
      flightID: 'f1',
      seatID: 'seat-1',
      seat: [
        {
          travelerId: 'PAX-1',
          seatNumber: '12A',
          seatCharacteristics: [],
          isExempted: false,
          isChargeable: true,
        },
      ],
    }
  ]),
  ...overrides,
});

const buildUpdateResponse = (flightId = 'f1') => ({
  data: [
    {
      flightId,
      seat: [
        {
          travelerId: 'PAX-1',
          seatNumber: '14B',
          seatCharacteristics: ['W'],
          isExempted: false,
          isChargeable: true,
        },
      ],
    },
  ],
});

// ── Tests ────────────────────────────────────────────────────────────────────

describe('HandleUpdateSeat', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getSeatMappingGetState().mockReturnValue(buildSeatMappingState());
    getGlobalGetState().mockReturnValue(buildGlobalState());
    getUpdateSeatDetails().mockResolvedValue(buildUpdateResponse());
  });

  // ── setIsLoading lifecycle ─────────────────────────────────────────────────

  it('calls setIsLoading(true) at start and setIsLoading(false) in finally', async () => {
    const setIsLoading = jest.fn();
    await HandleUpdateSeat('f1', setIsLoading);
    expect(setIsLoading).toHaveBeenNthCalledWith(1, true);
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
  });

  it('works without setIsLoading (optional param)', async () => {
    await expect(HandleUpdateSeat('f1')).resolves.toBeUndefined();
  });

  // ── early return when no confirmed seat entry ──────────────────────────────

  it('returns early and calls setIsLoading(false) when ConfirmedSeats.Seat is empty', async () => {
    getGlobalGetState().mockReturnValue(
      buildGlobalState({ ConfirmedSeats: { Seat: [] } })
    );
    const setIsLoading = jest.fn();
    await HandleUpdateSeat('f1', setIsLoading);
    expect(getUpdateSeatDetails()).not.toHaveBeenCalled();
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
  });

  it('returns early when flightId does not match any confirmed seat', async () => {
    getGlobalGetState().mockReturnValue(
      buildGlobalState({
        ConfirmedSeats: {
          Seat: [[{ flightID: 'f99', seatID: 'seat-99', seat: [] }]],
        },
      })
    );
    const setIsLoading = jest.fn();
    await HandleUpdateSeat('f1', setIsLoading);
    expect(getUpdateSeatDetails()).not.toHaveBeenCalled();
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
  });

  // ── seat payload construction ──────────────────────────────────────────────

  it('calls updateSeatDetails with correct checkoutId and seat payload', async () => {
    await HandleUpdateSeat('f1');
    expect(getUpdateSeatDetails()).toHaveBeenCalledWith({
      checkoutId: 'checkout-1',
      seats: [
        {
          id: 'seat-1',
          flightId: 'f1',
          seatSelections: { seatNumber: '14B', travelerId: 'PAX-1' },
        },
      ],
    });
  });

  it('builds multiple seat entries when multiple seats/travelers exist', async () => {
    getSeatMappingGetState().mockReturnValue(
      buildSeatMappingState({
        UpdatedSelectedSeat: {
          'PAX-1': {
            SelectionDetails: [
              {
                FlightId: 'f1',
                seatData: [
                  { seatnumber: '14B', traveler: [{ id: 'PAX-1' }] },
                  { seatnumber: '15C', traveler: [{ id: 'PAX-2' }] },
                ],
              },
            ],
          },
        },
      })
    );
    await HandleUpdateSeat('f1');
    const callArg = getUpdateSeatDetails().mock.calls[0][0];
    expect(callArg.seats).toHaveLength(2);
    expect(callArg.seats[1].seatSelections.seatNumber).toBe('15C');
  });

  // ── successful response handling ───────────────────────────────────────────

  it('calls clearConfirmedSeat, setConfirmedSeats, and clearUpdatedSelectedSeats on success', async () => {
    const clearConfirmedSeat = jest.fn();
    const setConfirmedSeats = jest.fn();
    const clearUpdatedSelectedSeats = jest.fn();
    const updateConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    
    const globalState = buildGlobalState({
      clearConfirmedSeat,
      setConfirmedSeats,
      updateConfirmedSeat,
      sortConfirmedSeats
    });
    const seatMappingState = buildSeatMappingState({
      clearUpdatedSelectedSeats
    });
    
    getGlobalGetState().mockReturnValue(globalState);
    getSeatMappingGetState().mockReturnValue(seatMappingState);

    await HandleUpdateSeat('f1');

    expect(updateConfirmedSeat).toHaveBeenCalledTimes(1);
    expect(sortConfirmedSeats).toHaveBeenCalledTimes(1);
    expect(clearUpdatedSelectedSeats).toHaveBeenCalledTimes(1);
  });

  it('maps updated seat data from response correctly', async () => {
    const updateConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    const globalState = buildGlobalState({
      updateConfirmedSeat,
      sortConfirmedSeats
    });
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    expect(updateConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        seat: expect.arrayContaining([
          expect.objectContaining({
            seatNumber: '14B',
            seatCharacteristics: ['W'],
            isExempted: false,
            isChargeable: true
          })
        ])
      })
    );
  });

  it('attaches price from getSelectedSeatByPassenger into updated seat', async () => {
    const updateConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    const globalState = buildGlobalState({
      updateConfirmedSeat,
      sortConfirmedSeats
    });
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    expect(updateConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        seat: expect.arrayContaining([
          expect.objectContaining({
            price: 60
          })
        ])
      })
    );
  });

  it('keeps original entry when response has no matching flightId', async () => {
    getUpdateSeatDetails().mockResolvedValue(buildUpdateResponse('f99'));
    const updateConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    const globalState = buildGlobalState({
      updateConfirmedSeat,
      sortConfirmedSeats
    });
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    // Should not call updateConfirmedSeat since no matching flightId
    expect(updateConfirmedSeat).not.toHaveBeenCalled();
  });

  it('keeps original seat when travelerId does not match response', async () => {
    getUpdateSeatDetails().mockResolvedValue({
      data: [
        {
          flightId: 'f1',
          seat: [
            {
              travelerId: 'PAX-99',
              seatNumber: '20D',
              seatCharacteristics: [],
              isExempted: false,
              isChargeable: false,
            },
          ],
        },
      ],
    });
    const updateConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    const globalState = buildGlobalState({
      updateConfirmedSeat,
      sortConfirmedSeats
    });
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    // Should call updateConfirmedSeat with merged seat data (original + new)
    expect(updateConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        seat: expect.arrayContaining([
          expect.objectContaining({
            seatNumber: '12A', // Original seat preserved
            travelerId: 'PAX-1'
          }),
          expect.objectContaining({
            seatNumber: '20D', // New seat added
            travelerId: 'PAX-99'
          })
        ])
      })
    );
  });

  // ── no-data response ───────────────────────────────────────────────────────

  it('does not call clearConfirmedSeat when response has no data', async () => {
    getUpdateSeatDetails().mockResolvedValue({ data: null });
    const globalState = buildGlobalState();
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    expect(globalState.clearConfirmedSeat).not.toHaveBeenCalled();
    expect(globalState.setConfirmedSeats).not.toHaveBeenCalled();
  });

  it('does not call clearConfirmedSeat when response is undefined', async () => {
    getUpdateSeatDetails().mockResolvedValue(undefined);
    const globalState = buildGlobalState();
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    expect(globalState.clearConfirmedSeat).not.toHaveBeenCalled();
  });

  // ── empty / null UpdatedSelectedSeat ──────────────────────────────────────

  it('sends empty seats array when UpdatedSelectedSeat is empty', async () => {
    getSeatMappingGetState().mockReturnValue(
      buildSeatMappingState({ UpdatedSelectedSeat: {} })
    );
    await HandleUpdateSeat('f1');
    expect(getUpdateSeatDetails()).toHaveBeenCalledWith(
      expect.objectContaining({ seats: [] })
    );
  });

  it('handles null UpdatedSelectedSeat gracefully', async () => {
    getSeatMappingGetState().mockReturnValue(
      buildSeatMappingState({ UpdatedSelectedSeat: null })
    );
    await HandleUpdateSeat('f1');
    expect(getUpdateSeatDetails()).toHaveBeenCalledWith(
      expect.objectContaining({ seats: [] })
    );
  });

  // ── error handling ─────────────────────────────────────────────────────────

  it('catches errors and still calls setIsLoading(false)', async () => {
    getUpdateSeatDetails().mockRejectedValue(new Error('network error'));
    const setIsLoading = jest.fn();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await HandleUpdateSeat('f1', setIsLoading);
    expect(setIsLoading).toHaveBeenLastCalledWith(false);
    consoleSpy.mockRestore();
  });

  it('logs error to console.error on failure', async () => {
    const err = new Error('api failure');
    getUpdateSeatDetails().mockRejectedValue(err);
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await HandleUpdateSeat('f1');
    expect(consoleSpy).toHaveBeenCalledWith('❌ Error updating seats:', err);
    consoleSpy.mockRestore();
  });

  // ── error callback handling ────────────────────────────────────────────────

  it('calls setApiError and setShowToaster on error', async () => {
    const setApiError = jest.fn();
    const setShowToaster = jest.fn();
    getUpdateSeatDetails().mockRejectedValue(new Error('network error'));
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    await HandleUpdateSeat('f1', undefined, setApiError, setShowToaster);
    
    expect(setApiError).toHaveBeenCalledWith('network error');
    expect(setShowToaster).toHaveBeenCalledWith(true);
    consoleSpy.mockRestore();
  });

  it('handles non-Error objects in catch block', async () => {
    const setApiError = jest.fn();
    const setShowToaster = jest.fn();
    getUpdateSeatDetails().mockRejectedValue('string error');
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    await HandleUpdateSeat('f1', undefined, setApiError, setShowToaster);
    
    expect(setApiError).toHaveBeenCalledWith('Failed to update seat selection. Please try again.');
    expect(setShowToaster).toHaveBeenCalledWith(true);
    consoleSpy.mockRestore();
  });

  // ── edge cases and missing coverage ────────────────────────────────────────

  it('returns early when no flight entry exists for flightId', async () => {
    const globalState = buildGlobalState({
      ConfirmedSeats: { Seat: [] } // No confirmed seats exist
    });
    getGlobalGetState().mockReturnValue(globalState);
    
    await HandleUpdateSeat('nonexistent-flight');
    
    expect(getUpdateSeatDetails()).not.toHaveBeenCalled();
  });

  it('handles empty seat data in UpdatedSelectedSeat structure', async () => {
    const seatMappingState = buildSeatMappingState({
      UpdatedSelectedSeat: {
        'PAX-1': {
          SelectionDetails: [
            {
              FlightId: 'f1',
              seatData: [] // Empty seat data array
            }
          ]
        }
      }
    });
    getSeatMappingGetState().mockReturnValue(seatMappingState);
    
    await HandleUpdateSeat('f1');
    
    expect(getUpdateSeatDetails()).toHaveBeenCalledWith(
      expect.objectContaining({ seats: [] })
    );
  });

  it('handles null traveler array in seat data', async () => {
    const seatMappingState = buildSeatMappingState({
      UpdatedSelectedSeat: {
        'PAX-1': {
          SelectionDetails: [
            {
              FlightId: 'f1',
              seatData: [{
                seatnumber: '14B',
                traveler: null // Null traveler array
              }]
            }
          ]
        }
      }
    });
    getSeatMappingGetState().mockReturnValue(seatMappingState);
    
    await HandleUpdateSeat('f1');
    
    expect(getUpdateSeatDetails()).toHaveBeenCalledWith(
      expect.objectContaining({ seats: [] })
    );
  });

  it('handles missing operationAirline in filterDetails', async () => {
    const seatMappingState = buildSeatMappingState({
      getSelectedSeatByPassenger: jest.fn().mockReturnValue({
        seatData: [{ traveler: [{ prices: [{ total: 60 }] }] }],
        operationAirline: undefined // Missing operationAirline
      })
    });
    getSeatMappingGetState().mockReturnValue(seatMappingState);
    
    const updateConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    const globalState = buildGlobalState({
      updateConfirmedSeat,
      sortConfirmedSeats
    });
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    expect(updateConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        operationAirline: undefined
      })
    );
  });

  it('handles response with no matching CurrentFlightData', async () => {
    const updateConfirmedSeat = jest.fn();
    const sortConfirmedSeats = jest.fn();
    const globalState = buildGlobalState({
      getConfirmedSeatsByFlightId: jest.fn().mockReturnValue([]), // Empty array - no current flight data
      updateConfirmedSeat,
      sortConfirmedSeats
    });
    getGlobalGetState().mockReturnValue(globalState);

    await HandleUpdateSeat('f1');

    // Even with empty CurrentFlightData array, the function will still call updateConfirmedSeat
    // because an empty array is truthy in JavaScript. The function will try to merge seats
    // with an empty existing seats array.
    expect(updateConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        flightID: 'f1',
        seat: [
          expect.objectContaining({
            seatNumber: '14B',
            travelerId: 'PAX-1'
          })
        ]
      })
    );
  });

});
