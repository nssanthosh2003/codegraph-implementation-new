import { transformIntoFareSummaryDetail } from '@/modules/prime-booking/components/cart/utils/price-breakdown.utils'
import type { Response, DataList, CurrencyData } from '@/shared/services/retrieveCart/api.models'

// Mock capitalize utility
jest.mock('@/modules/prime-booking/components/cart/utils/capitalize-utils', () => ({
  capitalize: jest.fn((str: string) => {
    if (!str) return str
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  })
}))

describe('Price Breakdown Utils', () => {
  const createMockDataList = (overrides: Partial<DataList> = {}): DataList => ({
    location: {
      'BOS': { type: 'airport', cityCode: 'BOS_CITY', cityName: 'boston' },
      'LAX': { type: 'city', cityName: 'los angeles' },
      'BOS_CITY': { type: 'city', cityName: 'boston' },
      'NYC': { type: 'airport', CountryCode: 'US' }
    },
    currency: { 'USD': { name: 'US Dollar' } } as CurrencyData,
    country: { 'US': { name: 'united states' } },
    flights: {
      'flight-123': {
        departure: { locationCode: 'BOS' },
        arrival: { locationCode: 'LAX' }
      }
    },
    tax: {
      'TAX1': 'Airport Tax',
      'TAX2': 'Security Fee'
    },
    ...overrides
  })

  const createMockCartResponse = (overrides: any = {}): Response => ({
    response: {
      dataList: createMockDataList(),
      passengers: [
        {
          id: 'passenger-1',
          passengerType: 'ADT',
          passengerTypeCode: 'ADT',
          identityDetails: {
            title: 'mr',
            firstName: 'John',
            lastName: 'Doe'
          }
        },
        {
          id: 'passenger-2', 
          passengerType: 'CHD',
          passengerTypeCode: 'CHD',
          identityDetails: {
            title: 'miss',
            firstName: 'Jane',
            lastName: 'Doe'
          }
        }
      ],
      air: {
        price: {
          unitPrices: [
            {
              travelerIds: ['passenger-1'],
              prices: [{ total: { value: 300 } }]
            },
            {
              travelerIds: ['passenger-2'],
              prices: [{ total: { value: 200 } }]
            }
          ]
        },
        connections: [
          {
            originLocationCode: 'BOS',
            destinationLocationCode: 'LAX',
            flights: [{ id: 'flight-123' }]
          }
        ]
      },
      seats: [
        {
          flightId: 'flight-123',
          seatSelections: [
            { travelerId: 'passenger-1', seatNumber: '12A' },
            { travelerId: 'passenger-2', seatNumber: '12B' }
          ],
          price: {
            totalPrices: [{ total: { value: 50 } }]
          }
        }
      ],
      services: [
        {
          travelerId: 'passenger-1',
          flightIds: ['flight-123'],
          name: 'Premium Meal',
          code: 'MEAL_PREMIUM',
          quantity: 1,
          isChargeable: true,
          price: {
            totalPrices: [{ total: { value: 25 } }]
          }
        }
      ],
      ...overrides
    }
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('transformIntoFareSummaryDetail', () => {
    it('should transform complete cart response successfully', () => {
      const cartResponse = createMockCartResponse()
      const result = transformIntoFareSummaryDetail(cartResponse)

      expect(result).toBeDefined()
      expect(result.totalPrice).toBe(500) // 300 + 200
      expect(result.currencyCode).toBe('USD')
      expect(result.boundPriceDetails).toHaveLength(1)
      expect(result.seatsAndServicesPriceDetail).toBeDefined()
    })

    it('should handle missing response data', () => {
      const cartResponse = { response: null } as any

      expect(() => transformIntoFareSummaryDetail(cartResponse)).toThrow('Cart response data is missing')
    })

    it('should handle missing dataList', () => {
      const cartResponse = {
        response: {
          // Missing dataList
        }
      } as any

      expect(() => transformIntoFareSummaryDetail(cartResponse)).toThrow('Cart data list is missing from response')
    })

    it('should use EUR as default currency when no currency data', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.dataList.currency = {}

      const result = transformIntoFareSummaryDetail(cartResponse)
      expect(result.currencyCode).toBe('EUR')
    })

    it('should handle missing passengers gracefully', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.passengers = undefined

      const result = transformIntoFareSummaryDetail(cartResponse)
      expect(result.totalPrice).toBe(500) // From air.price.unitPrices
      expect(result.boundPriceDetails).toHaveLength(1)
    })

    it('should handle missing air connections', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.air = { price: { unitPrices: [] } }

      const result = transformIntoFareSummaryDetail(cartResponse)
      expect(result.boundPriceDetails).toHaveLength(0)
    })

    it('should handle empty air connections', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.air.connections = []

      const result = transformIntoFareSummaryDetail(cartResponse)
      expect(result.boundPriceDetails).toHaveLength(0)
    })

    it('should calculate passenger type prefixes correctly', () => {
      const cartResponse = createMockCartResponse()
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.boundPriceDetails[0].passengerDetail.ADT).toBeDefined()
      expect(result.boundPriceDetails[0].passengerDetail.CHD).toBeDefined()
      
      expect(result.boundPriceDetails[0].passengerDetail.ADT[0].passengerSuffix).toBe('A1')
      expect(result.boundPriceDetails[0].passengerDetail.CHD[0].passengerSuffix).toBe('C1')
    })

    it('should handle multiple passengers of same type', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.passengers.push({
        id: 'passenger-3',
        passengerType: 'ADT',
        passengerTypeCode: 'ADT',
        identityDetails: {
          title: 'mrs',
          firstName: 'Mary',
          lastName: 'Smith'
        }
      })
      cartResponse.response.air.price.unitPrices.push({
        travelerIds: ['passenger-3'],
        prices: [{ total: { value: 310 } }]
      })

      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.boundPriceDetails[0].passengerDetail.ADT).toHaveLength(2)
      expect(result.boundPriceDetails[0].passengerDetail.ADT[0].passengerSuffix).toBe('A1')
      expect(result.boundPriceDetails[0].passengerDetail.ADT[1].passengerSuffix).toBe('A2')
      expect(result.totalPrice).toBe(810) // 300 + 200 + 310
    })

    it('should resolve location names correctly', () => {
      const cartResponse = createMockCartResponse()
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.boundPriceDetails[0].from).toBe('Boston') // Capitalized city name
      expect(result.boundPriceDetails[0].to).toBe('Los angeles') // Different capitalize behavior
    })

    it('should handle unknown location codes', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.air.connections[0].originLocationCode = 'UNKNOWN'
      cartResponse.response.air.connections[0].destinationLocationCode = 'ALSO_UNKNOWN'
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.boundPriceDetails[0].from).toBe('UNKNOWN')
      expect(result.boundPriceDetails[0].to).toBe('ALSO_UNKNOWN')
    })

    it('should handle country fallback for locations', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.air.connections[0].originLocationCode = 'NYC'
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.boundPriceDetails[0].from).toBe('United states') // Falls back to country
    })

    it('should format passenger names correctly', () => {
      const cartResponse = createMockCartResponse()
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      const adtPassenger = result.boundPriceDetails[0].passengerDetail.ADT[0]
      expect(adtPassenger.title).toBe('mr')
      expect(adtPassenger.fullname).toBe('Mr. John Doe')
      
      const chdPassenger = result.boundPriceDetails[0].passengerDetail.CHD[0]
      expect(chdPassenger.title).toBe('miss')
      expect(chdPassenger.fullname).toBe('Miss. Jane Doe')
    })

    it('should handle passengers with missing identity details', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.passengers[0].identityDetails = undefined
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      const adtPassenger = result.boundPriceDetails[0].passengerDetail.ADT[0]
      expect(adtPassenger.title).toBe('')
      expect(adtPassenger.fullname).toBe('') // Returns '' when identityDetails is undefined
    })

    it('should handle passengers with partial identity details', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.passengers[0].identityDetails = {
        title: '',
        firstName: 'John',
        lastName: ''
      }
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      const adtPassenger = result.boundPriceDetails[0].passengerDetail.ADT[0]
      expect(adtPassenger.fullname).toBe('John')
    })

    it('should calculate seat details correctly', () => {
      const cartResponse = createMockCartResponse()
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.seat.totalPrice).toBe(100) // 50 per seat selection, 2 selections
      expect(result.seatsAndServicesPriceDetail.seat.title).toBe('2X Seats')
      expect(result.seatsAndServicesPriceDetail.seat.seat).toHaveLength(1)
    })

    it('should handle missing seats data', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.seats = undefined
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.seat.totalPrice).toBe(0)
      expect(result.seatsAndServicesPriceDetail.seat.title).toBe('0 Seats')
    })

    it('should handle empty seats array', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.seats = []
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.seat.totalPrice).toBe(0)
      expect(result.seatsAndServicesPriceDetail.seat.title).toBe('0 Seats')
    })

    it('should handle seats without selections', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.seats[0].seatSelections = []
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.seat.totalPrice).toBe(0) // No selections
      expect(result.seatsAndServicesPriceDetail.seat.title).toBe('0 Seats') // No selections
    })

    it('should calculate service details correctly', () => {
      const cartResponse = createMockCartResponse()
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.services.totalPrice).toBe(25)
      expect(result.seatsAndServicesPriceDetail.services.title).toBe('1X Services')
      expect(result.seatsAndServicesPriceDetail.services.services).toHaveLength(1)
    })

    it('should handle missing services data', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.services = undefined
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.services.totalPrice).toBe(0)
      expect(result.seatsAndServicesPriceDetail.services.title).toBe('0 Services')
    })

    it('should handle multiple services', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.services.push({
        travelerId: 'passenger-2',
        flightIds: ['flight-123'],
        name: 'WiFi Access',
        code: 'WIFI_PREMIUM',
        quantity: 1,
        isChargeable: true,
        price: {
          totalPrices: [{ total: { value: 15 } }]
        }
      })
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.services.totalPrice).toBe(40) // 25 + 15
      expect(result.seatsAndServicesPriceDetail.services.title).toBe('2X Services')
    })

    it('should calculate total seats and services price', () => {
      const cartResponse = createMockCartResponse()
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.seatsAndServicesPriceDetail.totalPrice).toBe(125) // 100 seats + 25 services
    })

    it('should handle multiple bounds correctly', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.air.connections.push({
        originLocationCode: 'LAX',
        destinationLocationCode: 'BOS',
        flights: [{ id: 'flight-456' }]
      })
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.boundPriceDetails).toHaveLength(2)
      expect(result.boundPriceDetails[0].price).toBe(250) // 500 / 2 bounds
      expect(result.boundPriceDetails[1].price).toBe(250)
    })

    it('should handle missing unit prices', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.air.price.unitPrices = []
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.totalPrice).toBe(0)
    })

    it('should handle null unit price values', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.air.price.unitPrices[0].prices[0].total = null
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.totalPrice).toBe(200) // Only second passenger's price
    })

    it('should handle unknown passenger type codes', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.passengers[0].passengerTypeCode = 'UNKNOWN'
      
      const result = transformIntoFareSummaryDetail(cartResponse)
      
      // The passenger with unknown type gets processed normally
      const adtPassenger = result.boundPriceDetails[0].passengerDetail.ADT[0]
      expect(adtPassenger.passengerSuffix).toBe('A1') // First ADT passenger
    })

    it('should handle infant passengers correctly', () => {
      const cartResponse = createMockCartResponse()
      cartResponse.response.passengers.push({
        id: 'passenger-infant',
        passengerType: 'INF',
        passengerTypeCode: 'INF',
        identityDetails: {
          title: '',
          firstName: 'Baby',
          lastName: 'Doe'
        }
      })
      cartResponse.response.air.price.unitPrices.push({
        travelerIds: ['passenger-infant'],
        prices: [{ total: { value: 0 } }]
      })

      const result = transformIntoFareSummaryDetail(cartResponse)
      
      expect(result.boundPriceDetails[0].passengerDetail.INF).toBeDefined()
      expect(result.boundPriceDetails[0].passengerDetail.INF[0].passengerSuffix).toBe('I1')
    })

    describe('Edge Cases and Error Handling', () => {
      it('should handle malformed passenger data', () => {
        const cartResponse = createMockCartResponse()
        cartResponse.response.passengers = [null, undefined, {}] as any
        
        // Source throws when iterating null passengers (formatPassengerName(null) fails)
        expect(() => transformIntoFareSummaryDetail(cartResponse)).toThrow()
      })

      it('should handle missing flight data in dataList', () => {
        const cartResponse = createMockCartResponse()
        cartResponse.response.dataList.flights = {}
        
        // Should not crash
        expect(() => transformIntoFareSummaryDetail(cartResponse)).not.toThrow()
      })

      it('should handle services with missing flight references', () => {
        const cartResponse = createMockCartResponse()
        cartResponse.response.services[0].flightIds = []
        
        const result = transformIntoFareSummaryDetail(cartResponse)
        
        // Should still process the service
        expect(result.seatsAndServicesPriceDetail.services.totalPrice).toBe(0) // No matching flight
      })

      it('should handle seats with missing price data', () => {
        const cartResponse = createMockCartResponse()
        cartResponse.response.seats[0].price = undefined
        
        const result = transformIntoFareSummaryDetail(cartResponse)
        
        expect(result.seatsAndServicesPriceDetail.seat.totalPrice).toBe(0)
      })

      it('should handle large datasets efficiently', () => {
        const cartResponse = createMockCartResponse()
        
        // Add many passengers
        const manyPassengers = Array.from({ length: 100 }, (_, i) => ({
          id: `passenger-${i}`,
          passengerType: 'ADT',
          passengerTypeCode: 'ADT',
          identityDetails: {
            title: 'mr',
            firstName: `Passenger${i}`,
            lastName: 'Test'
          }
        }))
        
        cartResponse.response.passengers = manyPassengers
        cartResponse.response.air.price.unitPrices = manyPassengers.map((p, i) => ({
          travelerIds: [p.id],
          prices: [{ total: { value: 100 + i } }]
        }))

        const startTime = Date.now()
        const result = transformIntoFareSummaryDetail(cartResponse)
        const endTime = Date.now()

        expect(result).toBeDefined()
        expect(endTime - startTime).toBeLessThan(1000) // Should complete within 1 second
        expect(result.boundPriceDetails[0].passengerDetail.ADT).toHaveLength(100)
      })
    })
  })
})