/**
 * Unit tests for fareFamilyUtils.ts
 * Comprehensive test coverage for fare family utility functions
 */

import {
  fareFamilyColumns,
  addRowPlaceholders,
  createCabinTypeOptions,
  mapCabinTypeToCode,
  buildFareFamilyInput,
  buildExistingFareFamilyInput,
} from '@/modules/admin-console/utils/farefamily/fareFamilyUtils'

describe('fareFamilyUtils', () => {
  describe('fareFamilyColumns', () => {
    it('should have correct column configuration', () => {
      expect(fareFamilyColumns).toHaveLength(3)
    })

    it('should have code column configured correctly', () => {
      const codeColumn = fareFamilyColumns[0]
      expect(codeColumn.key).toBe('code')
      expect(codeColumn.label).toBe('Code')
      expect(codeColumn.searchable).toBe(true)
      expect(codeColumn.editable).toBe(true)
      expect(codeColumn.required).toBe(true)
      expect(codeColumn.width).toBe('25%')
    })

    it('should have name column configured correctly', () => {
      const nameColumn = fareFamilyColumns[1]
      expect(nameColumn.key).toBe('name')
      expect(nameColumn.label).toBe('Name')
      expect(nameColumn.searchable).toBe(true)
      expect(nameColumn.editable).toBe(true)
      expect(nameColumn.required).toBe(true)
      expect(nameColumn.width).toBe('35%')
    })

    it('should have cabin type column configured correctly', () => {
      const cabinColumn = fareFamilyColumns[2]
      expect(cabinColumn.key).toBe('cabintypecode')
      expect(cabinColumn.label).toBe('Cabin Type')
      expect(cabinColumn.type).toBe('select')
      expect(cabinColumn.filterable).toBe(true)
      expect(cabinColumn.editable).toBe(true)
      expect(cabinColumn.required).toBe(true)
    })

    it('should have all required fields marked', () => {
      fareFamilyColumns.forEach((column) => {
        expect(column.required).toBe(true)
      })
    })

    it('should have editable columns', () => {
      fareFamilyColumns.forEach((column) => {
        expect(column.editable).toBe(true)
      })
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have placeholder for code field', () => {
      expect(addRowPlaceholders.code).toBe('Code *')
    })

    it('should have placeholder for name field', () => {
      expect(addRowPlaceholders.name).toBe('Name *')
    })

    it('should have placeholder for cabin type field', () => {
      expect(addRowPlaceholders.cabintypecode).toBe('Select cabin type *')
    })

    it('should have all required field indicators (*)', () => {
      Object.values(addRowPlaceholders).forEach((placeholder) => {
        expect(placeholder).toContain('*')
      })
    })

    it('should have exactly 3 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(3)
    })
  })

  describe('createCabinTypeOptions', () => {
    it('should transform cabin types to options format', () => {
      const cabinTypes = [
        { code: 'Y', name: 'Economy' },
        { code: 'C', name: 'Business' },
      ]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options).toEqual([
        { value: 'Y', label: 'Economy (Y)' },
        { value: 'C', label: 'Business (C)' },
      ])
    })

    it('should handle empty array', () => {
      const options = createCabinTypeOptions([])

      expect(options).toEqual([])
    })

    it('should handle single cabin type', () => {
      const cabinTypes = [{ code: 'F', name: 'First Class' }]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options).toEqual([{ value: 'F', label: 'First Class (F)' }])
    })

    it('should handle multiple cabin types', () => {
      const cabinTypes = [
        { code: 'Y', name: 'Economy' },
        { code: 'W', name: 'Premium Economy' },
        { code: 'C', name: 'Business' },
        { code: 'F', name: 'First' },
      ]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options).toHaveLength(4)
      expect(options[0].value).toBe('Y')
      expect(options[3].value).toBe('F')
    })

    it('should preserve exact cabin type data', () => {
      const cabinTypes = [{ code: 'ABC', name: 'Custom Cabin' }]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options[0].value).toBe('ABC')
      expect(options[0].label).toBe('Custom Cabin (ABC)')
    })

    it('should handle cabin types with special characters', () => {
      const cabinTypes = [{ code: 'Y+', name: 'Economy Plus' }]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options[0].value).toBe('Y+')
      expect(options[0].label).toBe('Economy Plus (Y+)')
    })

    it('should handle cabin types with numbers', () => {
      const cabinTypes = [{ code: 'Y2', name: 'Economy Level 2' }]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options[0].value).toBe('Y2')
    })

    it('should handle very long cabin type names', () => {
      const longName = 'A'.repeat(100)
      const cabinTypes = [{ code: 'X', name: longName }]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options[0].label).toBe(`${longName} (X)`)
    })

    it('should handle empty cabin type name', () => {
      const cabinTypes = [{ code: 'Y', name: '' }]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options[0].label).toBe(' (Y)')
    })

    it('should handle empty cabin type code', () => {
      const cabinTypes = [{ code: '', name: 'Economy' }]

      const options = createCabinTypeOptions(cabinTypes)

      expect(options[0].value).toBe('')
      expect(options[0].label).toBe('Economy ()')
    })
  })

  describe('mapCabinTypeToCode', () => {
    const cabinTypeOptions = [
      { value: 'Y', label: 'Economy (Y)' },
      { value: 'C', label: 'Business (C)' },
      { value: 'F', label: 'First (F)' },
    ]

    it('should map label to code when match found', () => {
      const result = mapCabinTypeToCode('Economy (Y)', cabinTypeOptions)

      expect(result).toBe('Y')
    })

    it('should return original value when no match found', () => {
      const result = mapCabinTypeToCode('Unknown (X)', cabinTypeOptions)

      expect(result).toBe('Unknown (X)')
    })

    it('should handle already-coded value', () => {
      const result = mapCabinTypeToCode('Y', cabinTypeOptions)

      expect(result).toBe('Y')
    })

    it('should handle empty string', () => {
      const result = mapCabinTypeToCode('', cabinTypeOptions)

      expect(result).toBe('')
    })

    it('should handle case-sensitive matching', () => {
      const result = mapCabinTypeToCode('economy (y)', cabinTypeOptions)

      expect(result).toBe('economy (y)')
    })

    it('should handle partial label matches', () => {
      const result = mapCabinTypeToCode('Economy', cabinTypeOptions)

      expect(result).toBe('Economy')
    })

    it('should handle multiple matches (return first)', () => {
      const duplicateOptions = [
        { value: 'Y1', label: 'Economy (Y)' },
        { value: 'Y2', label: 'Economy (Y)' },
      ]

      const result = mapCabinTypeToCode('Economy (Y)', duplicateOptions)

      expect(result).toBe('Y1')
    })

    it('should handle empty options array', () => {
      const result = mapCabinTypeToCode('Economy (Y)', [])

      expect(result).toBe('Economy (Y)')
    })

    it('should handle options with special characters', () => {
      const specialOptions = [
        { value: 'Y+', label: 'Economy+ (Y+)' },
      ]

      const result = mapCabinTypeToCode('Economy+ (Y+)', specialOptions)

      expect(result).toBe('Y+')
    })

    it('should handle whitespace in labels', () => {
      const result = mapCabinTypeToCode('  Economy (Y)  ', cabinTypeOptions)

      expect(result).toBe('  Economy (Y)  ')
    })
  })

  describe('buildFareFamilyInput', () => {
    it('should build complete fare family input', () => {
      const row = {
        code: 'ECONOMY',
        name: 'Economy Class',
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result).toEqual({
        code: 'ECONOMY',
        name: 'Economy Class',
        airlinecode: 'AA',
        cabintypecode: 'Y',
      })
    })

    it('should trim string values', () => {
      const row = {
        code: '  ECONOMY  ',
        name: '  Economy Class  ',
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.code).toBe('ECONOMY')
      expect(result.name).toBe('Economy Class')
    })

    it('should handle missing cabin type code', () => {
      const row = {
        code: 'ECONOMY',
        name: 'Economy Class',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.cabintypecode).toBe('')
    })

    it('should handle non-string code', () => {
      const row = {
        code: 123,
        name: 'Name',
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.code).toBe(123)
    })

    it('should handle non-string name', () => {
      const row = {
        code: 'CODE',
        name: 456,
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.name).toBe(456)
    })

    it('should handle empty strings', () => {
      const row = {
        code: '',
        name: '',
        cabintypecode: '',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.code).toBe('')
      expect(result.name).toBe('')
      expect(result.cabintypecode).toBe('')
    })

    it('should handle whitespace-only strings', () => {
      const row = {
        code: '   ',
        name: '   ',
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.code).toBe('')
      expect(result.name).toBe('')
    })

    it('should handle special characters in code and name', () => {
      const row = {
        code: 'ECO-123',
        name: 'Economy & Premium',
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.code).toBe('ECO-123')
      expect(result.name).toBe('Economy & Premium')
    })

    it('should handle very long airline codes', () => {
      const longCode = 'A'.repeat(10)
      const row = {
        code: 'ECONOMY',
        name: 'Economy',
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, longCode)

      expect(result.airlinecode).toBe(longCode)
    })

    it('should handle numeric airline codes', () => {
      const row = {
        code: 'ECONOMY',
        name: 'Economy',
        cabintypecode: 'Y',
      }

      const result = buildFareFamilyInput(row, '123')

      expect(result.airlinecode).toBe('123')
    })

    it('should include airline code in output', () => {
      const row = {
        code: 'BUSINESS',
        name: 'Business Class',
        cabintypecode: 'C',
      }

      const result = buildFareFamilyInput(row, 'BA')

      expect(result.airlinecode).toBe('BA')
    })

    it('should handle undefined cabin type code', () => {
      const row = {
        code: 'ECONOMY',
        name: 'Economy',
        cabintypecode: undefined,
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.cabintypecode).toBe('')
    })

    it('should handle null cabin type code', () => {
      const row = {
        code: 'ECONOMY',
        name: 'Economy',
        cabintypecode: null,
      }

      const result = buildFareFamilyInput(row, 'AA')

      expect(result.cabintypecode).toBe('')
    })
  })

  describe('buildExistingFareFamilyInput', () => {
    it('should build input for existing fare family', () => {
      const fareFamily = {
        code: 'ECONOMY',
        name: 'Economy Class',
        cabintypecode: 'Y',
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'AA')

      expect(result).toEqual({
        code: 'ECONOMY',
        airlinecode: 'AA',
      })
    })

    it('should only include code and airline code', () => {
      const fareFamily = {
        code: 'BUSINESS',
        name: 'Business Class',
        cabintypecode: 'C',
        extraField: 'extra',
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'BA')

      expect(Object.keys(result)).toEqual(['code', 'airlinecode'])
    })

    it('should handle empty code', () => {
      const fareFamily = {
        code: '',
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'AA')

      expect(result.code).toBe('')
    })

    it('should handle numeric code', () => {
      const fareFamily = {
        code: 123,
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'AA')

      expect(result.code).toBe(123)
    })

    it('should handle special characters in code', () => {
      const fareFamily = {
        code: 'ECO-123@',
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'AA')

      expect(result.code).toBe('ECO-123@')
    })

    it('should handle different airline codes', () => {
      const fareFamily = {
        code: 'ECONOMY',
      }

      expect(buildExistingFareFamilyInput(fareFamily, 'AA').airlinecode).toBe('AA')
      expect(buildExistingFareFamilyInput(fareFamily, 'BA').airlinecode).toBe('BA')
      expect(buildExistingFareFamilyInput(fareFamily, 'LH').airlinecode).toBe('LH')
    })

    it('should handle long airline codes', () => {
      const fareFamily = {
        code: 'ECONOMY',
      }

      const longCode = 'A'.repeat(20)
      const result = buildExistingFareFamilyInput(fareFamily, longCode)

      expect(result.airlinecode).toBe(longCode)
    })

    it('should not include other fare family properties', () => {
      const fareFamily = {
        code: 'ECONOMY',
        name: 'Should not be included',
        cabintypecode: 'Should not be included',
        description: 'Should not be included',
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'AA')

      expect(result).not.toHaveProperty('name')
      expect(result).not.toHaveProperty('cabintypecode')
      expect(result).not.toHaveProperty('description')
    })

    it('should handle null code', () => {
      const fareFamily = {
        code: null,
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'AA')

      expect(result.code).toBeNull()
    })

    it('should handle undefined code', () => {
      const fareFamily = {
        code: undefined,
      }

      const result = buildExistingFareFamilyInput(fareFamily, 'AA')

      expect(result.code).toBeUndefined()
    })
  })
})
