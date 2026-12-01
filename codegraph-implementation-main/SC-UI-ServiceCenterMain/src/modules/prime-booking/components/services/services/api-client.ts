// API client for fetching seat maps and services

import type { GetSeatMapResponse, GetServicesCatalogueResponse } from "../lib/api-types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api"

export async function fetchSeatMap(checkoutId: string, flightId: string): Promise<GetSeatMapResponse> {
  const query = `
    query ExampleQuery($input: SeatMapInput!) {
  
  getSeatMap(input: $input) {
    warnings {
      code
      detail
    }
    data {
      flight {
        marketingAirlineCode
        marketingFlightNumber
        departure {
          locationCode
        }
        arrival {
          locationCode
        }
        aircraftCode
        aircraftConfigurationVersion
        cabin
      }
      seatmaps {
        computedCoordinates
        decks {
          deckType
          deckDimensions {
            width
            length
            exitRowsX
            startWingsX
            endWingsX
          }
          firstAvailableSeat {
            seatNumber
            x
          }
          cheapestSeat {
            cabin
            seatNumber
            travelers {
              id
              seatCharacteristicsCodes
              seatAvailabilityStatus
              prices {
                base
                total
                currencyCode
                totalTaxes
                discount {
                  originalTotal
                  discountCode
                }
              }
            }
            coordinates {
              x
              y
            }
          }
          facilities {
            code
            column
            row
            position
            coordinates {
              x
              y
            }
          }
          seats {
            cabin
            seatNumber
            travelers {
              id
              seatAvailabilityStatus
              seatCharacteristicsCodes
              prices {
                base
                currencyCode
                total
                totalTaxes
                discount {
                  discountCode
                  originalTotal
                }
              }
            }
            coordinates {
              x
              y
            }
          }
        }
      }
    }
  }
}
 
  `

  const response = await fetch(`${API_BASE_URL}/graphql`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      variables: { input: { checkoutId, flightId } },
    }),
  })

  const result = await response.json()
  return result.data.getSeatMap
}

export async function fetchServicesCatalogue(checkoutId: string): Promise<GetServicesCatalogueResponse> {
  const query = `
    query GetServicesCatalogue($checkoutId: String!) {
      getServicesCatalogue(checkoutId: $checkoutId) {
        connections {
          destination
          origin
          passengers {
            id
            firstName
            lastName
            type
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
            SKUs {
              name
              oncePerPassengerPerFlight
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
                name
              }
            }
          }
        }
      }
    }
  `

  const response = await fetch(`${API_BASE_URL}/graphql`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      variables: { checkoutId },
    }),
  })

  const result = await response.json()
  return result.data
}
