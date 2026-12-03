import { gql } from '@apollo/client';
 
// String version for client-side API calls
export const RETRIEVE_ORDER_QUERY_STRING = gql`
 query RetrieveOrder($orderDetails: RetriveOrderInput) {
  retrieveOrder(input: $orderDetails) {
       warnings {
      code
      message
      title
    }
    response {
      id
      creationDateTime
      creationPointOfSale {
        pointOfSaleId
        countryCode
      }
      lastModificationDateTime
      paymentTimeLimit
      expirationDateTime
      pnrId
      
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
          taxes {
            value
            currencyCode
            code
          }
          totalTaxes {
            value
            currencyCode
          }
        }
      }
      
      connections {
        originLocationCode
        destinationLocationCode
        duration
        flights {
          id
          cabin
          bookingClass
          statusCode
          connectionTime
          fareFamilyCode
        }
      }
      
      passengers {
        id
        passengerTypeCode
        identityDetails {
          firstName
          lastName
          isPreferred
          title
          dateOfBirth
          nameType
          accompanyingTravelerId
        }
        contactDetails {
          travelerIds
          email {
            emailAddress
            purpose
          }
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
        type
        categoryType
        flightIds
        statusCode
        travelerId
        isChargeable
        parameters {
          code
          value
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
        flightId
        statusCode
        seatSelections {
          seatNumber
          travelerId
          isChargeable
          seatCharacteristics {
            code
          }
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
                __typename
              }
              taxes {
                value
                currencyCode
                __typename
              }
              totalTaxes
              surcharges {
                value
                currencyCode
                __typename
              }
              totalSurcharges
              fees {
                value
                currencyCode
                __typename
              }
              totalFees
              __typename
            }
            __typename
          }
          totalPrices {
            baseAmount
            totalAmount
            currencyCode
            baseAmountDetails {
              value
              currencyCode
              __typename
            }
            taxes {
              value
              currencyCode
              __typename
            }
            totalTaxes
            surcharges {
              value
              currencyCode
              __typename
            }
            totalSurcharges
            fees {
              value
              currencyCode
              __typename
            }
            totalFees
            __typename
          }
          __typename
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
      
      paymentInfo {
        id
        paymentType
        amount
        currencyCode
        ... on CardPayment {
          authorization
          cardNumber
          holderName
        }
      }
      
      paymentStatus
      
      travelDocuments {
        id
        flightIds
        serviceIds
        travelerIds
        documentType
        status
        price {
          base
          total
          currencyCode
          taxes {
            value
            currencyCode
            code
          }
          totalTaxes
          priceBreakdowns {
            currencyCode
            amount
            value
            priceQualifier
            priceBreakdownType
            applicability {
              id
              type
            }
          }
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

      farePerPassenger {
        id
        air {
          price {
            unitPrices {
              travelerIds
              flightIds
              prices {
                base
                total
                taxes {
                  value
                  code
                  category
                }
                totalTaxes
                totalRefundableTaxes
                fees {
                  value
                  code
                  nature
                }
                totalFees
                totalSurcharges
                surcharges {
                  value
                  code
                  category
                }
                discount {
                  originalBase
                  originalTotal
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
                currencyCode
              }
            }
            totalPrices {
              base
              total
              taxes {
                value
                code
                category
              }
              totalTaxes
              totalRefundableTaxes
              fees {
                value
                code
                nature
              }
              totalFees
              totalSurcharges
              surcharges {
                value
                code
                category
              }
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
              currencyCode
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
              formattedConnectionTime {
                hours
                minutes
                seconds
              }
              fareFamilyCode
            }
            duration
            formattedDuration {
              hours
              minutes
              seconds
            }
          }
        }
        passengerType
        price {
          unitPrices {
            travelerIds
            flightIds
            prices {
              base
              total
              taxes {
                value
                code
                category
              }
              totalTaxes
              totalRefundableTaxes
              fees {
                value
                code
                nature
              }
              totalFees
              totalSurcharges
              surcharges {
                value
                code
                category
              }
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
              currencyCode
            }
          }
          totalPrices {
            base
            total
            taxes {
              value
              code
              category
            }
            totalTaxes
            totalRefundableTaxes
            fees {
              value
              code
              nature
            }
            totalFees
            totalSurcharges
            surcharges {
              value
              code
              category
            }
            discount {
              originalBase
              originalTotal
              originalTotalTaxes
              discountCode
              discountCodes
            }
            currencyCode
          }
        }
        seats {
          id
          flightId
          seatSelections {
            seatNumber
            travelerId
            isChargeable
          }
          statusCode
          price {
            unitPrices {
              travelerIds
              flightIds
              prices {
                base
                total
                taxes {
                  value
                  code
                  category
                }
                totalTaxes
                totalRefundableTaxes
                fees {
                  value
                  code
                  nature
                }
                totalFees
                totalSurcharges
                surcharges {
                  value
                  code
                  category
                }
                discount {
                  originalBase
                  originalTotal
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
                currencyCode
              }
            }
            totalPrices {
              base
              total
              taxes {
                value
                code
                category
              }
              totalTaxes
              totalRefundableTaxes
              fees {
                value
                code
                nature
              }
              totalFees
              totalSurcharges
              surcharges {
                value
                code
                category
              }
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
              currencyCode
            }
          }
        }
        services {
          name
          code
          quantity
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
                base
                total
                taxes {
                  value
                  code
                  category
                }
                totalTaxes
                totalRefundableTaxes
                fees {
                  value
                  code
                  nature
                }
                totalFees
                totalSurcharges
                surcharges {
                  value
                  code
                  category
                }
                discount {
                  originalBase
                  originalTotal
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
                currencyCode
              }
            }
            totalPrices {
              base
              total
              taxes {
                value
                code
                category
              }
              totalTaxes
              totalRefundableTaxes
              fees {
                value
                code
                nature
              }
              totalFees
              totalSurcharges
              surcharges {
                value
                code
                category
              }
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
              currencyCode
            }
          }
        }
      }
    }
      
  }
    
}
 
`;
