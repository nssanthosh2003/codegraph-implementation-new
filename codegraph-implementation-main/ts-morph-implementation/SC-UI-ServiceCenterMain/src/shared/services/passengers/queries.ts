import { gql } from '@apollo/client'

export const UPDATE_PASSENGER_INFORMATION = gql`
  mutation Mutation($passengerInput: AddPassengerInput!) {
    updatePassengerInformation(passengerInput: $passengerInput) {
      checkoutId
     warnings {
        code
        title
        detail
      }
      passengers {
        id
        tid
        associatedPassengerId
        passengerTypeCode
        identityDetails {
          title
          firstName
          lastName
          nameType
          dateOfBirth
          gender
        }
        contactDetails {
          mobile {
            tid
            id
            isDefault
            category
            number
            countryCode
            purposes
            addresseeName
            countrycode
          }
          email {
            id
            tid
            isDefault
            category
            emailAddress
            purposes
          }
          landline {
            id
            tid
            isDefault
            category
            number
            countryCode
            purposes
            addresseeName
            countrycode
          }
          address {
            id
            tid
            isDefault
            category
            addresseeName
            lines
            countryCode
            stateCode
            cityName
            zipCode
            postalBox
            purposes
          }
          fax {
            id
            tid
            isDefault
            category
            number
            countryCode
            purposes
            addresseeName
            countrycode
          }
        }
        frequentFlyer {
          id
          tid
          companyCode
          cardNumber
        }
        regulatoryDetails {
          id
          tid
          flightIds
          airlineCode
          regulatoryApisType
          regulatoryDocument {
            documentType
            number
            issuanceDate
            effectiveDate
            expiryDate
            issuanceLocation
            issuanceCountryCode
            applicableCountryCodes
            name {
              firstName
              middleName
              lastName
              title
              nameType
            }
            isPreferred
            nationalityCode
            gender
            birthDate
            remarks
            birthPlace
          }
        }
      }
    }
  }
`
export const PATCH_PASSENGER_INFORMATION = gql`
mutation Mutation($passengerInput: AddPassengerInput!) {
    patchPassengerInformation(passengerInput: $passengerInput) {
      checkoutId
       warnings {
        code
        title
        detail
      }
      passengers {
        id
        tid
        associatedPassengerId
        passengerTypeCode
        identityDetails {
          title
          firstName
          lastName
          nameType
          dateOfBirth
          gender
        }
        contactDetails {
          mobile {
            tid
            id
            isDefault
            category
            number
            countryCode
            purposes
            addresseeName
            countrycode
          }
          email {
            id
            tid
            isDefault
            category
            emailAddress
            purposes
          }
          landline {
            id
            tid
            isDefault
            category
            number
            countryCode
            purposes
            addresseeName
            countrycode
          }
          address {
            id
            tid
            isDefault
            category
            addresseeName
            lines
            countryCode
            stateCode
            cityName
            zipCode
            postalBox
            purposes
          }
          fax {
            id
            tid
            isDefault
            category
            number
            countryCode
            purposes
            addresseeName
            countrycode
          }
        }
        frequentFlyer {
          id
          tid
          companyCode
          cardNumber
        }
        regulatoryDetails {
          id
          tid
          flightIds
          airlineCode
          regulatoryApisType
          regulatoryDocument {
            documentType
            number
            issuanceDate
            effectiveDate
            expiryDate
            issuanceLocation
            issuanceCountryCode
            applicableCountryCodes
            name {
              firstName
              middleName
              lastName
              title
              nameType
            }
            isPreferred
            nationalityCode
            gender
            birthDate
            remarks
            birthPlace
          }
        }
      }
    }
  }
`