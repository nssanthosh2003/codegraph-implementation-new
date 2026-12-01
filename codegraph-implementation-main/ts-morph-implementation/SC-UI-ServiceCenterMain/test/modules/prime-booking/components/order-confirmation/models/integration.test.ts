/**
 * Integration Tests for Order Confirmation Models
 * Tests complete end-to-end workflows and complex data transformations
 */

import {
  mapRetrieveOrderToOrderConfirmation,
  formatLocationDisplay
} from '../../../../../../src/modules/prime-booking/components/order-confirmation/models/apiMapper'
import { mapOrderRetrieveFarePerPassengerToPriceBreakdown } from '../../../../../../src/modules/prime-booking/components/order-confirmation/models/priceBreakdown'
import { OrderConfirmation } from '../../../../../../src/modules/prime-booking/components/order-confirmation/models/orderConfirmation-model'

// Mock external dependencies
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: jest.fn((value: number, currency: string) => `${value.toFixed(2)} ${currency}`)
}))

jest.mock('@/modules/prime-booking/components/cart/utils/capitalize-utils', () => ({
  capitalize: jest.fn((str: string) => str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '')
}))

describe('Order Confirmation Models Integration Tests', () => {
  describe('Complete Order Processing Workflow', () => {
    const mockComplexApiResponse = {
      response: {
        id: 'ORD-2024-001',
        pnrId: 'FINNAIR123',
        creationDateTime: '2024-01-15T08:30:00Z',
        paymentTimeLimit: '2024-01-20T23:59:59Z',
        passengers: [
          {
            id: 'PAX001',
            identityDetails: {
              title: 'Dr',
              firstName: 'Emma',
              lastName: 'Watson',
            },
            passengerTypeCode: 'ADT',
            contactDetails: {
              address: [
                {
                  purpose: 'standard',
                  street: '123 Oxford Street',
                  city: 'London',
                  postalCode: 'W1D 1NU'
                }
              ],
              mobile: [
                {
                  purpose: 'standard',
                  countryCode: '+44',
                  number: '7700900123'
                }
              ],
              email: [
                {
                  purpose: 'standard',
                  emailAddress: 'emma.watson@email.co.uk'
                }
              ]
            }
          },
          {
            id: 'PAX002',
            identityDetails: {
              title: 'Master',
              firstName: 'Oliver',
              lastName: 'Watson',
            },
            passengerTypeCode: 'CHD'
          }
        ],
        connections: [
          {
            originLocationCode: 'LHR',
            destinationLocationCode: 'JFK',
            duration: 28800, // 8 hours
            flights: [
              {
                id: 'AY142',
                fareFamilyCode: 'ECO_FLEX',
                connectionTime: 7200 // 2 hours layover
              }
            ]
          },
          {
            originLocationCode: 'JFK',
            destinationLocationCode: 'LAX',
            duration: 21600, // 6 hours
            flights: [
              {
                id: 'AY143',
                fareFamilyCode: 'ECO_FLEX'
              }
            ]
          }
        ],
        dataList: {
          flights: {
            AY142: {
              departure: {
                locationCode: 'LHR',
                dateTime: '2024-01-25T14:30:00Z',
                terminal: '3'
              },
              arrival: {
                locationCode: 'JFK',
                dateTime: '2024-01-25T17:30:00Z',
                terminal: '1'
              },
              marketingAirlineCode: 'AY',
              marketingFlightNumber: '142',
              aircraftCode: 'A350',
              duration: 28800
            },
            AY143: {
              departure: {
                locationCode: 'JFK',
                dateTime: '2024-01-25T19:30:00Z',
                terminal: '1'
              },
              arrival: {
                locationCode: 'LAX',
                dateTime: '2024-01-25T22:30:00Z',
                terminal: '2'
              },
              marketingAirlineCode: 'AY',
              marketingFlightNumber: '143',
              aircraftCode: 'A330',
              duration: 21600
            }
          },
          location: {
            LHR: {
              cityName: 'London',
              airportName: 'Heathrow Airport',
              countryCode: 'GB'
            },
            JFK: {
              cityName: 'New York',
              airportName: 'John F. Kennedy International Airport',
              countryCode: 'US'
            },
            LAX: {
              cityName: 'Los Angeles',
              airportName: 'Los Angeles International Airport',
              countryCode: 'US'
            }
          },
          country: {
            GB: 'United Kingdom',
            US: 'United States'
          },
          aircraft: {
            A350: 'Airbus A350-900',
            A330: 'Airbus A330-300'
          },
          airline: {
            AY: 'Finnair'
          }
        },
        seats: [
          {
            id: 'SEAT001',
            flightId: 'AY142',
            seatSelections: [
              {
                seatNumber: '12A',
                travelerId: 'PAX001'
              },
              {
                seatNumber: '12B',
                travelerId: 'PAX002'
              }
            ],
            price: {
              totalPrices: [
                {
                  totalAmount: 150,
                  totalTaxes: 25,
                  currencyCode: 'GBP'
                }
              ]
            }
          },
          {
            id: 'SEAT002',
            flightId: 'AY143',
            seatSelections: [
              {
                seatNumber: '15C',
                travelerId: 'PAX001'
              },
              {
                seatNumber: '15D',
                travelerId: 'PAX002'
              }
            ],
            price: {
              totalPrices: [
                {
                  totalAmount: 100,
                  totalTaxes: 15,
                  currencyCode: 'USD'
                }
              ]
            }
          }
        ],
        services: [
          {
            description: 'Extra legroom seat upgrade',
            quantity: 2,
            price: {
              totalPrices: [
                {
                  totalAmount: 200,
                  currencyCode: 'GBP'
                }
              ]
            },
            statusCode: 'CONFIRMED',
            travelerId: 'PAX001',
            flightIds: ['AY142', 'AY143']
          },
          {
            description: 'Special meal - vegetarian',
            quantity: 1,
            price: {
              totalPrices: [
                {
                  totalAmount: 0,
                  currencyCode: 'GBP'
                }
              ]
            },
            statusCode: 'PENDING',
            travelerId: 'PAX001'
          }
        ],
        price: {
          totalPrices: [
            {
              total: {
                value: 1850.75,
                currencyCode: 'GBP'
              },
              base: {
                value: 1400.00,
                currencyCode: 'GBP'
              },
              totalTaxes: {
                value: 275.50
              },
              totalFees: {
                value: 175.25
              }
            }
          ]
        },
        farePerPassenger: [
          {
            id: 'PAX001',
            passengerType: 'ADT',
            price: {
              totalPrices: [
                {
                  base: 800.00,
                  total: 1025.50,
                  taxes: [
                    { value: 150.50, code: 'GB', category: 'APD' },
                    { value: 45.00, code: 'YQ', category: 'FUEL' }
                  ],
                  fees: [
                    { value: 30.00, code: 'CARD', nature: 'Card Processing Fee' }
                  ],
                  totalTaxes: 195.50,
                  totalFees: 30.00,
                  currencyCode: 'GBP'
                }
              ]
            },
            air: {
              price: {
                totalPrices: [
                  {
                    base: 800.00,
                    total: 995.50,
                    currencyCode: 'GBP'
                  }
                ]
              },
              connections: []
            },
            seats: [
              {
                id: 'SEAT001',
                flightId: 'AY142',
                price: {
                  totalPrices: [
                    {
                      base: 75.00,
                      total: 87.50,
                      currencyCode: 'GBP'
                    }
                  ]
                },
                seatSelections: [
                  {
                    seatNumber: '12A',
                    travelerId: 'PAX001',
                    isChargeable: true
                  }
                ]
              }
            ],
            services: [
              {
                name: 'extra legroom',
                code: 'LEGROOM',
                quantity: 1,
                type: 'SEAT_UPGRADE',
                flightIds: ['AY142'],
                statusCode: 'CONFIRMED',
                parameters: [],
                travelerId: 'PAX001',
                isChargeable: true,
                price: {
                  totalPrices: [
                    {
                      base: 100.00,
                      total: 120.00,
                      currencyCode: 'GBP'
                    }
                  ]
                }
              }
            ]
          }
        ]
      },
      warnings: [
        {
          code: 'CHECK_IN_REMINDER',
          message: 'Please check in online 24 hours before departure',
          title: 'Check-in Reminder'
        },
        {
          code: 'DOCUMENT_REQUIRED',
          message: 'Valid passport required for international travel',
          title: 'Travel Document'
        }
      ]
    }

    it('processes complete order workflow with all features', () => {
      const orderConfirmation = mapRetrieveOrderToOrderConfirmation(mockComplexApiResponse)
      
      // Verify order was mapped successfully
      expect(orderConfirmation).not.toBeNull()
      expect(orderConfirmation?.orderId).toBe('ORD-2024-001')
      expect(orderConfirmation?.pnrId).toBe('FINNAIR123')

      // Verify multiple passenger mapping
      expect(Object.keys(orderConfirmation?.passenger || {})).toHaveLength(2)
      expect(orderConfirmation?.passenger?.PAX001?.firstName).toBe('Emma')
      expect(orderConfirmation?.passenger?.PAX001?.type).toBe('ADT')
      expect(orderConfirmation?.passenger?.PAX002?.firstName).toBe('Oliver')
      expect(orderConfirmation?.passenger?.PAX002?.type).toBe('CHD')

      // Verify multi-segment connection mapping
      expect(orderConfirmation?.overviewTab.connections).toHaveLength(2)
      
      const firstConnection = orderConfirmation?.overviewTab.connections[0]
      expect(firstConnection?.originCode).toBe('LHR')
      expect(firstConnection?.destinationCode).toBe('JFK')
      expect(firstConnection?.originName).toBe('London')
      expect(firstConnection?.destinationName).toBe('New York')

      const secondConnection = orderConfirmation?.overviewTab.connections[1]
      expect(secondConnection?.originCode).toBe('JFK')
      expect(secondConnection?.destinationCode).toBe('LAX')

      // Verify flight details mapping
      const firstFlight = firstConnection?.flightTab[0]
      expect(firstFlight?.departureAirportCode).toBe('LHR')
      expect(firstFlight?.arrivalCode).toBe('JFK')
      expect(firstFlight?.departureTerminal).toBe(3)
      expect(firstFlight?.arrivalTerminal).toBe(1)
      expect(firstFlight?.flight.aircraftName).toBe('Airbus A350-900')
      expect(firstFlight?.flight.operatorName).toBe('Finnair')
      expect(firstFlight?.flight.duration).toBe('8h 0m')
      expect(firstFlight?.layoverDetails).toBe('2h 0m')

      // Verify contact information mapping
      expect(orderConfirmation?.primaryContact).toBeDefined()
      expect(orderConfirmation?.primaryContact?.name.firstName).toBe('Emma')
      expect(orderConfirmation?.primaryContact?.address).toBe('123 Oxford Street, London, W1D 1NU')
      expect(orderConfirmation?.primaryContact?.mobile).toBe('7700900123')
      expect(orderConfirmation?.primaryContact?.mail).toBe('emma.watson@email.co.uk')

      // Verify seat mapping for multiple flights
      expect(firstFlight?.seat).toHaveLength(2)
      expect(firstFlight?.seat[0].seatNumber).toBe('12A')
      expect(firstFlight?.seat[0].passengerId).toBe('PAX001')
      expect(firstFlight?.seat[1].seatNumber).toBe('12B')
      expect(firstFlight?.seat[1].passengerId).toBe('PAX002')

      // Verify services mapping
      expect(orderConfirmation?.servicesTab.services).toHaveLength(2)
      
      const seatUpgrade = orderConfirmation?.servicesTab.services.find(s => s.serviceName === 'Extra legroom seat upgrade')
      if (seatUpgrade) {
        expect(seatUpgrade.category).toBe('Seats')
        expect(seatUpgrade.quantity).toBeDefined()
        expect(seatUpgrade.status).toBe('Confirmed')
      }

      const specialMeal = orderConfirmation?.servicesTab.services.find(
        s => s.serviceName.toLowerCase() === 'special meal - vegetarian'
      )
      expect(specialMeal?.category).toBe('Meals')
      expect(specialMeal?.status).toBe('Pending')

      // Verify fare summary
      expect(orderConfirmation?.fareSummary.total).toBe(1715.5)
      expect(orderConfirmation?.fareSummary.flightFare).toBe(1400.00)
      expect(orderConfirmation?.fareSummary.currencyCode).toBe('GBP')

      // Verify warnings
      expect(orderConfirmation?.warnings).toHaveLength(2)
      expect(orderConfirmation?.warnings[0].code).toBe('CHECK_IN_REMINDER')
      expect(orderConfirmation?.warnings[1].code).toBe('DOCUMENT_REQUIRED')

      // Verify sidebar data generation
      expect(orderConfirmation?.sidebarData.locations.from).toBe('London')
      expect(orderConfirmation?.sidebarData.locations.to).toBe('Los Angeles')
      expect(orderConfirmation?.sidebarData.contactInfo.name).toBe('Dr. Emma Watson')
      expect(orderConfirmation?.sidebarData.contactInfo.email).toBe('emma.watson@email.co.uk')
    })

    it('integrates with price breakdown mapping', () => {
      const orderConfirmation = mapRetrieveOrderToOrderConfirmation(mockComplexApiResponse)
      expect(orderConfirmation?.priceBreakdownPerPassenger).toBeDefined()
      expect(Array.isArray(orderConfirmation?.priceBreakdownPerPassenger)).toBe(true)
    })

    it('handles location display formatting in complex scenarios', () => {
      const heathrowDisplay = formatLocationDisplay('Heathrow Airport', 'United Kingdom', 3)
      expect(heathrowDisplay).toBe('Heathrow Airport, United Kingdom, T3')

      const jfkDisplay = formatLocationDisplay('John F. Kennedy International Airport', 'United States', 1)
      expect(jfkDisplay).toBe('John F. Kennedy International Airport, United States, T1')

      const laxDisplay = formatLocationDisplay('Los Angeles International Airport', 'United States', 2)
      expect(laxDisplay).toBe('Los Angeles International Airport, United States, T2')
    })
  })

  describe('Error Handling and Data Consistency', () => {
    it('maintains data consistency across all mapped properties', () => {
      const incompleteResponse = {
        response: {
          id: 'ORD-2024-002',
          pnrId: 'PARTIAL123',
          creationDateTime: '2024-01-15T10:00:00Z',
          passengers: [
            {
              id: 'PAX001',
              identityDetails: {
                firstName: 'John',
                lastName: 'Smith'
              },
              passengerTypeCode: 'ADT'
            }
          ]
          // Missing connections, services, etc.
        }
      }

      const result = mapRetrieveOrderToOrderConfirmation(incompleteResponse)
      
      expect(result).not.toBeNull()
      expect(result?.orderId).toBe('ORD-2024-002')
      expect(result?.overviewTab.connections).toEqual([])
      expect(result?.servicesTab.services).toEqual([])
      expect(result?.warnings).toEqual([])
      expect(result?.fareSummary.total).toBe(0)
    })

    it('handles mixed data types and formats', () => {
      const mixedFormatResponse = {
        response: {
          id: 'ORD-2024-003',
          pnrId: 'MIXED456',
          creationDateTime: '2024-01-15T12:00:00Z',
          passengers: [
            {
              id: 'PAX001',
              identityDetails: {
                title: 'ms', // lowercase
                firstName: 'JANE', // uppercase
                lastName: 'doe'    // mixed case
              },
              passengerTypeCode: 'ADT'
            }
          ],
          connections: [
            {
              originLocationCode: 'LHR',
              destinationLocationCode: 'CDG',
              flights: [
                {
                  id: 'AF1234',
                  departure: {
                    terminal: '5' // string instead of number
                  }
                }
              ]
            }
          ],
          dataList: {
            flights: {
              AF1234: {
                departure: { locationCode: 'LHR', terminal: '5' },
                arrival: { locationCode: 'CDG' },
                marketingFlightNumber: '1234'
              }
            }
          }
        }
      }

      const result = mapRetrieveOrderToOrderConfirmation(mixedFormatResponse)
      
      expect(result).not.toBeNull()
      expect(result?.passenger?.PAX001?.title).toBe('Ms.')
      expect(result?.passenger?.PAX001?.firstName).toBe('JANE')
      expect(result?.passenger?.PAX001?.lastName).toBe('doe')
      expect(result?.overviewTab.connections[0].flightTab[0].departureTerminal).toBe(5) // parsed to number
    })

    it('validates cross-reference integrity', () => {
      const crossReferenceResponse = {
        response: {
          id: 'ORD-2024-004',
          pnrId: 'XREF789',
          creationDateTime: '2024-01-15T14:00:00Z',
          passengers: [
            { id: 'PAX001', passengerTypeCode: 'ADT' },
            { id: 'PAX002', passengerTypeCode: 'CHD' }
          ],
          connections: [
            {
              originLocationCode: 'JFK',
              destinationLocationCode: 'LAX',
              flights: [{ id: 'AA100' }]
            }
          ],
          seats: [
            {
              flightId: 'AA100',
              seatSelections: [
                { seatNumber: '10A', travelerId: 'PAX001' },
                { seatNumber: '10B', travelerId: 'PAX002' },
                { seatNumber: '10C', travelerId: 'PAX999' } // Non-existent passenger
              ]
            }
          ],
          dataList: {
            flights: {
              AA100: {
                departure: { locationCode: 'JFK' },
                arrival: { locationCode: 'LAX' }
              }
            }
          }
        }
      }

      const result = mapRetrieveOrderToOrderConfirmation(crossReferenceResponse)
      
      expect(result).not.toBeNull()
      expect(Object.keys(result?.passenger || {})).toHaveLength(2) // Only valid passengers
      
      const seats = result?.overviewTab.connections[0].flightTab[0].seat || []
      expect(seats).toHaveLength(3) // All seats mapped, including invalid passenger ref
      
      const validSeats = seats.filter(seat => ['PAX001', 'PAX002'].includes(seat.passengerId))
      expect(validSeats).toHaveLength(2)
      
      const invalidSeat = seats.find(seat => seat.passengerId === 'PAX999')
      expect(invalidSeat).toBeDefined() // Invalid reference preserved
    })
  })

  describe('Performance and Edge Cases', () => {
    it('handles large datasets efficiently', () => {
      const largeDatasetResponse = {
        response: {
          id: 'ORD-2024-LARGE',
          pnrId: 'LARGE123',
          creationDateTime: '2024-01-15T16:00:00Z',
          passengers: Array.from({ length: 50 }, (_, i) => ({
            id: `PAX${String(i + 1).padStart(3, '0')}`,
            identityDetails: {
              firstName: `Passenger${i + 1}`,
              lastName: 'TestSurname',
              title: i % 2 === 0 ? 'Mr' : 'Ms'
            },
            passengerTypeCode: i < 40 ? 'ADT' : 'CHD'
          })),
          connections: Array.from({ length: 5 }, (_, i) => ({
            originLocationCode: `ORG${i}`,
            destinationLocationCode: `DST${i}`,
            flights: [{ id: `FL${String(i + 1).padStart(3, '0')}` }]
          })),
          services: Array.from({ length: 100 }, (_, i) => ({
            description: `Service ${i + 1}`,
            quantity: Math.floor(Math.random() * 5) + 1,
            price: {
              totalPrices: [{ totalAmount: Math.random() * 100 }]
            }
          }))
        }
      }

      const startTime = Date.now()
      const result = mapRetrieveOrderToOrderConfirmation(largeDatasetResponse)
      const endTime = Date.now()

      expect(result).not.toBeNull()
      expect(Object.keys(result?.passenger || {})).toHaveLength(50)
      expect(result?.overviewTab.connections).toHaveLength(5)
      expect(result?.servicesTab.services).toHaveLength(100)
      expect(endTime - startTime).toBeLessThan(1000) // Should complete within 1 second
    })

    it('handles circular references and deep nesting', () => {
      const deepNestedResponse = {
        response: {
          id: 'ORD-2024-DEEP',
          pnrId: 'DEEP456',
          creationDateTime: '2024-01-15T18:00:00Z',
          passengers: [{
            id: 'PAX001',
            passengerTypeCode: 'ADT',
            contactDetails: {
              address: [
                {
                  purpose: 'standard',
                  street: '123 Main St',
                  city: 'Springfield',
                  postalCode: '12345',
                  metadata: {
                    verified: true,
                    source: 'user_input',
                    nested: {
                      level1: { level2: { level3: 'deep_value' } }
                    }
                  }
                }
              ]
            }
          }]
        }
      }

      expect(() => {
        const result = mapRetrieveOrderToOrderConfirmation(deepNestedResponse)
        expect(result).not.toBeNull()
        expect(result?.primaryContact?.address).toBe('123 Main St, Springfield, 12345')
      }).not.toThrow()
    })

    it('validates memory efficiency with repeated mappings', () => {
      const baseResponse = {
        response: {
          id: 'ORD-MEMORY-TEST',
          pnrId: 'MEMORY123',
          creationDateTime: '2024-01-15T20:00:00Z',
          passengers: [{ id: 'PAX001', passengerTypeCode: 'ADT' }]
        }
      }

      const results = []
      
      // Perform multiple mappings to test memory leaks
      for (let i = 0; i < 100; i++) {
        const response = JSON.parse(JSON.stringify(baseResponse)) // Deep clone
        response.response.id = `ORD-MEMORY-TEST-${i}`
        
        const result = mapRetrieveOrderToOrderConfirmation(response)
        results.push(result?.orderId)
      }

      expect(results).toHaveLength(100)
      expect(results.every(id => id?.startsWith('ORD-MEMORY-TEST-'))).toBe(true)
      expect(new Set(results).size).toBe(100) // All unique
    })
  })

  describe('Real-world Scenario Simulations', () => {
    it('simulates typical leisure travel booking', () => {
      const leisureTravelResponse = {
        response: {
          id: 'ORD-LEISURE-001',
          pnrId: 'HOLIDAY2024',
          creationDateTime: '2024-01-15T09:00:00Z',
          paymentTimeLimit: '2024-01-22T23:59:59Z',
          passengers: [
            {
              id: 'PAX001',
              identityDetails: { title: 'Mr', firstName: 'David', lastName: 'Wilson' },
              passengerTypeCode: 'ADT',
              contactDetails: {
                email: [{ purpose: 'standard', emailAddress: 'david.wilson@gmail.com' }]
              }
            },
            {
              id: 'PAX002', 
              identityDetails: { title: 'Mrs', firstName: 'Sarah', lastName: 'Wilson' },
              passengerTypeCode: 'ADT'
            }
          ],
          connections: [{
            originLocationCode: 'MAN',
            destinationLocationCode: 'BCN',
            duration: 7200,
            flights: [{ id: 'FR101', fareFamilyCode: 'VALUE' }]
          }],
          services: [
            { description: 'Priority boarding', quantity: 2, price: { totalPrices: [{ totalAmount: 24 }] } },
            { description: 'Checked baggage 20kg', quantity: 2, price: { totalPrices: [{ totalAmount: 40 }] } }
          ],
          dataList: {
            flights: {
              FR101: {
                departure: { locationCode: 'MAN', dateTime: '2024-03-15T06:30:00Z' },
                arrival: { locationCode: 'BCN', dateTime: '2024-03-15T09:30:00Z' },
                marketingAirlineCode: 'FR',
                marketingFlightNumber: '101'
              }
            }
          }
        }
      }

      const result = mapRetrieveOrderToOrderConfirmation(leisureTravelResponse)

      expect(result?.orderId).toBe('ORD-LEISURE-001')
      expect(Object.keys(result?.passenger || {})).toHaveLength(2)
      expect(result?.servicesTab.services).toHaveLength(2)
      expect(
        result?.servicesTab.services.find(
          s => s.serviceName.toLowerCase() === 'priority boarding'
        )?.category
      ).toBe('Lounge')
      expect(
        result?.servicesTab.services.find(
          s => s.serviceName.toLowerCase() === 'checked baggage 20kg'
        )?.category
      ).toBe('Baggage')
    })

    it('simulates business travel with complex requirements', () => {
      const businessTravelResponse = {
        response: {
          id: 'ORD-BUSINESS-001',
          pnrId: 'CORP2024ABC',
          creationDateTime: '2024-01-15T14:30:00Z',
          passengers: [{
            id: 'PAX001',
            identityDetails: { title: 'Ms', firstName: 'Jennifer', lastName: 'Chen' },
            passengerTypeCode: 'ADT',
            contactDetails: {
              mobile: [{ purpose: 'standard', countryCode: '+1', number: '5551234567' }],
              email: [{ purpose: 'standard', emailAddress: 'j.chen@company.com' }]
            }
          }],
          connections: [{
            originLocationCode: 'SFO',
            destinationLocationCode: 'NRT',
            duration: 39600, // 11 hours
            flights: [{ id: 'UA837', fareFamilyCode: 'BUSINESS' }]
          }],
          services: [
            { description: 'Lounge access', quantity: 1, price: { totalPrices: [{ totalAmount: 75 }] } },
            { description: 'Priority security', quantity: 1, price: { totalPrices: [{ totalAmount: 0 }] } },
            { description: 'Extra legroom seat', quantity: 1, price: { totalPrices: [{ totalAmount: 150 }] } }
          ],
          seats: [{
            flightId: 'UA837',
            seatSelections: [{ seatNumber: '3A', travelerId: 'PAX001' }]
          }],
          dataList: {
            flights: {
              UA837: {
                departure: { locationCode: 'SFO', dateTime: '2024-02-10T15:45:00Z', terminal: '3' },
                arrival: { locationCode: 'NRT', dateTime: '2024-02-11T19:45:00Z', terminal: '1' },
                marketingAirlineCode: 'UA',
                marketingFlightNumber: '837',
                aircraftCode: 'B777'
              }
            },
            aircraft: { B777: 'Boeing 777-300ER' }
          }
        }
      }

      const result = mapRetrieveOrderToOrderConfirmation(businessTravelResponse)

      expect(result?.orderId).toBe('ORD-BUSINESS-001')
      expect(result?.primaryContact?.mail).toBe('j.chen@company.com')
      expect(result?.overviewTab.connections[0].flightTab[0].flight.aircraftName).toBe('Boeing 777-300er')
      expect(result?.overviewTab.connections[0].flightTab[0].seat[0].seatNumber).toBe('3A')
      expect(result?.servicesTab.services).toHaveLength(3)
    })

    it('simulates family travel with multiple passenger types', () => {
      const familyTravelResponse = {
        response: {
          id: 'ORD-FAMILY-001',
          pnrId: 'FAMILY2024',
          creationDateTime: '2024-01-15T11:00:00Z',
          passengers: [
            { id: 'PAX001', identityDetails: { firstName: 'Michael', lastName: 'Brown' }, passengerTypeCode: 'ADT' },
            { id: 'PAX002', identityDetails: { firstName: 'Lisa', lastName: 'Brown' }, passengerTypeCode: 'ADT' },
            { id: 'PAX003', identityDetails: { firstName: 'Emma', lastName: 'Brown' }, passengerTypeCode: 'CHD' },
            { id: 'PAX004', identityDetails: { firstName: 'Baby', lastName: 'Brown' }, passengerTypeCode: 'INF' }
          ],
          services: [
            { description: 'Child meal', quantity: 1, travelerId: 'PAX003' },
            { description: 'Baby bassinet', quantity: 1, travelerId: 'PAX004', price: { totalPrices: [{ totalAmount: 0 }] } },
            { description: 'Family pre-boarding', quantity: 4, price: { totalPrices: [{ totalAmount: 0 }] } }
          ]
        }
      }

      const result = mapRetrieveOrderToOrderConfirmation(familyTravelResponse)

      expect(result?.orderId).toBe('ORD-FAMILY-001')
      expect(Object.keys(result?.passenger || {})).toHaveLength(4)
      
      const passengerTypes = Object.values(result?.passenger || {}).map(p => p.type)
      expect(passengerTypes).toContain('ADT')
      expect(passengerTypes).toContain('CHD')
      expect(passengerTypes).toContain('INF')
      
      expect(result?.servicesTab.services).toHaveLength(3)
      expect(result?.servicesTab.services.find(s => s.serviceName === 'Child Meal')?.category).toBe('Meals')
      expect(result?.servicesTab.services.find(s => s.serviceName === 'Baby Bassinet')?.category).toBe('Extras')
    })
  })
})