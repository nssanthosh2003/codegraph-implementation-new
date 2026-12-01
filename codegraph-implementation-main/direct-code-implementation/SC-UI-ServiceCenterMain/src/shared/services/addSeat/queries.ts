import { gql } from '@apollo/client';

export const ADD_SEAT = gql`
  mutation AddSeat($input: SeatInput!) {
  addSeat(input: $input) {
    data {
      seats {
        id
        flightId
        seat {
          travelerId
          seatNumber
          isExempted
          isChargeable
          seatCharacteristics {
            code
          }
          bundleId
          type
          category
          Services
          code
           prices {
          totalPrices {
            base
            currencyCode
            total
            totalSurcharges
            totalTaxes
            discount {
              originalTotal
              discountCode
            }
          }
          unitPrices {
            travelerIds
            flightIds
            prices {
              totalTaxes
              total
              currencyCode
              base
              discount {
                discountCode
                originalTotal
              }
            }
          }
        }
        }
      }
      services {
        travelerId
        quantity
        id
        flightIds
        descriptions {
          type
          content
        }
        parameters {
          code
          value
        }
        packDetails {
          subServiceIds
        }
        prices {
          unitPrices {
           
            prices {
              totalTaxes
              total
              currencyCode
              base
              discount {
                originalTotal
                discountCode
              }
            }
            travelerIds
            flightIds
          }
          totalPrices {
            base
            totalTaxes
            totalSurcharges
            total
            currencyCode
            discount {
              originalTotal
              discountCode
            }
          }
        }
      }
    }
    dataLists
  }
}
`;