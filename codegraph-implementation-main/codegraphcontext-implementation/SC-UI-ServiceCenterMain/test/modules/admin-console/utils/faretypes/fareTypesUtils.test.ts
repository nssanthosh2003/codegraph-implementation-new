/**
 * Unit tests for fareTypesUtils.ts
 * Comprehensive test coverage for fare types utility functions
 */

import {
  createFareTypesColumns,
  addRowPlaceholders,
  FARETYPES_EXPORT_COLUMNS,
  FARETYPES_IMPORT_COLUMNS,
  createCountryOptions,
  buildFareTypeInput,
  buildExistingFareTypeInput,
  mapCountryCodeFromLabel,
  validateFareTypeRow,
} from '@/modules/admin-console/utils/faretypes/fareTypesUtils'

describe('fareTypesUtils', () => {
  const mockCountryOptions = [
    { value: 'US', label: 'United States (US)' },
    { value: 'CA', label: 'Canada (CA)' },
    { value: 'GB', label: 'United Kingdom (GB)' },
  ]

  describe('createFareTypesColumns', () => {
    it('should create 5 columns', () => {
      const columns = createFareTypesColumns(mockCountryOptions)
      expect(columns).toHaveLength(5)
    })

    it('should configure CFF Code column', () => {
      const columns = createFareTypesColumns(mockCountryOptions)
      const cffColumn = columns[0]

      expect(cffColumn.key).toBe('CFF Code')
      expect(cffColumn.label).toBe('CFF Code')
      expect(cffColumn.searchable).toBe(true)
      expect(cffColumn.editable).toBe(true)
      expect(cffColumn.required).toBe(true)
      expect(cffColumn.width).toBe('20%')
    })

    it('should configure Fare Name column', () => {
      const columns = createFareTypesColumns(mockCountryOptions)
      const fareColumn = columns[1]

      expect(fareColumn.key).toBe('Fare Name')
      expect(fareColumn.label).toBe('Fare Name')
      expect(fareColumn.searchable).toBe(true)
      expect(fareColumn.editable).toBe(true)
      expect(fareColumn.required).toBe(true)
      expect(fareColumn.width).toBe('25%')
    })

    it('should configure Country Code column with options', () => {
      const columns = createFareTypesColumns(mockCountryOptions)
      const countryColumn = columns[2]

      expect(countryColumn.key).toBe('Country Code')
      expect(countryColumn.type).toBe('select')
      expect(countryColumn.filterable).toBe(true)
      expect(countryColumn.required).toBe(true)
      expect(countryColumn.options).toEqual(mockCountryOptions)
    })

    it('should configure Ranking column as number', () => {
      const columns = createFareTypesColumns(mockCountryOptions)
      const rankingColumn = columns[3]

      expect(rankingColumn.key).toBe('ranking')
      expect(rankingColumn.type).toBe('number')
      expect(rankingColumn.editable).toBe(true)
      expect(rankingColumn.required).toBe(true)
    })

    it('should configure Status column as toggle', () => {
      const columns = createFareTypesColumns(mockCountryOptions)
      const statusColumn = columns[4]

      expect(statusColumn.key).toBe('isactive')
      expect(statusColumn.type).toBe('toggle')
      expect(statusColumn.filterable).toBe(true)
      expect(statusColumn.showToggleLabel).toBe(true)
      expect(statusColumn.options).toHaveLength(2)
    })

    it('should handle empty country options', () => {
      const columns = createFareTypesColumns([])
      const countryColumn = columns[2]

      expect(countryColumn.options).toEqual([])
    })

    it('should pass country options to Country Code column', () => {
      const customOptions = [{ value: 'DE', label: 'Germany (DE)' }]
      const columns = createFareTypesColumns(customOptions)

      expect(columns[2].options).toBe(customOptions)
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have placeholder for CFF Code', () => {
      expect(addRowPlaceholders['CFF Code']).toBe('CFF Code *')
    })

    it('should have placeholder for Fare Name', () => {
      expect(addRowPlaceholders['Fare Name']).toBe('Fare Name *')
    })

    it('should have placeholder for Country Code', () => {
      expect(addRowPlaceholders['Country Code']).toBe('Select Country Code *')
    })

    it('should have placeholder for ranking', () => {
      expect(addRowPlaceholders.ranking).toBe('Ranking *')
    })

    it('should have placeholder for isactive', () => {
      expect(addRowPlaceholders.isactive).toBe('Status')
    })

    it('should mark required fields with asterisk', () => {
      expect(addRowPlaceholders['CFF Code']).toContain('*')
      expect(addRowPlaceholders['Fare Name']).toContain('*')
      expect(addRowPlaceholders['Country Code']).toContain('*')
      expect(addRowPlaceholders.ranking).toContain('*')
    })

    it('should have exactly 5 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(5)
    })
  })

  describe('FARETYPES_EXPORT_COLUMNS', () => {
    it('should have 4 export columns', () => {
      expect(FARETYPES_EXPORT_COLUMNS).toHaveLength(4)
    })

    it('should configure cffcode export column', () => {
      expect(FARETYPES_EXPORT_COLUMNS[0]).toEqual({
        key: 'cffcode',
        header: 'CFF Code',
      })
    })

    it('should configure farename export column', () => {
      expect(FARETYPES_EXPORT_COLUMNS[1]).toEqual({
        key: 'farename',
        header: 'Fare Name',
      })
    })

    it('should configure countrycode export column', () => {
      expect(FARETYPES_EXPORT_COLUMNS[2]).toEqual({
        key: 'countrycode',
        header: 'Country Code',
      })
    })

    it('should configure ranking export column', () => {
      expect(FARETYPES_EXPORT_COLUMNS[3]).toEqual({
        key: 'ranking',
        header: 'Ranking',
      })
    })
  })

  describe('FARETYPES_IMPORT_COLUMNS', () => {
    it('should have 4 import columns', () => {
      expect(FARETYPES_IMPORT_COLUMNS).toHaveLength(4)
    })

    it('should mark all columns as required', () => {
      FARETYPES_IMPORT_COLUMNS.forEach((column) => {
        expect(column.required).toBe(true)
      })
    })

    it('should match export column keys', () => {
      FARETYPES_IMPORT_COLUMNS.forEach((importCol, index) => {
        expect(importCol.key).toBe(FARETYPES_EXPORT_COLUMNS[index].key)
      })
    })
  })

  describe('createCountryOptions', () => {
    const mockCountries = [
      { countrycode: 'US', countryname: 'United States' },
      { countrycode: 'CA', countryname: 'Canada' },
      { countrycode: 'GB', countryname: 'United Kingdom' },
    ]

    it('should create options from countries', () => {
      const options = createCountryOptions(mockCountries as any)

      expect(options).toHaveLength(3)
    })

    it('should format option with country name and code', () => {
      const options = createCountryOptions(mockCountries as any)

      expect(options[0]).toEqual({
        value: 'US',
        label: 'United States (US)',
      })
    })

    it('should handle empty countries array', () => {
      const options = createCountryOptions([])

      expect(options).toEqual([])
    })

    it('should handle single country', () => {
      const options = createCountryOptions([mockCountries[0]] as any)

      expect(options).toHaveLength(1)
      expect(options[0].value).toBe('US')
    })

    it('should handle special characters in country names', () => {
      const specialCountries = [
        { countrycode: 'FR', countryname: "Côte d'Ivoire" },
      ]

      const options = createCountryOptions(specialCountries as any)

      expect(options[0].label).toBe("Côte d'Ivoire (FR)")
    })

    it('should map all countries correctly', () => {
      const options = createCountryOptions(mockCountries as any)

      options.forEach((option, index) => {
        expect(option.value).toBe(mockCountries[index].countrycode)
        expect(option.label).toContain(mockCountries[index].countryname)
        expect(option.label).toContain(mockCountries[index].countrycode)
      })
    })
  })

  describe('buildFareTypeInput', () => {
    const airlineCode = 'TEST_AIRLINE'

    it('should build fare type input from row data', () => {
      const row = {
        'CFF Code': 'CFF001',
        'Fare Name': 'Economy',
        'Country Code': 'US',
        ranking: 1,
        isactive: true,
      }

      const result = buildFareTypeInput(row, airlineCode)

      expect(result).toEqual({
        cffcode: 'CFF001',
        farename: 'Economy',
        countrycode: 'US',
        ranking: 1,
        airlinecode: airlineCode,
        isactive: true,
      })
    })

    it('should handle lowercase property names', () => {
      const row = {
        cffcode: 'CFF002',
        farename: 'Business',
        countrycode: 'CA',
        ranking: 2,
        isactive: false,
      }

      const result = buildFareTypeInput(row, airlineCode)

      expect(result.cffcode).toBe('CFF002')
      expect(result.farename).toBe('Business')
    })

    it('should default isactive to true if not provided', () => {
      const row = {
        'CFF Code': 'CFF003',
        'Fare Name': 'First Class',
        'Country Code': 'GB',
        ranking: 3,
      }

      const result = buildFareTypeInput(row, airlineCode)

      expect(result.isactive).toBe(true)
    })

    it('should parse ranking as integer', () => {
      const row = {
        'CFF Code': 'CFF004',
        'Fare Name': 'Premium',
        'Country Code': 'US',
        ranking: '5',
      }

      const result = buildFareTypeInput(row, airlineCode)

      expect(result.ranking).toBe(5)
      expect(typeof result.ranking).toBe('number')
    })

    it('should handle missing ranking', () => {
      const row = {
        'CFF Code': 'CFF005',
        'Fare Name': 'Standard',
        'Country Code': 'US',
      }

      const result = buildFareTypeInput(row, airlineCode)

      expect(result.ranking).toBe(0)
    })

    it('should include airline code', () => {
      const row = {
        'CFF Code': 'CFF006',
        'Fare Name': 'Basic',
        'Country Code': 'CA',
        ranking: 1,
      }

      const result = buildFareTypeInput(row, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })

    it('should handle isactive as false', () => {
      const row = {
        'CFF Code': 'CFF007',
        'Fare Name': 'Inactive',
        'Country Code': 'US',
        ranking: 1,
        isactive: false,
      }

      const result = buildFareTypeInput(row, airlineCode)

      expect(result.isactive).toBe(false)
    })
  })

  describe('buildExistingFareTypeInput', () => {
    const airlineCode = 'TEST_AIRLINE'

    it('should build input from existing fare type', () => {
      const existingFareType = {
        cffcode: 'CFF001',
        farename: 'Economy',
        country: { countrycode: 'US' },
        ranking: 1,
      }

      const result = buildExistingFareTypeInput(existingFareType as any, airlineCode)

      expect(result).toEqual({
        cffcode: 'CFF001',
        farename: 'Economy',
        countrycode: 'US',
        ranking: 1,
        airlinecode: airlineCode,
      })
    })

    it('should fallback to countrycode if country object not available', () => {
      const existingFareType = {
        cffcode: 'CFF002',
        farename: 'Business',
        countrycode: 'CA',
        ranking: 2,
      }

      const result = buildExistingFareTypeInput(existingFareType as any, airlineCode)

      expect(result.countrycode).toBe('CA')
    })

    it('should default ranking to 0 if missing', () => {
      const existingFareType = {
        cffcode: 'CFF003',
        farename: 'First',
        country: { countrycode: 'GB' },
      }

      const result = buildExistingFareTypeInput(existingFareType as any, airlineCode)

      expect(result.ranking).toBe(0)
    })

    it('should include airline code', () => {
      const existingFareType = {
        cffcode: 'CFF004',
        farename: 'Premium',
        country: { countrycode: 'US' },
        ranking: 5,
      }

      const result = buildExistingFareTypeInput(existingFareType as any, 'CUSTOM_AIRLINE')

      expect(result.airlinecode).toBe('CUSTOM_AIRLINE')
    })
  })

  describe('mapCountryCodeFromLabel', () => {
    it('should extract country code from label', () => {
      const result = mapCountryCodeFromLabel('United States (US)', mockCountryOptions)

      expect(result).toBe('US')
    })

    it('should return original value if not found in options', () => {
      const result = mapCountryCodeFromLabel('DE', mockCountryOptions)

      expect(result).toBe('DE')
    })

    it('should handle exact match', () => {
      const result = mapCountryCodeFromLabel('Canada (CA)', mockCountryOptions)

      expect(result).toBe('CA')
    })

    it('should return value if already a code', () => {
      const result = mapCountryCodeFromLabel('US', mockCountryOptions)

      expect(result).toBe('US')
    })

    it('should handle empty options', () => {
      const result = mapCountryCodeFromLabel('United States (US)', [])

      expect(result).toBe('United States (US)')
    })

    it('should handle special characters in labels', () => {
      const specialOptions = [
        { value: 'FR', label: "Côte d'Ivoire (FR)" },
      ]

      const result = mapCountryCodeFromLabel("Côte d'Ivoire (FR)", specialOptions)

      expect(result).toBe('FR')
    })
  })

  describe('validateFareTypeRow', () => {
    it('should return null for valid row', () => {
      const validRow = {
        'CFF Code': 'CFF001',
        'Fare Name': 'Economy',
        ranking: 1,
      }

      const result = validateFareTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should return error if CFF Code is missing', () => {
      const invalidRow = {
        'Fare Name': 'Economy',
        ranking: 1,
      }

      const result = validateFareTypeRow(invalidRow)

      expect(result).toBe('CFF Code and Fare Name are required fields')
    })

    it('should return error if Fare Name is missing', () => {
      const invalidRow = {
        'CFF Code': 'CFF001',
        ranking: 1,
      }

      const result = validateFareTypeRow(invalidRow)

      expect(result).toBe('CFF Code and Fare Name are required fields')
    })

    it('should return error if both required fields missing', () => {
      const invalidRow = {
        ranking: 1,
      }

      const result = validateFareTypeRow(invalidRow)

      expect(result).toBe('CFF Code and Fare Name are required fields')
    })

    it('should validate ranking is a number', () => {
      const invalidRow = {
        'CFF Code': 'CFF001',
        'Fare Name': 'Economy',
        ranking: 'not a number',
      }

      const result = validateFareTypeRow(invalidRow)

      expect(result).toBe('Ranking must be a valid number')
    })

    it('should accept valid numeric string for ranking', () => {
      const validRow = {
        'CFF Code': 'CFF001',
        'Fare Name': 'Economy',
        ranking: '5',
      }

      const result = validateFareTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should allow missing ranking', () => {
      const validRow = {
        'CFF Code': 'CFF001',
        'Fare Name': 'Economy',
      }

      const result = validateFareTypeRow(validRow)

      expect(result).toBeNull()
    })

    it('should handle empty string CFF Code', () => {
      const invalidRow = {
        'CFF Code': '',
        'Fare Name': 'Economy',
      }

      const result = validateFareTypeRow(invalidRow)

      expect(result).toBe('CFF Code and Fare Name are required fields')
    })

    it('should handle empty string Fare Name', () => {
      const invalidRow = {
        'CFF Code': 'CFF001',
        'Fare Name': '',
      }

      const result = validateFareTypeRow(invalidRow)

      expect(result).toBe('CFF Code and Fare Name are required fields')
    })

    it('should accept zero as valid ranking', () => {
      const validRow = {
        'CFF Code': 'CFF001',
        'Fare Name': 'Economy',
        ranking: 0,
      }

      const result = validateFareTypeRow(validRow)

      expect(result).toBeNull()
    })
  })
})
