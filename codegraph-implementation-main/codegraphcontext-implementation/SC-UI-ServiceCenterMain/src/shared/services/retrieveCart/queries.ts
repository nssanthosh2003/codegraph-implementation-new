import { gql } from "@apollo/client";

export const RETRIEVE_CART_QUERY = gql`
  query RetrieveCart($checkoutId: String!) {
    retrieveCart(checkoutID: $checkoutId) {
      response {
        checkoutID
        air {
          price {
            totalPrices {
              base
              total
              currencyCode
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
              surcharges {
                value
                code
                category
              }
              totalSurcharges
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
            }
          }
          connections {
            originLocationCode
            destinationLocationCode
            duration
            formattedDuration {
              hours
              minutes
              seconds
            }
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
            totalPrices {
              base
              total
              currencyCode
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
              surcharges {
                value
                code
                category
              }
              totalSurcharges
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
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
            totalPrices {
              base
              total
              currencyCode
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
              surcharges {
                value
                code
                category
              }
              totalSurcharges
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
            }
          }
        }
        productCombinations {
          id
          tid
          travelerId
          flightIds
          rules {
            ruleType
            name
          }
          products {
            productType
            name
            code
            description
          }
          price {
            totalPrices {
              base
              total
              currencyCode
              totalTaxes
              totalFees
              totalSurcharges
            }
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
            mobile {
              countryCode
              number
              purpose
              countryPhoneExtension
            }
            landline {
              countryCode
              number
              purpose
              countryPhoneExtension
            }
            email {
              emailAddress
              purpose
            }
            address {
              addressName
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
              countryPhoneExtension
            }
            landline {
              countryCode
              number
              purpose
              countryPhoneExtension
            }
          }
        }
        farePerPassengers {
          id
          passengerType
          air {
            price {
              totalPrices {
                base
                total
                currencyCode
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
                surcharges {
                  value
                  code
                  category
                }
                totalSurcharges
                discount {
                  originalBase
                  originalTotal
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
              }
            }
            connections {
              originLocationCode
              destinationLocationCode
              duration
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
              totalPrices {
                base
                total
                currencyCode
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
                surcharges {
                  value
                  code
                  category
                }
                totalSurcharges
                discount {
                  originalBase
                  originalTotal
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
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
              totalPrices {
                base
                total
                currencyCode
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
                surcharges {
                  value
                  code
                  category
                }
                totalSurcharges
                discount {
                  originalBase
                  originalTotal
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
              }
            }
          }
          bundles {
            name
            code
            quantity
            type
            flightIds
            statusCode
            travelerId
            isChargeable
            price {
              totalPrices {
                base
                total
                currencyCode
                totalTaxes
              }
            }
            associatedService {
              name
              code
              quantity
            }
          }
          productCombinations {
            id
            tid
            travelerId
            flightIds
            rules {
              ruleType
              name
            }
            products {
              productType
              name
              code
              description
            }
            price {
              totalPrices {
                base
                total
                currencyCode
                totalTaxes
                totalFees
                totalSurcharges
              }
            }
          }
          price {
            totalPrices {
              base
              total
              currencyCode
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
              surcharges {
                value
                code
                category
              }
              totalSurcharges
              discount {
                originalBase
                originalTotal
                originalTotalTaxes
                discountCode
                discountCodes
              }
            }
          }
        }
      }
      dataList {
        location
        flights
        currency
        bookingStatus
        airline
        country
        aircraft
        tax
        meal
      }
    }
  }
`;