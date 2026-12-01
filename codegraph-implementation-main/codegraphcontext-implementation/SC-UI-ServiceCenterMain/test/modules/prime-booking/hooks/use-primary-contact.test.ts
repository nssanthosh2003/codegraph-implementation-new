/**
 * usePrimaryContact Hook Tests
 * Test suite for primary contact extraction logic
 */
import { renderHook } from '@testing-library/react'
import { usePrimaryContact } from '@/modules/prime-booking/hooks/use-primary-contact'
import { usePassengerStore } from '@/modules/prime-booking/components/passengers-details/store/passenger.store'

// Mock passenger store
jest.mock('@/modules/prime-booking/components/passengers-details/store/passenger.store')

describe('usePrimaryContact', () => {
  const mockPassengerStoreState = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(usePassengerStore as unknown as jest.Mock).mockImplementation((selector) =>
      selector(mockPassengerStoreState())
    )
  })

  describe('Priority: Passenger Store', () => {
    it('extracts contact from first passenger in store', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [{ mobileNumber: '1234567890', email: 'john@example.com' }],
            address: [{ street: '123 Main St', city: 'NYC', country: 'US', postalCode: '10001' }]
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.phone).toBe('1234567890')
      expect(result.current.email).toBe('john@example.com')
      expect(result.current.address).toBe('123 Main St, NYC, US, 10001')
      expect(result.current.passengerName).toBe('John Doe')
      expect(result.current.passengerId).toBe('ADT-1')
    })

    it('handles missing contact information', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.phone).toBe('')
      expect(result.current.email).toBe('')
      expect(result.current.address).toBe('')
    })

    it('handles partial contact information', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [{ email: 'john@example.com' }],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.phone).toBe('')
      expect(result.current.email).toBe('john@example.com')
      expect(result.current.address).toBe('')
    })

    it('formats address with all fields', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [{ mobileNumber: '1234567890', email: 'john@example.com' }],
            address: [
              {
                street: '123 Main St',
                city: 'New York',
                state: 'NY',
                country: 'USA',
                postalCode: '10001'
              }
            ]
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.address).toBe('123 Main St, New York, NY, USA, 10001')
    })

    it('formats address with missing fields', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [],
            address: [{ city: 'New York', country: 'USA' }]
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.address).toBe('New York, USA')
    })

    it('handles missing passenger names', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: {},
            contact: [],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.passengerName).toBe('Primary Passenger')
    })

    it('handles partial passenger names', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John' },
            contact: [],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.passengerName).toBe('Primary Passenger')
    })
  })

  describe('Fallback: Cart Items', () => {
    it('falls back to cart items when passenger store is empty', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: []
      })

      const cartItems = [
        {
          passengerDetails: {
            'ADT-1': {
              contacts: [{ contactNo: '9876543210', email: 'cart@example.com' }],
              addresses: [
                { doorNo: '456', townCity: 'Los Angeles', country: 'US', postalCode: '90001' }
              ]
            }
          }
        }
      ]

      const { result } = renderHook(() => usePrimaryContact(cartItems))

      expect(result.current.phone).toBe('9876543210')
      expect(result.current.email).toBe('cart@example.com')
      expect(result.current.address).toBe('456, Los Angeles, US, 90001')
    })

    it('extracts first adult passenger from cart', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: []
      })

      const cartItems = [
        {
          passengerDetails: {
            'CHD-1': {
              contacts: [{ contactNo: '1111111111', email: 'child@example.com' }]
            },
            'ADT-1': {
              contacts: [{ contactNo: '2222222222', email: 'adult@example.com' }]
            }
          }
        }
      ]

      const { result } = renderHook(() => usePrimaryContact(cartItems))

      expect(result.current.email).toBe('adult@example.com')
    })

    it('handles missing adult passengers in cart', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: []
      })

      const cartItems = [
        {
          passengerDetails: {
            'CHD-1': {
              contacts: [{ contactNo: '1111111111' }]
            }
          }
        }
      ]

      const { result } = renderHook(() => usePrimaryContact(cartItems))

      expect(result.current.phone).toBe('')
      expect(result.current.email).toBe('')
    })
  })

  describe('Default State', () => {
    it('returns empty default when no passengers and no cart', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: []
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current).toEqual({
        phone: '',
        email: '',
        address: '',
        passengerName: '',
        passengerId: ''
      })
    })

    it('returns default when cart items is null', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: []
      })

      const { result } = renderHook(() => usePrimaryContact(null as any))

      expect(result.current).toEqual({
        phone: '',
        email: '',
        address: '',
        passengerName: '',
        passengerId: ''
      })
    })

    it('returns default when cart items is undefined', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: []
      })

      const { result } = renderHook(() => usePrimaryContact(undefined as any))

      expect(result.current).toEqual({
        phone: '',
        email: '',
        address: '',
        passengerName: '',
        passengerId: ''
      })
    })
  })

  describe('Memoization', () => {
    it('returns same reference when inputs unchanged', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [{ mobileNumber: '1234567890', email: 'john@example.com' }],
            address: []
          }
        ]
      })

      const cartItems = []
      const { result, rerender } = renderHook(() => usePrimaryContact(cartItems))

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('returns new reference when passenger data changes', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [{ mobileNumber: '1234567890', email: 'john@example.com' }],
            address: []
          }
        ]
      })

      const { result, rerender } = renderHook(() => usePrimaryContact([]))

      const firstResult = result.current

      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-2',
            personalDetails: { firstName: 'Jane', lastName: 'Smith' },
            contact: [{ mobileNumber: '9876543210', email: 'jane@example.com' }],
            address: []
          }
        ]
      })

      rerender()

      expect(result.current).not.toBe(firstResult)
    })
  })

  describe('Edge Cases', () => {
    it('handles empty contact array', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.phone).toBe('')
      expect(result.current.email).toBe('')
    })

    it('handles null contact values', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [{ mobileNumber: null, email: null }],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.phone).toBe('')
      expect(result.current.email).toBe('')
    })

    it('handles multiple passengers and uses first one', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [{ mobileNumber: '1111111111', email: 'first@example.com' }],
            address: []
          },
          {
            id: 'ADT-2',
            personalDetails: { firstName: 'Jane', lastName: 'Smith' },
            contact: [{ mobileNumber: '2222222222', email: 'second@example.com' }],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.email).toBe('first@example.com')
      expect(result.current.passengerName).toBe('John Doe')
    })

    it('handles very long address fields', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: 'John', lastName: 'Doe' },
            contact: [],
            address: [
              {
                street: 'A'.repeat(100),
                city: 'B'.repeat(100),
                state: 'C'.repeat(100),
                country: 'D'.repeat(100),
                postalCode: '12345'
              }
            ]
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.address.length).toBeGreaterThan(0)
      expect(result.current.address).toContain('12345')
    })

    it('handles special characters in contact info', () => {
      mockPassengerStoreState.mockReturnValue({
        passengerInformation: [
          {
            id: 'ADT-1',
            personalDetails: { firstName: "O'Brien", lastName: 'Müller-Schmidt' },
            contact: [
              {
                mobileNumber: '+1-234-567-8900',
                email: 'test+tag@example.co.uk'
              }
            ],
            address: []
          }
        ]
      })

      const { result } = renderHook(() => usePrimaryContact([]))

      expect(result.current.phone).toBe('+1-234-567-8900')
      expect(result.current.email).toBe('test+tag@example.co.uk')
      expect(result.current.passengerName).toBe("O'Brien Müller-Schmidt")
    })
  })
})
