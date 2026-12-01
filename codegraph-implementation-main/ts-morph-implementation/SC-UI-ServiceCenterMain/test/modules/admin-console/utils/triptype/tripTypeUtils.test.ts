/**
 * Unit tests for tripTypeUtils.ts
 * Comprehensive test coverage for trip type utility functions
 */

import {
  addRowPlaceholders,
  buildTripTypeInput,
  buildExistingTripTypeInput,
  validateTripTypeRow,
} from '@/modules/admin-console/utils/triptype/tripTypeUtils'

describe('tripTypeUtils', () => {
  const airlineCode = 'TEST_AIRLINE'

  describe('addRowPlaceholders', () => {
    it('should have placeholder for code', () => {
      expect(addRowPlaceholders.code).toBe('Code *')
    })

    it('should have placeholder for name', () => {
      expect(addRowPlaceholders.name).toBe('Name *')
    })

    it('should mark required fields with asterisk', () => {
      expect(addRowPlaceholders.code).toContain('*')
      expect(addRowPlaceholders.name).toContain('*')
    })

    it('should have exactly 2 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(2)
    })
  })

  describe('buildTripTypeInput', () => {
    it('should build trip type input from row data', () => {
      const row = {
        code: 'RT',
        name: 'Round Trip',
        isactive: true,
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result).toEqual({
        code: 'RT',
        name: 'Round Trip',
        airlinecode: airlineCode,
        is_active: true,
      })
    })

    it('should trim code string', () => {
      const row = {
        code: '  OW  ',
        name: 'One Way',
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.code).toBe('OW')
    })

    it('should trim name string', () => {
      const row = {
        code: 'MC',
        name: '  Multi City  ',
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.name).toBe('Multi City')
    })

    it('should default is_active to true if not provided', () => {
      const row = {
        code: 'RT',
        name: 'Round Trip',
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.is_active).toBe(true)
    })

    it('should handle is_active as false', () => {
      const row = {
        code: 'OW',
        name: 'One Way',
        isactive: false,
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.is_active).toBe(false)
    })

    it('should include airline code', () => {
      const row = {
        code: 'RT',
        name: 'Round Trip',
      }

      const result = buildTripTypeInput(row, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should handle non-string code', () => {
      const row = {
        code: 123,
        name: 'Test',
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.code).toBe(123)
    })

    it('should handle non-string name', () => {
      const row = {
        code: 'RT',
        name: 456,
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.name).toBe(456)
    })

    it('should handle special characters in code', () => {
      const row = {
        code: 'RT-01',
        name: 'Round Trip',
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.code).toBe('RT-01')
    })

    it('should handle special characters in name', () => {
      const row = {
        code: 'RT',
        name: 'Round-Trip (Premium)',
      }

      const result = buildTripTypeInput(row, airlineCode)

      expect(result.name).toBe('Round-Trip (Premium)')
    })
  })

  describe('buildExistingTripTypeInput', () => {
    it('should build input from existing trip type', () => {
      const tripType = {
        code: 'RT',
        name: 'Round Trip',
        is_active: true,
      }

      const result = buildExistingTripTypeInput(tripType as any, airlineCode)

      expect(result).toEqual({
        code: 'RT',
        name: 'Round Trip',
        airlinecode: airlineCode,
      })
    })

    it('should include airline code', () => {
      const tripType = {
        code: 'OW',
        name: 'One Way',
      }

      const result = buildExistingTripTypeInput(tripType as any, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should handle missing is_active field', () => {
      const tripType = {
        code: 'MC',
        name: 'Multi City',
      }

      const result = buildExistingTripTypeInput(tripType as any, airlineCode)

      expect(result).not.toHaveProperty('is_active')
    })

    it('should preserve code and name exactly', () => {
      const tripType = {
        code: 'CUSTOM',
        name: 'Custom Trip Type',
      }

      const result = buildExistingTripTypeInput(tripType as any, airlineCode)

      expect(result.code).toBe('CUSTOM')
      expect(result.name).toBe('Custom Trip Type')
    })

    it('should handle special characters', () => {
      const tripType = {
        code: 'RT-01',
        name: 'Round-Trip (Premium)',
      }

      const result = buildExistingTripTypeInput(tripType as any, airlineCode)

      expect(result.code).toBe('RT-01')
      expect(result.name).toBe('Round-Trip (Premium)')
    })
  })

  describe('validateTripTypeRow', () => {
    it('should return null for valid row', () => {
      const validRow = {
        code: 'RT',
        name: 'Round Trip',
      }

      const result = validateTripTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should return error if code is missing', () => {
      const invalidRow = {
        name: 'Round Trip',
      }

      const result = validateTripTypeRow(invalidRow)

      expect(result).toBe('Code is required')
    })

    it('should return error if code is empty string', () => {
      const invalidRow = {
        code: '',
        name: 'Round Trip',
      }

      const result = validateTripTypeRow(invalidRow)

      expect(result).toBe('Code is required')
    })

    it('should return error if code is whitespace only', () => {
      const invalidRow = {
        code: '   ',
        name: 'Round Trip',
      }

      const result = validateTripTypeRow(invalidRow)

      expect(result).toBe('Code is required')
    })

    it('should return error if name is missing', () => {
      const invalidRow = {
        code: 'RT',
      }

      const result = validateTripTypeRow(invalidRow)

      expect(result).toBe('Name is required')
    })

    it('should return error if name is empty string', () => {
      const invalidRow = {
        code: 'RT',
        name: '',
      }

      const result = validateTripTypeRow(invalidRow)

      expect(result).toBe('Name is required')
    })

    it('should return error if name is whitespace only', () => {
      const invalidRow = {
        code: 'RT',
        name: '   ',
      }

      const result = validateTripTypeRow(invalidRow)

      expect(result).toBe('Name is required')
    })

    it('should return error for both fields missing', () => {
      const invalidRow = {}

      const result = validateTripTypeRow(invalidRow)

      expect(result).toBe('Code is required')
    })

    it('should accept valid code with whitespace', () => {
      const validRow = {
        code: '  RT  ',
        name: 'Round Trip',
      }

      const result = validateTripTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should accept valid name with whitespace', () => {
      const validRow = {
        code: 'RT',
        name: '  Round Trip  ',
      }

      const result = validateTripTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should handle special characters in code', () => {
      const validRow = {
        code: 'RT-01',
        name: 'Round Trip',
      }

      const result = validateTripTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should handle special characters in name', () => {
      const validRow = {
        code: 'RT',
        name: 'Round-Trip (Premium)',
      }

      const result = validateTripTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should handle unicode characters', () => {
      const validRow = {
        code: 'RT',
        name: 'Viaje Redondo',
      }

      const result = validateTripTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should handle numeric code', () => {
      const validRow = {
        code: '123',
        name: 'Trip Type',
      }

      const result = validateTripTypeRow(validRow)

      expect(result).toBeNull()
    })
  })
})
