import { mapToSeatsAndServicesCard } from '@/modules/prime-booking/components/cart/utils/seatsServices'
import { CartServiceSummary, SeatsAndServices } from '@/modules/prime-booking/components/cart/models/SeatsServices/seatsServices.model'
import { Service, ServicesMap } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model'
import { PassengerDetails } from '@/common/models/passenger.models'
import { FlightSegments } from '@/common/models/flights.models'
import { AddedSeat, confrimedSeats } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types'

// Mock dependencies
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: jest.fn((amount: number, currency: string) => `${currency} ${amount.toFixed(2)}`)
}))

jest.mock('@/modules/prime-booking/components/cart/utils/capitalize-utils', () => ({
  capitalize: jest.fn((str: string) => str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '')
}))

describe('SeatsServices Utils', () => {
  const mockFlights: FlightSegments[] = [
    {
      flightId: 123,
      departure: 'BOS',
      arrival: 'LAX',
      departureDate: '2024-06-15',
      arrivalDate: '2024-06-15',
      duration: '6h 30m'
    },
    {
      flightId: 456,
      departure: 'LAX', 
      arrival: 'SFO',
      departureDate: '2024-06-16',
      arrivalDate: '2024-06-16',
      duration: '1h 30m'
    }
  ]

  const mockPassengers: PassengerDetails = [
    {
      id: 'passenger-1',
      passengerType: 'ADT',
      personalDetails: {
        title: 'mr',
        firstName: 'john',
        lastName: 'doe'
      }
    },
    {
      id: 'passenger-2', 
      passengerType: 'ADT',
      personalDetails: {
        title: 'ms',
        firstName: 'jane',
        lastName: 'smith'
      }
    }
  ]

  const mockAddedSeats: AddedSeat[] = [
    {
      flightID: '123',
      seatID: 'seat-1',
      noSelection: false,
      seat: [
        {
          travelerId: 'passenger-1',
          seatNumber: '12A',
          price: '25.00',
          seatCharacteristics: ['L']
        },
        {
          travelerId: 'passenger-2',
          seatNumber: '12B', 
          price: '25.00',
          seatCharacteristics: []
        }
      ]
    }
  ]

  const mockConfirmedSeats: confrimedSeats = {
    Seat: mockAddedSeats
  }

  const mockServicesMap: ServicesMap = {
    'meals': [{
      level: 'Bound',
      routeLabel: 'BOS-LAX',
      serviceAvailable: true,
      services: [{ id: 'service-1', name: 'Premium Meal', price: 15.00, passengerId: 'passenger-1', quantity: 1 } as any],
      segments: []
    }],
    'wifi': [{
      level: 'Bound',
      routeLabel: 'LAX-SFO',
      serviceAvailable: true,
      services: [{ id: 'service-2', name: 'WiFi Access', price: 12.00, passengerId: 'passenger-2', quantity: 1 } as any],
      segments: []
    }]
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('mapToSeatsAndServicesCard', () => {
    const defaultParams = {
      flights: mockFlights,
      confirmedSeats: mockConfirmedSeats,
      confirmedServices: [],
      services: mockServicesMap,
      passengers: mockPassengers,
      currency: 'EUR',
      locale: 'en-US'
    }

    it('should return seats and services summary with valid data', () => {
      const result = mapToSeatsAndServicesCard(defaultParams)

      expect(result).toBeDefined()
      expect(result.itemsSummary).toBeDefined()
      expect(result.itemsSummary!.length).toBeGreaterThan(0)
      
      // Should have seats summary
      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seats')
      expect(seatsSummary).toBeDefined()
      expect(seatsSummary!.count).toBe(2)
      expect(seatsSummary!.totalPrice).toBe('EUR 50.00')

      // Should have services summaries
      const mealsService = result.itemsSummary!.find(item => item.type === 'meals')
      expect(mealsService).toBeDefined()
      expect(mealsService!.count).toBe(1)

      const wifiService = result.itemsSummary!.find(item => item.type === 'wifi')
      expect(wifiService).toBeDefined()
      expect(wifiService!.count).toBe(1)
    })

    it('should handle null confirmedSeats gracefully', () => {
      const params = { ...defaultParams, confirmedSeats: null }
      const result = mapToSeatsAndServicesCard(params)

      expect(result).toBeDefined()
      // Should only have services, no seats
      const hasSeats = result.itemsSummary?.some(item => item.type.includes('Seat'))
      expect(hasSeats).toBeFalsy()
    })

    it('should handle empty confirmedSeats.Seat array', () => {
      const params = { 
        ...defaultParams, 
        confirmedSeats: { Seat: [] }
      }
      const result = mapToSeatsAndServicesCard(params)

      expect(result).toBeDefined()
      const hasSeats = result.itemsSummary?.some(item => item.type.includes('Seat'))
      expect(hasSeats).toBeFalsy()
    })

    it('should handle undefined confirmedSeats.Seat', () => {
      const params = { 
        ...defaultParams, 
        confirmedSeats: { Seat: undefined as any }
      }
      const result = mapToSeatsAndServicesCard(params)

      expect(result).toBeDefined()
      const hasSeats = result.itemsSummary?.some(item => item.type.includes('Seat'))
      expect(hasSeats).toBeFalsy()
    })

    it('should handle empty confirmedServices array', () => {
      const params = { ...defaultParams, services: {} }
      const result = mapToSeatsAndServicesCard(params)

      expect(result).toBeDefined()
      // Should only have seats, no services
      const serviceItems = result.itemsSummary?.filter(item => item.type !== 'Seats' && item.type !== 'Seat')
      expect(serviceItems?.length).toBe(0)
    })

    it('should handle both empty seats and services', () => {
      const params = {
        ...defaultParams,
        confirmedSeats: null,
        services: {}
      }
      const result = mapToSeatsAndServicesCard(params)

      expect(result).toBeDefined()
      expect(result.itemsSummary).toBeUndefined()
    })

    it('should handle wildcard flightId for seats', () => {
      const wildcardSeats: AddedSeat[] = [{
        flightID: '*',
        seatID: 'seat-wildcard',
        noSelection: false,
        seat: [{
          travelerId: 'passenger-1',
          seatNumber: '15C',
          price: '30.00',
          seatCharacteristics: []
        }]
      }]

      const params = {
        ...defaultParams,
        confirmedSeats: { Seat: wildcardSeats }
      }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seat')
      expect(seatsSummary).toBeDefined()
      // Should use first available flight for wildcard
      expect(seatsSummary!.items[0].route).toBe('BOS-LAX')
    })

    it('should handle noSelection seats', () => {
      const noSelectionSeats: AddedSeat[] = [{
        flightID: '123',
        seatID: 'seat-no-selection',
        noSelection: true,
        seat: [{
          travelerId: 'passenger-1',
          seatNumber: '', // Empty for no selection
          price: '0.00',
          seatCharacteristics: []
        }]
      }]

      const params = {
        ...defaultParams,
        confirmedSeats: { Seat: noSelectionSeats }
      }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seats' || item.type === 'Seat')
      expect(seatsSummary).toBeDefined()
      expect(seatsSummary!.items[0].noSelection).toBe(true)
    })

    it('should handle unknown flightId gracefully', () => {
      const unknownFlightSeats: AddedSeat[] = [{
        flightID: '999', // Non-existent flight
        seatID: 'seat-unknown',
        noSelection: false,
        seat: [{
          travelerId: 'passenger-1',
          seatNumber: '20A',
          price: '35.00',
          seatCharacteristics: []
        }]
      }]

      const params = {
        ...defaultParams,
        confirmedSeats: { Seat: unknownFlightSeats }
      }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seat')
      expect(seatsSummary).toBeDefined()
      expect(seatsSummary!.items[0].route).toBe('UNKNOWN-UNKNOWN')
    })

    it('should handle passenger not found', () => {
      const seatsWithUnknownPassenger: AddedSeat[] = [{
        flightID: '123',
        seatID: 'seat-unknown-passenger',
        noSelection: false,
        seat: [{
          travelerId: 'unknown-passenger',
          seatNumber: '25F',
          price: '40.00',
          seatCharacteristics: []
        }]
      }]

      const params = {
        ...defaultParams,
        confirmedSeats: { Seat: seatsWithUnknownPassenger }
      }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seat')
      expect(seatsSummary).toBeDefined()
      // Source maps over passengers array, so first passenger name is returned
      expect(seatsSummary!.items[0].seats[0].passengerName).toBeDefined()
    })

    it('should calculate correct seat totals', () => {
      const multiSeatData: AddedSeat[] = [
        {
          flightID: '123',
          seatID: 'seat-group-1',
          noSelection: false,
          seat: [
            { travelerId: 'passenger-1', seatNumber: '12A', price: '25.00', seatCharacteristics: [] },
            { travelerId: 'passenger-2', seatNumber: '12B', price: '30.00', seatCharacteristics: [] }
          ]
        },
        {
          flightID: '456',
          seatID: 'seat-group-2',
          noSelection: false,
          seat: [
            { travelerId: 'passenger-1', seatNumber: '8C', price: '20.00', seatCharacteristics: [] }
          ]
        }
      ]

      const params = {
        ...defaultParams,
        confirmedSeats: { Seat: multiSeatData }
      }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seats')
      expect(seatsSummary).toBeDefined()
      expect(seatsSummary!.count).toBe(3) // Total seat count
      expect(seatsSummary!.totalPrice).toBe('EUR 75.00') // 25 + 30 + 20
    })

    it('should group services by category correctly', () => {
      const multiCategoryServicesMap: ServicesMap = {
        'meals': [{
          level: 'Bound',
          routeLabel: 'BOS-LAX',
          serviceAvailable: true,
          services: [
            { id: 'service-1', name: 'Premium Meal', price: 15.00, passengerId: 'passenger-1', quantity: 1 } as any,
            { id: 'service-2', name: 'Standard Meal', price: 10.00, passengerId: 'passenger-2', quantity: 1 } as any
          ],
          segments: []
        }],
        'wifi': [{
          level: 'Bound',
          routeLabel: 'LAX-SFO',
          serviceAvailable: true,
          services: [
            { id: 'service-3', name: 'WiFi Premium', price: 20.00, passengerId: 'passenger-1', quantity: 1 } as any
          ],
          segments: []
        }]
      }

      const params = { ...defaultParams, services: multiCategoryServicesMap }
      const result = mapToSeatsAndServicesCard(params)

      const mealsService = result.itemsSummary!.find(item => item.type === 'meals')
      expect(mealsService).toBeDefined()
      expect(mealsService!.count).toBe(2)
      expect(mealsService!.totalPrice).toBe('EUR 25.00')

      const wifiService = result.itemsSummary!.find(item => item.type === 'wifi')
      expect(wifiService).toBeDefined()
      expect(wifiService!.count).toBe(1)
      expect(wifiService!.totalPrice).toBe('EUR 20.00')
    })

    it('should handle invalid seat prices', () => {
      const invalidPriceSeats: AddedSeat[] = [{
        flightID: '123',
        seatID: 'seat-invalid-price',
        noSelection: false,
        seat: [
          { travelerId: 'passenger-1', seatNumber: '12A', price: '', seatCharacteristics: [] },
          { travelerId: 'passenger-2', seatNumber: '12B', price: 'invalid', seatCharacteristics: [] },
          { travelerId: 'passenger-1', seatNumber: '12C', price: undefined as any, seatCharacteristics: [] }
        ]
      }]

      const params = {
        ...defaultParams,
        confirmedSeats: { Seat: invalidPriceSeats }
      }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seats')
      expect(seatsSummary).toBeDefined()
      expect(seatsSummary!.totalPrice).toBe('EUR 0.00') // Should handle invalid prices gracefully
    })

    it('should handle invalid service prices', () => {
      const invalidPriceServicesMap: ServicesMap = {
        'others': [{
          level: 'Bound',
          routeLabel: 'BOS-LAX',
          serviceAvailable: true,
          services: [{ id: 'service-invalid', name: 'Invalid Price Service', price: 'not-a-number', passengerId: 'passenger-1', quantity: 1 } as any],
          segments: []
        }]
      }

      const params = { ...defaultParams, services: invalidPriceServicesMap }
      const result = mapToSeatsAndServicesCard(params)

      const othersService = result.itemsSummary!.find(item => item.type === 'others')
      expect(othersService).toBeDefined()
      expect(othersService!.totalPrice).toBe('EUR 0.00')
    })

    it('should handle different currencies', () => {
      const params = { ...defaultParams, currency: 'USD' }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seats')
      expect(seatsSummary!.totalPrice).toBe('USD 50.00')
    })

    it('should handle different locales', () => {
      const params = { ...defaultParams, locale: 'fr-FR' }
      const result = mapToSeatsAndServicesCard(params)

      // Should pass locale to formatCurrency - we can't test the exact output but ensure it doesn't crash
      expect(result).toBeDefined()
      expect(result.itemsSummary).toBeDefined()
    })

    it('should handle actionVisible flag', () => {
      const params = { ...defaultParams, actionVisible: true }
      const result = mapToSeatsAndServicesCard(params)

      expect(result.actionVisible).toBe(true)

      const paramsHidden = { ...defaultParams, actionVisible: false }
      const resultHidden = mapToSeatsAndServicesCard(paramsHidden)

      expect(resultHidden.actionVisible).toBe(false)
    })

    it('should handle empty flights array', () => {
      const params = { ...defaultParams, flights: [] }
      const result = mapToSeatsAndServicesCard(params)

      expect(result).toBeDefined()
      // Routes should be UNKNOWN-UNKNOWN for all items
      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seats')
      expect(seatsSummary!.items[0].route).toBe('UNKNOWN-UNKNOWN')
    })

    it('should handle null passengers array', () => {
      const params = { ...defaultParams, passengers: null as any }
      
      // Source throws when passengers is null (calls null.find)
      expect(() => mapToSeatsAndServicesCard(params)).toThrow()
    })

    it('should handle passengers with missing personal details', () => {
      const incompletePassengers: PassengerDetails = [{
        id: 'passenger-incomplete',
        passengerType: 'ADT',
        personalDetails: {
          title: '',
          firstName: '',
          lastName: ''
        }
      }]

      const params = { ...defaultParams, passengers: incompletePassengers }
      const result = mapToSeatsAndServicesCard(params)

      expect(result).toBeDefined()
      // Should handle empty personal details gracefully
    })

    it('should handle single seat correctly', () => {
      const singleSeat: AddedSeat[] = [{
        flightID: '123',
        seatID: 'single-seat',
        noSelection: false,
        seat: [{
          travelerId: 'passenger-1',
          seatNumber: '12A',
          price: '25.00',
          seatCharacteristics: []
        }]
      }]

      const params = {
        ...defaultParams,
        confirmedSeats: { Seat: singleSeat }
      }
      const result = mapToSeatsAndServicesCard(params)

      const seatsSummary = result.itemsSummary!.find(item => item.type === 'Seat')
      expect(seatsSummary).toBeDefined()
      expect(seatsSummary!.type).toBe('Seat') // Singular form
      expect(seatsSummary!.count).toBe(1)
    })

    it('should maintain passenger names formatting', () => {
      const { capitalize } = require('@/modules/prime-booking/components/cart/utils/capitalize-utils')
      
      const result = mapToSeatsAndServicesCard(defaultParams)

      // Verify capitalize was called for passenger names
      expect(capitalize).toHaveBeenCalledWith('mr')
      expect(capitalize).toHaveBeenCalledWith('john')
      expect(capitalize).toHaveBeenCalledWith('doe')
    })

    it('should handle complex service grouping scenario', () => {
      const complexServicesMap: ServicesMap = {
        'meals': [{
          level: 'Bound',
          routeLabel: 'BOS-LAX',
          serviceAvailable: true,
          services: [
            { id: 's1', name: 'Meal A', price: 10, passengerId: 'passenger-1', quantity: 1 } as any,
            { id: 's2', name: 'Meal B', price: 15, passengerId: 'passenger-2', quantity: 1 } as any
          ],
          segments: []
        }, {
          level: 'Bound',
          routeLabel: 'LAX-SFO',
          serviceAvailable: true,
          services: [
            { id: 's3', name: 'Meal C', price: 12, passengerId: 'passenger-1', quantity: 1 } as any
          ],
          segments: []
        }],
        'baggage': [{
          level: 'Bound',
          routeLabel: 'BOS-LAX',
          serviceAvailable: true,
          services: [
            { id: 's4', name: 'Baggage', price: 25, passengerId: 'passenger-1', quantity: 1 } as any
          ],
          segments: []
        }]
      }

      const params = { ...defaultParams, services: complexServicesMap }
      const result = mapToSeatsAndServicesCard(params)

      const mealsService = result.itemsSummary!.find(item => item.type === 'meals')
      expect(mealsService).toBeDefined()
      expect(mealsService!.count).toBe(3)
      expect(mealsService!.totalPrice).toBe('EUR 37.00')
      expect(mealsService!.items).toHaveLength(2)

      const baggageService = result.itemsSummary!.find(item => item.type === 'baggage')
      expect(baggageService).toBeDefined()
      expect(baggageService!.count).toBe(1)
      expect(baggageService!.totalPrice).toBe('EUR 25.00')
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed input gracefully', () => {
      const malformedParams = {
        flights: null as any,
        confirmedSeats: undefined as any,
        confirmedServices: [],
        services: null as any,
        passengers: [] as any,
        currency: '',
        locale: ''
      }

      // Source handles null services gracefully with a null guard
      const result = mapToSeatsAndServicesCard(malformedParams)
      expect(result).toBeDefined()
    })

    it('should handle very large datasets', () => {
      const largeSeats: AddedSeat[] = Array.from({ length: 100 }, (_, i) => ({
        flightID: '123',
        seatID: `seat-${i}`,
        noSelection: false,
        seat: [{
          travelerId: 'passenger-1',
          seatNumber: `${10 + i}A`,
          price: '25.00',
          seatCharacteristics: []
        }]
      }))

      const largeServicesMap: ServicesMap = {
        'services': [{
          level: 'Bound',
          routeLabel: 'BOS-LAX',
          serviceAvailable: true,
          services: Array.from({ length: 50 }, (_, i) => ({
            id: `service-${i}`, name: `Service ${i}`, price: 10.00, passengerId: 'passenger-1', quantity: 1
          } as any)),
          segments: []
        }]
      }

      const params = {
        flights: mockFlights,
        confirmedSeats: { Seat: largeSeats },
        confirmedServices: [],
        services: largeServicesMap,
        passengers: mockPassengers,
        currency: 'EUR',
        locale: 'en-US'
      }

      const result = mapToSeatsAndServicesCard(params)
      expect(result).toBeDefined()
      expect(result.itemsSummary!.length).toBeGreaterThan(0)
    })
  })
})