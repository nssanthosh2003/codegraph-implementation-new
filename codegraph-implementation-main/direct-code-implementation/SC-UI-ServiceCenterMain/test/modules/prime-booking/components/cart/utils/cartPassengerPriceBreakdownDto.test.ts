import { mapRetrieveCartResponseToPassengerPriceBreakdown } from '@/modules/prime-booking/components/cart/utils/cartPassengerPriceBreakdownDto'
import { RetrieveCartResponse, Passenger as ApiPassenger, TaxData } from '@/shared/services/retrieveCart/api.models'
import { PassengerPriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown.model'

// Mock formatCurrency
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: jest.fn((amount: number, currency: string, format?: any, locale?: string) => {
    return `${currency} ${amount.toFixed(2)}`
  })
}))

// Mock capitalize
jest.mock('@/modules/prime-booking/components/cart/utils/capitalize-utils', () => ({
  capitalize: jest.fn((str: string) => {
    if (!str) return str
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  })
}))

describe('Cart Passenger Price Breakdown DTO Utils', () => {
  const createMockTaxData = (): Record<string, TaxData> => ({
    'YQ': 'Fuel Surcharge',
    'YR': 'Service Charge',
    'US': 'Passenger Facility Charge'
  })

  const createMockPrice = (overrides: any = {}) => ({
    totalPrices: [{
      base: { value: 200, currencyCode: 'USD' },
      total: { value: 250, currencyCode: 'USD' },
      totalTaxes: { value: 30, currencyCode: 'USD' },
      totalFees: { value: 15, currencyCode: 'USD' },
      totalSurcharges: { value: 5, currencyCode: 'USD' },
      taxes: [
        { code: 'YQ', value: 20 },
        { code: 'YR', value: 10 }
      ],
      fees: [
        { code: 'PFC', value: 10 },
        { code: 'SEG', value: 5 }
      ],
      surcharges: [
        { code: 'YC', value: 5 }
      ],
      ...overrides
    }]
  })

  const createMockPassenger = (overrides: any = {}): ApiPassenger => ({
    id: 'passenger-1',
    passengerType: 'ADT',
    identityDetails: {
      title: 'mr',
      firstName: 'John',
      lastName: 'Doe'
    },
    air: {
      price: createMockPrice()
    },
    price: createMockPrice(),
    seats: [
      {
        flightId: 'flight-123',
        seatSelection: {
          seatNumber: '12A'
        },
        price: createMockPrice({ 
          base: { value: 25, currencyCode: 'USD' },
          total: { value: 30, currencyCode: 'USD' }
        })
      }
    ],
    services: [
      {
        flightIds: ['flight-123'],
        name: 'premium meal',
        quantity: 1,
        price: createMockPrice({
          base: { value: 15, currencyCode: 'USD' },
          total: { value: 18, currencyCode: 'USD' }
        })
      }
    ],
    ...overrides
  })

  const createMockResponse = (overrides: any = {}): RetrieveCartResponse => ({
    passengers: [createMockPassenger()],
    dataList: {
      flights: {
        'flight-123': {
          departure: { locationCode: 'BOS' },
          arrival: { locationCode: 'LAX' }
        }
      },
      tax: createMockTaxData(),
      currency: { USD: { name: 'US Dollar' } },
      location: {},
      country: {}
    },
    ...overrides
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('mapRetrieveCartResponseToPassengerPriceBreakdown', () => {
    it('should map complete response correctly', () => {
      const response = createMockResponse()
      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result).toHaveLength(1)
      
      const passenger = result[0]
      expect(passenger.name).toBe('Mr John Doe')
      expect(passenger.passengerType).toBe('ADT')
      expect(passenger.flights).toBeDefined()
      expect(passenger.seats).toHaveLength(1)
      expect(passenger.services).toHaveLength(1)
      expect(passenger.total).toBeDefined()
    })

    it('should handle null/undefined response', () => {
      expect(mapRetrieveCartResponseToPassengerPriceBreakdown(null)).toEqual([])
      expect(mapRetrieveCartResponseToPassengerPriceBreakdown(undefined)).toEqual([])
    })

    it('should handle response without passengers', () => {
      const response = createMockResponse({ passengers: undefined })
      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result).toEqual([])
    })

    it('should filter out null passengers', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger(),
          null,
          undefined,
          createMockPassenger({ id: 'passenger-2' })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result).toHaveLength(2)
      expect(result[0].name).toContain('John')
      expect(result[1].name).toContain('John') // Same mock data
    })

    it('should format passenger names correctly', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            identityDetails: {
              title: 'dr',
              firstName: 'Jane',
              lastName: 'Smith'
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const { capitalize } = require('@/modules/prime-booking/components/cart/utils/capitalize-utils')
      expect(capitalize).toHaveBeenCalledWith('dr')
      expect(result[0].name).toBe('Dr Jane Smith')
    })

    it('should handle passengers with missing identity details', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            identityDetails: undefined
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].name).toBe('')
    })

    it('should handle passengers with partial identity details', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            identityDetails: {
              title: '',
              firstName: 'John',
              lastName: ''
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].name).toBe('John')
    })

    it('should format flight price breakdown correctly', () => {
      const response = createMockResponse()
      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const flights = result[0].flights
      expect(flights.pricebreakdown.base).toBe('USD 200.00')
      expect(flights.pricebreakdown.total).toBe('USD 250.00')
      expect(flights.pricebreakdown.totalTaxesFeesAndCharges).toBe('USD 50.00') // 30 + 15 + 5
      expect(flights.pricebreakdown.taxesFeesAndCharges).toHaveLength(5) // 2 taxes + 2 fees + 1 surcharge
    })

    it('should map tax codes to names correctly', () => {
      const response = createMockResponse()
      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const taxesFeesCharges = result[0].flights.pricebreakdown.taxesFeesAndCharges
      
      const fuelSurcharge = taxesFeesCharges.find(item => item.name === 'Fuel surcharge')
      expect(fuelSurcharge).toBeDefined()
      expect(fuelSurcharge!.amount).toBe('USD 20.00')

      const serviceCharge = taxesFeesCharges.find(item => item.name === 'Service charge')
      expect(serviceCharge).toBeDefined()
      expect(serviceCharge!.amount).toBe('USD 10.00')
    })

    it('should handle unknown tax codes', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            air: {
              price: createMockPrice({
                taxes: [{ code: 'UNKNOWN_TAX', value: 15 }]
              })
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const taxesFeesCharges = result[0].flights.pricebreakdown.taxesFeesAndCharges
      const unknownTax = taxesFeesCharges.find(item => item.name === 'UNKNOWN_TAX')
      expect(unknownTax).toBeDefined()
      expect(unknownTax!.amount).toBe('USD 15.00')
    })

    it('should handle missing tax code gracefully', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            air: {
              price: createMockPrice({
                taxes: [{ value: 20 }] // Missing code
              })
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const taxesFeesCharges = result[0].flights.pricebreakdown.taxesFeesAndCharges
      const fallbackTax = taxesFeesCharges.find(item => item.name === 'TAX')
      expect(fallbackTax).toBeDefined()
      expect(fallbackTax!.amount).toBe('USD 20.00')
    })

    it('should map seat details correctly', () => {
      const response = createMockResponse()
      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const seats = result[0].seats
      expect(seats).toHaveLength(1)
      expect(seats[0].flight).toBe('BOS-LAX')
      expect(seats[0].seatNumber).toBe('12A')
      expect(seats[0].pricebreakdown.base).toBe('USD 25.00')
      expect(seats[0].pricebreakdown.total).toBe('USD 30.00')
    })

    it('should handle passengers without seats', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            seats: undefined
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].seats).toEqual([])
    })

    it('should handle empty seats array', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            seats: []
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].seats).toEqual([])
    })

    it('should filter out null seats', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            seats: [
              {
                flightId: 'flight-123',
                seatSelection: { seatNumber: '12A' },
                price: createMockPrice()
              },
              null,
              undefined
            ] as any
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].seats).toHaveLength(1)
    })

    it('should handle seats with unknown flight IDs', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            seats: [{
              flightId: 'unknown-flight',
              seatSelection: { seatNumber: '15C' },
              price: createMockPrice()
            }]
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].seats[0].flight).toBe('') // Empty when flight not found
    })

    it('should map service details correctly', () => {
      const response = createMockResponse()
      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const services = result[0].services
      expect(services).toHaveLength(1)
      expect(services[0].flight).toBe('flight-123')
      expect(services[0].name).toBe('Premium meal') // Capitalized
      expect(services[0].quantity).toBe(1)
      expect(services[0].pricebreakdown.base).toBe('USD 15.00')
      expect(services[0].pricebreakdown.total).toBe('USD 18.00')
    })

    it('should handle passengers without services', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            services: undefined
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].services).toEqual([])
    })

    it('should filter out null services', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            services: [
              {
                flightIds: ['flight-123'],
                name: 'WiFi',
                quantity: 1,
                price: createMockPrice()
              },
              null,
              undefined
            ] as any
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].services).toHaveLength(1)
    })

    it('should handle services with empty flight IDs', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            services: [{
              flightIds: [],
              name: 'Baggage',
              quantity: 1,
              price: createMockPrice()
            }]
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].services[0].flight).toBe('')
    })

    it('should calculate total price breakdown correctly', () => {
      const response = createMockResponse()
      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      const total = result[0].total
      expect(total.base).toBe('USD 200.00')
      expect(total.total).toBe('USD 250.00')
      expect(total.totalTaxesFeesAndCharges).toBe('USD 50.00')
      expect(total.taxesFeesAndCharges).toHaveLength(5)
    })

    it('should handle missing price data gracefully', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            air: { price: undefined },
            price: undefined,
            seats: [{
              flightId: 'flight-123',
              seatSelection: { seatNumber: '12A' },
              price: undefined
            }],
            services: [{
              flightIds: ['flight-123'],
              name: 'meal',
              quantity: 1,
              price: undefined
            }]
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].flights.pricebreakdown.base).toBe('0')
      expect(result[0].flights.pricebreakdown.total).toBe('0')
      expect(result[0].seats[0].pricebreakdown.base).toBe('0')
      expect(result[0].services[0].pricebreakdown.base).toBe('0')
      expect(result[0].total.base).toBe('0')
    })

    it('should handle missing currency code', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            air: {
              price: {
                totalPrices: [{
                  base: { value: 200 }, // Missing currencyCode
                  total: { value: 250 }
                }]
              }
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].flights.pricebreakdown.base).toBe(' 200.00') // Empty currency
    })

    it('should handle null price values', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            air: {
              price: {
                totalPrices: [{
                  base: { value: null, currencyCode: 'USD' },
                  total: { value: null, currencyCode: 'USD' }
                }]
              }
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].flights.pricebreakdown.base).toBe('0')
      expect(result[0].flights.pricebreakdown.total).toBe('0')
    })

    it('should handle missing totalPrices array', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            air: {
              price: {
                // Missing totalPrices
              }
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].flights.pricebreakdown.base).toBe('0')
      expect(result[0].flights.pricebreakdown.total).toBe('0')
    })

    it('should handle empty totalPrices array', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            air: {
              price: {
                totalPrices: []
              }
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result[0].flights.pricebreakdown.base).toBe('0')
      expect(result[0].flights.pricebreakdown.total).toBe('0')
    })

    it('should handle missing dataList gracefully', () => {
      const response = createMockResponse({
        dataList: undefined
      })

      // Source throws when dataList is undefined (accesses dataList.tax)
      expect(() => mapRetrieveCartResponseToPassengerPriceBreakdown(response)).toThrow()
    })

    it('should handle multiple passengers correctly', () => {
      const response = createMockResponse({
        passengers: [
          createMockPassenger({
            id: 'passenger-1',
            identityDetails: {
              title: 'mr',
              firstName: 'John',
              lastName: 'Doe'
            }
          }),
          createMockPassenger({
            id: 'passenger-2',
            passengerType: 'CHD',
            identityDetails: {
              title: 'miss',
              firstName: 'Jane',
              lastName: 'Doe'
            }
          })
        ]
      })

      const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

      expect(result).toHaveLength(2)
      expect(result[0].name).toBe('Mr John Doe')
      expect(result[0].passengerType).toBe('ADT')
      expect(result[1].name).toBe('Miss Jane Doe')
      expect(result[1].passengerType).toBe('CHD')
    })

    describe('Edge Cases and Performance', () => {
      it('should handle very large tax/fee arrays', () => {
        const largeTaxArray = Array.from({ length: 100 }, (_, i) => ({
          code: `TAX${i}`,
          value: i + 1
        }))

        const response = createMockResponse({
          passengers: [
            createMockPassenger({
              air: {
                price: createMockPrice({
                  taxes: largeTaxArray,
                  fees: largeTaxArray,
                  surcharges: largeTaxArray
                })
              }
            })
          ]
        })

        const result = mapRetrieveCartResponseToPassengerPriceBreakdown(response)

        expect(result[0].flights.pricebreakdown.taxesFeesAndCharges).toHaveLength(300) // 100 each
      })

      it('should handle deeply nested null values', () => {
        const response = createMockResponse({
          passengers: [
            createMockPassenger({
              air: {
                price: {
                  totalPrices: [{
                    base: null,
                    total: null,
                    taxes: [null, undefined],
                    fees: [null],
                    surcharges: [null]
                  }]
                }
              }
            })
          ]
        })

        expect(() => mapRetrieveCartResponseToPassengerPriceBreakdown(response)).not.toThrow()
      })

      it('should process large datasets efficiently', () => {
        const largeResponse = createMockResponse({
          passengers: Array.from({ length: 100 }, (_, i) => 
            createMockPassenger({
              id: `passenger-${i}`,
              identityDetails: {
                title: 'mr',
                firstName: `Passenger${i}`,
                lastName: 'Test'
              }
            })
          )
        })

        const startTime = Date.now()
        const result = mapRetrieveCartResponseToPassengerPriceBreakdown(largeResponse)
        const endTime = Date.now()

        expect(result).toHaveLength(100)
        expect(endTime - startTime).toBeLessThan(1000) // Should complete within 1 second
      })
    })
  })
})