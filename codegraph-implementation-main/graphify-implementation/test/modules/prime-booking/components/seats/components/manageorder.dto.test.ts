import { mapToFlights, mapToPassengers } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/models/manageorder.dto'

const mockData = {
  response: {
    connections: [
      {
        originLocationCode: 'LHR',
        destinationLocationCode: 'DEL',
        flights: [{ id: 'FL001' }, { id: 'FL002' }],
      },
    ],
    passengers: [
      {
        id: 'PAX1',
        passengerTypeCode: 'ADT',
        identityDetails: { firstName: 'John', lastName: 'Doe', title: 'Mr' },
      },
      {
        id: 'PAX2',
        passengerTypeCode: 'CHD',
        identityDetails: { firstName: 'Jane', lastName: 'Doe', title: 'Ms' },
      },
    ],
    dataList: {
      flights: {
        FL001: {
          marketingAirlineCode: 'AI',
          operatingAirlineCode: 'AI',
          marketingFlightNumber: '101',
          departure: { locationCode: 'LHR', dateTime: '2024-01-01T10:00:00' },
          arrival: { locationCode: 'DEL', dateTime: '2024-01-01T22:00:00' },
          aircraftCode: 'B77W',
          duration: 480,
          isOpenSegment: false,
          isSecureFlight: false,
        },
        FL002: {
          marketingAirlineCode: 'AI',
          operatingAirlineCode: 'AI',
          marketingFlightNumber: '102',
          departure: { locationCode: 'DEL', dateTime: '2024-01-02T08:00:00' },
          arrival: { locationCode: 'BOM', dateTime: '2024-01-02T10:00:00' },
          aircraftCode: 'A320',
          duration: 120,
          isOpenSegment: false,
          isSecureFlight: false,
        },
      },
      airline: {
        AI: 'Air India',
      },
      aircraft: {
        B77W: 'Boeing 777',
        A320: 'Airbus A320',
      },
    },
  },
}

describe('mapToFlights', () => {
  it('maps flights correctly from order data', () => {
    const flights = mapToFlights(mockData)
    expect(flights).toHaveLength(2)
    expect(flights[0].flightId).toBe('FL001')
    expect(flights[0].origin).toBe('LHR')
    expect(flights[0].destination).toBe('DEL')
    expect(flights[0].marketingAirlineCode).toBe('AI')
    expect(flights[0].marketingAirlineNumber).toBe('101')
    expect(flights[0].operationAirlineName).toBe('Air India')
    expect(flights[0].aircraftName).toBe('Boeing 777')
  })

  it('maps second flight correctly', () => {
    const flights = mapToFlights(mockData)
    expect(flights[1].flightId).toBe('FL002')
    expect(flights[1].origin).toBe('DEL')
    expect(flights[1].destination).toBe('BOM')
    expect(flights[1].aircraftName).toBe('Airbus A320')
  })

  it('skips flight when flight detail is missing', () => {
    const dataWithMissingFlight = {
      response: {
        ...mockData.response,
        connections: [
          {
            originLocationCode: 'LHR',
            destinationLocationCode: 'DEL',
            flights: [{ id: 'FL999' }],
          },
        ],
      },
    }
    const flights = mapToFlights(dataWithMissingFlight)
    expect(flights).toHaveLength(0)
  })

  it('skips flight when airline name is missing', () => {
    const dataWithMissingAirline = {
      response: {
        ...mockData.response,
        dataList: {
          ...mockData.response.dataList,
          airline: {},
        },
      },
    }
    const flights = mapToFlights(dataWithMissingAirline)
    expect(flights).toHaveLength(0)
  })

  it('skips flight when aircraft name is missing', () => {
    const dataWithMissingAircraft = {
      response: {
        ...mockData.response,
        dataList: {
          ...mockData.response.dataList,
          aircraft: {},
        },
      },
    }
    const flights = mapToFlights(dataWithMissingAircraft)
    expect(flights).toHaveLength(0)
  })

  it('returns empty array when no connections', () => {
    const emptyData = {
      response: {
        ...mockData.response,
        connections: [],
      },
    }
    const flights = mapToFlights(emptyData)
    expect(flights).toHaveLength(0)
  })
})

describe('mapToPassengers', () => {
  it('maps passengers correctly', () => {
    const passengers = mapToPassengers(mockData)
    expect(passengers).toHaveLength(2)
    expect(passengers[0].passengerId).toBe('PAX1')
    expect(passengers[0].firstName).toBe('John')
    expect(passengers[0].lastName).toBe('Doe')
    expect(passengers[0].passengerType).toBe('ADT')
    expect(passengers[0].title).toBe('Mr')
  })

  it('maps second passenger correctly', () => {
    const passengers = mapToPassengers(mockData)
    expect(passengers[1].passengerId).toBe('PAX2')
    expect(passengers[1].passengerType).toBe('CHD')
    expect(passengers[1].title).toBe('Ms')
  })

  it('returns empty array when no passengers', () => {
    const emptyData = {
      response: { ...mockData.response, passengers: [] },
    }
    const passengers = mapToPassengers(emptyData)
    expect(passengers).toHaveLength(0)
  })
})
