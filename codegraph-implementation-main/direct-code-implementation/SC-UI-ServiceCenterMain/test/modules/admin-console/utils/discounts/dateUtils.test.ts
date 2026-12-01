/**
 * Unit tests for discounts/dateUtils.ts
 * Comprehensive test coverage for date utility functions
 */

import {
  convertTimestampToDate,
  convertDateToBackend,
} from '@/modules/admin-console/utils/discounts/dateUtils'

describe('discounts/dateUtils', () => {
  describe('convertTimestampToDate', () => {
    it('should convert timestamp string to YYYY-MM-DD format', () => {
      const timestamp = String(new Date('2024-05-15').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2024-05-15')
    })

    it('should return empty string for undefined', () => {
      const result = convertTimestampToDate(undefined)

      expect(result).toBe('')
    })

    it('should return empty string for empty string', () => {
      const result = convertTimestampToDate('')

      expect(result).toBe('')
    })

    it('should handle recent dates', () => {
      const timestamp = String(new Date('2026-05-05').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2026-05-05')
    })

    it('should handle old dates', () => {
      const timestamp = String(new Date('1990-01-01').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('1990-01-01')
    })

    it('should return YYYY-MM-DD format only', () => {
      const timestamp = String(new Date('2024-12-25T15:30:00Z').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(result).not.toContain('T')
    })

    it('should handle zero timestamp', () => {
      const result = convertTimestampToDate('0')

      expect(result).toBe('1970-01-01')
    })

    it('should handle leap year dates', () => {
      const timestamp = String(new Date('2024-02-29').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2024-02-29')
    })

    it('should handle large timestamps', () => {
      const timestamp = String(new Date('2050-12-31').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2050-12-31')
    })

    it('should handle timestamps with milliseconds', () => {
      const timestamp = String(new Date('2024-06-15T10:30:45.123Z').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2024-06-15')
    })
  })

  describe('convertDateToBackend', () => {
    it('should return date string as-is', () => {
      const date = '2024-05-15'
      const result = convertDateToBackend(date)

      expect(result).toBe('2024-05-15')
    })

    it('should return empty string for undefined', () => {
      const result = convertDateToBackend(undefined)

      expect(result).toBe('')
    })

    it('should return empty string for empty string', () => {
      const result = convertDateToBackend('')

      expect(result).toBe('')
    })

    it('should preserve date format', () => {
      const dates = ['2024-01-01', '2024-12-31', '2024-06-15']

      dates.forEach((date) => {
        const result = convertDateToBackend(date)
        expect(result).toBe(date)
      })
    })

    it('should handle ISO date strings', () => {
      const date = '2024-06-20T10:30:00Z'
      const result = convertDateToBackend(date)

      expect(result).toBe(date)
    })

    it('should handle dates with various formats', () => {
      const date = '05/15/2024'
      const result = convertDateToBackend(date)

      expect(result).toBe(date)
    })

    it('should handle leap year dates', () => {
      const date = '2024-02-29'
      const result = convertDateToBackend(date)

      expect(result).toBe(date)
    })

    it('should handle edge case dates', () => {
      const dates = ['2024-01-01', '2024-12-31', '2024-06-30']

      dates.forEach((date) => {
        const result = convertDateToBackend(date)
        expect(result).toBe(date)
      })
    })

    it('should not modify input', () => {
      const date = '2024-03-15T23:59:59.999Z'
      const result = convertDateToBackend(date)

      expect(result).toBe(date)
    })

    it('should handle whitespace in dates', () => {
      const date = '2024-05-15 '
      const result = convertDateToBackend(date)

      expect(result).toBe(date)
    })
  })

  describe('integration scenarios', () => {
    it('should handle round-trip conversion', () => {
      const originalDate = '2024-05-15'
      const timestamp = String(new Date(originalDate).getTime())
      const dateFromTimestamp = convertTimestampToDate(timestamp)
      const backendDate = convertDateToBackend(dateFromTimestamp)

      expect(backendDate).toBe(originalDate)
    })

    it('should handle current date', () => {
      const now = new Date()
      const timestamp = String(now.getTime())
      const dateString = convertTimestampToDate(timestamp)

      expect(dateString).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('should handle empty values consistently', () => {
      expect(convertTimestampToDate('')).toBe('')
      expect(convertDateToBackend('')).toBe('')
    })

    it('should handle undefined values consistently', () => {
      expect(convertTimestampToDate(undefined)).toBe('')
      expect(convertDateToBackend(undefined)).toBe('')
    })
  })
})
