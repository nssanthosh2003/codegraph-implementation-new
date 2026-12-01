import { HandleAddSeat } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/utils/addSeat'

jest.mock('../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore', () => ({
  useManageOrderStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/common/store/store/globalStore', () => ({
  default: { getState: jest.fn() },
  useGlobalStore: { getState: jest.fn() },
}))

jest.mock('@/shared/services/addSeat', () => ({
  AddSeat: {
    addSeat: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: { getState: jest.fn(() => ({})) },
}))

const { useManageOrderStore } = require('../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore')
const { useGlobalStore } = require('@/common/store/store/globalStore')
const { AddSeat } = require('@/shared/services/addSeat')

const mockFlight = {
  flightId: 'FL001',
  origin: 'LHR',
  destination: 'DEL',
  marketingAirlineCode: 'AI',
  marketingAirlineNumber: '101',
  operationAirlineName: 'Air India',
  aircraftName: 'Boeing 777',
}

const mockSelectedSeats = {
  PAX1: {
    SelectionDetails: [
      {
        FlightId: 'FL001',
        operationAirline: 'Air India',
        seatData: [{ id: '', seatnumber: '12A', traveler: [] }],
        flightDetails: mockFlight,
      },
    ],
  },
}

const mockGlobalState = {
  appendConfirmedSeat: jest.fn(),
  updateConfirmedSeat: jest.fn(),
  getConfirmedSeatsByFlightId: jest.fn(() => []),
  ConfirmedSeats: { Seat: [] },
  sortConfirmedSeats: jest.fn(),
  retrieveOrderDetails: { response: { id: 'ORDER123' } },
}

describe('HandleAddSeat', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useManageOrderStore.getState.mockReturnValue({
      SelectedSeats: mockSelectedSeats,
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
    useGlobalStore.getState.mockReturnValue(mockGlobalState)
  })

  it('calls setApiError when orderId is missing', async () => {
    useGlobalStore.getState.mockReturnValue({
      ...mockGlobalState,
      retrieveOrderDetails: null,
    })
    const setApiError = jest.fn()
    const setShowToaster = jest.fn()
    const setIsLoading = jest.fn()
    await HandleAddSeat(setIsLoading, jest.fn(), setApiError, setShowToaster)
    expect(setApiError).toHaveBeenCalledWith('Order ID not found. Please try again.')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })

  it('calls setApiError when no seats are selected', async () => {
    useManageOrderStore.getState.mockReturnValue({
      SelectedSeats: {},
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
    const setApiError = jest.fn()
    const setShowToaster = jest.fn()
    await HandleAddSeat(jest.fn(), jest.fn(), setApiError, setShowToaster)
    expect(setApiError).toHaveBeenCalledWith('Please select at least one seat before confirming your selection.')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })

  it('calls AddSeat.addSeat with correct input', async () => {
    AddSeat.addSeat.mockResolvedValue({
      data: [
        {
          id: 'SEAT1',
          flightId: 'FL001',
          seat: [{ travelerId: 'PAX1', seatNumber: '12A', seatCharacteristics: [], isExempted: false, isChargeable: true }],
        },
      ],
    })
    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn())
    expect(AddSeat.addSeat).toHaveBeenCalledWith(
      expect.objectContaining({ orderId: 'ORDER123' })
    )
  })

  it('calls appendConfirmedSeat on success', async () => {
    AddSeat.addSeat.mockResolvedValue({
      data: [
        {
          id: 'SEAT1',
          flightId: 'FL001',
          seat: [{ travelerId: 'PAX1', seatNumber: '12A', seatCharacteristics: [], isExempted: false, isChargeable: true }],
        },
      ],
    })
    await HandleAddSeat(jest.fn(), jest.fn(), jest.fn(), jest.fn())
    expect(mockGlobalState.appendConfirmedSeat).toHaveBeenCalled()
    expect(mockGlobalState.sortConfirmedSeats).toHaveBeenCalled()
  })

  it('calls setApiError on API failure', async () => {
    AddSeat.addSeat.mockRejectedValue(new Error('Network error'))
    const setApiError = jest.fn()
    const setShowToaster = jest.fn()
    await HandleAddSeat(jest.fn(), jest.fn(), setApiError, setShowToaster)
    expect(setApiError).toHaveBeenCalledWith('Network error')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })

  it('calls setIsLoading false in finally block', async () => {
    AddSeat.addSeat.mockResolvedValue({ data: [] })
    const setIsLoading = jest.fn()
    await HandleAddSeat(setIsLoading, jest.fn(), jest.fn(), jest.fn())
    expect(setIsLoading).toHaveBeenCalledWith(false)
  })

  it('skips processing when all flights already have confirmed seats', async () => {
    useGlobalStore.getState.mockReturnValue({
      ...mockGlobalState,
      getConfirmedSeatsByFlightId: jest.fn(() => [
        { noSelection: false, seat: [{ seatNumber: '12A', travelerId: 'PAX1' }] },
      ]),
      ConfirmedSeats: { Seat: [{ flightID: 'FL001', seat: [{ seatNumber: '12A' }] }] },
    })
    const setIsLoading = jest.fn()
    await HandleAddSeat(setIsLoading, jest.fn(), jest.fn(), jest.fn())
    expect(AddSeat.addSeat).not.toHaveBeenCalled()
    expect(setIsLoading).toHaveBeenCalledWith(false)
  })

  it('returns early with log when traveller array is empty after filtering (L98-100)', async () => {
    // SelectedSeats has a flight but seatData is empty, so traveller.seat.length === 0 after filter
    useManageOrderStore.getState.mockReturnValue({
      SelectedSeats: {
        PAX1: {
          SelectionDetails: [
            { FlightId: 'FL001', operationAirline: 'Air India', seatData: [], flightDetails: mockFlight },
          ],
        },
      },
      getSelectedSeatByPassenger: jest.fn(() => null),
    })
    const setIsLoading = jest.fn()
    await HandleAddSeat(setIsLoading, jest.fn(), jest.fn(), jest.fn())
    expect(AddSeat.addSeat).not.toHaveBeenCalled()
    expect(setIsLoading).toHaveBeenCalledWith(false)
  })
})
