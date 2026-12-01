/**
 * Unit tests for discountsUtils.ts
 * Comprehensive test coverage for discounts utility functions
 */

import {
  discountsColumns,
  addRowPlaceholders,
  createPassengerTypeOptions,
  findExistingDiscount,
  buildDiscountInput,
  buildDiscountUpdateInput,
  buildExistingDiscountInput,
} from '@/modules/admin-console/utils/discounts/discountsUtils'

// Mock dateUtils
jest.mock('@/modules/admin-console/utils/discounts/dateUtils', () => ({
  convertDateToBackend: jest.fn((date) => date),
  convertTimestampToDate: jest.fn((timestamp) => timestamp),
}))

describe('discountsUtils', () => {
  const airlineCode = 'TEST_AIRLINE'

  describe('discountsColumns', () => {
    it('should have 7 columns configured', () => {
      expect(discountsColumns).toHaveLength(7)
    })

    it('should configure discount code column', () => {
      const column = discountsColumns[0]

      expect(column.key).toBe('discountcode')
      expect(column.label).toBe('Discount Code')
      expect(column.searchable).toBe(true)
      expect(column.editable).toBe(false)
      expect(column.required).toBe(true)
    })

    it('should configure name column', () => {
      const column = discountsColumns[1]

      expect(column.key).toBe('name')
      expect(column.editable).toBe(true)
      expect(column.required).toBe(true)
    })

    it('should configure passenger type as select', () => {
      const column = discountsColumns[3]

      expect(column.key).toBe('passengertype')
      expect(column.type).toBe('select')
      expect(column.filterable).toBe(true)
      expect(column.editable).toBe(false)
    })

    it('should configure date columns', () => {
      const startDate = discountsColumns[4]
      const endDate = discountsColumns[5]

      expect(startDate.type).toBe('date')
      expect(endDate.type).toBe('date')
      expect(startDate.key).toBe('startdate')
      expect(endDate.key).toBe('enddate')
    })

    it('should configure status as toggle', () => {
      const column = discountsColumns[6]

      expect(column.key).toBe('isactive')
      expect(column.type).toBe('toggle')
      expect(column.showToggleLabel).toBe(true)
      expect(column.options).toHaveLength(2)
    })

    it('should have width configured for all columns', () => {
      discountsColumns.forEach((column) => {
        expect(column.width).toBeDefined()
      })
    })

    it('should have placeholders configured', () => {
      discountsColumns.forEach((column) => {
        expect(column.placeholder).toBeDefined()
      })
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have empty string placeholders for most fields', () => {
      expect(addRowPlaceholders.discountcode).toBe('')
      expect(addRowPlaceholders.name).toBe('')
      expect(addRowPlaceholders.description).toBe('')
    })

    it('should default isactive to true', () => {
      expect(addRowPlaceholders.isactive).toBe(true)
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

    it('should handle special characters in names', () => {
      const specialTypes = [{ code: 'SPC', name: 'Special-Type (Test)' }]
      const options = createPassengerTypeOptions(specialTypes)

      expect(options[0].label).toBe('Special-Type (Test) (SPC)')
    })
  })

  describe('findExistingDiscount', () => {
    const mockDiscounts = [
      {
        discountcode: 'DISC1',
        passengertypes: { code: 'ADT' },
      },
      {
        discountcode: 'DISC2',
        passengertypes: { code: 'CHD' },
      },
      {
        discountcode: 'DISC3',
        passengertypes: null,
      },
    ]

    it('should find discount by ID', () => {
      const result = findExistingDiscount(mockDiscounts, 'DISC1_ADT')

      expect(result).toBe(mockDiscounts[0])
    })

    it('should handle null passenger type', () => {
      const result = findExistingDiscount(mockDiscounts, 'DISC3_null')

      expect(result).toBe(mockDiscounts[2])
    })

    it('should return undefined for non-existent ID', () => {
      const result = findExistingDiscount(mockDiscounts, 'NONEXISTENT_ADT')

      expect(result).toBeUndefined()
    })

    it('should handle empty discounts array', () => {
      const result = findExistingDiscount([], 'DISC1_ADT')

      expect(result).toBeUndefined()
    })

    it('should handle discounts without passengertypes', () => {
      const result = findExistingDiscount(mockDiscounts, 'DISC3_null')

      expect(result).toBeDefined()
    })
  })

  describe('buildDiscountInput', () => {
    it('should build discount input from row', () => {
      const row = {
        discountcode: 'SAVE10',
        name: 'Summer Sale',
        description: 'Summer discount',
        passengertype: 'ADT',
        startdate: '2024-06-01',
        enddate: '2024-08-31',
        isactive: true,
      }

      const result = buildDiscountInput(row, airlineCode)

      expect(result).toEqual({
        discountcode: 'SAVE10',
        name: 'Summer Sale',
        description: 'Summer discount',
        passengertype: 'ADT',
        startdate: '2024-06-01',
        enddate: '2024-08-31',
        isactive: true,
        airlinecode: airlineCode,
      })
    })

    it('should extract code from parentheses in passenger type', () => {
      const row = {
        discountcode: 'DISC123',
        name: 'Test',
        passengertype: 'Adult (ADT)',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountInput(row, airlineCode)

      expect(result.passengertype).toBe('ADT')
    })

    it('should handle passenger type as object', () => {
      const row = {
        discountcode: 'DISC456',
        name: 'Test',
        passengertype: { code: 'CHD', name: 'Child' },
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountInput(row, airlineCode)

      expect(result.passengertype).toBe('CHD')
    })

    it('should default empty description', () => {
      const row = {
        discountcode: 'DISC789',
        name: 'Test',
        passengertype: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountInput(row, airlineCode)

      expect(result.description).toBe('')
    })

    it('should default isactive to true', () => {
      const row = {
        discountcode: 'DISC000',
        name: 'Test',
        passengertype: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountInput(row, airlineCode)

      expect(result.isactive).toBe(true)
    })

    it('should include airline code', () => {
      const row = {
        discountcode: 'DISC111',
        name: 'Test',
        passengertype: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountInput(row, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should handle missing passenger type', () => {
      const row = {
        discountcode: 'DISC222',
        name: 'Test',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountInput(row, airlineCode)

      expect(result.passengertype).toBe('')
    })
  })

  describe('buildDiscountUpdateInput', () => {
    it('should build update input from row', () => {
      const row = {
        discountcode: 'SAVE20',
        name: 'Updated Name',
        description: 'Updated desc',
        passengertype: 'CHD',
        startdate: '2024-07-01',
        enddate: '2024-07-31',
        isactive: false,
      }

      const result = buildDiscountUpdateInput(row)

      expect(result).toEqual({
        discountcode: 'SAVE20',
        name: 'Updated Name',
        description: 'Updated desc',
        passengertype: 'CHD',
        startdate: '2024-07-01',
        enddate: '2024-07-31',
        isactive: false,
      })
    })

    it('should extract code from parentheses', () => {
      const row = {
        discountcode: 'DISC333',
        name: 'Test',
        passengertype: 'Child (CHD)',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountUpdateInput(row)

      expect(result.passengertype).toBe('CHD')
    })

    it('should handle passenger type as object', () => {
      const row = {
        discountcode: 'DISC444',
        name: 'Test',
        passengertype: { code: 'INF', name: 'Infant' },
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountUpdateInput(row)

      expect(result.passengertype).toBe('INF')
    })

    it('should default empty description', () => {
      const row = {
        discountcode: 'DISC555',
        name: 'Test',
        passengertype: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountUpdateInput(row)

      expect(result.description).toBe('')
    })

    it('should default isactive to true', () => {
      const row = {
        discountcode: 'DISC666',
        name: 'Test',
        passengertype: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountUpdateInput(row)

      expect(result.isactive).toBe(true)
    })

    it('should not include airlinecode', () => {
      const row = {
        discountcode: 'DISC777',
        name: 'Test',
        passengertype: 'ADT',
        startdate: '2024-01-01',
        enddate: '2024-12-31',
      }

      const result = buildDiscountUpdateInput(row)

      expect(result).not.toHaveProperty('airlinecode')
    })
  })

  describe('buildExistingDiscountInput', () => {
    it('should build input from existing discount', () => {
      const discount = {
        discountcode: 'SAVE30',
        name: 'Summer Sale',
        description: 'desc',
        passengertypes: { code: 'ADT', name: 'Adult' },
        startdate: '1720000000000',
        enddate: '1720086400000',
        isactive: true,
      }

      const result = buildExistingDiscountInput(discount as any, airlineCode)

      expect(result.discountcode).toBe('SAVE30')
      expect(result.name).toBe('Summer Sale')
      expect(result.passengertype).toBe('ADT')
      expect(result.airlinecode).toBe(airlineCode)
    })

    it('should handle missing passengertypes', () => {
      const discount = {
        discountcode: 'DISC888',
        name: 'Test',
        description: 'desc',
        startdate: '1720000000000',
        enddate: '1720086400000',
        isactive: true,
      }

      const result = buildExistingDiscountInput(discount as any, airlineCode)

      expect(result.passengertype).toBeUndefined()
    })

    it('should include airline code', () => {
      const discount = {
        discountcode: 'DISC999',
        name: 'Test',
        description: 'desc',
        passengertypes: { code: 'CHD' },
        startdate: '1720000000000',
        enddate: '1720086400000',
        isactive: false,
      }

      const result = buildExistingDiscountInput(discount as any, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should preserve isactive value', () => {
      const discount = {
        discountcode: 'DISC101',
        name: 'Test',
        description: 'desc',
        passengertypes: { code: 'ADT' },
        startdate: '1720000000000',
        enddate: '1720086400000',
        isactive: false,
      }

      const result = buildExistingDiscountInput(discount as any, airlineCode)

      expect(result.isactive).toBe(false)
    })
  })
})
