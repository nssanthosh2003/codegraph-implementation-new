import { useManageOrderStore } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore'
import { Flight, Passenger, SelectedSeat } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/models/postseat.type'

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({
      retrieveOrderDetails: null,
    })),
  },
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/models/manageorder.dto', () => ({
  mapToFlights: jest.fn(() => []),
  mapToPassengers: jest.fn(() => []),
}))

const mockFlight: Flight = {
  flightId: 'FL001',
  origin: 'LHR',
  destination: 'DEL',
  marketingAirlineCode: 'AI',
  marketingAirlineNumber: '101',
  operationAirlineName: 'Air India',
  aircraftName: 'Boeing 777',
}

const mockPassenger: Passenger = {
  passengerId: 'PAX1',
  firstName: 'John',
  lastName: 'Doe',
  passengerType: 'ADT',
  title: 'Mr',
}

const mockSelectedSeat: SelectedSeat = {
  selectedPassenger: 'PAX1',
  SelectionDetails: [
    {
      FlightId: 'FL001',
      operationAirline: 'Air India',
      seatData: [{ id: '', seatnumber: '12A', traveler: [] }],
      flightDetails: mockFlight,
    },
  ],
}

beforeEach(() => {
  useManageOrderStore.getState().reset()
})

describe('manageOrderStore - setFlights', () => {
  it('sets flights correctly', () => {
    useManageOrderStore.getState().setFlights([mockFlight])
    expect(useManageOrderStore.getState().flights).toEqual([mockFlight])
  })

  it('replaces existing flights', () => {
    useManageOrderStore.getState().setFlights([mockFlight])
    const newFlight = { ...mockFlight, flightId: 'FL002' }
    useManageOrderStore.getState().setFlights([newFlight])
    expect(useManageOrderStore.getState().flights).toEqual([newFlight])
  })
})

describe('manageOrderStore - setPassengers', () => {
  it('sets passengers correctly', () => {
    useManageOrderStore.getState().setPassengers([mockPassenger])
    expect(useManageOrderStore.getState().passengers).toEqual([mockPassenger])
  })
})

describe('manageOrderStore - setSelectedSeat', () => {
  it('adds a new selected seat for a passenger', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    const state = useManageOrderStore.getState()
    expect(state.SelectedSeats['PAX1']).toBeDefined()
    expect(state.SelectedSeats['PAX1'].SelectionDetails[0].FlightId).toBe('FL001')
  })

  it('updates existing seat for same flight', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    const updatedSeat: SelectedSeat = {
      selectedPassenger: 'PAX1',
      SelectionDetails: [
        {
          FlightId: 'FL001',
          operationAirline: 'Air India',
          seatData: [{ id: '', seatnumber: '14B', traveler: [] }],
          flightDetails: mockFlight,
        },
      ],
    }
    useManageOrderStore.getState().setSelectedSeat(updatedSeat)
    const state = useManageOrderStore.getState()
    expect(state.SelectedSeats['PAX1'].SelectionDetails[0].seatData[0].seatnumber).toBe('14B')
  })

  it('adds new flight selection for existing passenger', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    const secondFlight: SelectedSeat = {
      selectedPassenger: 'PAX1',
      SelectionDetails: [
        {
          FlightId: 'FL002',
          operationAirline: 'Air India',
          seatData: [{ id: '', seatnumber: '5C', traveler: [] }],
          flightDetails: { ...mockFlight, flightId: 'FL002' },
        },
      ],
    }
    useManageOrderStore.getState().setSelectedSeat(secondFlight)
    const state = useManageOrderStore.getState()
    expect(state.SelectedSeats['PAX1'].SelectionDetails).toHaveLength(2)
  })
})

describe('manageOrderStore - clearSelectedSeats', () => {
  it('clears all selected seats', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    useManageOrderStore.getState().clearSelectedSeats()
    expect(useManageOrderStore.getState().SelectedSeats).toEqual({})
  })
})

describe('manageOrderStore - getSelectedSeatByPassenger', () => {
  it('returns seat for valid passenger and flight', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    const result = useManageOrderStore.getState().getSelectedSeatByPassenger('PAX1', 'FL001')
    expect(result).toBeDefined()
    expect(result.FlightId).toBe('FL001')
  })

  it('returns null for unknown passenger', () => {
    const result = useManageOrderStore.getState().getSelectedSeatByPassenger('UNKNOWN', 'FL001')
    expect(result).toBeNull()
  })

  it('returns null for unknown flight', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    const result = useManageOrderStore.getState().getSelectedSeatByPassenger('PAX1', 'FL999')
    expect(result).toBeNull()
  })
})

