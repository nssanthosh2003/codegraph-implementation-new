import { gql } from '@apollo/client'

export const GET_SEAT_MAP = gql`
  query ExampleQuery($input: SeatMapInput!) {
  
  getSeatMap(input: $input) {
    warnings {
      code
      detail
    }
    data {
        services
      flight {
        marketingAirlineCode
        marketingFlightNumber
        departure {
          locationCode
        }
        arrival {
          locationCode
        }
        aircraftCode
        aircraftConfigurationVersion
        cabin
      }
      seatmaps {
        computedCoordinates
        decks {
          deckType
          deckDimensions {
            width
            length
            exitRowsX
            startWingsX
            endWingsX
          }
          firstAvailableSeat {
            seatNumber
            x
          }
          cheapestSeat {
            cabin
            seatNumber
            travelers {
              id
              seatCharacteristicsCodes
              seatAvailabilityStatus
              prices {
                base
                total
                currencyCode
                totalTaxes
                discount {
                  originalTotal
                  discountCode
                }
              }
            }
            coordinates {
              x
              y
            }
          }
          facilities {
            code
            column
            row
            position
            coordinates {
              x
              y
            }
          }
          seats {
            cabin
            seatNumber
            travelers {
              id
            packServiceIds
              seatAvailabilityStatus
              seatCharacteristicsCodes
              prices {
                base
                currencyCode
                total
                totalTaxes
                discount {
                  discountCode
                  originalTotal
                }
              }
            }
            coordinates {
              x
              y
            }
          }
        }
      }
    }
    dataLists
  }
}
 
`