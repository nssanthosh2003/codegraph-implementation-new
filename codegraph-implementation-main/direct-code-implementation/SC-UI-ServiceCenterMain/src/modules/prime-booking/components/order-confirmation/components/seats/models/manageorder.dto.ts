import { Flight, Passenger } from './postseat.type'

interface ManageOrderData {
  connections: {
    originLocationCode: string
    destinationLocationCode: string
    flights: { id: string }[]
  }[]
  passengers: {
    id: string
    passengerTypeCode: string
    identityDetails: {
      firstName: string
      lastName: string
      title: string
    }
  }[]
  dataList: {
    flights: Record<
      string,
      {
        marketingAirlineCode: string
        operatingAirlineCode: string
        marketingFlightNumber: string
        departure: {
          locationCode: string
          dateTime: string
          terminal?: string
        }
        arrival: {
          locationCode: string
          dateTime: string
          terminal?: string
        }
        aircraftCode: string
        duration: number
        isOpenSegment: boolean
        isSecureFlight: boolean
      }
    >
    airline: Record<string, string>
    aircraft: Record<string, string>
  }
}

interface ManageOrderRetrieveData {
  response: ManageOrderData
}

export function mapToFlights(data: ManageOrderRetrieveData): Flight[] {
  const flights: Flight[] = []
  const responseData = data.response

  responseData.connections.forEach((connection) => {
    connection.flights.forEach((flightRef) => {
      const flightDetail = responseData.dataList.flights[flightRef.id]
      if (!flightDetail) return

      const airlineName = responseData.dataList.airline[flightDetail.operatingAirlineCode]
      const aircraftName = responseData.dataList.aircraft[flightDetail.aircraftCode]
      if (!airlineName || !aircraftName) return

      flights.push({
        flightId: flightRef.id,
        origin: flightDetail.departure.locationCode,
        destination: flightDetail.arrival.locationCode,
        marketingAirlineCode: flightDetail.marketingAirlineCode,
        marketingAirlineNumber: flightDetail.marketingFlightNumber,
        operationAirlineName: airlineName,
        aircraftName,
      })
    })
  })
  return flights
}

export function mapToPassengers(data: ManageOrderRetrieveData): Passenger[] {
  return data.response.passengers.map((passenger) => ({
    passengerId: passenger.id,
    firstName: passenger.identityDetails.firstName,
    lastName: passenger.identityDetails.lastName,
    passengerType: passenger.passengerTypeCode,
    title: passenger.identityDetails.title,
  }))
}
