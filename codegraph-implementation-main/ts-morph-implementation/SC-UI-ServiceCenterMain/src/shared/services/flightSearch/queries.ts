import { gql } from '@apollo/client'

export const FLIGHT_SEARCH_QUERY = gql`
query Offer($offerRequest: OfferRequest!) {
  getOffers(OfferRequest: $offerRequest) {
    warnings
     info{
      message
      type
    }
    response {
      dataLists
      connections {
        departureLocationCode
        arrivalLocationCode
        flightProducts {
          ranking
          duration
          FormatedDuration
          daysIndication
          segments {
            flightId
            connectionTime
            formatedConnectionTime
          }
          flightSKUs {
            SKUId
            SKUCode
            SKUName
            cabinClass
            lowestFairIndication
            seatsLeft
            prices {
              unitPrices {
                paxID
                prices {
                  baseAmount
                  totalAmount
                  curCode
                  totalTaxAmount
                  taxSummary {
                    amount
                    taxCode
                    taxName
                    }
                    discount {
                      discountCode
                      originalTotal
                    }
                }
              }
              totalPrices {
                baseAmount
                totalAmount
                curCode
                totalTaxAmount
                taxSummary {
                  amount
                  taxCode
                  taxName
                }
                  discount {
                  discountCode
                  originalTotal
                }
              }
              previousSelectedBound {
                priceDifference
              }
            }
            services {
              flightId
              services
            }
            restrictions
          }
        }
      }
    }
  }
}
`
