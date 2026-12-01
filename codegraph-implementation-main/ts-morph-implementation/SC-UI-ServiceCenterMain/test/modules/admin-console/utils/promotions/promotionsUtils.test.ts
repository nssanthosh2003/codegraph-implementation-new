/**
 * Unit tests for promotionsUtils.ts
 * Comprehensive test coverage for promotions utility functions
 */

import {
  promotionsColumns,
  addRowPlaceholders,
  createPassengerTypeOptions,
  mapPassengerTypeToCode,
  buildPromocodeInput,
  buildPromocodeUpdateInput,
  buildExistingPromocodeInput,
  findExistingPromocode,
  generatePromocodeId,
} from '@/modules/admin-console/utils/promotions/promotionsUtils'

// Mock dateUtils
jest.mock('@/modules/admin-console/utils/promotions/dateUtils', () => ({
  convertDateToBackend: jest.fn((date) => date),
  convertTimestampToDate: jest.fn((timestamp) => timestamp),
}))

describe('promotionsUtils', () => {
  describe('promotionsColumns', () => {
    it('should have 7 columns configured', () => {
      expect(promotionsColumns).toHaveLength(7)
    })

    it('should configure code column', () => {
      const column = promotionsColumns[0]

      expect(column.key).toBe('code')
      expect(column.label).toBe('Promo Code')
      expect(column.searchable).toBe(true)
      expect(column.editable).toBe(false)
      expect(column.required).toBe(true)
    })

    it('should configure name column', () => {
      const column = promotionsColumns[1]

      expect(column.key).toBe('name')
      expect(column.editable).toBe(true)
      expect(column.required).toBe(false)
    })

    it('should configure passenger types as select', () => {
      const column = promotionsColumns[3]

      expect(column.key).toBe('passengertypes')
      expect(column.type).toBe('select')
      expect(column.filterable).toBe(true)
      expect(column.required).toBe(true)
    })

    it('should configure dates as date type', () => {
      const startDateColumn = promotionsColumns[4]
      const endDateColumn = promotionsColumns[5]

      expect(startDateColumn.type).toBe('date')
      expect(endDateColumn.type).toBe('date')
      expect(startDateColumn.required).toBe(true)
      expect(endDateColumn.required).toBe(true)
    })

    it('should configure status as toggle', () => {
      const column = promotionsColumns[6]

      expect(column.key).toBe('isactive')
      expect(column.type).toBe('toggle')
      expect(column.showToggleLabel).toBe(true)
      expect(column.options).toHaveLength(2)
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have placeholders for all fields', () => {
      expect(addRowPlaceholders.code).toBe('Add Code')
      expect(addRowPlaceholders.name).toBe('Add Name')
      expect(addRowPlaceholders.description).toBe('Add Description')
      expect(addRowPlaceholders.passengertypes).toBe('Select passenger type')
    })

    it('should have 7 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(7)
    })
  })

  describe('createPassengerTypeOptions', () => {
    const mockPassengerTypes = [
      { code: 'ADT', name: 'Adult' },
      { code: 'CHD', name: 'Child' },
      { code: 'INF', name: 'Infant' },
    ]

    it('should create options from passenger types', () => {
      const options = createPassengerTypeOptions(mockPassengerTypes)

      expect(options).toHaveLength(3)
    })

    it('should format options with name and code', () => {
      const options = createPassengerTypeOptions(mockPassengerTypes)

      expect(options[0]).toEqual({
        value: 'ADT',
        label: 'Adult (ADT)',
      })
    })

    it('should handle empty array', () => {
      const options = createPassengerTypeOptions([])

      expect(options).toEqual([])
    })

    it('should handle single passenger type', () => {
      const options = createPassengerTypeOptions([mockPassengerTypes[0]])

      expect(options).toHaveLength(1)
      expect(options[0].value).toBe('ADT')
    })
  })

  describe('mapPassengerTypeToCode', () => {
    it('should extract code from object', () => {
      const value = { code: 'ADT', name: 'Adult' }
      const result = mapPassengerTypeToCode(value)

      expect(result).toBe('ADT')
    })

    it('should return string value as-is', () => {
      const result = mapPassengerTypeToCode('CHD')

      expect(result).toBe('CHD')
    })

    it('should return empty string for null', () => {
      const result = mapPassengerTypeToCode(null)

      expect(result).toBe('')
    })

    it('should return empty string for undefined', () => {
      const result = mapPassengerTypeToCode(undefined)

      expect(result).toBe('')
    })

    it('should handle object without code property', () => {
      const value = { name: 'Adult' }
      const result = mapPassengerTypeToCode(value)

      expect(result).toBe('')
    })
  })

  describe('buildPromocodeInput', () => {
    const airlineCode = 'TEST_AIRLINE'

    it('should build promocode input from row', () => {
      const row = {
        code: 'PROMO123',
        name: 'Summer Sale',
        description: 'Summer discount',
        passengertypes: 'ADT',
        startdate: '2024-06-01',
        enddate: '2024-08-31',
        isactive: true,
      }

      const result = buildPromocodeInput(row, airlineCode)

      expect(result).toEqual({
        code: 'PROMO123',
        name: 'Summer Sale',
        description: 'Summer discount',
        passengertypes: 'ADT',
        startdate: '2024-06-01',
        enddate: '2024-08-31',
        isactive: true,
      })
    })

    it('should extract code from parentheses in passenger type', () => {
      const row = {
        code: 'PROMO456',
        name: 'Winter Sale',
        description: 'desc',
        passengertypes: 'Adult (ADT)',
        startdate: '2024-12-01',
        enddate: '2024-12-31',
      }

      const result = buildPromocodeInput(row, airlineCode)

      expect(result.passengertypes).toBe('ADT')
    })

    it('should handle passenger type as object', () => {
      const row = {
        code: 'PROMO789',
        name: 'test',
        description: 'test',
        passengertypes: { code: 'CHD', name: 'Child' },
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildPromocodeInput(row, airlineCode)

      expect(result.passengertypes).toBe('CHD')
    })

    it('should default empty strings for missing name and description', () => {
      const row = {
        code: 'PROMO000',
        passengertypes: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildPromocodeInput(row, airlineCode)

      expect(result.name).toBe('')
      expect(result.description).toBe('')
    })

    it('should default isactive to true', () => {
      const row = {
        code: 'PROMO111',
        passengertypes: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildPromocodeInput(row, airlineCode)

      expect(result.isactive).toBe(true)
    })

    it('should handle passenger types undefined', () => {
      const row = {
        code: 'PROMO222',
        name: 'test',
        description: 'test',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildPromocodeInput(row, airlineCode)

      expect(result.passengertypes).toBeUndefined()
    })
  })

  describe('buildPromocodeUpdateInput', () => {
    it('should build update input from row', () => {
      const row = {
        name: 'Updated Name',
        description: 'Updated desc',
        startdate: '2024-07-01',
        enddate: '2024-07-31',
        isactive: false,
      }

      const result = buildPromocodeUpdateInput(row)

      expect(result).toEqual({
        name: 'Updated Name',
        description: 'Updated desc',
        startdate: '2024-07-01',
        enddate: '2024-07-31',
        isactive: false,
      })
    })

    it('should default empty strings for missing fields', () => {
      const row = {
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildPromocodeUpdateInput(row)

      expect(result.name).toBe('')
      expect(result.description).toBe('')
    })

    it('should default isactive to true', () => {
      const row = {
        name: 'test',
        description: 'test',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildPromocodeUpdateInput(row)

      expect(result.isactive).toBe(true)
    })
  })

  describe('buildExistingPromocodeInput', () => {
    it('should build input from existing promocode', () => {
      const promocode = {
        code: 'PROMO123',
        name: 'Summer Sale',
        description: 'desc',
        passengertypes: { code: 'ADT', name: 'Adult' },
        startdate: 1720000000000,
        enddate: 1720086400000,
        isactive: true,
      }

      const result = buildExistingPromocodeInput(promocode as any)

      expect(result.code).toBe('PROMO123')
      expect(result.name).toBe('Summer Sale')
      expect(result.passengertypes).toBe('ADT')
      expect(result._dbData).toBe(promocode)
    })

    it('should default empty strings for missing fields', () => {
      const promocode = {
        code: 'PROMO456',
        passengertypes: { code: 'CHD' },
        startdate: 1720000000000,
        enddate: 1720086400000,
      }

      const result = buildExistingPromocodeInput(promocode as any)

      expect(result.name).toBe('')
      expect(result.description).toBe('')
    })

    it('should handle missing passengertypes', () => {
      const promocode = {
        code: 'PROMO789',
        name: 'test',
        startdate: 1720000000000,
        enddate: 1720086400000,
      }

      const result = buildExistingPromocodeInput(promocode as any)

      expect(result.passengertypes).toBe('')
    })

    it('should default isactive to true', () => {
      const promocode = {
        code: 'PROMO000',
        passengertypes: { code: 'ADT' },
        startdate: 1720000000000,
        enddate: 1720086400000,
      }

      const result = buildExistingPromocodeInput(promocode as any)

      expect(result.isactive).toBe(true)
    })
  })

  describe('findExistingPromocode', () => {
    const mockPromocodes = [
      {
        code: 'PROMO1',
        passengertypes: { code: 'ADT' },
      },
      {
        code: 'PROMO2',
        passengertypes: { code: 'CHD' },
      },
      {
        code: 'PROMO3',
        passengertypes: null,
      },
    ]

    it('should find promocode by ID', () => {
      const result = findExistingPromocode(mockPromocodes as any, 'PROMO1_ADT')

      expect(result).toBe(mockPromocodes[0])
    })

    it('should handle null passenger type in ID', () => {
      const result = findExistingPromocode(mockPromocodes as any, 'PROMO3_null')

      expect(result).toBe(mockPromocodes[2])
    })

    it('should return undefined for non-existent ID', () => {
      const result = findExistingPromocode(mockPromocodes as any, 'NONEXISTENT_ADT')

      expect(result).toBeUndefined()
    })

    it('should handle empty promocodes array', () => {
      const result = findExistingPromocode([], 'PROMO1_ADT')

      expect(result).toBeUndefined()
    })
  })

  describe('generatePromocodeId', () => {
    it('should generate ID from code and passenger type', () => {
      const promocode = {
        code: 'PROMO123',
        passengertypes: { code: 'ADT', name: 'Adult' },
      }

      const result = generatePromocodeId(promocode as any)

      expect(result).toBe('PROMO123_ADT')
    })

    it('should use "null" for missing passenger type', () => {
      const promocode = {
        code: 'PROMO456',
        passengertypes: null,
      }

      const result = generatePromocodeId(promocode as any)

      expect(result).toBe('PROMO456_null')
    })

    it('should handle undefined passenger types', () => {
      const promocode = {
        code: 'PROMO789',
      }

      const result = generatePromocodeId(promocode as any)

      expect(result).toBe('PROMO789_null')
    })

    it('should handle passenger type without code', () => {
      const promocode = {
        code: 'PROMO000',
        passengertypes: { name: 'Adult' },
      }

      const result = generatePromocodeId(promocode as any)

      expect(result).toBe('PROMO000_null')
    })
  })
})
