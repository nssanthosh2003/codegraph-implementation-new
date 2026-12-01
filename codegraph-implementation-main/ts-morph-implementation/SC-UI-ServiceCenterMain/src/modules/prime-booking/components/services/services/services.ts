// Services API client for server-side calls
import { gql } from '@apollo/client'
import { getApolloClient } from '@/common/lib/apollo-client-manager'
import { ServiceEndpoint } from '@/shared/servicesUtils/config/endpoints'

const GET_SERVICES_CATALOGUE_QUERY = gql`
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
        SKUs {
          name
          id
          level
          oncePerPassengerPerFlight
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
        segments {
          flightId
          SKUs {
            id
            level
            name
            oncePerPassengerPerFlight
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
`

export class ServicesService {
  private static readonly API_URL = '/api/services'

  static async getServicesCatalogue(checkoutId: string) {
    try {
      const apolloClient = getApolloClient(ServiceEndpoint.SERVICES)

      const variables = {
        checkoutId: checkoutId
      }

      console.log('🛍️ Services API Call Details:');
      console.log('📋 Input checkoutId:', checkoutId);
      console.log('📦 Variables Object:', JSON.stringify(variables, null, 2));
      console.log('🔐 About to make GraphQL request with auth token');
      console.log('🌐 Target URL:', this.API_URL);

      const result = await apolloClient.query({
        query: GET_SERVICES_CATALOGUE_QUERY,
        variables: variables,
        fetchPolicy: 'network-only' // Always fetch fresh data
      })

      if (result.error) {
        throw new Error(`GraphQL error: ${result.error.message}`)
      }

      // 🚨 DEBUG: Log the raw GraphQL response to check for flight ID duplication
      console.log('🔍 === RAW GRAPHQL RESPONSE FROM /API/SERVICES ===')
      console.log('📦 Raw GraphQL Response:')
      console.log(JSON.stringify(result.data, null, 2))
      
      // Check flight IDs in the raw response before any processing
      if (result.data?.getServicesCatalogue?.connections) {
        console.log('🚨 === FLIGHT ID CHECK IN RAW GRAPHQL RESPONSE ===')
        result.data.getServicesCatalogue.connections.forEach((conn: any, index: number) => {
          console.log(`🔗 Raw GraphQL Connection ${index + 1} (${conn.origin} → ${conn.destination}):`)
          conn.passengers?.forEach((passenger: any) => {
            console.log(`  👤 Raw GraphQL Passenger ${passenger.id}:`)
            passenger.segments?.forEach((segment: any, segIndex: number) => {
              console.log(`    ✈️ Raw GraphQL Segment ${segIndex + 1}: FlightID = "${segment.flightId}"`)
            })
          })
        })
        console.log('🚨 === END RAW GRAPHQL FLIGHT ID CHECK ===')
      }

      return result.data.getServicesCatalogue
    } catch (error) {
      console.error('Services catalogue API error:', error)
      // Re-throw the original error to preserve GraphQL error messages
      throw error
    }
  }
}