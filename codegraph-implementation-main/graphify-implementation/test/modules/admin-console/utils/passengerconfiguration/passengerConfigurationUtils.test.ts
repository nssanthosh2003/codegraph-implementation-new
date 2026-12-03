/**
 * Unit tests for passengerConfigurationUtils.ts
 * Comprehensive test coverage for passenger configuration utility functions
 */

import {
  passengerConfigurationColumns,
  addRowPlaceholders,
  buildPassengerTypeInput,
  buildExistingPassengerTypeInput,
  validatePassengerTypeRow,
} from '@/modules/admin-console/utils/passengerconfiguration/passengerConfigurationUtils'

describe('passengerConfigurationUtils', () => {
  const airlineCode = 'TEST_AIRLINE'

  describe('passengerConfigurationColumns', () => {
    it('should have 4 columns configured', () => {
      expect(passengerConfigurationColumns).toHaveLength(4)
    })

    it('should configure type column', () => {
      const column = passengerConfigurationColumns[0]

      expect(column.key).toBe('type')
      expect(column.label).toBe('Type')
      expect(column.searchable).toBe(true)
      expect(column.editable).toBe(true)
    })

    it('should configure minAge column', () => {
      const column = passengerConfigurationColumns[1]

      expect(column.key).toBe('minAge')
      expect(column.label).toBe('Min Age Limit')
      expect(column.editable).toBe(true)
    })

    it('should configure maxAge column', () => {
      const column = passengerConfigurationColumns[2]

      expect(column.key).toBe('maxAge')
      expect(column.label).toBe('Max Age Limit')
      expect(column.editable).toBe(true)
    })

    it('should configure count column', () => {
      const column = passengerConfigurationColumns[3]

      expect(column.key).toBe('count')
      expect(column.label).toBe('Count')
      expect(column.editable).toBe(true)
    })

    it('should not have searchable for numeric fields', () => {
      expect(passengerConfigurationColumns[1].searchable).toBe(false)
      expect(passengerConfigurationColumns[2].searchable).toBe(false)
      expect(passengerConfigurationColumns[3].searchable).toBe(false)
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have placeholder for type', () => {
      expect(addRowPlaceholders.type).toBe('Enter passenger type')
    })

    it('should have placeholder for minAge', () => {
      expect(addRowPlaceholders.minAge).toBe('0')
    })

    it('should have placeholder for maxAge', () => {
      expect(addRowPlaceholders.maxAge).toBe('150')
    })

    it('should have placeholder for count', () => {
      expect(addRowPlaceholders.count).toBe('1')
    })

    it('should have exactly 4 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(4)
    })
  })

  describe('buildPassengerTypeInput', () => {
    const existingPassenger = {
      code: 'ADT',
      name: 'Adult',
      age_lower_bound: 12,
      age_upper_bound: 64,
      count: 9,
    }

    it('should build passenger type input from row', () => {
      const row = {
        type: 'Updated Adult',
        minAge: '18',
        maxAge: '65',
        count: '8',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(result).toEqual({
        code: 'ADT',
        name: 'Updated Adult',
        age_lower_bound: 18,
        age_upper_bound: 65,
        count: 8,
        airlinecode: airlineCode,
      })
    })

    it('should preserve existing code', () => {
      const row = {
        type: 'New Name',
        minAge: '10',
        maxAge: '60',
        count: '5',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(result.code).toBe('ADT')
    })

    it('should use existing name if not provided', () => {
      const row = {
        minAge: '10',
        maxAge: '60',
        count: '5',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(result.name).toBe('Adult')
    })

    it('should parse ages as integers', () => {
      const row = {
        type: 'Child',
        minAge: '2',
        maxAge: '11',
        count: '3',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(typeof result.age_lower_bound).toBe('number')
      expect(typeof result.age_upper_bound).toBe('number')
      expect(result.age_lower_bound).toBe(2)
      expect(result.age_upper_bound).toBe(11)
    })

    it('should parse count as integer', () => {
      const row = {
        type: 'Adult',
        minAge: '18',
        maxAge: '64',
        count: '5',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(typeof result.count).toBe('number')
      expect(result.count).toBe(5)
    })

    it('should default to 0 for invalid ages', () => {
      const row = {
        type: 'Test',
        minAge: 'invalid',
        maxAge: 'invalid',
        count: '1',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(result.age_lower_bound).toBe(0)
      expect(result.age_upper_bound).toBe(0)
    })

    it('should default to 0 for invalid count', () => {
      const row = {
        type: 'Test',
        minAge: '10',
        maxAge: '20',
        count: 'invalid',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(result.count).toBe(0)
    })

    it('should include airline code', () => {
      const row = {
        type: 'Test',
        minAge: '10',
        maxAge: '20',
        count: '1',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should handle zero values', () => {
      const row = {
        type: 'Infant',
        minAge: '0',
        maxAge: '2',
        count: '0',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(result.age_lower_bound).toBe(0)
      expect(result.age_upper_bound).toBe(2)
      expect(result.count).toBe(0)
    })

    it('should handle large age values', () => {
      const row = {
        type: 'Senior',
        minAge: '65',
        maxAge: '150',
        count: '1',
      }

      const result = buildPassengerTypeInput(row, existingPassenger as any, airlineCode)

      expect(result.age_lower_bound).toBe(65)
      expect(result.age_upper_bound).toBe(150)
    })
  })

  describe('buildExistingPassengerTypeInput', () => {
    const existingPassenger = {
      code: 'CHD',
      name: 'Child',
      age_lower_bound: 2,
      age_upper_bound: 11,
      count: 3,
    }

    it('should build input from existing passenger type', () => {
      const result = buildExistingPassengerTypeInput(existingPassenger as any, airlineCode)

      expect(result).toEqual({
        code: 'CHD',
        name: 'Child',
        age_lower_bound: 2,
        age_upper_bound: 11,
        count: 3,
        airlinecode: airlineCode,
      })
    })

    it('should include airline code', () => {
      const result = buildExistingPassengerTypeInput(existingPassenger as any, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should preserve all fields', () => {
      const result = buildExistingPassengerTypeInput(existingPassenger as any, airlineCode)

      expect(result.code).toBe('CHD')
      expect(result.name).toBe('Child')
      expect(result.age_lower_bound).toBe(2)
      expect(result.age_upper_bound).toBe(11)
      expect(result.count).toBe(3)
    })

    it('should handle zero age bounds', () => {
      const infant = {
        code: 'INF',
        name: 'Infant',
        age_lower_bound: 0,
        age_upper_bound: 2,
        count: 1,
      }

      const result = buildExistingPassengerTypeInput(infant as any, airlineCode)

      expect(result.age_lower_bound).toBe(0)
      expect(result.age_upper_bound).toBe(2)
    })

    it('should handle large age bounds', () => {
      const senior = {
        code: 'SEN',
        name: 'Senior',
        age_lower_bound: 65,
        age_upper_bound: 150,
        count: 1,
      }

      const result = buildExistingPassengerTypeInput(senior as any, airlineCode)

      expect(result.age_lower_bound).toBe(65)
      expect(result.age_upper_bound).toBe(150)
    })
  })

  describe('validatePassengerTypeRow', () => {
    it('should return null for valid row', () => {
      const validRow = {
        type: 'Adult',
        minAge: '18',
        maxAge: '64',
        count: '1',
      }

      const result = validatePassengerTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should return error if type is missing', () => {
      const invalidRow = {
        minAge: '18',
        maxAge: '64',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Type is required')
    })

    it('should return error if type is empty', () => {
      const invalidRow = {
        type: '',
        minAge: '18',
        maxAge: '64',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Type is required')
    })

    it('should return error if type is whitespace only', () => {
      const invalidRow = {
        type: '   ',
        minAge: '18',
        maxAge: '64',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Type is required')
    })

    it('should return error for invalid minimum age', () => {
      const invalidRow = {
        type: 'Adult',
        minAge: 'invalid',
        maxAge: '64',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Valid minimum age is required')
    })

    it('should return error for negative minimum age', () => {
      const invalidRow = {
        type: 'Adult',
        minAge: '-5',
        maxAge: '64',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Valid minimum age is required')
    })

    it('should return error for invalid maximum age', () => {
      const invalidRow = {
        type: 'Adult',
        minAge: '18',
        maxAge: 'invalid',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Valid maximum age is required')
    })

    it('should return error for negative maximum age', () => {
      const invalidRow = {
        type: 'Adult',
        minAge: '18',
        maxAge: '-10',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Valid maximum age is required')
    })

    it('should return error if minAge > maxAge', () => {
      const invalidRow = {
        type: 'Adult',
        minAge: '65',
        maxAge: '18',
        count: '1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Minimum age cannot be greater than maximum age')
    })

    it('should accept equal minAge and maxAge', () => {
      const validRow = {
        type: 'Specific Age',
        minAge: '18',
        maxAge: '18',
        count: '1',
      }

      const result = validatePassengerTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should return error for invalid count', () => {
      const invalidRow = {
        type: 'Adult',
        minAge: '18',
        maxAge: '64',
        count: 'invalid',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Valid count is required')
    })

    it('should return error for negative count', () => {
      const invalidRow = {
        type: 'Adult',
        minAge: '18',
        maxAge: '64',
        count: '-1',
      }

      const result = validatePassengerTypeRow(invalidRow)

      expect(result).toBe('Valid count is required')
    })

    it('should accept zero count', () => {
      const validRow = {
        type: 'Adult',
        minAge: '18',
        maxAge: '64',
        count: '0',
      }

      const result = validatePassengerTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should accept zero minimum age', () => {
      const validRow = {
        type: 'Infant',
        minAge: '0',
        maxAge: '2',
        count: '1',
      }

      const result = validatePassengerTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should accept large age values', () => {
      const validRow = {
        type: 'Senior',
        minAge: '65',
        maxAge: '150',
        count: '1',
      }

      const result = validatePassengerTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should accept large count values', () => {
      const validRow = {
        type: 'Adult',
        minAge: '18',
        maxAge: '64',
        count: '100',
      }

      const result = validatePassengerTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should handle numeric values instead of strings', () => {
      const validRow = {
        type: 'Adult',
        minAge: 18,
        maxAge: 64,
        count: 1,
      }

      const result = validatePassengerTypeRow(validRow)

      expect(result).toBeNull()
    })
  })
})
