import { HandleUpdateSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleUpdateSeatUtils'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { UpdateSeatService } from '@/shared/services/updateSeat/updateSeat'
import { DeleteSeatService } from '@/shared/services/deleteSeat/deleteSeat'
import { deleteServiceService } from '@/shared/services/deleteService/deleteServiceService'
import { AddSeat } from '@/shared/services/addSeat'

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

jest.mock('@/shared/services/updateSeat/updateSeat', () => ({
  UpdateSeatService: {
    updateSeatDetails: jest.fn(),
  },
}))

jest.mock('@/shared/services/deleteSeat/deleteSeat', () => ({
  DeleteSeatService: {
    deleteSeatMap: jest.fn(),
  },
}))

jest.mock('@/shared/services/deleteService/deleteServiceService', () => ({
  deleteServiceService: {
    deleteService: jest.fn(),
  },
}))

jest.mock('@/shared/services/addSeat', () => ({
  AddSeat: {
    addSeat: jest.fn(),
  },
}))

describe('HandleUpdateSeat', () => {
  const clearUpdatedSelectedSeats = jest.fn()
  const getSelectedSeatByPassenger = jest.fn(() => ({
    seatData: [{ traveler: [{ prices: [{ total: 25, currencyCode: 'USD' }] }] }],
    operationAirline: 'XY',
  }))
  const getConfirmedSeatsByFlightId = jest.fn()
  const updateConfirmedSeat = jest.fn()
  const sortConfirmedSeats = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [{ travelerId: 'P1', seatID: 'SID1', seatNumber: '1A' }],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '2A', traveler: [{ id: 'P1' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: 'CHK1',
      getConfirmedSeatsByFlightId,
      updateConfirmedSeat,
      sortConfirmedSeats,
      ConfirmedSeats: { Seat: [] },
    })

    ;(UpdateSeatService.updateSeatDetails as jest.Mock).mockResolvedValue({
      data: [
        {
          flightId: 'F1',
          seatId: 'SID1',
          seat: [
            {
              travelerId: 'P1',
              seatNumber: '2A',
              seatCharacteristics: [{ code: 'W' }],
              isExempted: false,
              isChargeable: true,
            },
          ],
        },
      ],
    })
  })

  it('shows error when checkout id is missing', async () => {
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      checkoutId: '',
      getConfirmedSeatsByFlightId,
      updateConfirmedSeat,
      sortConfirmedSeats,
      ConfirmedSeats: { Seat: [] },
    })

    const setApiError = jest.fn()
    const setShowToaster = jest.fn()

    await HandleUpdateSeat('F1', jest.fn(), setApiError, setShowToaster)

    expect(setApiError).toHaveBeenCalledWith('Checkout session not found. Please try again.')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })

  it('updates normal seat through updateSeat service scenario', async () => {
    await HandleUpdateSeat('F1', jest.fn(), jest.fn(), jest.fn())

    expect(UpdateSeatService.updateSeatDetails).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      seats: [
        {
          id: 'SID1',
          flightId: 'F1',
          seatSelections: { seatNumber: '2A', travelerId: 'P1' },
        },
      ],
    })
    expect(updateConfirmedSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        flightID: 'F1',
        noSelection: false,
      }),
    )
    expect(sortConfirmedSeats).toHaveBeenCalled()
    expect(clearUpdatedSelectedSeats).toHaveBeenCalled()
  })

  it('batches normal seat updates for multiple passengers into a single update-seat call', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [
          { travelerId: 'P1', seatID: 'SID1', seatNumber: '1A' },
          { travelerId: 'P2', seatID: 'SID2', seatNumber: '1B' },
        ],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '2A', traveler: [{ id: 'P1' }] }] }],
        },
        P2: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '2B', traveler: [{ id: 'P2' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    ;(UpdateSeatService.updateSeatDetails as jest.Mock).mockResolvedValue({
      data: [
        {
          flightId: 'F1',
          seatId: 'SID1',
          seat: [
            {
              travelerId: 'P1',
              seatNumber: '2A',
              seatCharacteristics: [{ code: 'W' }],
              isExempted: false,
              isChargeable: true,
            },
          ],
        },
        {
          flightId: 'F1',
          seatId: 'SID2',
          seat: [
            {
              travelerId: 'P2',
              seatNumber: '2B',
              seatCharacteristics: [{ code: 'A' }],
              isExempted: false,
              isChargeable: true,
            },
          ],
        },
      ],
    })

    await HandleUpdateSeat('F1', jest.fn(), jest.fn(), jest.fn())

    expect(UpdateSeatService.updateSeatDetails).toHaveBeenCalledTimes(1)
    expect(UpdateSeatService.updateSeatDetails).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      seats: [
        {
          id: 'SID1',
          flightId: 'F1',
          seatSelections: { seatNumber: '2A', travelerId: 'P1' },
        },
        {
          id: 'SID2',
          flightId: 'F1',
          seatSelections: { seatNumber: '2B', travelerId: 'P2' },
        },
      ],
    })
    expect(updateConfirmedSeat).toHaveBeenCalledWith({
      flightID: 'F1',
      noSelection: false,
      operationAirline: 'XY',
      seat: [
        {
          travelerId: 'P1',
          seatID: 'SID1',
          seatNumber: '2A',
          price: 25,
          currencyCode: 'USD',
          seatCharacteristics: ['W'],
          isExempted: false,
          isChargeable: true,
        },
        {
          travelerId: 'P2',
          seatID: 'SID2',
          seatNumber: '2B',
          price: 25,
          currencyCode: 'USD',
          seatCharacteristics: ['A'],
          isExempted: false,
          isChargeable: true,
        },
      ],
    })
  })

  it('handles exceptions and reports toast error', async () => {
    ;(UpdateSeatService.updateSeatDetails as jest.Mock).mockRejectedValue(new Error('boom'))
    const setApiError = jest.fn()
    const setShowToaster = jest.fn()

    await HandleUpdateSeat('F1', jest.fn(), setApiError, setShowToaster)

    expect(setApiError).toHaveBeenCalledWith('boom')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })

  it('handles normal-to-bundle update via delete seat and add seat', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [
          { travelerId: 'P1', seatID: 'SID1', seatNumber: '1A' },
          { travelerId: 'P2', seatID: 'SID1', seatNumber: '1B' },
        ],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '3C', bundleId: 'BNEW', traveler: [{ id: 'P1' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'NEWID',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P2',
                seatNumber: '1B',
                prices: { unitPrices: [{ travelerIds: ['P2'], prices: [{ total: 30 }] }] },
                seatCharacteristics: [],
                isChargeable: true,
              },
              {
                travelerId: 'P1',
                seatNumber: '3C',
                type: 'BUNDLE',
                Services: 'Meal Bundle',
                bundleId: 'BNEW',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 40 }] }] },
                seatCharacteristics: [{ code: 'W' }],
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleUpdateSeat('F1', jest.fn(), jest.fn(), jest.fn())

    expect(DeleteSeatService.deleteSeatMap).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      seatIds: ['SID1'],
    })
    expect(AddSeat.addSeat).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      traveller: expect.arrayContaining([
        expect.objectContaining({ id: 'P2' }),
        expect.objectContaining({ id: 'P1' }),
      ]),
    })
    expect(updateConfirmedSeat).toHaveBeenCalled()
    expect(clearUpdatedSelectedSeats).toHaveBeenCalled()
  })

  it('handles multiple normal-to-bundle updates for travelers sharing one seat id', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [
          { travelerId: 'P1', seatID: 'SID1', seatNumber: '1A' },
          { travelerId: 'P2', seatID: 'SID1', seatNumber: '1B' },
        ],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '3C', bundleId: 'BNEW1', traveler: [{ id: 'P1' }] }] }],
        },
        P2: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '3D', bundleId: 'BNEW2', traveler: [{ id: 'P2' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'NEWID',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '3C',
                type: 'BUNDLE',
                Services: 'Bundle One',
                bundleId: 'BNEW1',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 40 }] }] },
                seatCharacteristics: [{ code: 'W' }],
                isChargeable: true,
              },
              {
                travelerId: 'P2',
                seatNumber: '3D',
                type: 'BUNDLE',
                Services: 'Bundle Two',
                bundleId: 'BNEW2',
                prices: { unitPrices: [{ travelerIds: ['P2'], prices: [{ total: 45 }] }] },
                seatCharacteristics: [{ code: 'A' }],
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleUpdateSeat('F1', jest.fn(), jest.fn(), jest.fn())

    expect(DeleteSeatService.deleteSeatMap).toHaveBeenCalledTimes(1)
    expect(DeleteSeatService.deleteSeatMap).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      seatIds: ['SID1'],
    })
    expect(AddSeat.addSeat).toHaveBeenCalledTimes(1)
    expect(AddSeat.addSeat).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      traveller: [
        {
          id: 'P1',
          seat: [{ flightId: 'F1', seat: '3C', bundleId: 'BNEW1' }],
        },
        {
          id: 'P2',
          seat: [{ flightId: 'F1', seat: '3D', bundleId: 'BNEW2' }],
        },
      ],
    })
    expect(updateConfirmedSeat).toHaveBeenLastCalledWith({
      flightID: 'F1',
      noSelection: false,
      operationAirline: 'XY',
      seat: [
        {
          travelerId: 'P1',
          seatID: 'NEWID',
          seatNumber: '3C',
          price: 40,
          currencyCode: 'USD',
          seatCharacteristics: ['W'],
          isExempted: false,
          isChargeable: true,
          bundleType: 'BUNDLE',
          bundleName: 'Bundle One',
          bundleId: 'BNEW1',
        },
        {
          travelerId: 'P2',
          seatID: 'NEWID',
          seatNumber: '3D',
          price: 45,
          currencyCode: 'USD',
          seatCharacteristics: ['A'],
          isExempted: false,
          isChargeable: true,
          bundleType: 'BUNDLE',
          bundleName: 'Bundle Two',
          bundleId: 'BNEW2',
        },
      ],
    })
  })

  it('handles bundle-to-normal update via delete service and add seat', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [{ travelerId: 'P1', seatID: 'SID1', seatNumber: '1A', bundleId: 'BOLD' }],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '2D', traveler: [{ id: 'P1' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'NORMID',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '2D',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 20 }] }] },
                seatCharacteristics: [],
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleUpdateSeat('F1', jest.fn(), jest.fn(), jest.fn())

    expect(deleteServiceService.deleteService).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      serviceIds: ['BOLD'],
    })
    expect(AddSeat.addSeat).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      traveller: [
        {
          id: 'P1',
          seat: [{ flightId: 'F1', seat: '2D' }],
        },
      ],
    })
    expect(updateConfirmedSeat).toHaveBeenCalled()
    expect(clearUpdatedSelectedSeats).toHaveBeenCalled()
  })

  it('handles bundle-to-different-bundle update via delete service and add bundled seat', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [{ travelerId: 'P1', seatID: 'SID1', seatNumber: '1A', bundleId: 'BOLD' }],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '4F', bundleId: 'BNEW', traveler: [{ id: 'P1' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    ;(AddSeat.addSeat as jest.Mock).mockResolvedValue({
      data: {
        seats: [
          {
            id: 'BUNDLEID',
            flightId: 'F1',
            seat: [
              {
                travelerId: 'P1',
                seatNumber: '4F',
                type: 'BUNDLE',
                Services: 'Bundle Plus',
                bundleId: 'BNEW',
                prices: { unitPrices: [{ travelerIds: ['P1'], prices: [{ total: 55 }] }] },
                seatCharacteristics: [{ code: 'A' }],
                isChargeable: true,
              },
            ],
          },
        ],
      },
    })

    await HandleUpdateSeat('F1', jest.fn(), jest.fn(), jest.fn())

    expect(deleteServiceService.deleteService).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      serviceIds: ['BOLD'],
    })
    expect(AddSeat.addSeat).toHaveBeenCalledWith({
      checkoutId: 'CHK1',
      traveller: [
        {
          id: 'P1',
          seat: [{ flightId: 'F1', seat: '4F', bundleId: 'BNEW' }],
        },
      ],
    })
    expect(updateConfirmedSeat).toHaveBeenCalled()
    expect(clearUpdatedSelectedSeats).toHaveBeenCalled()
  })

  it('clears updated selections when bundle is unchanged', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [{ travelerId: 'P1', seatID: 'SID1', seatNumber: '1A', bundleId: 'BOLD' }],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '1A', bundleId: 'BOLD', traveler: [{ id: 'P1' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    await HandleUpdateSeat('F1', jest.fn(), jest.fn(), jest.fn())

    expect(UpdateSeatService.updateSeatDetails).not.toHaveBeenCalled()
    expect(DeleteSeatService.deleteSeatMap).not.toHaveBeenCalled()
    expect(deleteServiceService.deleteService).not.toHaveBeenCalled()
    expect(AddSeat.addSeat).not.toHaveBeenCalled()
    expect(clearUpdatedSelectedSeats).toHaveBeenCalled()
  })

  it('shows error when scenario 1 cannot find seat id', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [{ travelerId: 'P1', seatNumber: '1A' }],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '2A', traveler: [{ id: 'P1' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    const setApiError = jest.fn()
    const setShowToaster = jest.fn()
    await HandleUpdateSeat('F1', jest.fn(), setApiError, setShowToaster)

    expect(setApiError).toHaveBeenCalledWith('Seat ID not found. Please try again.')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })

  it('shows error when scenario 2 cannot find seat id', async () => {
    getConfirmedSeatsByFlightId.mockReturnValue([
      {
        seat: [{ travelerId: 'P1', seatNumber: '1A' }],
      },
    ])

    ;(UseSeatMappingStore.getState as jest.Mock).mockReturnValue({
      UpdatedSelectedSeat: {
        P1: {
          SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '3C', bundleId: 'BNEW', traveler: [{ id: 'P1' }] }] }],
        },
      },
      clearUpdatedSelectedSeats,
      getSelectedSeatByPassenger,
    })

    const setApiError = jest.fn()
    const setShowToaster = jest.fn()
    await HandleUpdateSeat('F1', jest.fn(), setApiError, setShowToaster)

    expect(setApiError).toHaveBeenCalledWith('Seat ID not found. Please try again.')
    expect(setShowToaster).toHaveBeenCalledWith(true)
  })
})
