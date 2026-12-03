import { gql } from '@apollo/client'

export const GET_SEAT_MAP_BY_ORDER_ID = gql`
   query SeatMap($orderId: String!, $flightId: String!, $params: SeatQueryParams) {
  getSeatMapByOrderId(orderId: $orderId, flightId: $flightId, params: $params) {
    system
    warnings {
      code
      detail
    }
    data {
      seatSelections {
        seatNumber
        travelerId
      }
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
              associatedOfferItem {
                href
                id
                type
              }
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
          }
          seats {
            cabin
            seatNumber
            travelers {
              id
              associatedOfferItem {
                href
                id
                type
              }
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
