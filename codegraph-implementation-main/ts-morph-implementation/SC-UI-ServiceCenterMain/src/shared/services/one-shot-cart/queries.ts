import { gql } from "@apollo/client";

export const ONE_SHOT_CART_QUERY = gql`
mutation CreateCart($input: CreateCart!) {
  createCart(requestBody: $input) {
    dataList {
      aircraft
      airline
      bookingStatus
      country
      currency
      flights
      location
      meal
      tax
    }
    response {
      cartId
      checkoutId
      airofferid
      airlinecode
      passengers {
        passengerTypeCode
        passengerId
        oldPassengerId
        copyContactsToPassengers
        contacts {
            oldContactId
            contactId
        }
        frequentFlyer {
            tid
            oldFrequentFlyerId
            frequentFlyerId
        }
      }
      air {
        price {
          unitPrices {
            travelerIds
            prices {
              base
              total
              taxes {
                code
                currencyCode
                value
              }
              totalTaxes
              fees {
                value
                currencyCode
                nature
              }
              totalFees
            }
          }
          totalPrices {
            base
            total
            totalTaxes
            fees {
              value
              currencyCode
              nature
            }
            totalFees
          }
        }
        connections {
          originLocationCode
          destinationLocationCode
          flights {
            id
            cabin
            bookingClass
            statusCode
            connectionTime
            fareFamilyCode
          }
          duration
        }
      }
    }
    warnings {
      severity
      message
      code
    }
  }
}
`;