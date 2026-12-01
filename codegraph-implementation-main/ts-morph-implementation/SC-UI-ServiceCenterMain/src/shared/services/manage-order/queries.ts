import { gql } from "@apollo/client";

// String version for client-side API calls
export const RETRIEVE_ORDER_QUERY_STRING = gql`
 query retrieveOrder($input: RetriveOrderInput) {
  retrieveOrder(input: $input) {
    response {
      paymentStatus
      pendingAmount
      id
      creationDateTime
      creationPointOfSale {
        pointOfSaleId
        countryCode
      }
      pnrId
      expirationDateTime
      paymentTimeLimit
      lastModificationDateTime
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
        contactDetails {
          mobile {
            countryPhoneExtension
            countryCode
            number
            purpose
          }
          landline {
            countryCode
            number
            purpose
          }
          email {
            emailAddress
            purpose
          }
          address {
            addresseeName
            lines
            zipCode
            countryCode
            cityName
            stateCode
            postalBox
            purpose
          }
        }
        emergencyContactDetails {
          mobile {
            countryCode
            number
            purpose
          }
          landline {
            countryCode
            number
            purpose
          }
        }
      }
      services {
        id
        paymentStatus
        name
        code
        description
        quantity
        categoryType
        type
        flightIds
        statusCode
        parameters {
          code
          value
        }
        travelerId
        isChargeable
        price {
          unitPrices {
            travelerIds
            flightIds
            prices {
              baseAmount
              totalAmount
              currencyCode
              baseAmountDetails {
                value
                currencyCode
              }
              taxes {
                value
                currencyCode
              }
              totalTaxes
              surcharges {
                value
                currencyCode
              }
              totalSurcharges
              fees {
                value
                currencyCode
              }
              totalFees
            }
          }
          totalPrices {
            baseAmount
            totalAmount
            currencyCode
            baseAmountDetails {
              value
              currencyCode
            }
            taxes {
              value
              currencyCode
            }
            totalTaxes
            surcharges {
              value
              currencyCode
            }
            totalSurcharges
            fees {
              value
              currencyCode
            }
            totalFees
          }
        }
      }
      seats {
        id
        paymentStatus
        flightId
        statusCode
        seatSelections {
          seatNumber
          travelerId
          isChargeable
        }
        price {
          unitPrices {
            travelerIds
            flightIds
            prices {
              baseAmount
              totalAmount
              currencyCode
              baseAmountDetails {
                value
                currencyCode
              }
              taxes {
                value
                currencyCode
              }
              totalTaxes
              surcharges {
                value
                currencyCode
              }
              totalSurcharges
              fees {
                value
                currencyCode
              }
              totalFees
            }
          }
          totalPrices {
            baseAmount
            totalAmount
            currencyCode
            baseAmountDetails {
              value
              currencyCode
            }
            taxes {
              value
              currencyCode
            }
            totalTaxes
            surcharges {
              value
              currencyCode
            }
            totalSurcharges
            fees {
              value
              currencyCode
            }
            totalFees
          }
        }
      }
      remarks {
        type
        text
      }
      eligibilities {
        acknowledge {
          airBoundId
          disruption {
            isEligible
            nonEligibilityReasons {
              code
              title
            }
          }
          waitlistConfirmation {
            isEligible
            nonEligibilityReasons {
              code
              title
            }
          }
          seats {
            isEligible
            nonEligibilityReasons {
              code
              title
            }
          }
        }
        cancel {
          isEligible
        }
        cancelAndRefund {
          isEligible
          nonEligibilityReasons {
            code
            title
          }
        }
        change {
          airBoundId
          flightIds
          isEligible
          nonEligibilityReasons {
            code
            title
          }
          nonEligibilityReason
          isPenaltyApplied
          isRouteChangeAllowed
          waiverCodes
        }
      }
      refundAmount
      paymentInfo {
        id
        paymentType
        amount
        currencyCode
        ...on CardPayment {
          holderName
          cardNumber
          authorization
        }
      }
      frequentFlyerCards {
        travelerId
        tierLevel
        priorityCode
        id
        companyCode
        cardNumber
        allianceTierLevel
        alliancePriorityCode
      }
      dataList
    }
    # warnings {
    #   code
    #   message
    #   severity
    # }
  }
}

`;


export const MANAGE_ORDER_QUERY_STRING = RETRIEVE_ORDER_QUERY_STRING;