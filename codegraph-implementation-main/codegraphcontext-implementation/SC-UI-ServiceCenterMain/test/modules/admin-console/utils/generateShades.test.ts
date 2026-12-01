/**
 * Unit tests for generateShades.ts
 * Comprehensive test coverage for color shade generation utility
 */

import { generateShades } from '@/modules/admin-console/utils/generateShades'

describe('generateShades', () => {
  describe('basic functionality', () => {
    it('should generate shades for a hex color', () => {
      const hex = '#0066CC'
      const weights = [0.1, 0.5, 0.9]

      const result = generateShades(hex, weights)

      expect(result).toHaveLength(3)
      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/)
    })

    it('should return array of same length as weights', () => {
      const hex = '#FF5733'
      const weights = [0.1, 0.2, 0.3, 0.4, 0.5]

      const result = generateShades(hex, weights)

      expect(result).toHaveLength(5)
    })

    it('should return uppercase hex colors', () => {
      const hex = '#aabbcc'
      const weights = [0.5]

      const result = generateShades(hex, weights)

      expect(result[0]).toMatch(/^#[0-9A-F]+$/)
      expect(result[0]).not.toMatch(/[a-z]/)
    })

    it('should include hash symbol in results', () => {
      const hex = '#123456'
      const weights = [0.5]

      const result = generateShades(hex, weights)

      expect(result[0]).toMatch(/^#/)
    })

    it('should handle empty weights array', () => {
      const hex = '#000000'
      const weights: number[] = []

      const result = generateShades(hex, weights)

      expect(result).toHaveLength(0)
    })
  })

  describe('color calculations', () => {
    it('should generate lighter shade for weight < 1', () => {
      const hex = '#000000' // Black
      const weights = [0.5]

      const result = generateShades(hex, weights)

      // Weight 0.5 should mix 50% black + 50% white = grey
      expect(result[0]).toBe('#808080')
    })

    it('should generate white for weight = 0', () => {
      const hex = '#000000' // Black
      const weights = [0]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe('#FFFFFF')
    })

    it('should keep original color for weight = 1', () => {
      const hex = '#0066CC'
      const weights = [1]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe('#0066CC')
    })

    it('should handle red channel correctly', () => {
      const hex = '#FF0000' // Pure red
      const weights = [0.5]

      const result = generateShades(hex, weights)

      // Red channel: (255 * 0.5) + (255 * 0.5) = 255
      // Other channels: (0 * 0.5) + (255 * 0.5) = 127.5 ≈ 128 = 80 in hex
      expect(result[0]).toBe('#FF8080')
    })

    it('should handle green channel correctly', () => {
      const hex = '#00FF00' // Pure green
      const weights = [0.5]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe('#80FF80')
    })

    it('should handle blue channel correctly', () => {
      const hex = '#0000FF' // Pure blue
      const weights = [0.5]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe('#8080FF')
    })

    it('should handle white correctly', () => {
      const hex = '#FFFFFF' // White
      const weights = [0.5]

      const result = generateShades(hex, weights)

      // White mixed with white is still white
      expect(result[0]).toBe('#FFFFFF')
    })

    it('should mix colors proportionally', () => {
      const hex = '#000000' // Black
      const weights = [0.25] // 25% black, 75% white

      const result = generateShades(hex, weights)

      // (0 * 0.25) + (255 * 0.75) = 191.25 ≈ 191 = BF in hex
      expect(result[0]).toBe('#BFBFBF')
    })

    it('should handle very light weight', () => {
      const hex = '#000000'
      const weights = [0.1] // 10% black, 90% white

      const result = generateShades(hex, weights)

      // (0 * 0.1) + (255 * 0.9) = 229.5 ≈ 230 = E6 in hex
      expect(result[0]).toBe('#E6E6E6')
    })

    it('should handle very heavy weight', () => {
      const hex = '#000000'
      const weights = [0.9] // 90% black, 10% white

      const result = generateShades(hex, weights)

      // (0 * 0.9) + (255 * 0.1) = 25.5 ≈ 25 = 19 in hex (rounds down)
      expect(result[0]).toBe('#191919')
    })
  })

  describe('multiple weights', () => {
    it('should generate progressive shades', () => {
      const hex = '#000000'
      const weights = [0.2, 0.4, 0.6, 0.8]

      const result = generateShades(hex, weights)

      // Lighter shades should have higher hex values
      const values = result.map((color) => parseInt(color.slice(1, 3), 16))
      expect(values[0]).toBeGreaterThan(values[1])
      expect(values[1]).toBeGreaterThan(values[2])
      expect(values[2]).toBeGreaterThan(values[3])
    })

    it('should handle identical weights', () => {
      const hex = '#0066CC'
      const weights = [0.5, 0.5, 0.5]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe(result[1])
      expect(result[1]).toBe(result[2])
    })

    it('should generate 10 shades for standard palette', () => {
      const hex = '#0066CC'
      const weights = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]

      const result = generateShades(hex, weights)

      expect(result).toHaveLength(10)
    })
  })

  describe('edge cases', () => {
    it('should handle lowercase hex input', () => {
      const hex = '#ff5733'
      const weights = [0.5]

      const result = generateShades(hex, weights)

      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/)
    })

    it('should handle mixed case hex input', () => {
      const hex = '#Ff5733'
      const weights = [0.5]

      const result = generateShades(hex, weights)

      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/)
    })

    it('should pad single digit hex values', () => {
      const hex = '#010203' // Very dark color
      const weights = [0.9]

      const result = generateShades(hex, weights)

      // Each channel should be padded to 2 digits
      expect(result[0]).toHaveLength(7) // # + 6 digits
    })

    it('should round color values correctly', () => {
      const hex = '#333333'
      const weights = [0.5]

      const result = generateShades(hex, weights)

      // (51 * 0.5) + (255 * 0.5) = 153 = 99 in hex
      expect(result[0]).toBe('#999999')
    })

    it('should handle weight = 1.0', () => {
      const hex = '#ABCDEF'
      const weights = [1.0]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe('#ABCDEF')
    })

    it('should handle weight = 0.0', () => {
      const hex = '#123456'
      const weights = [0.0]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe('#FFFFFF')
    })

    it('should handle color with maximum values', () => {
      const hex = '#FFFFFF'
      const weights = [0.1, 0.5, 0.9]

      const result = generateShades(hex, weights)

      result.forEach((color) => {
        expect(color).toBe('#FFFFFF')
      })
    })

    it('should handle color with minimum values', () => {
      const hex = '#000000'
      const weights = [0.0]

      const result = generateShades(hex, weights)

      expect(result[0]).toBe('#FFFFFF')
    })
  })

  describe('real-world scenarios', () => {
    it('should generate material design palette', () => {
      const primaryColor = '#2196F3'
      const weights = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]

      const result = generateShades(primaryColor, weights)

      expect(result).toHaveLength(10)
      result.forEach((shade) => {
        expect(shade).toMatch(/^#[0-9A-F]{6}$/)
      })
    })

    it('should generate tint variations', () => {
      const brandColor = '#FF6B35'
      const tints = [0.1, 0.3, 0.5] // Lighter variations

      const result = generateShades(brandColor, tints)

      expect(result).toHaveLength(3)
      // First tint should be lightest
      const lightest = parseInt(result[0].slice(1), 16)
      const darkest = parseInt(result[2].slice(1), 16)
      expect(lightest).toBeGreaterThan(darkest)
    })

    it('should generate shade variations', () => {
      const brandColor = '#FF6B35'
      const shades = [0.7, 0.8, 0.9] // Darker variations

      const result = generateShades(brandColor, shades)

      expect(result).toHaveLength(3)
      // Last shade should be darkest (closest to original)
      const lightest = parseInt(result[0].slice(1), 16)
      const darkest = parseInt(result[2].slice(1), 16)
      expect(lightest).toBeGreaterThan(darkest)
    })

    it('should work with common brand colors', () => {
      const brandColors = ['#1DA1F2', '#4267B2', '#FF0000', '#00FF00', '#0000FF']
      const weights = [0.3, 0.5, 0.7]

      brandColors.forEach((color) => {
        const result = generateShades(color, weights)
        expect(result).toHaveLength(3)
        result.forEach((shade) => {
          expect(shade).toMatch(/^#[0-9A-F]{6}$/)
        })
      })
    })

    it('should generate accessible color variations', () => {
      const baseColor = '#0066CC'
      const weights = [0.2, 0.4, 0.6, 0.8, 1.0]

      const result = generateShades(baseColor, weights)

      // Should provide range from light to dark for accessibility
      expect(result).toHaveLength(5)
      expect(result[0]).not.toBe(result[4])
    })
  })

  describe('mathematical precision', () => {
    it('should handle precise decimal weights', () => {
      const hex = '#808080'
      const weights = [0.123456789]

      const result = generateShades(hex, weights)

      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/)
    })

    it('should round consistently', () => {
      const hex = '#000000'
      const weight = 0.5

      const result1 = generateShades(hex, [weight])
      const result2 = generateShades(hex, [weight])

      expect(result1[0]).toBe(result2[0])
    })

    it('should handle channel overflow gracefully', () => {
      const hex = '#FFFFFF'
      const weights = [1.5] // Invalid weight but should not break

      // Function doesn't validate weights, so test actual behavior
      const result = generateShades(hex, weights)

      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/)
    })

    it('should maintain 6-digit hex format', () => {
      const hex = '#000001'
      const weights = [0.99]

      const result = generateShades(hex, weights)

      expect(result[0]).toHaveLength(7) // # + 6 digits
    })

    it('should handle rounding edge cases', () => {
      // Test case where rounding could affect output
      const hex = '#010101'
      const weights = [0.999]

      const result = generateShades(hex, weights)

      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/)
    })
  })

  describe('performance', () => {
    it('should handle large weight arrays efficiently', () => {
      const hex = '#0066CC'
      const weights = Array.from({ length: 100 }, (_, i) => i / 100)

      const start = performance.now()
      const result = generateShades(hex, weights)
      const end = performance.now()

      expect(result).toHaveLength(100)
      expect(end - start).toBeLessThan(100) // Should complete in <100ms
    })

    it('should be consistent across multiple calls', () => {
      const hex = '#FF5733'
      const weights = [0.3, 0.5, 0.7]

      const result1 = generateShades(hex, weights)
      const result2 = generateShades(hex, weights)
      const result3 = generateShades(hex, weights)

      expect(result1).toEqual(result2)
      expect(result2).toEqual(result3)
    })
  })
})
