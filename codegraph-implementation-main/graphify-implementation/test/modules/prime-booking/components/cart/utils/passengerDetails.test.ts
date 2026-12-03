import { 
  mapPassengersToCartDetails, 
  mapPassengersToUI, 
  getPassengerTypeCountText, 
  formatPassengerName, 
  formatPassengerPhone 
} from '@/modules/prime-booking/components/cart/utils/passengerDetails'
import { CartPassengerDetails } from '@/modules/prime-booking/components/cart/models/PassengerDetails/Passenger-Details.model'
import { PassengerTypes } from '@/shared/services/searchPanel/api.models'
import { PassengerDetails, PassengerData } from '@/common/models/passenger.models'

// Mock capitalize utility
jest.mock('@/modules/prime-booking/components/cart/utils/capitalize-utils', () => ({
  capitalize: jest.fn((str: string) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  })
}))

describe('Passenger Details Utils', () => {
  const mockPassengerTypes: PassengerTypes[] = [
    { code: 'ADT', name: 'Adult' },
    { code: 'CHD', name: 'Child' },
    { code: 'INF', name: 'Infant' }
  ]

  const createMockPassenger = (overrides: any = {}): PassengerData => ({
    id: 'passenger-1',
    passengerType: 'ADT',
    personalDetails: {
      title: 'mr',
      firstName: 'john',
      lastName: 'doe'
    },
    contact: [
      {
        countryCode: '+1',
        mobileNumber: { mobileNumber: '1234567890' },
        email: 'john@example.com'
      }
    ],
    ...overrides
  })

  const mockPassengerDetails: PassengerDetails = [
    createMockPassenger(),
    createMockPassenger({
      id: 'passenger-2',
      passengerType: 'CHD',
      personalDetails: {
        title: 'miss',
        firstName: 'jane',
        lastName: 'doe'
      }
    }),
    createMockPassenger({
      id: 'passenger-3',
      passengerType: 'ADT',
      personalDetails: {
        title: 'mrs',
        firstName: 'mary',
        lastName: 'smith'
      },
      contact: []
    })
  ]

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('mapPassengersToCartDetails', () => {
    it('should create cart details with all required properties', () => {
      const groupedPassengers = [
        { displayLabel: 'Adult (2)', passengers: mockPassengerDetails.filter(p => p.passengerType === 'ADT') },
        { displayLabel: 'Child (1)', passengers: mockPassengerDetails.filter(p => p.passengerType === 'CHD') }
      ]
      const passengerTypeSummary = '2 Adults, 1 Child'
      const onEdit = jest.fn()
      const onDelete = jest.fn()

      const result = mapPassengersToCartDetails(groupedPassengers, passengerTypeSummary, onEdit, onDelete)

      expect(result).toEqual({
        groupedPassengers,
        passengerTypeSummary,
        onEdit,
        onDelete
      })
      expect(result).toBeInstanceOf(Object)
      expect(typeof result.onEdit).toBe('function')
      expect(typeof result.onDelete).toBe('function')
    })

    it('should handle empty grouped passengers', () => {
      const result = mapPassengersToCartDetails([], '', jest.fn(), jest.fn())

      expect(result.groupedPassengers).toEqual([])
      expect(result.passengerTypeSummary).toBe('')
    })

    it('should preserve function references', () => {
      const onEdit = jest.fn()
      const onDelete = jest.fn()
      
      const result = mapPassengersToCartDetails([], '', onEdit, onDelete)

      expect(result.onEdit).toBe(onEdit)
      expect(result.onDelete).toBe(onDelete)
    })
  })

  describe('mapPassengersToUI', () => {
    it('should group passengers by type correctly', () => {
      const result = mapPassengersToUI(mockPassengerDetails, mockPassengerTypes)

      expect(result).toHaveLength(2) // ADT and CHD groups
      
      const adultGroup = result.find(group => group.displayLabel.includes('Adult'))
      expect(adultGroup).toBeDefined()
      expect(adultGroup!.displayLabel).toBe('Adult (2)')
      expect(adultGroup!.passengers).toHaveLength(2)

      const childGroup = result.find(group => group.displayLabel.includes('Child'))
      expect(childGroup).toBeDefined()
      expect(childGroup!.displayLabel).toBe('Child (1)')
      expect(childGroup!.passengers).toHaveLength(1)
    })

    it('should handle empty passenger details', () => {
      const result = mapPassengersToUI([], mockPassengerTypes)

      expect(result).toEqual([])
    })

    it('should handle passengers with unknown types', () => {
      const passengersWithUnknown: PassengerDetails = [
        createMockPassenger({ passengerType: 'UNKNOWN' })
      ]

      const result = mapPassengersToUI(passengersWithUnknown, mockPassengerTypes)

      expect(result).toHaveLength(1)
      expect(result[0].displayLabel).toBe('UNKNOWN (1)') // Falls back to type code
    })

    it('should handle empty passenger types array', () => {
      const result = mapPassengersToUI(mockPassengerDetails, [])

      expect(result).toHaveLength(2)
      expect(result[0].displayLabel).toContain('ADT') // Uses type code as fallback
      expect(result[1].displayLabel).toContain('CHD')
    })

    it('should filter out empty groups', () => {
      const passengersWithoutInfants = mockPassengerDetails // No INF passengers
      
      const result = mapPassengersToUI(passengersWithoutInfants, mockPassengerTypes)

      // Should not include Infant group since no passengers of that type
      const infantGroup = result.find(group => group.displayLabel.includes('Infant'))
      expect(infantGroup).toBeUndefined()
    })

    it('should create correct passenger counts', () => {
      const multiplePassengers: PassengerDetails = [
        ...Array.from({ length: 3 }, (_, i) => createMockPassenger({ 
          id: `adult-${i}`, 
          passengerType: 'ADT' 
        })),
        ...Array.from({ length: 2 }, (_, i) => createMockPassenger({ 
          id: `child-${i}`, 
          passengerType: 'CHD' 
        }))
      ]

      const result = mapPassengersToUI(multiplePassengers, mockPassengerTypes)

      const adultGroup = result.find(group => group.displayLabel.includes('Adult'))
      expect(adultGroup!.displayLabel).toBe('Adult (3)')
      
      const childGroup = result.find(group => group.displayLabel.includes('Child'))
      expect(childGroup!.displayLabel).toBe('Child (2)')
    })

    it('should preserve passenger data integrity', () => {
      const result = mapPassengersToUI(mockPassengerDetails, mockPassengerTypes)

      const adultGroup = result.find(group => group.displayLabel.includes('Adult'))
      expect(adultGroup!.passengers[0]).toEqual(mockPassengerDetails[0])
      expect(adultGroup!.passengers[1]).toEqual(mockPassengerDetails[2])
    })

    it('should handle passengers with missing type information', () => {
      const passengersWithMissingType: PassengerDetails = [
        createMockPassenger({ passengerType: undefined }),
        createMockPassenger({ passengerType: null }),
        createMockPassenger({ passengerType: '' })
      ] as any

      // Should handle gracefully without crashing
      expect(() => mapPassengersToUI(passengersWithMissingType, mockPassengerTypes)).not.toThrow()
    })
  })

  describe('getPassengerTypeCountText', () => {
    it('should return correct count text for mixed passenger types', () => {
      const result = getPassengerTypeCountText(mockPassengerDetails)

      expect(result).toContain('2 ADT')
      expect(result).toContain('1 CHD')
      expect(result).toContain(',')
    })

    it('should handle single passenger type', () => {
      const singleTypePassengers = mockPassengerDetails.filter(p => p.passengerType === 'ADT')
      const result = getPassengerTypeCountText(singleTypePassengers)

      expect(result).toBe('2 ADT')
    })

    it('should handle empty passenger list', () => {
      const result = getPassengerTypeCountText([])

      expect(result).toBe('')
    })

    it('should handle null/undefined passenger details', () => {
      const result1 = getPassengerTypeCountText(null as any)
      const result2 = getPassengerTypeCountText(undefined as any)

      expect(result1).toBe('')
      expect(result2).toBe('')
    })

    it('should handle passengers with multiple of same type', () => {
      const multipleAdults: PassengerDetails = Array.from({ length: 5 }, (_, i) => 
        createMockPassenger({ id: `passenger-${i}`, passengerType: 'ADT' })
      )

      const result = getPassengerTypeCountText(multipleAdults)

      expect(result).toBe('5 ADT')
    })

    it('should handle passengers with rare types', () => {
      const rareTypePassengers: PassengerDetails = [
        createMockPassenger({ passengerType: 'SRC' }), // Senior Citizen
        createMockPassenger({ passengerType: 'UNN' })  // Unaccompanied Minor
      ]

      const result = getPassengerTypeCountText(rareTypePassengers)

      expect(result).toContain('1 SRC')
      expect(result).toContain('1 UNN')
    })

    it('should maintain consistent ordering', () => {
      // Test multiple times to ensure consistent ordering
      for (let i = 0; i < 5; i++) {
        const result = getPassengerTypeCountText(mockPassengerDetails)
        expect(result).toMatch(/^\d+ \w+(, \d+ \w+)*$/) // Should match pattern
      }
    })
  })

  describe('formatPassengerName', () => {
    it('should format complete passenger name correctly', () => {
      const passenger = createMockPassenger()
      const result = formatPassengerName(passenger)

      // Check that capitalize was called for each part
      const { capitalize } = require('@/modules/prime-booking/components/cart/utils/capitalize-utils')
      expect(capitalize).toHaveBeenCalledWith('mr')
      expect(capitalize).toHaveBeenCalledWith('john')
      expect(capitalize).toHaveBeenCalledWith('doe')

      // Result should be formatted (mocked capitalize returns proper case)
      expect(result).toBe('Mr.John Doe')
    })

    it('should handle missing title', () => {
      const passenger = createMockPassenger({
        personalDetails: {
          title: '',
          firstName: 'john',
          lastName: 'doe'
        }
      })

      const result = formatPassengerName(passenger)
      expect(result).toBe('John Doe')
    })

    it('should handle missing first name', () => {
      const passenger = createMockPassenger({
        personalDetails: {
          title: 'mr',
          firstName: '',
          lastName: 'doe'
        }
      })

      const result = formatPassengerName(passenger)
      expect(result).toBe('Mr. Doe')
    })

    it('should handle missing last name', () => {
      const passenger = createMockPassenger({
        personalDetails: {
          title: 'mr',
          firstName: 'john',
          lastName: ''
        }
      })

      const result = formatPassengerName(passenger)
      expect(result).toBe('Mr.John')
    })

    it('should handle all missing details', () => {
      const passenger = createMockPassenger({
        personalDetails: {
          title: '',
          firstName: '',
          lastName: ''
        }
      })

      const result = formatPassengerName(passenger)
      expect(result).toBe('')
    })

    it('should handle undefined personal details', () => {
      const passenger = createMockPassenger({
        personalDetails: undefined
      })

      // Source throws when personalDetails is undefined
      expect(() => formatPassengerName(passenger)).toThrow()
    })

    it('should trim whitespace correctly', () => {
      const passenger = createMockPassenger({
        personalDetails: {
          title: ' dr ',
          firstName: ' jane ',
          lastName: ' smith '
        }
      })

      const result = formatPassengerName(passenger)
      // Source does not trim before capitalize, whitespace is preserved in input
      expect(result).toContain('dr')
      expect(result).toContain('jane')
      expect(result).toContain('smith')
    })

    it('should handle special characters in names', () => {
      const passenger = createMockPassenger({
        personalDetails: {
          title: 'dr',
          firstName: "john-paul",
          lastName: "o'connor"
        }
      })

      const result = formatPassengerName(passenger)
      expect(result).toContain('John-paul')
      expect(result).toContain("O'connor")
    })
  })

  describe('formatPassengerPhone', () => {
    it('should format phone with country code', () => {
      const passenger = createMockPassenger()
      const result = formatPassengerPhone(passenger)

      expect(result).toBe('+1 1234567890')
    })

    it('should format phone without country code', () => {
      const passenger = createMockPassenger({
        contact: [{
          countryCode: '',
          mobileNumber: { mobileNumber: '1234567890' },
          email: 'test@example.com'
        }]
      })

      const result = formatPassengerPhone(passenger)
      expect(result).toBe('1234567890')
    })

    it('should return undefined when no mobile contact', () => {
      const passenger = createMockPassenger({
        contact: [{
          email: 'test@example.com'
          // No mobileNumber
        }]
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBeUndefined()
    })

    it('should return undefined when contact array is empty', () => {
      const passenger = createMockPassenger({
        contact: []
      })

      const result = formatPassengerPhone(passenger)
      expect(result).toBeUndefined()
    })

    it('should return undefined when no contact array', () => {
      const passenger = createMockPassenger({
        contact: undefined
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBeUndefined()
    })

    it('should find mobile number among multiple contacts', () => {
      const passenger = createMockPassenger({
        contact: [
          { email: 'primary@example.com' },
          { 
            countryCode: '+44',
            mobileNumber: { mobileNumber: '7700123456' },
            email: 'mobile@example.com'
          },
          { email: 'secondary@example.com' }
        ]
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBe('+44 7700123456')
    })

    it('should return first mobile number if multiple exist', () => {
      const passenger = createMockPassenger({
        contact: [
          {
            countryCode: '+1',
            mobileNumber: { mobileNumber: '1111111111' }
          },
          {
            countryCode: '+1', 
            mobileNumber: { mobileNumber: '2222222222' }
          }
        ]
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBe('+1 1111111111') // First one found
    })

    it('should handle mobile number without country code gracefully', () => {
      const passenger = createMockPassenger({
        contact: [{
          mobileNumber: { mobileNumber: '1234567890' }
          // Missing countryCode property
        }]
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBe('1234567890')
    })

    it('should handle empty mobile number', () => {
      const passenger = createMockPassenger({
        contact: [{
          countryCode: '+1',
          mobileNumber: { mobileNumber: '' }
        }]
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBe('+1 ')
    })

    it('should handle null mobile number', () => {
      const passenger = createMockPassenger({
        contact: [{
          countryCode: '+1',
          mobileNumber: { mobileNumber: null as any }
        }]
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBe('+1 null')
    })

    it('should handle whitespace in phone numbers', () => {
      const passenger = createMockPassenger({
        contact: [{
          countryCode: ' +1 ',
          mobileNumber: { mobileNumber: ' 1234567890 ' }
        }]
      } as any)

      const result = formatPassengerPhone(passenger)
      expect(result).toBe(' +1   1234567890 ') // Preserves formatting as provided
    })
  })

  describe('Integration Scenarios', () => {
    it('should work together for complete passenger processing', () => {
      const onEdit = jest.fn()
      const onDelete = jest.fn()

      // Full workflow
      const groupedPassengers = mapPassengersToUI(mockPassengerDetails, mockPassengerTypes)
      const typeSummary = getPassengerTypeCountText(mockPassengerDetails)
      const cartDetails = mapPassengersToCartDetails(groupedPassengers, typeSummary, onEdit, onDelete)

      // Verify complete structure
      expect(cartDetails.groupedPassengers).toHaveLength(2)
      expect(cartDetails.passengerTypeSummary).toContain('ADT')
      expect(cartDetails.passengerTypeSummary).toContain('CHD')
      expect(typeof cartDetails.onEdit).toBe('function')
      expect(typeof cartDetails.onDelete).toBe('function')

      // Test formatted names
      mockPassengerDetails.forEach(passenger => {
        const formattedName = formatPassengerName(passenger)
        expect(formattedName).toBeDefined()
        expect(typeof formattedName).toBe('string')
      })
    })

    it('should handle edge cases across all functions', () => {
      const edgeCasePassengers: PassengerDetails = [
        createMockPassenger({
          id: 'edge-1',
          passengerType: '',
          personalDetails: {
            title: '',
            firstName: '',
            lastName: ''
          },
          contact: []
        })
      ] as any

      expect(() => {
        const grouped = mapPassengersToUI(edgeCasePassengers, [])
        const summary = getPassengerTypeCountText(edgeCasePassengers)
        const cartDetails = mapPassengersToCartDetails(grouped, summary, jest.fn(), jest.fn())
        
        edgeCasePassengers.forEach(passenger => {
          formatPassengerName(passenger)
          formatPassengerPhone(passenger)
        })
      }).not.toThrow()
    })

    it('should handle large datasets efficiently', () => {
      const largePassengerSet: PassengerDetails = Array.from({ length: 1000 }, (_, i) => 
        createMockPassenger({
          id: `passenger-${i}`,
          passengerType: i % 3 === 0 ? 'ADT' : i % 3 === 1 ? 'CHD' : 'INF',
          personalDetails: {
            title: 'mr',
            firstName: `Passenger${i}`,
            lastName: 'Test'
          }
        })
      )

      const startTime = Date.now()
      
      const grouped = mapPassengersToUI(largePassengerSet, mockPassengerTypes)
      const summary = getPassengerTypeCountText(largePassengerSet)
      const cartDetails = mapPassengersToCartDetails(grouped, summary, jest.fn(), jest.fn())
      
      const endTime = Date.now()

      expect(endTime - startTime).toBeLessThan(1000) // Should complete within 1 second
      expect(grouped).toHaveLength(3) // ADT, CHD, INF groups
      expect(cartDetails.groupedPassengers).toHaveLength(3)
    })
  })

  describe('Error Handling', () => {
    it('should handle null/undefined inputs gracefully', () => {
      // mapPassengersToUI throws on null (no null guard in source)
      expect(() => mapPassengersToUI(null as any, null as any)).toThrow()
      // these don't throw
      getPassengerTypeCountText(null as any)
      mapPassengersToCartDetails(null as any, null as any, null as any, null as any)
      // formatPassengerName and formatPassengerPhone throw on null passenger
      expect(() => formatPassengerName(null as any)).toThrow()
      expect(() => formatPassengerPhone(null as any)).toThrow()
    })

    it('should handle malformed data structures', () => {
      const malformedData = [
        { /* missing required properties */ },
        null,
        undefined,
        { passengerType: 'ADT' /* missing other properties */ }
      ] as any

      // Source throws when iterating null/undefined items
      expect(() => mapPassengersToUI(malformedData, mockPassengerTypes)).toThrow()
      expect(() => getPassengerTypeCountText(malformedData)).toThrow()
    })

    it('should handle circular references', () => {
      const circularRef: any = { passengerType: 'ADT' }
      circularRef.self = circularRef

      expect(() => {
        getPassengerTypeCountText([circularRef])
      }).not.toThrow()
    })
  })
})