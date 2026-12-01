/**
 * Unit tests for promotions/dateUtils.ts
 * Comprehensive test coverage for date utility functions
 */

import {
  convertTimestampToDate,
  convertDateToBackend,
} from '@/modules/admin-console/utils/promotions/dateUtils'

describe('promotions/dateUtils', () => {
  describe('convertTimestampToDate', () => {
    it('should convert timestamp to YYYY-MM-DD format', () => {
      const timestamp = new Date('2024-05-15').getTime()
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2024-05-15')
    })

    it('should handle string timestamp', () => {
      const timestamp = String(new Date('2024-06-20').getTime())
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2024-06-20')
    })

    it('should return empty string for null', () => {
      const result = convertTimestampToDate(null)

      expect(result).toBe('')
    })

    it('should return empty string for undefined', () => {
      const result = convertTimestampToDate(undefined)

      expect(result).toBe('')
    })

    it('should handle zero timestamp', () => {
      const result = convertTimestampToDate(0)

      expect(result).toBe('1970-01-01')
    })

    it('should handle recent dates', () => {
      const timestamp = new Date('2026-05-05').getTime()
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2026-05-05')
    })

    it('should handle old dates', () => {
      const timestamp = new Date('1990-01-01').getTime()
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('1990-01-01')
    })

    it('should return YYYY-MM-DD format only', () => {
      const timestamp = new Date('2024-12-25T15:30:00Z').getTime()
      const result = convertTimestampToDate(timestamp)

      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(result).not.toContain('T')
    })

    it('should handle negative timestamps', () => {
      const timestamp = -1000000000000 // Before epoch
      const result = convertTimestampToDate(timestamp)

      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('should handle leap year dates', () => {
      const timestamp = new Date('2024-02-29').getTime()
      const result = convertTimestampToDate(timestamp)

      expect(result).toBe('2024-02-29')
    })
  })

  describe('convertDateToBackend', () => {
    it('should return date string as-is if already in YYYY-MM-DD format', () => {
      const date = '2024-05-15'
      const result = convertDateToBackend(date)

      expect(result).toBe('2024-05-15')
    })

    it('should convert ISO string to YYYY-MM-DD', () => {
      const date = '2024-06-20T10:30:00Z'
      const result = convertDateToBackend(date)

      expect(result).toBe('2024-06-20')
    })

    it('should return empty string for null', () => {
      const result = convertDateToBackend(null)

      expect(result).toBe('')
    })

    it('should return empty string for undefined', () => {
      const result = convertDateToBackend(undefined)

      expect(result).toBe('')
    })

    it('should handle Date object string representation', () => {
      const date = new Date('2024-07-01').toISOString()
      const result = convertDateToBackend(date)

      expect(result).toBe('2024-07-01')
    })

    it('should preserve already formatted dates', () => {
      const dates = ['2024-01-01', '2024-12-31', '2024-06-15']

      dates.forEach((date) => {
        const result = convertDateToBackend(date)
        expect(result).toBe(date)
      })
    })

    it('should format non-standard date strings', () => {
      const date = '05/15/2024'
      const result = convertDateToBackend(date)

      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('should handle timestamps', () => {
      const timestamp = String(new Date('2024-08-10').getTime())
      const result = convertDateToBackend(timestamp)

      expect(result).toBe('2024-08-10')
    })

    it('should return YYYY-MM-DD format only', () => {
      const date = '2024-12-25T15:30:00.000Z'
      const result = convertDateToBackend(date)

      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(result).not.toContain('T')
    })

    it('should handle leap year dates', () => {
      const date = '2024-02-29'
      const result = convertDateToBackend(date)

      expect(result).toBe('2024-02-29')
    })

    it('should handle edge case dates', () => {
      const dates = ['2024-01-01', '2024-12-31', '2024-06-30']

      dates.forEach((date) => {
        const result = convertDateToBackend(date)
        expect(result).toBe(date)
      })
    })

    it('should handle dates with time components', () => {
      const date = '2024-03-15T23:59:59Z'
      const result = convertDateToBackend(date)

      expect(result).toBe('2024-03-15')
    })
  })

  describe('integration scenarios', () => {
    it('should round-trip timestamp to date and back', () => {
      const originalDate = '2024-05-15'
      const timestamp = new Date(originalDate).getTime()
      const dateFromTimestamp = convertTimestampToDate(timestamp)

      expect(dateFromTimestamp).toBe(originalDate)
    })

    it('should handle current date', () => {
      const now = new Date()
      const timestamp = now.getTime()
      const dateString = convertTimestampToDate(timestamp)

      expect(dateString).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('should handle date conversions consistently', () => {
      const date = '2024-06-20'
      const backendDate = convertDateToBackend(date)
      const timestamp = new Date(backendDate).getTime()
      const reconvertedDate = convertTimestampToDate(timestamp)

      expect(reconvertedDate).toBe(date)
    })

    it('should handle empty strings gracefully', () => {
      expect(convertDateToBackend('')).toBe('')
      expect(convertTimestampToDate('')).toBe('')
    })
  })
})
