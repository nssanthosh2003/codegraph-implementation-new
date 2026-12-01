import { 
  calculateTotalPrice, 
  calculateSeatsTotal, 
  calculateServicesTotal,
  calculateServicesTotalDep,
  getTotalCurrency 
} from '../../../../../../src/modules/prime-booking/components/cart/utils/price-calculation-utils'
import { Connection } from '@/common/models/flights.models'
import { AddedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types'
import { Service, ServicesMap } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model'

describe('Price Calculation Utils', () => {
  describe('calculateTotalPrice', () => {
    it('should return 0 for empty bounds array', () => {
      expect(calculateTotalPrice([])).toBe(0)
    })

    it('should return 0 for null bounds', () => {
      expect(calculateTotalPrice(null as any)).toBe(0)
    })

    it('should return 0 for undefined bounds', () => {
      expect(calculateTotalPrice(undefined as any)).toBe(0)
    })

    it('should calculate total price for single bound', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 250.50,
            curCode: 'USD',
            SKUName: 'flight'
          }
        } as Connection
      ]

      expect(calculateTotalPrice(bounds)).toBe(250.50)
    })

    it('should calculate total price for multiple bounds', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 250.50,
            curCode: 'USD',
            SKUName: 'flight1'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 180.25,
            curCode: 'USD',
            SKUName: 'flight2'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 300.00,
            curCode: 'USD',
            SKUName: 'flight3'
          }
        } as Connection
      ]

      expect(calculateTotalPrice(bounds)).toBe(730.75)
    })

    it('should handle zero prices', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 0,
            curCode: 'USD',
            SKUName: 'free-flight'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 100,
            curCode: 'USD',
            SKUName: 'paid-flight'
          }
        } as Connection
      ]

      expect(calculateTotalPrice(bounds)).toBe(100)
    })

    it('should handle negative prices', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 200,
            curCode: 'USD',
            SKUName: 'flight'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: -50, // Refund or discount
            curCode: 'USD',
            SKUName: 'discount'
          }
        } as Connection
      ]

      expect(calculateTotalPrice(bounds)).toBe(150)
    })

    it('should handle decimal precision correctly', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 99.99,
            curCode: 'USD',
            SKUName: 'flight1'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 149.01,
            curCode: 'USD',
            SKUName: 'flight2'
          }
        } as Connection
      ]

      expect(calculateTotalPrice(bounds)).toBe(249.00)
    })

    it('should handle very large numbers', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 999999.99,
            curCode: 'USD',
            SKUName: 'expensive-flight'
          }
        } as Connection
      ]

      expect(calculateTotalPrice(bounds)).toBe(999999.99)
    })
  })

  describe('calculateSeatsTotal', () => {
    it('should return 0 for empty seats array', () => {
      expect(calculateSeatsTotal([])).toBe(0)
    })

    it('should calculate total for single seat', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: '25.50' } as any
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(25.50)
    })

    it('should calculate total for multiple seats in one AddedSeat', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: '25.50' } as any,
            { price: '30.00' } as any,
            { price: '15.75' } as any
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(71.25)
    })

    it('should calculate total for multiple AddedSeats', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: '25.50' } as any,
            { price: '30.00' } as any
          ]
        },
        {
          seatID: 'seat-2',
          flightID: 'flight-2',
          noSelection: false,
          seat: [
            { price: '40.25' } as any
          ]
        },
        {
          seatID: 'seat-3',
          flightID: 'flight-3',
          noSelection: false,
          seat: [
            { price: '20.00' } as any,
            { price: '35.50' } as any
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(151.25)
    })

    it('should handle zero seat prices', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: '0' } as any,
            { price: '25.50' } as any
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(25.50)
    })

    it('should handle invalid price strings', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: 'invalid' as any },
            { price: '25.50' } as any,
            { price: '' as any },
            { price: null as any },
            { price: undefined as any }
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(25.50)
    })

    it('should handle empty seat arrays within AddedSeat', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: true,
          seat: []
        },
        {
          seatID: 'seat-2',
          flightID: 'flight-2',
          noSelection: false,
          seat: [
            { price: '50.00' } as any
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(50.00)
    })

    it('should handle negative seat prices', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: '100.00' } as any,
            { price: '-25.00' } as any // Discount
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(75.00)
    })

    it('should handle decimal precision correctly', () => {
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: '99.99' } as any,
            { price: '0.01' } as any
          ]
        }
      ]

      expect(calculateSeatsTotal(addedSeats)).toBe(100.00)
    })
  })

  describe('calculateServicesTotal', () => {
    const makeServicesMap = (entries: { price: any, quantity?: any }[]): ServicesMap => ({
      'serviceType': [{
        level: 'Bound',
        routeLabel: 'A-B',
        serviceAvailable: true,
        services: entries.map(e => ({ price: { totalAmount: e.price }, quantity: e.quantity ?? 1 } as any)),
        segments: []
      }]
    })

    it('should return 0 for empty services array', () => {
      expect(calculateServicesTotal({})).toBe(0)
    })

    it('should calculate total for single service', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: 45.50 }]))).toBe(45.50)
    })

    it('should calculate total for multiple services', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: 45.50 }, { price: 25.00 }, { price: 100.75 }]))).toBe(171.25)
    })

    it('should handle zero service prices', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: 0 }, { price: 50.00 }]))).toBe(50.00)
    })

    it('should handle null and undefined prices', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: null }, { price: undefined }, { price: 75.25 }]))).toBe(75.25)
    })

    it('should handle string number prices', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: '50.50' }, { price: '25.75' }]))).toBe(76.25)
    })

    it('should handle invalid number strings', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: 'invalid' }, { price: '' }, { price: 30.00 }]))).toBe(30.00)
    })

    it('should handle negative service prices', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: 100.00 }, { price: -20.00 }]))).toBe(80.00)
    })

    it('should handle decimal precision correctly', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: 33.33 }, { price: 33.33 }, { price: 33.34 }]))).toBe(100.00)
    })

    it('should handle very large service prices', () => {
      expect(calculateServicesTotal(makeServicesMap([{ price: 999999.99 }]))).toBe(999999.99)
    })
  })

  describe('calculateServicesTotalDep', () => {
    it('should return 0 for empty services array', () => {
      expect(calculateServicesTotalDep([])).toBe(0)
    })

    it('should calculate total for single service', () => {
      const services: Service[] = [{ price: 45.50, quantity: 1 } as Service]
      expect(calculateServicesTotalDep(services)).toBe(45.50)
    })

    it('should calculate total with quantity', () => {
      const services: Service[] = [{ price: 10.00, quantity: 3 } as Service]
      expect(calculateServicesTotalDep(services)).toBe(30.00)
    })

    it('should handle null prices', () => {
      const services: Service[] = [{ price: null as any, quantity: 1 } as Service, { price: 20.00, quantity: 1 } as Service]
      expect(calculateServicesTotalDep(services)).toBe(20.00)
    })
  })

  describe('calculateServicesTotal - segment level', () => {
    it('should calculate segment-level services', () => {
      const servicesMap: ServicesMap = {
        'meals': [{
          level: 'Segment',
          routeLabel: 'A-B',
          serviceAvailable: true,
          services: [],
          segments: [{
            routeLabel: 'A-B',
            isServiceAvailable: true,
            airlineName: 'AA',
            services: [{ price: { totalAmount: 15.00 }, quantity: 2 } as any]
          }]
        }]
      }
      expect(calculateServicesTotal(servicesMap)).toBe(30.00)
    })

    it('should sum both bound and segment level services', () => {
      const servicesMap: ServicesMap = {
        'meals': [{
          level: 'Bound',
          routeLabel: 'A-B',
          serviceAvailable: true,
          services: [{ price: { totalAmount: 10.00 }, quantity: 1 } as any],
          segments: [{
            routeLabel: 'A-B',
            isServiceAvailable: true,
            airlineName: 'AA',
            services: [{ price: { totalAmount: 20.00 }, quantity: 1 } as any]
          }]
        }]
      }
      expect(calculateServicesTotal(servicesMap)).toBe(30.00)
    })
  })

  describe('getTotalCurrency', () => {
    it('should return EUR for empty bounds array', () => {
      expect(getTotalCurrency([])).toBe('EUR')
    })

    it('should return EUR for null bounds', () => {
      expect(getTotalCurrency(null as any)).toBe('EUR')
    })

    it('should return EUR for undefined bounds', () => {
      expect(getTotalCurrency(undefined as any)).toBe('EUR')
    })

    it('should return currency from first bound with currency', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 100,
            curCode: 'USD',
            SKUName: 'flight'
          }
        } as Connection
      ]

      expect(getTotalCurrency(bounds)).toBe('USD')
    })

    it('should return first non-null currency when multiple currencies exist', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 100,
            curCode: 'USD',
            SKUName: 'flight1'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 150,
            curCode: 'GBP',
            SKUName: 'flight2'
          }
        } as Connection
      ]

      expect(getTotalCurrency(bounds)).toBe('USD')
    })

    it('should skip bounds with null currency and return first valid one', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 100,
            curCode: null as any,
            SKUName: 'flight1'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 150,
            curCode: undefined as any,
            SKUName: 'flight2'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 200,
            curCode: 'JPY',
            SKUName: 'flight3'
          }
        } as Connection
      ]

      expect(getTotalCurrency(bounds)).toBe('JPY')
    })

    it('should skip bounds with empty string currency', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 100,
            curCode: '',
            SKUName: 'flight1'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 150,
            curCode: 'CAD',
            SKUName: 'flight2'
          }
        } as Connection
      ]

      expect(getTotalCurrency(bounds)).toBe('CAD')
    })

    it('should return EUR when no valid currency found', () => {
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 100,
            curCode: null as any,
            SKUName: 'flight1'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 150,
            curCode: '',
            SKUName: 'flight2'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 200,
            curCode: undefined as any,
            SKUName: 'flight3'
          }
        } as Connection
      ]

      expect(getTotalCurrency(bounds)).toBe('EUR')
    })

    it('should handle various currency codes correctly', () => {
      const testCases = [
        { curCode: 'USD', expected: 'USD' },
        { curCode: 'EUR', expected: 'EUR' },
        { curCode: 'GBP', expected: 'GBP' },
        { curCode: 'JPY', expected: 'JPY' },
        { curCode: 'CAD', expected: 'CAD' },
        { curCode: 'AUD', expected: 'AUD' },
        { curCode: 'CHF', expected: 'CHF' }
      ]

      testCases.forEach(({ curCode, expected }) => {
        const bounds: Connection[] = [
          {
            farecard: {
              totalPrice: 100,
              curCode,
              SKUName: 'flight'
            }
          } as Connection
        ]

        expect(getTotalCurrency(bounds)).toBe(expected)
      })
    })

    it('should handle bounds with missing farecard gracefully', () => {
      const bounds: Connection[] = [
        {
          farecard: undefined as any
        } as Connection,
        {
          farecard: {
            totalPrice: 100,
            curCode: 'USD',
            SKUName: 'flight'
          }
        } as Connection
      ]

      // This might throw an error depending on implementation
      // The test documents the current behavior
      expect(() => getTotalCurrency(bounds)).toThrow()
    })
  })

  describe('Edge Cases and Integration', () => {
    it('should handle all functions with realistic combined data', () => {
      // Connections
      const bounds: Connection[] = [
        {
          farecard: {
            totalPrice: 299.99,
            curCode: 'USD',
            SKUName: 'outbound'
          }
        } as Connection,
        {
          farecard: {
            totalPrice: 249.50,
            curCode: 'USD',
            SKUName: 'return'
          }
        } as Connection
      ]

      // Seats
      const addedSeats: AddedSeat[] = [
        {
          seatID: 'seat-1',
          flightID: 'flight-1',
          noSelection: false,
          seat: [
            { price: '35.00' } as any, // Premium seat outbound
            { price: '40.00' } as any  // Premium seat return
          ]
        }
      ]

      // Services
      const services: ServicesMap = {
        'ancillary': [{
          level: 'Bound',
          routeLabel: 'A-B',
          serviceAvailable: true,
          services: [
            { price: { totalAmount: 25.00 }, quantity: 1 } as any,
            { price: { totalAmount: 15.50 }, quantity: 1 } as any
          ],
          segments: []
        }]
      }

      const totalFlightPrice = calculateTotalPrice(bounds)
      const totalSeatsPrice = calculateSeatsTotal(addedSeats)
      const totalServicesPrice = calculateServicesTotal(services)
      const currency = getTotalCurrency(bounds)

      expect(totalFlightPrice).toBe(549.49)
      expect(totalSeatsPrice).toBe(75.00)
      expect(totalServicesPrice).toBe(40.50)
      expect(currency).toBe('USD')

      const grandTotal = totalFlightPrice + totalSeatsPrice + totalServicesPrice
      expect(grandTotal).toBe(664.99)
    })

    it('should handle empty/null data across all functions consistently', () => {
      expect(calculateTotalPrice([])).toBe(0)
      expect(calculateSeatsTotal([])).toBe(0)
      expect(calculateServicesTotal({})).toBe(0)
      expect(getTotalCurrency([])).toBe('EUR')

      expect(calculateTotalPrice(null as any)).toBe(0)
      expect(calculateSeatsTotal(null as any)).toBe(0)
      expect(getTotalCurrency(null as any)).toBe('EUR')
    })
  })
})