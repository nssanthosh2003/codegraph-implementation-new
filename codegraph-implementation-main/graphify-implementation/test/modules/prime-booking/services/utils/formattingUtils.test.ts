import {
  formatCurrency,
  capitalize,
} from '@/modules/prime-booking/components/services/utils/formattingUtils'

describe('formattingUtils', () => {
  describe('formatCurrency', () => {
    it('formats USD with two decimals and non-breaking space after symbol', () => {
      const result = formatCurrency(1234.5, 'USD')
      expect(result).toContain('\u00A0')
      expect(result).toContain('1,234.50')
    })

    it('formats zero amount', () => {
      const result = formatCurrency(0, 'USD')
      expect(result).toContain('\u00A00.00')
    })

    it('formats negative amount', () => {
      const result = formatCurrency(-19.99, 'USD')
      expect(result).toContain('19.99')
    })
  })

  describe('capitalize', () => {
    it('capitalizes first letter and lowercases rest', () => {
      expect(capitalize('hELLo')).toBe('Hello')
    })

    it('returns empty string for empty input', () => {
      expect(capitalize('')).toBe('')
    })

    it('handles single character', () => {
      expect(capitalize('a')).toBe('A')
      expect(capitalize('Z')).toBe('Z')
    })
  })
})
