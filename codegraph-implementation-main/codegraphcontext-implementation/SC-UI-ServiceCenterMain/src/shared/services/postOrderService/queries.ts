import { gql } from '@apollo/client';

export const GET_SERVICES_CATALOGUE_BY_ORDER_ID = gql`
query GetServicesCatalogue($orderId: String!, $params: ServiceQueryParams, $orderMeta: OrderMetadata) {
  getServicesCatalogueByOrderId(orderId: $orderId, params: $params, orderMeta: $orderMeta) {
    system
    clientFactToken
    datalist {
      aircraft
      airline
      country
      currency
      flights
      location
      tax
    }
    flights {
      destination
      id
      origin
    }
    passengersV3 {
      id
      type
      title
      firstName
      lastName
    }
    serviceTypes {
      unitType
      unitLevel
      categoryTypes
    }
    connections {
      destination
      origin
      passengers {
        id
        firstName
        lastName
        type
        SKUs {
          name
          code
          id
          level
          oncePerPassengerPerFlight
          typeLevel
          ignoredFlightsIfBoundLevel
          price {
            totalPrices {
              baseAmount
              baseAmountDetails {
                value
                currencyCode
              }
              currencyCode
              fees {
                currencyCode
                value
              }
              surcharges {
                currencyCode
                value
              }
              taxes {
                currencyCode
                value
              }
              totalAmount
              totalFees
              totalSurcharges
              totalTaxes
              discount {
                originalTotal
                originalBase
                originalTotalTaxes
                discountCode
                discountCodes
              }
            }
            unitPrices {
              flightIds
              prices {
                baseAmount
                baseAmountDetails {
                  value
                  currencyCode
                }
                currencyCode
                fees {
                  currencyCode
                  value
                }
                surcharges {
                  currencyCode
                  value
                }
                taxes {
                  currencyCode
                  value
                }
                totalAmount
                totalFees
                totalSurcharges
                totalTaxes
                discount {
                  originalTotal
                  originalBase
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
              }
              travelerIds
            }
          }
          quotaStatus
          quota
          serviceCapping
          serviceCategory
          serviceRanking
          unitCapping
          unitRanking
          unitType
        }
        segments {
          flightId
          SKUs {
            code
            id
            level
            name
            oncePerPassengerPerFlight
            typeLevel
            ignoredFlightsIfBoundLevel
            price {
              totalPrices {
                baseAmount
                baseAmountDetails {
                  value
                  currencyCode
                }
                currencyCode
                fees {
                  currencyCode
                  value
                }
                surcharges {
                  currencyCode
                  value
                }
                taxes {
                  currencyCode
                  value
                }
                totalAmount
                totalFees
                totalSurcharges
                totalTaxes
                discount {
                  originalTotal
                  originalBase
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
              }
              unitPrices {
                flightIds
                prices {
                  baseAmount
                  baseAmountDetails {
                    value
                    currencyCode
                  }
                  currencyCode
                  fees {
                    currencyCode
                    value
                  }
                  surcharges {
                    currencyCode
                    value
                  }
                  taxes {
                    currencyCode
                    value
                  }
                  totalAmount
                  totalFees
                  totalSurcharges
                  totalTaxes
                  discount {
                    originalTotal
                    originalBase
                    originalTotalTaxes
                    discountCode
                    discountCodes
                  }
                }
                travelerIds
              }
            }
            quotaStatus
            quota
            serviceCapping
            serviceCategory
            serviceRanking
            unitCapping
            unitRanking
            unitType
          }
        }
        availableServices {
          services
          SKU {
            SKUId
            SKUCode
            SKUName
            seatsLeft
            restrictions
            cabinClass
            services {
              flightId
              services
            }
            prices {
              totalPrices {
                baseAmount
                curCode
                taxSummary {
                  amount
                  taxCode
                  taxName
                }
                totalAmount
                totalTaxAmount
              }
              unitPrices {
                paxID
                prices {
                  baseAmount
                  curCode
                  taxSummary {
                    amount
                    taxCode
                    taxName
                  }
                  totalAmount
                  totalTaxAmount
                }
              }
            }
          }
        }
      }
    }
  }
}
`;

export const ADD_POST_ORDER_SERVICES = gql`
mutation AddPostOrderServices($input: PostOrderAddServiceInput!) {
  addPostOrderServices(input: $input) {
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
`;
