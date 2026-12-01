import { capitalize } from '../../../../../../src/modules/prime-booking/components/cart/utils/capitalize-utils'

describe('Capitalize Utils', () => {
  describe('capitalize function', () => {
    it('should capitalize single word', () => {
      expect(capitalize('hello')).toBe('Hello')
      expect(capitalize('world')).toBe('World')
      expect(capitalize('test')).toBe('Test')
    })

    it('should capitalize multiple words', () => {
      expect(capitalize('hello world')).toBe('Hello World')
      expect(capitalize('john doe smith')).toBe('John Doe Smith')
      expect(capitalize('new york city')).toBe('New York City')
    })

    it('should handle already capitalized text', () => {
      expect(capitalize('HELLO')).toBe('Hello')
      expect(capitalize('HELLO WORLD')).toBe('Hello World')
      expect(capitalize('NEW YORK CITY')).toBe('New York City')
    })

    it('should handle mixed case text', () => {
      expect(capitalize('hELLo')).toBe('Hello')
      expect(capitalize('hELLo WoRLd')).toBe('Hello World')
      expect(capitalize('jOHN dOE')).toBe('John Doe')
    })

    it('should handle text with multiple spaces', () => {
      expect(capitalize('hello  world')).toBe('Hello  World')
      expect(capitalize('john   doe   smith')).toBe('John   Doe   Smith')
      expect(capitalize('new     york')).toBe('New     York')
    })

    it('should handle text with leading/trailing spaces', () => {
      expect(capitalize(' hello')).toBe(' Hello')
      expect(capitalize('hello ')).toBe('Hello ')
      expect(capitalize(' hello world ')).toBe(' Hello World ')
      expect(capitalize('   test   ')).toBe('   Test   ')
    })

    it('should handle empty string', () => {
      expect(capitalize('')).toBe('')
    })

    it('should handle null input', () => {
      expect(capitalize(null)).toBe('')
    })

    it('should handle undefined input', () => {
      expect(capitalize(undefined)).toBe('')
    })

    it('should handle single character', () => {
      expect(capitalize('a')).toBe('A')
      expect(capitalize('Z')).toBe('Z')
      expect(capitalize('1')).toBe('1')
      expect(capitalize('!')).toBe('!')
    })

    it('should handle special characters', () => {
      expect(capitalize('hello-world')).toBe('Hello-world')
      expect(capitalize('hello_world')).toBe('Hello_world')
      expect(capitalize('hello.world')).toBe('Hello.world')
      expect(capitalize('hello@world.com')).toBe('Hello@world.com')
    })

    it('should handle numbers in text', () => {
      expect(capitalize('hello123')).toBe('Hello123')
      expect(capitalize('test 123 world')).toBe('Test 123 World')
      expect(capitalize('version 2.0 beta')).toBe('Version 2.0 Beta')
    })

    it('should handle text with apostrophes', () => {
      expect(capitalize("don't")).toBe("Don't")
      expect(capitalize("it's working")).toBe("It's Working")
      expect(capitalize("can't stop won't stop")).toBe("Can't Stop Won't Stop")
    })

    it('should handle text with hyphens', () => {
      expect(capitalize('jean-claude')).toBe('Jean-claude')
      expect(capitalize('mary-jane watson')).toBe('Mary-jane Watson')
      expect(capitalize('state-of-the-art')).toBe('State-of-the-art')
    })

    it('should handle unicode characters', () => {
      expect(capitalize('café')).toBe('Café')
      expect(capitalize('naïve résumé')).toBe('Naïve Résumé')
      expect(capitalize('münchen')).toBe('München')
    })

    it('should handle very long strings', () => {
      const longText = 'this is a very long string with many words that should all be capitalized properly'
      const expected = 'This Is A Very Long String With Many Words That Should All Be Capitalized Properly'
      expect(capitalize(longText)).toBe(expected)
    })

    it('should handle strings with only spaces', () => {
      expect(capitalize(' ')).toBe(' ')
      expect(capitalize('   ')).toBe('   ')
      expect(capitalize('     ')).toBe('     ')
    })

    it('should handle strings with tabs and newlines', () => {
      expect(capitalize('hello\tworld')).toBe('Hello\tworld')
      expect(capitalize('hello\nworld')).toBe('Hello\nworld')
      expect(capitalize('hello\r\nworld')).toBe('Hello\r\nworld')
    })

    it('should handle edge cases with punctuation', () => {
      expect(capitalize('hello, world!')).toBe('Hello, World!')
      expect(capitalize('yes? no. maybe...')).toBe('Yes? No. Maybe...')
      expect(capitalize('(hello world)')).toBe('(hello World)')
      expect(capitalize('[test] case')).toBe('[test] Case')
    })

    it('should handle real-world name scenarios', () => {
      // Common name patterns
      expect(capitalize('john smith')).toBe('John Smith')
      expect(capitalize('mary jane watson')).toBe('Mary Jane Watson')
      expect(capitalize('jean-claude van damme')).toBe('Jean-claude Van Damme')
      
      // Company names
      expect(capitalize('microsoft corporation')).toBe('Microsoft Corporation')
      expect(capitalize('apple inc')).toBe('Apple Inc')
      
      // Place names
      expect(capitalize('new york')).toBe('New York')
      expect(capitalize('san francisco')).toBe('San Francisco')
      expect(capitalize('united states of america')).toBe('United States Of America')
    })

    it('should handle airline and flight-related text', () => {
      expect(capitalize('american airlines')).toBe('American Airlines')
      expect(capitalize('business class')).toBe('Business Class')
      expect(capitalize('extra legroom')).toBe('Extra Legroom')
      expect(capitalize('priority boarding')).toBe('Priority Boarding')
      expect(capitalize('baggage allowance')).toBe('Baggage Allowance')
    })

    it('should handle service and product names', () => {
      expect(capitalize('seat selection')).toBe('Seat Selection')
      expect(capitalize('meal service')).toBe('Meal Service')
      expect(capitalize('travel insurance')).toBe('Travel Insurance')
      expect(capitalize('priority check-in')).toBe('Priority Check-in')
    })

    it('should maintain original behavior for non-word boundaries', () => {
      // The function splits on spaces, so non-space word boundaries aren't handled
      expect(capitalize('hello-world test')).toBe('Hello-world Test')
      expect(capitalize('camelCase text')).toBe('Camelcase Text')
      expect(capitalize('PascalCase Text')).toBe('Pascalcase Text')
    })

    it('should handle performance with repeated operations', () => {
      const text = 'performance test string'
      
      // Multiple calls should be consistent
      for (let i = 0; i < 100; i++) {
        expect(capitalize(text)).toBe('Performance Test String')
      }
    })

    it('should be idempotent', () => {
      const testCases = [
        'hello world',
        'HELLO WORLD',
        'Hello World',
        'hELLo WoRLd',
        'john doe smith'
      ]

      testCases.forEach(text => {
        const result1 = capitalize(text)
        const result2 = capitalize(result1)
        expect(result1).toBe(result2)
      })
    })

    it('should handle empty words created by multiple spaces', () => {
      // When splitting on space, multiple consecutive spaces create empty strings
      const textWithMultipleSpaces = 'hello    world'
      const result = capitalize(textWithMultipleSpaces)
      
      // Should preserve the spacing structure
      expect(result).toBe('Hello    World')
      
      // Verify the split/map/join behavior with empty strings
      expect(result.includes('    ')).toBe(true)
    })
  })
})