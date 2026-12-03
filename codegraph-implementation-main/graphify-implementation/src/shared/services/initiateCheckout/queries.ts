import { gql } from '@apollo/client'
 
export const INITIATE_CHECKOUT_MUTATION = gql`
 
  mutation InitateCheckout($CheckoutRequest : CheckoutRequest!)
{
  InitateCheckout(CheckoutRequest: $CheckoutRequest)
  {
    response {
        cartId
        checkoutId
        airofferid
        passengers {
            passengerTypeCode
            passengerId
        }
        airlinecode
        air {
            price {
                unitPrices {
                    travelerIds
                    prices {
                        base
                        total
                        taxes {
                            value
                            currencyCode
                            code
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
                # totalPrices {
                #     value
                #     currencyCode
                # }  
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
    dataList
  }    
}
`