import { HandleAddSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleAddseatUtils'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { AddSeat } from '@/shared/services/addSeat'
import { PostOrderSeatService } from '@/shared/services/postOrderAddSeat'

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/shared/services/addSeat', () => ({
  AddSeat: {
    addSeat: jest.fn(),
  },
}))

jest.mock('@/shared/services/postOrderAddSeat', () => ({
  PostOrderSeatService: {
    addSeat: jest.fn(),
  },
}))

describe('HandleAddSeat', () => {
  const appendConfirmedSeat = jest.fn()
  const updateConfirmedSeat = jest.fn()
  const getConfirmedSeatsByFlightId = jest.fn(() => [])
  const sortConfirmedSeats = jest.fn()
  const addPendingSeats = jest.fn()
  const setUiLocked = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {},
      getSelectedSeatByPassenger: jest.fn(),
    })
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: 'CHK1',
      retrieveOrderDetails: { response: { id: 'ORD1', passengers: [{ identityDetails: { lastName: 'Doe' } }] } },
      appendConfirmedSeat,
      updateConfirmedSeat,
      getConfirmedSeatsByFlightId,
      ConfirmedSeats: { Seat: [] },
      sortConfirmedSeats,
      addPendingSeats,
      setUiLocked,
    })
    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({ data: { seats: [] } })
  })

  it('shows validation error when no seat is selected', async () => {
    const setApiError = jest.fn()
    const setShowToaster = jest.fn()

    await HandleAddSeat(jest.fn(), jest.fn(), setApiError, setShowToaster, false)

    expect(setApiError).toHaveBeenCalledWith('Please select at least one seat before confirming your selection.')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })

  it('returns checkout error when checkout id is missing for non post-order flow', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '1A', traveler: [{ id: 'P1' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 10, currencyCode: 'USD' }] }] }] })),
    })

    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: '',
      retrieveOrderDetails: null,
      appendConfirmedSeat,
      updateConfirmedSeat,
      getConfirmedSeatsByFlightId,
      ConfirmedSeats: { Seat: [] },
      sortConfirmedSeats,
      addPendingSeats,
      setUiLocked,
    })

    const setApiError = jest.fn()
    const setShowToaster = jest.fn()

    await HandleAddSeat(jest.fn(), jest.fn(), setApiError, setShowToaster, false)

    expect(setApiError).toHaveBeenCalledWith('Checkout ID not found. Please try again.')
    expect(AddSeat.addSeat).not.toHaveBeenCalled()
  })

  it('stores local pending seats in post-order mode without API call', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [
            {
              FlightId: 'F1',
              operationAirline: 'XY',
              seatData: [{ id: 'SID1', seatnumber: '1A', bundleId: 'B1', traveler: [{ id: 'P1', prices: [{ total: 10, currencyCode: 'USD' }], seatCharacteristicsCodes: [] }] }],
            },
          ],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 10, currencyCode: 'USD' }] }] }] })),
    })

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), true)

    expect(addPendingSeats).toHaveBeenCalled()
    expect(sortConfirmedSeats).toHaveBeenCalled()
    expect(AddSeat.addSeat).not.toHaveBeenCalled()
  })

  it('returns early when selected flights already have confirmed seat data', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '1A', traveler: [{ id: 'P1' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 10, currencyCode: 'USD' }] }] }] })),
    })

    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        noSelection: false,
        seat: [{ travelerId: 'P1', seatID: 'SID1', seatNumber: '1A' }],
      },
    ])

    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: 'CHK1',
      retrieveOrderDetails: { response: { id: 'ORD1', passengers: [{ identityDetails: { lastName: 'Doe' } }] } },
      appendConfirmedSeat,
      updateConfirmedSeat,
      getConfirmedSeatsByFlightId,
      ConfirmedSeats: { Seat: [{ flightID: 'F1', seat: [{ travelerId: 'P1', seatID: 'SID1', seatNumber: '1A' }] }] },
      sortConfirmedSeats,
      addPendingSeats,
      setUiLocked,
    })

    const setIsLoading = jest.fn()
    await HandleAddSeat(setIsLoading, jest.fn(), jest.fn(), jest.fn(), false)

    expect(AddSeat.addSeat).not.toHaveBeenCalled()
    expect(setIsLoading).toHaveBeenCalledWith(false)
  })

  it('shows post-order validation error when last name is missing', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [
            {
              FlightId: 'F1',
              operationAirline: 'XY',
              seatData: [{ id: 'SID1', seatnumber: '1A', traveler: [{ id: 'P1' }] }],
            },
          ],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 10, currencyCode: 'USD' }] }] }] })),
    })

    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: 'CHK1',
      retrieveOrderDetails: { response: { id: 'ORD1', passengers: [] } },
      appendConfirmedSeat,
      updateConfirmedSeat,
      getConfirmedSeatsByFlightId,
      ConfirmedSeats: { Seat: [] },
      sortConfirmedSeats,
      addPendingSeats,
      setUiLocked,
    })

    const setApiError = jest.fn()
    const setShowToaster = jest.fn()
    const setIsLoading = jest.fn()

    await HandleAddSeat(setIsLoading, jest.fn(), setApiError, setShowToaster, true)

    expect(setApiError).toHaveBeenCalledWith('Last name not found. Please try again.')
    expect(setShowToaster).toHaveBeenCalledWith(true)
    expect(setIsLoading).toHaveBeenCalledWith(false)
  })

  it('adds seats through API and appends confirmed seats when no existing seats for flight', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ id: 'SIDNEW', seatnumber: '2A', traveler: [{ id: 'P1', prices: [{ total: 22, currencyCode: 'USD' }], seatCharacteristicsCodes: ['W'] }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 22, currencyCode: 'USD' }] }] }], operationAirline: 'XY' })),
    })

    getConfirmedSeatsByFlightId.mockReturnValue([])

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'SIDNEW',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '2A',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 22 }] }] },
                seatCharacteristics: ['W'],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    const setIsLoading = jest.fn()
    const setAddSeatDisable = jest.fn()

    await HandleAddSeat(setIsLoading, setAddSeatDisable, jest.fn(), jest.fn(), false)

    expect(AddSeat.addSeat).toHaveBeenCalled()
    expect(appendConfirmedSeat).toHaveBeenCalled()
    expect(sortConfirmedSeats).toHaveBeenCalled()
    expect(setAddSeatDisable).toHaveBeenCalledWith(true)
  })

  it('handles add seat API failure and shows toaster', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '2A', traveler: [{ id: 'P1' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 10, currencyCode: 'USD' }] }] }] })),
    })

    ;(AddSeat.addSeat as jest.Mock).mockRejectedValue(new Error('api failure'))

    const setApiError = jest.fn()
    const setShowToaster = jest.fn()

    await HandleAddSeat(jest.fn(), jest.fn(), setApiError, setShowToaster, false)

    expect(setApiError).toHaveBeenCalledWith('api failure')
    expect(setShowToaster).toHaveBeenCalledWith(true)
    expect(setUiLocked).toHaveBeenCalledWith(true)
    expect(setUiLocked).toHaveBeenCalledWith(false)
  })

  it('returns early when transformed traveller list is empty for flights to process', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [] })),
    })

    const setIsLoading = jest.fn()
    await HandleAddSeat(setIsLoading, jest.fn(), jest.fn(), jest.fn(), false)

    expect(AddSeat.addSeat).not.toHaveBeenCalled()
    expect(setIsLoading).toHaveBeenCalledWith(false)
  })

  it('uses noSelection true with empty seats as processable flight condition', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ id: 'SIDX', seatnumber: '3A', traveler: [{ id: 'P1' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 33, currencyCode: 'USD' }] }] }] })),
    })

    getConfirmedSeatsByFlightId.mockReturnValue([{ noSelection: true, seat: [] }])
    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'SIDX',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '3A',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 33 }] }] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), false)

    expect(AddSeat.addSeat).toHaveBeenCalled()
  })

  it('uses noSelection false with empty seats as processable flight condition', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ id: 'SIDY', seatnumber: '3B', traveler: [{ id: 'P1' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 34, currencyCode: 'USD' }] }] }] })),
    })

    getConfirmedSeatsByFlightId.mockReturnValue([{ noSelection: false, seat: [] }])
    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'SIDY',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '3B',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 34 }] }] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), false)

    expect(AddSeat.addSeat).toHaveBeenCalled()
  })

  it('updates confirmed seat when response flight already exists in confirmed list', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ id: 'SIDU', seatnumber: '4A', traveler: [{ id: 'P1' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 40, currencyCode: 'USD' }] }] }], operationAirline: 'XY' })),
    })

    getConfirmedSeatsByFlightId.mockImplementation((flightId: string) =>
      flightId === 'F1' ? [{ noSelection: false, seat: [] }] : [],
    )

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'SIDU',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '4A',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 40 }] }] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), false)

    expect(updateConfirmedSeat).toHaveBeenCalled()
  })

  it('filters out response seats for flights that already have actual confirmed seat data', async () => {
    const confirmedCalls: Record<string, number> = {}
    getConfirmedSeatsByFlightId.mockImplementation((flightId: string) => {
      confirmedCalls[flightId] = (confirmedCalls[flightId] ?? 0) + 1

      if (flightId === 'F1') {
        return confirmedCalls[flightId] === 1
          ? [{ noSelection: false, seat: [] }]
          : [{ noSelection: false, seat: [{ travelerId: 'P1', seatID: 'SID1', seatNumber: '1A' }] }]
      }

      return []
    })

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [
            { FlightId: 'F1', seatData: [{ id: 'SID1', seatnumber: '1A', traveler: [{ id: 'P1' }] }] },
            { FlightId: 'F2', seatData: [{ id: 'SID2', seatnumber: '2A', traveler: [{ id: 'P1' }] }] },
          ],
        },
      },
      getSelectedSeatByPassenger: jest.fn((passengerId: string, flightId: string) => ({
        operationAirline: flightId === 'F2' ? 'XY' : 'YZ',
        seatData: [{ traveler: [{ prices: [{ total: flightId === 'F2' ? 20 : 10, currencyCode: 'USD' }] }] }],
      })),
    })

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'SID1',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '1A',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 10 }] }] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
          {
            id: 'SID2',
            flightId: 'F2',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '2A',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 20 }] }] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), false)

    expect(appendConfirmedSeat).toHaveBeenCalledTimes(1)
    expect(appendConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        flightID: 'F2',
        seat: [expect.objectContaining({ seatNumber: '2A' })],
      }),
    )
  })

  it('merges multiple API seat entries for the same flight into one confirmed seat group', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ id: 'SID1', seatnumber: '1A', traveler: [{ id: 'P1' }] }] }],
        },
        P2: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ id: 'SID2', seatnumber: '1B', traveler: [{ id: 'P2' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn((passengerId: string) => ({
        operationAirline: 'XY',
        seatData: [{ traveler: [{ prices: [{ total: passengerId === 'P1' ? 11 : 22, currencyCode: 'USD' }] }] }],
      })),
    })

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'SID1',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '1A',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 11 }] }] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
          {
            id: 'SID2',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P2',
                seatNumber: '1B',
                prices: { unitPrices: [{ travelerIds: ['P2'], prices: [{ total: 22 }] }] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), false)

    expect(appendConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        flightID: 'F1',
        seat: [
          expect.objectContaining({ travelerId: 'P1', seatNumber: '1A' }),
          expect.objectContaining({ travelerId: 'P2', seatNumber: '1B' }),
        ],
      }),
    )
  })

  it('handles sparse API seat rows and falls back to zero price when traveler pricing is missing', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ id: 'SIDZ', seatnumber: '9C', traveler: [{ id: 'P1' }] }] }],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ operationAirline: 'XY', seatData: [] })),
    })

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'SIDZ',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '9C',
                prices: { unitPrices: [] },
                seatCharacteristics: [],
                isExempted: false,
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), false)

    expect(appendConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        operationAirline: 'XY',
        seat: [expect.objectContaining({ price: 0, currencyCode: undefined })],
      }),
    )
  })

  it('shows post-order order-id missing error branch', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [
            {
              FlightId: 'F1',
              operationAirline: 'XY',
              seatData: [{ id: 'SID1', seatnumber: '1A', traveler: [{ id: 'P1' }] }],
            },
          ],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 10, currencyCode: 'USD' }] }] }] })),
    })

    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: 'CHK1',
      retrieveOrderDetails: { response: { id: '', passengers: [{ identityDetails: { lastName: 'Doe' } }] } },
      appendConfirmedSeat,
      updateConfirmedSeat,
      getConfirmedSeatsByFlightId,
      ConfirmedSeats: { Seat: [] },
      sortConfirmedSeats,
      addPendingSeats,
      setUiLocked,
    })

    const setApiError = jest.fn()
    await HandleAddSeat(jest.fn(), jest.fn(), setApiError, jest.fn(), true)

    expect(setApiError).toHaveBeenCalledWith('Order ID not found. Please try again.')
    expect(PostOrderSeatService.addSeat).not.toHaveBeenCalled()
  })

  it('stages local post-order seats and updates existing confirmed flight without API call', async () => {
    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      SelectedSeats: {
        P1: {
          SelectionDetails: [
            {
              FlightId: 'F1',
              operationAirline: 'XY',
              seatData: [
                {
                  id: 'POS1',
                  seatnumber: '6A',
                  traveler: [{ id: 'P1', prices: [{ total: 61, currencyCode: 'USD' }], associatedOfferItem: { href: 'h', id: 'i', type: 't' } }],
                },
              ],
            },
          ],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ traveler: [{ prices: [{ total: 61, currencyCode: 'USD' }] }] }], operationAirline: 'XY' })),
    })

    getConfirmedSeatsByFlightId.mockReturnValue([{ noSelection: false, seat: [] }])

    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn(), true)

    expect(PostOrderSeatService.addSeat).not.toHaveBeenCalled()
    expect(updateConfirmedSeat).toHaveBeenCalled()
  })
})
