/**
 * Unit tests for loyaltyProgramUtils.ts
 * Comprehensive test coverage for loyalty program utility functions
 */

import {
  loyaltyProgramColumns,
  addRowPlaceholders,
  buildLoyaltyProgramInput,
  buildExistingLoyaltyProgramInput,
  validateLoyaltyProgramRow,
} from '@/modules/admin-console/utils/loyaltyprogram/loyaltyProgramUtils'

describe('loyaltyProgramUtils', () => {
  const airlineCode = 'TEST_AIRLINE'

  describe('loyaltyProgramColumns', () => {
    it('should have 3 columns configured', () => {
      expect(loyaltyProgramColumns).toHaveLength(3)
    })

    it('should configure company code column', () => {
      const column = loyaltyProgramColumns[0]

      expect(column.key).toBe('companycode')
      expect(column.label).toBe('Company Code')
      expect(column.searchable).toBe(true)
      expect(column.editable).toBe(true)
      expect(column.required).toBe(true)
      expect(column.width).toBe('33%')
    })

    it('should configure name column', () => {
      const column = loyaltyProgramColumns[1]

      expect(column.key).toBe('name')
      expect(column.label).toBe('Name')
      expect(column.searchable).toBe(true)
      expect(column.editable).toBe(true)
      expect(column.required).toBe(true)
      expect(column.width).toBe('33%')
    })

    it('should configure status column as toggle', () => {
      const column = loyaltyProgramColumns[2]

      expect(column.key).toBe('is_active')
      expect(column.label).toBe('Status')
      expect(column.type).toBe('toggle')
      expect(column.showToggleLabel).toBe(true)
      expect(column.filterable).toBe(true)
      expect(column.required).toBe(false)
    })

    it('should have status toggle options', () => {
      const column = loyaltyProgramColumns[2]

      expect(column.options).toHaveLength(2)
      expect(column.options[0]).toEqual({ value: true, label: 'Active' })
      expect(column.options[1]).toEqual({ value: false, label: 'Inactive' })
    })

    it('should have filterRenderer configured', () => {
      const column = loyaltyProgramColumns[2]

      expect(column.filterRenderer).toBeDefined()
      expect(typeof column.filterRenderer).toBe('function')
    })

    it('should have placeholders for all columns', () => {
      loyaltyProgramColumns.forEach((column) => {
        expect(column.placeholder).toBeDefined()
      })
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have placeholder for company code', () => {
      expect(addRowPlaceholders.companycode).toBe('Company code *')
    })

    it('should have placeholder for name', () => {
      expect(addRowPlaceholders.name).toBe('Name *')
    })

    it('should have placeholder for status', () => {
      expect(addRowPlaceholders.is_active).toBe('Status')
    })

    it('should mark required fields with asterisk', () => {
      expect(addRowPlaceholders.companycode).toContain('*')
      expect(addRowPlaceholders.name).toContain('*')
    })

    it('should have exactly 3 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(3)
    })
  })

  describe('buildLoyaltyProgramInput', () => {
    it('should build loyalty program input from row', () => {
      const row = {
        companycode: 'FFP001',
        name: 'Frequent Flyer Program',
        is_active: true,
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result).toEqual({
        companycode: 'FFP001',
        name: 'Frequent Flyer Program',
        airlinecode: airlineCode,
        is_active: true,
      })
    })

    it('should default is_active to true if not provided', () => {
      const row = {
        companycode: 'FFP002',
        name: 'Loyalty Program',
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result.is_active).toBe(true)
    })

    it('should handle is_active as false', () => {
      const row = {
        companycode: 'FFP003',
        name: 'Inactive Program',
        is_active: false,
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result.is_active).toBe(false)
    })

    it('should include airline code', () => {
      const row = {
        companycode: 'FFP004',
        name: 'Test Program',
      }

      const result = buildLoyaltyProgramInput(row, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should handle special characters in company code', () => {
      const row = {
        companycode: 'FFP-001',
        name: 'Program',
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result.companycode).toBe('FFP-001')
    })

    it('should handle special characters in name', () => {
      const row = {
        companycode: 'FFP005',
        name: 'Program (Premium)',
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result.name).toBe('Program (Premium)')
    })

    it('should handle unicode characters', () => {
      const row = {
        companycode: 'FFP006',
        name: 'Программа лояльности',
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result.name).toBe('Программа лояльности')
    })

    it('should handle long company codes', () => {
      const row = {
        companycode: 'VERYLONGCOMPANYCODE123456',
        name: 'Program',
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result.companycode).toBe('VERYLONGCOMPANYCODE123456')
    })

    it('should handle long names', () => {
      const row = {
        companycode: 'FFP007',
        name: 'Very Long Loyalty Program Name That Exceeds Normal Length',
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result.name).toBe('Very Long Loyalty Program Name That Exceeds Normal Length')
    })

    it('should not include extra properties', () => {
      const row = {
        companycode: 'FFP008',
        name: 'Program',
        extraField: 'extra',
      }

      const result = buildLoyaltyProgramInput(row, airlineCode)

      expect(result).not.toHaveProperty('extraField')
    })
  })

  describe('buildExistingLoyaltyProgramInput', () => {
    it('should build input from existing loyalty program', () => {
      const existingProgram = {
        companycode: 'FFP001',
        name: 'Frequent Flyer',
        is_active: true,
      }

      const result = buildExistingLoyaltyProgramInput(existingProgram as any, airlineCode)

      expect(result).toEqual({
        companycode: 'FFP001',
        name: 'Frequent Flyer',
        airlinecode: airlineCode,
        is_active: true,
      })
    })

    it('should handle is_active as false', () => {
      const existingProgram = {
        companycode: 'FFP002',
        name: 'Inactive Program',
        is_active: false,
      }

      const result = buildExistingLoyaltyProgramInput(existingProgram as any, airlineCode)

      expect(result.is_active).toBe(false)
    })

    it('should include airline code', () => {
      const existingProgram = {
        companycode: 'FFP003',
        name: 'Test Program',
        is_active: true,
      }

      const result = buildExistingLoyaltyProgramInput(existingProgram as any, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should preserve all fields', () => {
      const existingProgram = {
        companycode: 'FFP004',
        name: 'Complete Program',
        is_active: true,
      }

      const result = buildExistingLoyaltyProgramInput(existingProgram as any, airlineCode)

      expect(result.companycode).toBe('FFP004')
      expect(result.name).toBe('Complete Program')
      expect(result.is_active).toBe(true)
      expect(result.airlinecode).toBe(airlineCode)
    })

    it('should handle special characters', () => {
      const existingProgram = {
        companycode: 'FFP-005',
        name: 'Program (Premium)',
        is_active: true,
      }

      const result = buildExistingLoyaltyProgramInput(existingProgram as any, airlineCode)

      expect(result.companycode).toBe('FFP-005')
      expect(result.name).toBe('Program (Premium)')
    })

    it('should handle undefined is_active', () => {
      const existingProgram = {
        companycode: 'FFP006',
        name: 'Program',
      }

      const result = buildExistingLoyaltyProgramInput(existingProgram as any, airlineCode)

      expect(result.is_active).toBeUndefined()
    })
  })

  describe('validateLoyaltyProgramRow', () => {
    it('should return null for valid row', () => {
      const validRow = {
        companycode: 'FFP001',
        name: 'Frequent Flyer',
      }

      const result = validateLoyaltyProgramRow(validRow)

      expect(result).toBeNull()
    })

    it('should return error if company code is missing', () => {
      const invalidRow = {
        name: 'Frequent Flyer',
      }

      const result = validateLoyaltyProgramRow(invalidRow)

      expect(result).toBe('Company code and name are required')
    })

    it('should return error if name is missing', () => {
      const invalidRow = {
        companycode: 'FFP001',
      }

      const result = validateLoyaltyProgramRow(invalidRow)

      expect(result).toBe('Company code and name are required')
    })

    it('should return error if both fields are missing', () => {
      const invalidRow = {}

      const result = validateLoyaltyProgramRow(invalidRow)

      expect(result).toBe('Company code and name are required')
    })

    it('should return error for empty company code', () => {
      const invalidRow = {
        companycode: '',
        name: 'Frequent Flyer',
      }

      const result = validateLoyaltyProgramRow(invalidRow)

      expect(result).toBe('Company code and name are required')
    })

    it('should return error for empty name', () => {
      const invalidRow = {
        companycode: 'FFP001',
        name: '',
      }

      const result = validateLoyaltyProgramRow(invalidRow)

      expect(result).toBe('Company code and name are required')
    })

    it('should accept valid row with is_active', () => {
      const validRow = {
        companycode: 'FFP001',
        name: 'Frequent Flyer',
        is_active: true,
      }

      const result = validateLoyaltyProgramRow(validRow)

      expect(result).toBeNull()
    })

    it('should accept special characters', () => {
      const validRow = {
        companycode: 'FFP-001',
        name: 'Program (Premium)',
      }

      const result = validateLoyaltyProgramRow(validRow)

      expect(result).toBeNull()
    })

    it('should accept unicode characters', () => {
      const validRow = {
        companycode: 'FFP001',
        name: 'Программа',
      }

      const result = validateLoyaltyProgramRow(validRow)

      expect(result).toBeNull()
    })

    it('should handle null values', () => {
      const invalidRow = {
        companycode: null,
        name: null,
      }

      const result = validateLoyaltyProgramRow(invalidRow)

      expect(result).toBe('Company code and name are required')
    })

    it('should handle whitespace-only values', () => {
      const invalidRow = {
        companycode: '   ',
        name: '   ',
      }

      const result = validateLoyaltyProgramRow(invalidRow)

      expect(result).toBeNull()
    })

    it('should accept numeric codes', () => {
      const validRow = {
        companycode: '12345',
        name: 'Program',
      }

      const result = validateLoyaltyProgramRow(validRow)

      expect(result).toBeNull()
    })
  })
})
