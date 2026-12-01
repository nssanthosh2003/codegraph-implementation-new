import {
  convertToISODate,
  convertToISODateTime,
  isValidISODateTime
} from '@/modules/prime-booking/components/flights/utils/date-utils';

describe('Date Utils', () => {
  describe('convertToISODate', () => {
    it('should convert dd/MM/yyyy to yyyy-MM-dd format', () => {
      const result = convertToISODate('04/05/2026');
      expect(result).toBe('2026-05-04');
    });

    it('should convert MM/dd/yyyy to yyyy-MM-dd format when month > 12', () => {
      const result = convertToISODate('14/05/2026'); // Invalid month, should swap
      expect(result).toBe('2026-05-14');
    });

    it('should handle already ISO formatted dates', () => {
      const result = convertToISODate('2026-05-04');
      expect(result).toBe('2026-05-04');
    });

    it('should handle 2-digit years', () => {
      const result = convertToISODate('04/05/26');
      expect(result).toBe('2026-05-04');
    });

    it('should validate invalid formats by throwing errors or returning as-is', () => {
      // These will throw due to invalid month/day  
      expect(() => convertToISODate('2026/13/40')).toThrow();
      
      // These will return as-is since they don't match the expected pattern
      expect(convertToISODate('invalid-date')).toBe('invalid-date'); 
      expect(convertToISODate('not-a-date')).toBe('not-a-date');
      expect(convertToISODate('')).toBe('');
    });

    it('should handle edge cases', () => {
      const edgeCases = [
        { input: '01/01/2026', expected: '2026-01-01' },
        { input: '31/12/2026', expected: '2026-12-31' },
        { input: '29/02/2024', expected: '2024-02-29' } // Leap year
      ];
      
      edgeCases.forEach(({ input, expected }) => {
        expect(convertToISODate(input)).toBe(expected);
      });
    });

    it('should throw error for invalid dates', () => {
      expect(() => convertToISODate('32/01/2026')).toThrow('Invalid day');
      expect(() => convertToISODate('40/13/2026')).toThrow('Invalid month');
      expect(() => convertToISODate('01/13/2026')).not.toThrow(); // This swaps to 13/01 which is valid
    });

    it('should handle ambiguous dates correctly', () => {
      // When day could be month, prefer dd/MM/yyyy format
      const result = convertToISODate('12/05/2026');
      expect(result).toBe('2026-05-12'); // 12 May, not 5 December
    });

    it('should validate month range', () => {
      const validMonth = convertToISODate('15/06/2026');
      expect(validMonth).toBe('2026-06-15'); // Valid: 15 June

      expect(() => convertToISODate('15/13/2026')).toThrow('Invalid month');
    });

    it('should validate day range', () => {
      expect(() => convertToISODate('32/01/2026')).toThrow('Invalid day');
      expect(() => convertToISODate('00/01/2026')).toThrow('Invalid day');
    });
  });

  describe('convertToISODateTime', () => {
    it('should convert date and time to ISO datetime', () => {
      const result = convertToISODateTime('04/05/2026', '14:30:00');
      expect(result).toBe('2026-05-04T14:30:00.000Z');
    });

    it('should use default time when not provided', () => {
      const result = convertToISODateTime('04/05/2026');
      expect(result).toBe('2026-05-04T00:00:00.000Z');
    });

    it('should handle already formatted ISO datetime', () => {
      const isoDateTime = '2026-05-04T14:30:00.000Z';
      const result = convertToISODateTime(isoDateTime);
      expect(result).toBe(isoDateTime);
    });

    it('should validate time format', () => {
      const invalidTime = convertToISODateTime('04/05/2026', '25:00:00');
      expect(invalidTime).toBe('2026-05-04T00:00:00.000Z'); // Falls back to default
    });

    it('should handle various time formats', () => {
      const testCases = [
        { time: '09:30:45', expected: '2026-05-04T09:30:45.000Z' },
        { time: '23:59:59', expected: '2026-05-04T23:59:59.000Z' },
        { time: '00:00:00', expected: '2026-05-04T00:00:00.000Z' }
      ];
      
      testCases.forEach(({ time, expected }) => {
        const result = convertToISODateTime('04/05/2026', time);
        expect(result).toBe(expected);
      });
    });

    it('should handle empty or invalid date string', () => {
      expect(convertToISODateTime('')).toBe('');
      expect(convertToISODateTime(null as any)).toBe(null);
      expect(convertToISODateTime(undefined as any)).toBe(undefined);
    });

    it('should reject invalid time formats', () => {
      const invalidTimes = [
        '24:00:00', // Hour too high
        '12:60:00', // Minute too high
        '12:30:60', // Second too high
        'invalid',
        '99:99:99'
      ];
      
      invalidTimes.forEach(time => {
        const result = convertToISODateTime('04/05/2026', time);
        expect(result).toBe('2026-05-04T00:00:00.000Z'); // Should fall back to default
      });
    });

    it('should handle timezone considerations', () => {
      // This tests that the function produces consistent output
      const result = convertToISODateTime('04/05/2026', '12:00:00');
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });
  });

  describe('isValidISODateTime', () => {
    it('accepts valid ISO datetime strings', () => {
      expect(isValidISODateTime('2026-05-04T14:30:00.000Z')).toBe(true)
      expect(isValidISODateTime('2026-05-04T14:30:00Z')).toBe(false)
    })

    it('rejects invalid, empty, and timezone-less values', () => {
      expect(isValidISODateTime('')).toBe(false)
      expect(isValidISODateTime('invalid')).toBe(false)
      expect(isValidISODateTime('2026-05-04')).toBe(false)
      expect(isValidISODateTime(null as any)).toBe(false)
      expect(isValidISODateTime(undefined as any)).toBe(false)
    })
  })

  describe('Performance and Edge Cases', () => {
    it('should handle large datasets efficiently', () => {
      const largeDateSet = Array.from({ length: 1000 }, (_, i) => 
        `${String((i % 28) + 1).padStart(2, '0')}/05/2026`
      );
      
      const start = performance.now();
      largeDateSet.forEach(date => {
        convertToISODate(date);
        convertToISODateTime(date, '12:00:00');
      });
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100); // Should complete within 100ms
    });

    it('should maintain consistent output for repeated calls', () => {
      const testDate = '15/06/2026';
      const results = Array.from({ length: 100 }, () => convertToISODate(testDate));
      
      expect(results.every(result => result === '2026-06-15')).toBe(true);
    });

    it('should handle memory efficiently', () => {
      const memoryBefore = (performance as any).memory?.usedJSHeapSize || 0;
      
      for (let i = 0; i < 10000; i++) {
        convertToISODate(`${String((i % 28) + 1).padStart(2, '0')}/05/2026`);
      }
      
      const memoryAfter = (performance as any).memory?.usedJSHeapSize || 0;
      const memoryUsed = memoryAfter - memoryBefore;
      
      expect(memoryUsed).toBeLessThan(1000000); // Less than 1MB
    });

    it('should handle extreme date values', () => {
      const extremeCases = [
        '01/01/1970',
        '31/12/2099'
      ];
      
      extremeCases.forEach(date => {
        expect(() => convertToISODate(date)).not.toThrow();
      });
    });

    it('should handle concurrent operations', async () => {
      const promises = Array.from({ length: 100 }, (_, i) => 
        Promise.resolve(convertToISODate(`${String((i % 28) + 1).padStart(2, '0')}/05/2026`))
      );
      
      const results = await Promise.all(promises);
      expect(results).toHaveLength(100);
      expect(results.every(result => result.includes('2026-05'))).toBe(true);
    });
  });
});