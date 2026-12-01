export interface SeatMapInput {
  checkoutId: string
  flightId: string
}

export interface SeatMapResponse {
  warnings: Array<{
    code: string
    detail: string
  }>
  data: {
    flight: {
      marketingAirlineCode: string
      marketingFlightNumber: string
      departure: {
        locationCode: string
      }
      arrival: {
        locationCode: string
      }
      aircraftCode: string
      aircraftConfigurationVersion: string
      cabin: string
    }
    seatmaps: Array<{
      computedCoordinates: boolean
      decks: Array<{
        deckType: string
        deckDimensions: {
          width: number
          length: number
          exitRowsX: number[]
        }
        firstAvailableSeat: {
          seatNumber: string
          x: number
        }
        cheapestSeat: {
          cabin: string
          seatNumber: string
          travelers: Array<{
            id: string
            seatCharacteristicsCodes: string[]
            seatAvailabilityStatus: string
            prices: {
              base: number
              total: number
              currencyCode: string
              totalTaxes: number
              discount: {
                discountCode: string
                originalTotal: number
              }
            }
          }>
          coordinates: {
            x: number
            y: number
          }
        }
        facilities: Array<{
          code: string
          column: string
          row: number
          position: string
        }>
        seats: Array<{
          cabin: string
          seatNumber: string
          travelers: Array<{
            id: string
            seatAvailabilityStatus: string
            seatCharacteristicsCodes: string[]
            prices: {
              base: number
              currencyCode: string
              total: number
              totalTaxes: number
              discount: {
                discountCode: string
                originalTotal: number
              }
            }
          }>
          coordinates: {
            x: number
            y: number
          }
        }>
      }>
    }>
  }
}