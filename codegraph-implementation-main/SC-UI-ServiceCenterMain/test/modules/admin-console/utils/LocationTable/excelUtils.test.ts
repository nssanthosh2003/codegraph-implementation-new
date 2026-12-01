/**
 * Unit tests for LocationTable/excelUtils.ts
 * Comprehensive test coverage for Excel utility functions
 */

import {
  excelImportConfig,
  excelExportConfig,
  generateExcelFilename,
} from '@/modules/admin-console/utils/LocationTable/excelUtils'

describe('LocationTable/excelUtils', () => {
  describe('excelImportConfig', () => {
    it('should have correct structure', () => {
      expect(excelImportConfig).toBeDefined()
      expect(Array.isArray(excelImportConfig)).toBe(true)
    })

    it('should have 4 columns', () => {
      expect(excelImportConfig).toHaveLength(4)
    })

    it('should have airportcode column as required', () => {
      const airportCode = excelImportConfig.find((col) => col.key === 'airportcode')

      expect(airportCode).toBeDefined()
      expect(airportCode?.header).toBe('Airport Code')
      expect(airportCode?.required).toBe(true)
    })

    it('should have airportname column as required', () => {
      const airportName = excelImportConfig.find((col) => col.key === 'airportname')

      expect(airportName).toBeDefined()
      expect(airportName?.header).toBe('Airport Name')
      expect(airportName?.required).toBe(true)
    })

    it('should have citycode column as required', () => {
      const cityCode = excelImportConfig.find((col) => col.key === 'citycode')

      expect(cityCode).toBeDefined()
      expect(cityCode?.header).toBe('City Code')
      expect(cityCode?.required).toBe(true)
    })

    it('should have countrycode column as optional', () => {
      const countryCode = excelImportConfig.find((col) => col.key === 'countrycode')

      expect(countryCode).toBeDefined()
      expect(countryCode?.header).toBe('Country Code')
      expect(countryCode?.required).toBe(false)
    })

    it('should have all columns with key and header properties', () => {
      excelImportConfig.forEach((col) => {
        expect(col.key).toBeDefined()
        expect(col.header).toBeDefined()
        expect(typeof col.key).toBe('string')
        expect(typeof col.header).toBe('string')
      })
    })

    it('should have unique keys', () => {
      const keys = excelImportConfig.map((col) => col.key)
      const uniqueKeys = new Set(keys)

      expect(uniqueKeys.size).toBe(keys.length)
    })

    it('should have unique headers', () => {
      const headers = excelImportConfig.map((col) => col.header)
      const uniqueHeaders = new Set(headers)

      expect(uniqueHeaders.size).toBe(headers.length)
    })
  })

  describe('excelExportConfig', () => {
    it('should have correct structure', () => {
      expect(excelExportConfig).toBeDefined()
      expect(Array.isArray(excelExportConfig)).toBe(true)
    })

    it('should have 4 columns', () => {
      expect(excelExportConfig).toHaveLength(4)
    })

    it('should have airportcode column', () => {
      const airportCode = excelExportConfig.find((col) => col.key === 'airportcode')

      expect(airportCode).toBeDefined()
      expect(airportCode?.header).toBe('Airport Code')
    })

    it('should have airportname column', () => {
      const airportName = excelExportConfig.find((col) => col.key === 'airportname')

      expect(airportName).toBeDefined()
      expect(airportName?.header).toBe('Airport Name')
    })

    it('should have citycode column', () => {
      const cityCode = excelExportConfig.find((col) => col.key === 'citycode')

      expect(cityCode).toBeDefined()
      expect(cityCode?.header).toBe('City Code')
    })

    it('should have countrycode column', () => {
      const countryCode = excelExportConfig.find((col) => col.key === 'countrycode')

      expect(countryCode).toBeDefined()
      expect(countryCode?.header).toBe('Country Code')
    })

    it('should not have required property', () => {
      excelExportConfig.forEach((col) => {
        expect(col).not.toHaveProperty('required')
      })
    })

    it('should have same keys as import config', () => {
      const importKeys = excelImportConfig.map((col) => col.key).sort()
      const exportKeys = excelExportConfig.map((col) => col.key).sort()

      expect(exportKeys).toEqual(importKeys)
    })

    it('should have same headers as import config', () => {
      const importHeaders = excelImportConfig.map((col) => col.header).sort()
      const exportHeaders = excelExportConfig.map((col) => col.header).sort()

      expect(exportHeaders).toEqual(importHeaders)
    })

    it('should have unique keys', () => {
      const keys = excelExportConfig.map((col) => col.key)
      const uniqueKeys = new Set(keys)

      expect(uniqueKeys.size).toBe(keys.length)
    })
  })

  describe('generateExcelFilename', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('should generate filename with default prefix', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename = generateExcelFilename()

      expect(filename).toContain('airports_')
      expect(filename).toContain('2024-01-15')
      expect(filename).toContain('.xlsx')
    })

    it('should generate filename with custom prefix', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename = generateExcelFilename('locations')

      expect(filename).toContain('locations_')
      expect(filename).toContain('.xlsx')
    })

    it('should include timestamp in filename', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename = generateExcelFilename()

      expect(filename).toMatch(/airports_2024-01-15T\d{2}-\d{2}-\d{2}\.xlsx/)
    })

    it('should replace colons in timestamp with hyphens', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename = generateExcelFilename()

      expect(filename).not.toContain(':')
      expect(filename).toContain('-')
    })

    it('should generate different filenames for different times', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))
      const filename1 = generateExcelFilename()

      jest.setSystemTime(new Date('2024-01-15T11:45:30Z'))
      const filename2 = generateExcelFilename()

      expect(filename1).not.toBe(filename2)
    })

    it('should handle empty string prefix', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename = generateExcelFilename('')

      expect(filename).toMatch(/^_2024-01-15/)
      expect(filename).toContain('.xlsx')
    })

    it('should handle prefix with spaces', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename = generateExcelFilename('airport data')

      expect(filename).toContain('airport data_')
      expect(filename).toContain('.xlsx')
    })

    it('should handle prefix with special characters', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename = generateExcelFilename('airports@2024')

      expect(filename).toContain('airports@2024_')
      expect(filename).toContain('.xlsx')
    })

    it('should format timestamp consistently', () => {
      jest.setSystemTime(new Date('2024-12-31T23:59:59Z'))

      const filename = generateExcelFilename()

      expect(filename).toMatch(/airports_2024-12-31T\d{2}-\d{2}-\d{2}\.xlsx/)
    })

    it('should always end with .xlsx extension', () => {
      const filename = generateExcelFilename('test')

      expect(filename).toMatch(/\.xlsx$/)
    })

    it('should handle single digit month and day', () => {
      jest.setSystemTime(new Date('2024-01-05T09:08:07Z'))

      const filename = generateExcelFilename()

      expect(filename).toContain('2024-01-05')
    })

    it('should handle double digit month and day', () => {
      jest.setSystemTime(new Date('2024-12-25T15:45:30Z'))

      const filename = generateExcelFilename()

      expect(filename).toContain('2024-12-25')
    })

    it('should use ISO format for date', () => {
      jest.setSystemTime(new Date('2024-06-15T10:30:45Z'))

      const filename = generateExcelFilename()

      // Should follow YYYY-MM-DD format
      expect(filename).toMatch(/\d{4}-\d{2}-\d{2}/)
    })

    it('should handle leap year dates', () => {
      jest.setSystemTime(new Date('2024-02-29T12:00:00Z'))

      const filename = generateExcelFilename()

      expect(filename).toContain('2024-02-29')
    })

    it('should handle year boundaries', () => {
      jest.setSystemTime(new Date('2023-12-31T23:59:59Z'))

      const filename = generateExcelFilename()

      expect(filename).toContain('2023-12-31')
    })

    it('should be callable multiple times with same time', () => {
      jest.setSystemTime(new Date('2024-01-15T10:30:45Z'))

      const filename1 = generateExcelFilename()
      const filename2 = generateExcelFilename()

      expect(filename1).toBe(filename2)
    })
  })

  describe('config consistency', () => {
    it('should have matching order of keys between import and export', () => {
      const importKeys = excelImportConfig.map((col) => col.key)
      const exportKeys = excelExportConfig.map((col) => col.key)

      expect(exportKeys).toEqual(importKeys)
    })

    it('should define all required fields in import config', () => {
      const requiredFields = excelImportConfig
        .filter((col) => col.required)
        .map((col) => col.key)

      expect(requiredFields).toContain('airportcode')
      expect(requiredFields).toContain('airportname')
      expect(requiredFields).toContain('citycode')
    })

    it('should define optional fields in import config', () => {
      const optionalFields = excelImportConfig
        .filter((col) => !col.required)
        .map((col) => col.key)

      expect(optionalFields).toContain('countrycode')
    })
  })
})
