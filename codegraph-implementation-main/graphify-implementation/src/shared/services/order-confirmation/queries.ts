import { gql } from '@apollo/client';
 
export const ORDER_CONFIRMATION_QUERY = gql`
mutation ConfirmCheckout($checkoutID: String!) {
        ConfirmCheckout(CheckoutConfirmRequest: {  
          checkoutID: $checkoutID
        }) {
          id
          creationDateTime
          expirationDateTime
          paymentTimeLimit
          air {
            price {
              unitPrices {
                travelerIds
                flightIds
                prices {
                  base {
                    value
                    currencyCode
                  }
                  total {
                    value
                    currencyCode
                  }
                  taxes {
                    value
                    currencyCode
                    code
                  }
                  totalTaxes {
                    value
                    currencyCode
                  }
                  totalRefundableTaxes {
                    value
                    currencyCode
                  }
                  fees {
                    value
                    currencyCode
                    nature
                  }
                  totalFees {
                    value
                    currencyCode
                  }
                }
              }
              totalPrices {
                base {
                  value
                  currencyCode
                }
                total {
                  value
                  currencyCode
                }
                totalTaxes {
                  value
                  currencyCode
                }
                totalRefundableTaxes {
                  value
                  currencyCode
                }
                totalFees {
                  value
                  currencyCode
                }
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
          passengers {
            passengerTypeCode
            id
            identityDetails {
              firstName
              lastName
              title
              nameType
              isPreferred
              dateOfBirth
              accompanyingTravelerId
            }
          }
          services {
            name
            quantity
            flightIds
            statusCode
            parameters {
              code
              value
            }
            travelerId
            isChargeable
          }
          remarks {
            type
            text
          }
          dataList
        }
      }
`;
 