import { gql } from "@apollo/client";

export const GET_SERVICES_CATALOGUE = gql`
  query GetServicesCatalogue(
    $checkoutId: String!
    $params: ServiceQueryParams
  ) {
    getServicesCatalogue(checkoutId: $checkoutId, params: $params) {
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
            code
            name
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
          serviceBundles {
            id
            code
            travelerId
            flightIds
            quotaStatus
            products {
              id
              productType
              flightId
              quota
              quotaStatus
              descriptions {
                type
                content
              }
              bundleSku {
                name
                unitType
                serviceCategory
                level
                typeLevel
                code
                unitRanking
                serviceRanking
              }
            }
            prices {
              unitPrices {
                travelerIds
                flightIds
                prices {
                  baseAmount
                  totalAmount
                  currencyCode
                  totalTaxes
                  totalSurcharges
                  totalFees

                  taxes {
                    value
                    currencyCode
                  }

                  surcharges {
                    value
                    currencyCode
                  }

                  fees {
                    value
                    currencyCode
                  }

                  discount {
                    originalTotal
                    originalBase
                    originalTotalTaxes
                    discountCode
                    discountCodes
                  }
                }
              }

              totalPrices {
                baseAmount
                totalAmount
                currencyCode
                totalTaxes
                totalSurcharges
                totalFees

                taxes {
                  value
                  currencyCode
                }

                surcharges {
                  value
                  currencyCode
                }

                fees {
                  value
                  currencyCode
                }

                discount {
                  originalTotal
                  originalBase
                  originalTotalTaxes
                  discountCode
                  discountCodes
                }
              }
            }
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
            serviceBundles {
              id
              code
              travelerId
              flightIds
              quotaStatus
              products {
                id
                productType
                flightId
                quota
                quotaStatus
                descriptions {
                  type
                  content
                }
                bundleSku {
                  name
                  unitType
                  serviceCategory
                  level
                  typeLevel
                  code
                  unitRanking
                  serviceRanking
                }
              }
              prices {
                unitPrices {
                  travelerIds
                  flightIds
                  prices {
                    baseAmount
                    totalAmount
                    currencyCode
                    totalTaxes
                    totalSurcharges
                    totalFees

                    taxes {
                      value
                      currencyCode
                    }

                    surcharges {
                      value
                      currencyCode
                    }

                    fees {
                      value
                      currencyCode
                    }

                    discount {
                      originalTotal
                      originalBase
                      originalTotalTaxes
                      discountCode
                      discountCodes
                    }
                  }
                }

                totalPrices {
                  baseAmount
                  totalAmount
                  currencyCode
                  totalTaxes
                  totalSurcharges
                  totalFees

                  taxes {
                    value
                    currencyCode
                  }

                  surcharges {
                    value
                    currencyCode
                  }

                  fees {
                    value
                    currencyCode
                  }

                  discount {
                    originalTotal
                    originalBase
                    originalTotalTaxes
                    discountCode
                    discountCodes
                  }
                }
              }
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
