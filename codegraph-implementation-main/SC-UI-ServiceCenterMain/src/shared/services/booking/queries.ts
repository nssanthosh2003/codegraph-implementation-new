import { gql } from '@apollo/client'

export const CREATE_BOOKING_MUTATION = `
  mutation CreateBooking($cartItems: [CartItemInput!]!) {
    createBooking(cartItems: $cartItems) {
      order {
        orderId
        referenceId
        creationDate
        agentId
        channel
        paymentStatus
        payByDate
        primaryContact {
          name
          address
          phone
          email
        }
        outbound {
          flight
          segments
          sku
          flights
        }
        inbound {
          flight
          segments
          sku
          flights
        }
        priceSummary {
          total
          currency
          breakdown {
            fare
            fareTaxes
            services
            serviceTaxes
            fees
          }
        }
      }
    }
  }
`
