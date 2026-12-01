/**
 * PayeeDetails Utils Tests
 * Comprehensive test suite for utility functions
 */
import {
  mapPassengerToPayeeForm,
  createPassengerTabs,
  createEmptyPayeeForm,
  formatPassengerTabName,
  calculateExpirySeconds,
  formatCountdownTime,
  validateField,
  validatePayeeForm,
  hasValidationErrors,
  isFormValid,
  getEmptyPayeeForm,
  findPassengerById
} from '@/common/components/PayeeDetails/utils'
import type { CombinedPassengerData } from '@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import type { PayeeFormData, PayeeFormErrors } from '@/common/components/PayeeDetails/types'

describe('PayeeDetails Utils', () => {
  describe('mapPassengerToPayeeForm', () => {
    it('maps complete passenger data correctly', () => {
      const passenger: CombinedPassengerData = {
        id: 'ADT-1',
        personalDetails: {
          firstName: 'John',
          lastName: 'Doe'
        },
        contact: [
          {
            email: 'john@example.com',
            mobileNumber: '1234567890',
            countryCode: '+1'
          }
        ],
        address: [
          {
            country: 'US'
          }
        ]
      } as any

      const result = mapPassengerToPayeeForm(passenger)

      expect(result).toEqual({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        contactNumber: '+11234567890',
        language: '',
        country: 'US',
        officeId: '',
        remarks: ''
      })
    })

    it('handles missing contact data', () => {
      const passenger: CombinedPassengerData = {
        id: 'ADT-1',
        personalDetails: {
          firstName: 'John',
          lastName: 'Doe'
        },
        contact: [],
        address: []
      } as any

      const result = mapPassengerToPayeeForm(passenger)

      expect(result.email).toBe('')
      expect(result.contactNumber).toBe('')
      expect(result.country).toBe('')
    })

    it('handles email as object with email property', () => {
      const passenger: CombinedPassengerData = {
        id: 'ADT-1',
        personalDetails: { firstName: 'John', lastName: 'Doe' },
        contact: [
          {
            email: { email: 'nested@example.com' } as any,
            mobileNumber: '1234567890'
          }
        ],
        address: []
      } as any

      const result = mapPassengerToPayeeForm(passenger)

      expect(result.email).toBe('nested@example.com')
    })

    it('handles mobile number as object', () => {
      const passenger: CombinedPassengerData = {
        id: 'ADT-1',
        personalDetails: { firstName: 'John', lastName: 'Doe' },
        contact: [
          {
            email: 'john@example.com',
            mobileNumber: { mobileNumber: '9876543210' } as any,
            countryCode: '+44'
          }
        ],
        address: []
      } as any

      const result = mapPassengerToPayeeForm(passenger)

      expect(result.contactNumber).toBe('+449876543210')
    })

    it('handles missing country code', () => {
      const passenger: CombinedPassengerData = {
        id: 'ADT-1',
        personalDetails: { firstName: 'John', lastName: 'Doe' },
        contact: [
          {
            email: 'john@example.com',
            mobileNumber: '1234567890'
          }
        ],
        address: []
      } as any

      const result = mapPassengerToPayeeForm(passenger)

      expect(result.contactNumber).toBe('1234567890')
    })

    it('handles undefined personalDetails', () => {
      const passenger: CombinedPassengerData = {
        id: 'ADT-1',
        contact: [],
        address: []
      } as any

      const result = mapPassengerToPayeeForm(passenger)

      expect(result.firstName).toBe('')
      expect(result.lastName).toBe('')
    })
  })

  describe('createPassengerTabs', () => {
    it('creates tabs from passenger array', () => {
      const passengers: CombinedPassengerData[] = [
        {
          id: 'ADT-1',
          personalDetails: { firstName: 'John', lastName: 'Doe' }
        } as any,
        {
          id: 'ADT-2',
          personalDetails: { firstName: 'Jane', lastName: 'Smith' }
        } as any
      ]

      const result = createPassengerTabs(passengers)

      expect(result).toHaveLength(2)
      expect(result[0]).toEqual({
        id: 'ADT-1',
        firstName: 'John',
        lastName: 'Doe',
        displayName: 'John Doe',
        isOther: false
      })
      expect(result[1]).toEqual({
        id: 'ADT-2',
        firstName: 'Jane',
        lastName: 'Smith',
        displayName: 'Jane Smith',
        isOther: false
      })
    })

    it('handles empty passenger array', () => {
      const result = createPassengerTabs([])

      expect(result).toEqual([])
    })

    it('handles passengers with missing names', () => {
      const passengers: CombinedPassengerData[] = [
        {
          id: 'ADT-1',
          personalDetails: {}
        } as any
      ]

      const result = createPassengerTabs(passengers)

      expect(result[0].displayName).toBe('Passenger')
      expect(result[0].firstName).toBe('')
      expect(result[0].lastName).toBe('')
    })
  })

  describe('createEmptyPayeeForm', () => {
    it('creates empty form with default values', () => {
      const result = createEmptyPayeeForm()

      expect(result).toEqual({
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        language: 'en',
        country: 'GB',
        officeId: '',
        remarks: 'Custom payee details'
      })
    })
  })

  describe('formatPassengerTabName', () => {
    it('formats full name correctly', () => {
      const result = formatPassengerTabName('John', 'Doe')
      expect(result).toBe('John Doe')
    })

    it('handles first name only', () => {
      const result = formatPassengerTabName('John', '')
      expect(result).toBe('John')
    })

    it('handles last name only', () => {
      const result = formatPassengerTabName('', 'Doe')
      expect(result).toBe('Doe')
    })

    it('handles both names missing', () => {
      const result = formatPassengerTabName('', '')
      expect(result).toBe('Passenger')
    })

    it('trims whitespace from names', () => {
      const result = formatPassengerTabName('  John  ', '  Doe  ')
      expect(result).toBe('John Doe')
    })

    it('handles undefined names', () => {
      const result = formatPassengerTabName(undefined, undefined)
      expect(result).toBe('Passenger')
    })
  })

  describe('calculateExpirySeconds', () => {
    it('calculates seconds remaining correctly', () => {
      const futureTime = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes from now
      const result = calculateExpirySeconds(futureTime.toISOString())

      expect(result).toBeGreaterThanOrEqual(590) // Allow for small time differences
      expect(result).toBeLessThanOrEqual(600)
    })

    it('returns 0 for past times', () => {
      const pastTime = new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
      const result = calculateExpirySeconds(pastTime.toISOString())

      expect(result).toBe(0)
    })

    it('returns default 660 for undefined input', () => {
      const result = calculateExpirySeconds(undefined)
      expect(result).toBe(660)
    })

    it('returns default 660 for invalid date string', () => {
      const result = calculateExpirySeconds('invalid-date')
      expect(result).toBe(660)
    })

    it('returns default 660 for empty string', () => {
      const result = calculateExpirySeconds('')
      expect(result).toBe(660)
    })
  })

  describe('formatCountdownTime', () => {
    it('formats time correctly for minutes and seconds', () => {
      expect(formatCountdownTime(660)).toBe('11m 00s')
      expect(formatCountdownTime(125)).toBe('2m 05s')
      expect(formatCountdownTime(59)).toBe('0m 59s')
    })

    it('pads seconds with leading zero', () => {
      expect(formatCountdownTime(65)).toBe('1m 05s')
      expect(formatCountdownTime(601)).toBe('10m 01s')
    })

    it('handles zero seconds', () => {
      expect(formatCountdownTime(0)).toBe('00m 00s')
    })

    it('handles negative numbers', () => {
      expect(formatCountdownTime(-10)).toBe('00m 00s')
    })

    it('handles large numbers', () => {
      expect(formatCountdownTime(3659)).toBe('60m 59s') // 1 hour
    })
  })

  describe('validateField', () => {
    describe('firstName validation', () => {
      it('requires first name', () => {
        expect(validateField('firstName', '')).toBe('First name is required')
      })

      it('requires minimum 2 characters', () => {
        expect(validateField('firstName', 'A')).toBe('First name must be at least 2 characters')
      })

      it('accepts valid first name', () => {
        expect(validateField('firstName', 'John')).toBeUndefined()
      })

      it('trims whitespace', () => {
        expect(validateField('firstName', '   ')).toBe('First name is required')
      })
    })

    describe('lastName validation', () => {
      it('requires last name', () => {
        expect(validateField('lastName', '')).toBe('Last name is required')
      })

      it('requires minimum 2 characters', () => {
        expect(validateField('lastName', 'D')).toBe('Last name must be at least 2 characters')
      })

      it('accepts valid last name', () => {
        expect(validateField('lastName', 'Doe')).toBeUndefined()
      })
    })

    describe('email validation', () => {
      it('requires email', () => {
        expect(validateField('email', '')).toBe('Email address is required')
      })

      it('validates email format', () => {
        expect(validateField('email', 'invalid')).toBe('Please enter a valid email address')
        expect(validateField('email', 'invalid@')).toBe('Please enter a valid email address')
        expect(validateField('email', '@example.com')).toBe('Please enter a valid email address')
      })

      it('accepts valid email', () => {
        expect(validateField('email', 'john@example.com')).toBeUndefined()
        expect(validateField('email', 'user+tag@domain.co.uk')).toBeUndefined()
      })
    })

    describe('contactNumber validation', () => {
      it('requires contact number', () => {
        expect(validateField('contactNumber', '')).toBe('Contact number is required')
      })

      it('validates phone format', () => {
        expect(validateField('contactNumber', '123')).toBe('Please enter a valid contact number')
      })

      it('accepts valid phone numbers', () => {
        expect(validateField('contactNumber', '1234567890')).toBeUndefined()
        expect(validateField('contactNumber', '+1234567890')).toBeUndefined()
        expect(validateField('contactNumber', '+1 (234) 567-8900')).toBeUndefined()
      })
    })

    describe('language validation', () => {
      it('requires language', () => {
        expect(validateField('language', '')).toBe('Language is required')
      })

      it('accepts valid language', () => {
        expect(validateField('language', 'en')).toBeUndefined()
      })
    })

    describe('country validation', () => {
      it('requires country', () => {
        expect(validateField('country', '')).toBe('Country is required')
      })

      it('accepts valid country', () => {
        expect(validateField('country', 'US')).toBeUndefined()
      })
    })

    describe('officeId validation', () => {
      it('requires office ID', () => {
        expect(validateField('officeId', '')).toBe('Office ID is required')
      })

      it('accepts valid office ID', () => {
        expect(validateField('officeId', 'NYC-01')).toBeUndefined()
      })
    })

    describe('remarks validation', () => {
      it('requires remarks', () => {
        expect(validateField('remarks', '')).toBe('Remarks are required')
      })

      it('requires minimum 10 characters', () => {
        expect(validateField('remarks', 'Short')).toBe(
          'Please enter more descriptive remarks (minimum 10 characters)'
        )
      })

      it('accepts valid remarks', () => {
        expect(validateField('remarks', 'This is a valid remark for payment')).toBeUndefined()
      })
    })
  })

  describe('validatePayeeForm', () => {
    const validFormData: PayeeFormData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      contactNumber: '+1234567890',
      language: 'en',
      country: 'US',
      officeId: 'NYC-01',
      remarks: 'Valid remarks for payment processing'
    }

    it('returns no errors for valid form', () => {
      const errors = validatePayeeForm(validFormData)
      expect(errors).toEqual({})
    })

    it('returns all errors for empty form', () => {
      const emptyFormData: PayeeFormData = {
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        language: '',
        country: '',
        officeId: '',
        remarks: ''
      }

      const errors = validatePayeeForm(emptyFormData)

      expect(errors.firstName).toBeDefined()
      expect(errors.lastName).toBeDefined()
      expect(errors.email).toBeDefined()
      expect(errors.contactNumber).toBeDefined()
      expect(errors.language).toBeDefined()
      expect(errors.country).toBeDefined()
      expect(errors.officeId).toBeDefined()
      expect(errors.remarks).toBeDefined()
    })

    it('returns specific field errors', () => {
      const partialFormData: PayeeFormData = {
        ...validFormData,
        firstName: '',
        email: 'invalid-email'
      }

      const errors = validatePayeeForm(partialFormData)

      expect(errors.firstName).toBe('First name is required')
      expect(errors.email).toBe('Please enter a valid email address')
      expect(errors.lastName).toBeUndefined()
    })

    it('handles null formData gracefully', () => {
      const errors = validatePayeeForm(null as any)
      expect(errors).toEqual({})
    })

    it('handles undefined formData gracefully', () => {
      const errors = validatePayeeForm(undefined as any)
      expect(errors).toEqual({})
    })
  })

  describe('hasValidationErrors', () => {
    it('returns true when errors exist', () => {
      const errors: PayeeFormErrors = {
        firstName: 'First name is required'
      }

      expect(hasValidationErrors(errors)).toBe(true)
    })

    it('returns false when no errors', () => {
      const errors: PayeeFormErrors = {}
      expect(hasValidationErrors(errors)).toBe(false)
    })

    it('returns true with multiple errors', () => {
      const errors: PayeeFormErrors = {
        firstName: 'Error 1',
        email: 'Error 2'
      }

      expect(hasValidationErrors(errors)).toBe(true)
    })

    it('handles null errors gracefully', () => {
      expect(hasValidationErrors(null as any)).toBe(false)
    })

    it('handles undefined errors gracefully', () => {
      expect(hasValidationErrors(undefined as any)).toBe(false)
    })
  })

  describe('isFormValid', () => {
    const validFormData: PayeeFormData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      contactNumber: '+1234567890',
      language: 'en',
      country: 'US',
      officeId: 'NYC-01',
      remarks: 'Valid remarks for payment processing'
    }

    it('returns true for valid form', () => {
      expect(isFormValid(validFormData)).toBe(true)
    })

    it('returns false for invalid form', () => {
      const invalidFormData: PayeeFormData = {
        ...validFormData,
        firstName: ''
      }

      expect(isFormValid(invalidFormData)).toBe(false)
    })

    it('returns false for empty form', () => {
      const emptyFormData: PayeeFormData = {
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        language: '',
        country: '',
        officeId: '',
        remarks: ''
      }

      expect(isFormValid(emptyFormData)).toBe(false)
    })

    it('handles null formData gracefully', () => {
      expect(isFormValid(null as any)).toBe(false)
    })

    it('handles undefined formData gracefully', () => {
      expect(isFormValid(undefined as any)).toBe(false)
    })
  })

  describe('getEmptyPayeeForm', () => {
    it('returns empty form data', () => {
      const result = getEmptyPayeeForm()

      expect(result).toEqual({
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        language: '',
        country: '',
        officeId: '',
        remarks: ''
      })
    })

    it('returns new object each time', () => {
      const result1 = getEmptyPayeeForm()
      const result2 = getEmptyPayeeForm()

      expect(result1).not.toBe(result2)
      expect(result1).toEqual(result2)
    })
  })

  describe('findPassengerById', () => {
    const passengers: CombinedPassengerData[] = [
      {
        id: 'ADT-1',
        personalDetails: { firstName: 'John', lastName: 'Doe' }
      } as any,
      {
        id: 'ADT-2',
        personalDetails: { firstName: 'Jane', lastName: 'Smith' }
      } as any,
      {
        id: 'CHD-1',
        personalDetails: { firstName: 'Emily', lastName: 'Doe' }
      } as any
    ]

    it('finds passenger by ID', () => {
      const result = findPassengerById(passengers, 'ADT-2')

      expect(result).toBeDefined()
      expect(result?.id).toBe('ADT-2')
      expect(result?.personalDetails?.firstName).toBe('Jane')
    })

    it('returns undefined for non-existent ID', () => {
      const result = findPassengerById(passengers, 'NON-EXISTENT')
      expect(result).toBeUndefined()
    })

    it('handles empty passenger array', () => {
      const result = findPassengerById([], 'ADT-1')
      expect(result).toBeUndefined()
    })

    it('handles empty ID', () => {
      const result = findPassengerById(passengers, '')
      expect(result).toBeUndefined()
    })
  })
})