describe('manageOrderStore - getSelectedSeatsByFlight', () => {
  it('returns seats grouped by passenger for a flight', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    const result = useManageOrderStore.getState().getSelectedSeatsByFlight('FL001')
    expect(result['PAX1']).toBeDefined()
    expect(result['PAX1'].seatNumber).toBe('12A')
  })

  it('returns empty object for unknown flight', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    const result = useManageOrderStore.getState().getSelectedSeatsByFlight('FL999')
    expect(result).toEqual({})
  })
})

describe('manageOrderStore - removeSelectedSeat', () => {
  it('removes seat for a specific passenger and flight', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    useManageOrderStore.getState().removeSelectedSeat('PAX1', 'FL001')
    const result = useManageOrderStore.getState().getSelectedSeatByPassenger('PAX1', 'FL001')
    expect(result).toBeNull()
  })

  it('removes passenger entry when no seats remain', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    useManageOrderStore.getState().removeSelectedSeat('PAX1', 'FL001')
    expect(useManageOrderStore.getState().SelectedSeats['PAX1']).toBeUndefined()
  })

  it('does nothing for unknown passenger', () => {
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    useManageOrderStore.getState().removeSelectedSeat('UNKNOWN', 'FL001')
    expect(useManageOrderStore.getState().SelectedSeats['PAX1']).toBeDefined()
  })

  it('keeps other flights when removing one flight seat', () => {
    const twoFlightSeat: SelectedSeat = {
      selectedPassenger: 'PAX1',
      SelectionDetails: [
        {
          FlightId: 'FL001',
          operationAirline: 'Air India',
          seatData: [{ id: '', seatnumber: '12A', traveler: [] }],
          flightDetails: mockFlight,
        },
        {
          FlightId: 'FL002',
          operationAirline: 'Air India',
          seatData: [{ id: '', seatnumber: '5C', traveler: [] }],
          flightDetails: { ...mockFlight, flightId: 'FL002' },
        },
      ],
    }
    useManageOrderStore.getState().setSelectedSeat(twoFlightSeat)
    useManageOrderStore.getState().removeSelectedSeat('PAX1', 'FL001')
    const state = useManageOrderStore.getState()
    expect(state.SelectedSeats['PAX1'].SelectionDetails).toHaveLength(1)
    expect(state.SelectedSeats['PAX1'].SelectionDetails[0].FlightId).toBe('FL002')
  })
})

describe('manageOrderStore - setSeatMapResponse / clearSeatMapResponse', () => {
  it('sets seat map response', () => {
    const mockResponse = { data: { seatmaps: [] } }
    useManageOrderStore.getState().setSeatMapResponse(mockResponse)
    expect(useManageOrderStore.getState().seatMapResponse).toEqual(mockResponse)
  })

  it('clears seat map response', () => {
    useManageOrderStore.getState().setSeatMapResponse({ data: {} })
    useManageOrderStore.getState().clearSeatMapResponse()
    expect(useManageOrderStore.getState().seatMapResponse).toBeNull()
  })
})

describe('manageOrderStore - setFromManageOrder', () => {
  it('does nothing when retrieveOrderDetails is null', () => {
    const { useGlobalStore } = require('@/common/store/globalStore')
    useGlobalStore.getState.mockReturnValue({ retrieveOrderDetails: null })
    useManageOrderStore.getState().setFromManageOrder()
    expect(useManageOrderStore.getState().flights).toEqual([])
    expect(useManageOrderStore.getState().passengers).toEqual([])
  })

  it('maps flights and passengers when retrieveOrderDetails is present', () => {
    const { useGlobalStore } = require('@/common/store/globalStore')
    const { mapToFlights, mapToPassengers } = require('@/modules/prime-booking/components/order-confirmation/components/seats/models/manageorder.dto')
    const mockDetails = { response: {} }
    useGlobalStore.getState.mockReturnValue({ retrieveOrderDetails: mockDetails })
    mapToFlights.mockReturnValue([mockFlight])
    mapToPassengers.mockReturnValue([mockPassenger])
    useManageOrderStore.getState().setFromManageOrder()
    expect(useManageOrderStore.getState().flights).toEqual([mockFlight])
    expect(useManageOrderStore.getState().passengers).toEqual([mockPassenger])
  })
})

describe('manageOrderStore - reset', () => {
  it('resets state to initial values', () => {
    useManageOrderStore.getState().setFlights([mockFlight])
    useManageOrderStore.getState().setPassengers([mockPassenger])
    useManageOrderStore.getState().setSelectedSeat(mockSelectedSeat)
    useManageOrderStore.getState().reset()
    const state = useManageOrderStore.getState()
    expect(state.flights).toEqual([])
    expect(state.passengers).toEqual([])
    expect(state.SelectedSeats).toEqual({})
    expect(state.seatMapResponse).toBeNull()
  })
})
