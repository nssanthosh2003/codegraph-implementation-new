import { gql } from '@apollo/client'

export const ADD_SERVICE = gql`
   mutation AddService($input: ServicesInput!) {
  addService(input: $input) {
    data {
      id
      descriptions {
        type
        content
      }
      flightIds
      travelerId
      quantity
    }
    dataLists
  }
}
`