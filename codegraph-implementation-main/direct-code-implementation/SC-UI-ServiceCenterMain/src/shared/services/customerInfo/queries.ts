import {gql} from '@apollo/client'

export const GET_CUSTOMER_INFO = gql`
    query GetCustomerInfo($input: CustomerSearchInput!) {
    getCustomerInfo(input: $input) {
    contactName
    contactLastName
    contactFirstName
    contactEmail
    contactPhone
    frequentFlyerNumber
    bookingReference
  }
}
`