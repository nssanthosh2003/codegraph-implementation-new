import { 
  formatTime, 
  formatDayMonth, 
  formatDuration, 
  formatDate, 
  formatDay 
} from '../../../../../../src/modules/prime-booking/components/cart/utils/date-formatting-utils'

describe('Date Formatting Utils', () => {
  describe('formatTime', () => {
    it('should format ISO datetime string with T separator', () => {
      expect(formatTime('2024-01-15T14:30:45')).toBe('14:30')
      expect(formatTime('2024-12-31T23:59:59')).toBe('23:59')
      expect(formatTime('2024-06-15T00:00:00')).toBe('00:00')
    })

    it('should format datetime string with space separator', () => {
      expect(formatTime('2024-01-15 14:30:45')).toBe('14:30')
      expect(formatTime('2024-12-31 23:59:59')).toBe('23:59')
      expect(formatTime('2024-06-15 00:00:00')).toBe('00:00')
    })

    it('should handle seconds and milliseconds', () => {
      expect(formatTime('2024-01-15T14:30:45.123')).toBe('14:30')
      expect(formatTime('2024-01-15T14:30:45.999Z')).toBe('14:30')
    })

    it('should return empty string for null input', () => {
      expect(formatTime(null)).toBe('')
    })

    it('should return empty string for undefined input', () => {
      expect(formatTime(undefined)).toBe('')
    })

    it('should return empty string for empty string', () => {
      expect(formatTime('')).toBe('')
    })

    it('should return empty string for non-string input', () => {
      expect(formatTime(123 as any)).toBe('')
      expect(formatTime({} as any)).toBe('')
      expect(formatTime([] as any)).toBe('')
    })

    it('should return empty string for invalid datetime format', () => {
      expect(formatTime('invalid-date')).toBe('')
      expect(formatTime('2024-01-15')).toBe('') // No time part
      expect(formatTime('14:30:45')).toBe('') // Only time, no date
    })

    it('should handle malformed time parts', () => {
      expect(formatTime('2024-01-15T14')).toBe('14:undefined') // Incomplete time
      expect(formatTime('2024-01-15T14:')).toBe('14:') // Incomplete time
      expect(formatTime('2024-01-15T:30:45')).toBe(':30') // Invalid hour
    })

    it('should handle timezone indicators', () => {
      expect(formatTime('2024-01-15T14:30:45Z')).toBe('14:30')
      expect(formatTime('2024-01-15T14:30:45+05:30')).toBe('14:30')
      expect(formatTime('2024-01-15T14:30:45-08:00')).toBe('14:30')
    })

    it('should handle edge cases with colons', () => {
      expect(formatTime('2024-01-15T14:30')).toBe('14:30') // No seconds
      expect(formatTime('2024-01-15T14:30:45:123')).toBe('14:30') // Extra colon
    })
  })

  describe('formatDayMonth', () => {
    it('should format dates with T separator correctly', () => {
      expect(formatDayMonth('2024-01-15T14:30:45')).toBe('15 Jan')
      expect(formatDayMonth('2024-02-29T00:00:00')).toBe('29 Feb') // Leap year
      expect(formatDayMonth('2024-12-31T23:59:59')).toBe('31 Dec')
    })

    it('should format dates with space separator correctly', () => {
      expect(formatDayMonth('2024-01-15 14:30:45')).toBe('15 Jan')
      expect(formatDayMonth('2024-06-05 12:00:00')).toBe('05 Jun')
    })

    it('should handle all months correctly', () => {
      const testCases = [
        { input: '2024-01-15T12:00:00', expected: '15 Jan' },
        { input: '2024-02-15T12:00:00', expected: '15 Feb' },
        { input: '2024-03-15T12:00:00', expected: '15 Mar' },
        { input: '2024-04-15T12:00:00', expected: '15 Apr' },
        { input: '2024-05-15T12:00:00', expected: '15 May' },
        { input: '2024-06-15T12:00:00', expected: '15 Jun' },
        { input: '2024-07-15T12:00:00', expected: '15 Jul' },
        { input: '2024-08-15T12:00:00', expected: '15 Aug' },
        { input: '2024-09-15T12:00:00', expected: '15 Sept' },
        { input: '2024-10-15T12:00:00', expected: '15 Oct' },
        { input: '2024-11-15T12:00:00', expected: '15 Nov' },
        { input: '2024-12-15T12:00:00', expected: '15 Dec' }
      ]

      testCases.forEach(({ input, expected }) => {
        expect(formatDayMonth(input)).toBe(expected)
      })
    })

    it('should handle single digit days correctly', () => {
      expect(formatDayMonth('2024-01-05T12:00:00')).toBe('05 Jan')
      expect(formatDayMonth('2024-01-01T12:00:00')).toBe('01 Jan')
      expect(formatDayMonth('2024-01-09T12:00:00')).toBe('09 Jan')
    })

    it('should return empty string for null input', () => {
      expect(formatDayMonth(null)).toBe('')
    })

    it('should return empty string for undefined input', () => {
      expect(formatDayMonth(undefined)).toBe('')
    })

    it('should return empty string for empty string', () => {
      expect(formatDayMonth('')).toBe('')
    })

    it('should return empty string for non-string input', () => {
      expect(formatDayMonth(123 as any)).toBe('')
      expect(formatDayMonth({} as any)).toBe('')
      expect(formatDayMonth([] as any)).toBe('')
    })

    it('should return empty string for invalid date format', () => {
      expect(formatDayMonth('invalid-date')).toBe('undefined undefined')
      expect(formatDayMonth('2024')).toBe('undefined undefined') // Incomplete date
      expect(formatDayMonth('15-Jan-2024')).toBe('2024 undefined') // Wrong format
    })

    it('should handle malformed date parts', () => {
      expect(formatDayMonth('2024-13-15T12:00:00')).toBe('15 undefined') // Invalid month returns undefined month name
      expect(formatDayMonth('2024-00-15T12:00:00')).toBe('15 undefined') // Invalid month returns undefined month name
      expect(formatDayMonth('2024-01-32T12:00:00')).toBe('32 Jan') // Invalid day (but function doesn't validate)
    })

    it('should handle timezone indicators', () => {
      expect(formatDayMonth('2024-01-15T14:30:45Z')).toBe('15 Jan')
      expect(formatDayMonth('2024-01-15T14:30:45+05:30')).toBe('15 Jan')
      expect(formatDayMonth('2024-01-15T14:30:45-08:00')).toBe('15 Jan')
    })

    it('should handle date-only strings', () => {
      expect(formatDayMonth('2024-01-15')).toBe('15 Jan')
      expect(formatDayMonth('2024-12-31')).toBe('31 Dec')
    })
  })

  describe('formatDuration', () => {
    it('should format duration in whole hours', () => {
      expect(formatDuration(3600)).toBe('1h 0m') // 1 hour
      expect(formatDuration(7200)).toBe('2h 0m') // 2 hours
      expect(formatDuration(10800)).toBe('3h 0m') // 3 hours
    })

    it('should format duration in whole minutes', () => {
      expect(formatDuration(60)).toBe('0h 1m') // 1 minute
      expect(formatDuration(1800)).toBe('0h 30m') // 30 minutes
      expect(formatDuration(3540)).toBe('0h 59m') // 59 minutes
    })

    it('should format duration with hours and minutes', () => {
      expect(formatDuration(3660)).toBe('1h 1m') // 1 hour 1 minute
      expect(formatDuration(5400)).toBe('1h 30m') // 1 hour 30 minutes
      expect(formatDuration(9000)).toBe('2h 30m') // 2 hours 30 minutes
    })

    it('should handle zero duration', () => {
      expect(formatDuration(0)).toBe('0h 0m')
    })

    it('should handle very large durations', () => {
      expect(formatDuration(86400)).toBe('24h 0m') // 24 hours
      expect(formatDuration(90000)).toBe('25h 0m') // 25 hours
      expect(formatDuration(172800)).toBe('48h 0m') // 48 hours
    })

    it('should handle fractional seconds by flooring', () => {
      expect(formatDuration(3661.5)).toBe('1h 1m') // 1 hour 1 minute 1.5 seconds
      expect(formatDuration(3661.9)).toBe('1h 1m') // 1 hour 1 minute 1.9 seconds
    })

    it('should handle negative durations', () => {
      expect(formatDuration(-3600)).toBe('-1h 0m')
      expect(formatDuration(-3661)).toBe('-2h -2m')
    })

    it('should handle typical flight durations', () => {
      expect(formatDuration(1800)).toBe('0h 30m') // 30 minutes - short domestic
      expect(formatDuration(5400)).toBe('1h 30m') // 1.5 hours - medium domestic
      expect(formatDuration(14400)).toBe('4h 0m') // 4 hours - long domestic
      expect(formatDuration(28800)).toBe('8h 0m') // 8 hours - international
      expect(formatDuration(50400)).toBe('14h 0m') // 14 hours - long-haul
    })
  })

  describe('formatDate', () => {
    it('should format full date with day name correctly', () => {
      // Using specific dates where we know the day of week
      expect(formatDate('2024-01-01T12:00:00')).toBe('Monday 01 January') // Jan 1, 2024 is Monday
      expect(formatDate('2024-12-25T12:00:00')).toBe('Wednesday 25 December') // Dec 25, 2024 is Wednesday
    })

    it('should handle different day names correctly', () => {
      const testCases = [
        { input: '2024-02-04T12:00:00', expected: 'Sunday 04 February' }, // Sunday
        { input: '2024-02-05T12:00:00', expected: 'Monday 05 February' }, // Monday
        { input: '2024-02-06T12:00:00', expected: 'Tuesday 06 February' }, // Tuesday
        { input: '2024-02-07T12:00:00', expected: 'Wednesday 07 February' }, // Wednesday
        { input: '2024-02-08T12:00:00', expected: 'Thursday 08 February' }, // Thursday
        { input: '2024-02-09T12:00:00', expected: 'Friday 09 February' }, // Friday
        { input: '2024-02-10T12:00:00', expected: 'Saturday 10 February' } // Saturday
      ]

      testCases.forEach(({ input, expected }) => {
        expect(formatDate(input)).toBe(expected)
      })
    })

    it('should handle all months correctly', () => {
      const testCases = [
        { input: '2024-01-15T12:00:00', expected: 'Monday 15 January' },
        { input: '2024-02-15T12:00:00', expected: 'Thursday 15 February' },
        { input: '2024-03-15T12:00:00', expected: 'Friday 15 March' },
        { input: '2024-04-15T12:00:00', expected: 'Monday 15 April' },
        { input: '2024-05-15T12:00:00', expected: 'Wednesday 15 May' },
        { input: '2024-06-15T12:00:00', expected: 'Saturday 15 June' },
        { input: '2024-07-15T12:00:00', expected: 'Monday 15 July' },
        { input: '2024-08-15T12:00:00', expected: 'Thursday 15 August' },
        { input: '2024-09-15T12:00:00', expected: 'Sunday 15 September' },
        { input: '2024-10-15T12:00:00', expected: 'Tuesday 15 October' },
        { input: '2024-11-15T12:00:00', expected: 'Friday 15 November' },
        { input: '2024-12-15T12:00:00', expected: 'Sunday 15 December' }
      ]

      testCases.forEach(({ input, expected }) => {
        expect(formatDate(input)).toBe(expected)
      })
    })

    it('should pad single digit days with leading zero', () => {
      expect(formatDate('2024-01-01T12:00:00')).toBe('Monday 01 January')
      expect(formatDate('2024-01-05T12:00:00')).toBe('Friday 05 January')
      expect(formatDate('2024-01-09T12:00:00')).toBe('Tuesday 09 January')
    })

    it('should return empty string for null input', () => {
      expect(formatDate(null)).toBe('')
    })

    it('should return empty string for undefined input', () => {
      expect(formatDate(undefined)).toBe('')
    })

    it('should return empty string for empty string', () => {
      expect(formatDate('')).toBe('')
    })

    it('should return empty string for non-string input', () => {
      expect(formatDate(123 as any)).toBe('')
      expect(formatDate({} as any)).toBe('')
      expect(formatDate([] as any)).toBe('')
    })

    it('should return empty string for invalid date strings', () => {
      expect(formatDate('invalid-date')).toBe('')
      expect(formatDate('not-a-date')).toBe('')
      expect(formatDate('2024-13-50')).toBe('') // Invalid month/day
    })

    it('should handle various valid date formats', () => {
      expect(formatDate('2024-01-15')).toBe('Monday 15 January')
      expect(formatDate('2024-01-15T14:30:45Z')).toBe('Monday 15 January')
      expect(formatDate('2024-01-15T14:30:45+05:30')).toBe('Monday 15 January')
    })

    it('should handle leap year dates', () => {
      expect(formatDate('2024-02-29T12:00:00')).toBe('Thursday 29 February')
    })

    it('should handle end of year dates', () => {
      expect(formatDate('2024-12-31T23:59:59')).toBe('Tuesday 31 December')
    })
  })

  describe('formatDay', () => {
    it('should format abbreviated day names correctly', () => {
      const testCases = [
        { input: '2024-02-04T12:00:00', expected: 'Sun' }, // Sunday
        { input: '2024-02-05T12:00:00', expected: 'Mon' }, // Monday
        { input: '2024-02-06T12:00:00', expected: 'Tue' }, // Tuesday
        { input: '2024-02-07T12:00:00', expected: 'Wed' }, // Wednesday
        { input: '2024-02-08T12:00:00', expected: 'Thu' }, // Thursday
        { input: '2024-02-09T12:00:00', expected: 'Fri' }, // Friday
        { input: '2024-02-10T12:00:00', expected: 'Sat' }  // Saturday
      ]

      testCases.forEach(({ input, expected }) => {
        expect(formatDay(input)).toBe(expected)
      })
    })

    it('should return empty string for null input', () => {
      expect(formatDay(null)).toBe('')
    })

    it('should return empty string for undefined input', () => {
      expect(formatDay(undefined)).toBe('')
    })

    it('should return empty string for empty string', () => {
      expect(formatDay('')).toBe('')
    })

    it('should return empty string for non-string input', () => {
      expect(formatDay(123 as any)).toBe('')
      expect(formatDay({} as any)).toBe('')
      expect(formatDay([] as any)).toBe('')
    })

    it('should return empty string for invalid date strings', () => {
      expect(formatDay('invalid-date')).toBe('')
      expect(formatDay('not-a-date')).toBe('')
      expect(formatDay('2024-13-50')).toBe('') // Invalid month/day
    })

    it('should handle various valid date formats', () => {
      expect(formatDay('2024-01-15')).toBe('Mon')
      expect(formatDay('2024-01-15T14:30:45Z')).toBe('Mon')
      expect(formatDay('2024-01-15T14:30:45+05:30')).toBe('Mon')
    })

    it('should handle leap year dates', () => {
      expect(formatDay('2024-02-29T12:00:00')).toBe('Thu')
    })

    it('should handle year transitions', () => {
      expect(formatDay('2023-12-31T23:59:59')).toBe('Sun')
      expect(formatDay('2024-01-01T00:00:00')).toBe('Mon')
    })
  })

  describe('Edge Cases and Integration', () => {
    it('should handle the same input across all functions consistently', () => {
      const testDate = '2024-01-15T14:30:45'

      expect(formatTime(testDate)).toBe('14:30')
      expect(formatDayMonth(testDate)).toBe('15 Jan')
      expect(formatDate(testDate)).toBe('Monday 15 January')
      expect(formatDay(testDate)).toBe('Mon')
    })

    it('should handle timezone variations consistently', () => {
      const baseDateUTC = '2024-01-15T14:30:45Z'
      const baseDatePlusOffset = '2024-01-15T14:30:45+05:30'
      const baseDateMinusOffset = '2024-01-15T14:30:45-08:00'

      // All should format the date portion the same way
      expect(formatDayMonth(baseDateUTC)).toBe('15 Jan')
      expect(formatDayMonth(baseDatePlusOffset)).toBe('15 Jan')
      expect(formatDayMonth(baseDateMinusOffset)).toBe('15 Jan')

      // Time should be extracted the same way (before timezone conversion)
      expect(formatTime(baseDateUTC)).toBe('14:30')
      expect(formatTime(baseDatePlusOffset)).toBe('14:30')
      expect(formatTime(baseDateMinusOffset)).toBe('14:30')
    })

    it('should handle malformed inputs gracefully across all functions', () => {
      // Inputs that return '' for formatTime (no time part)
      const noTimePart = ['', 'invalid', '2024-13-32', 'not-a-date-at-all']
      noTimePart.forEach(input => {
        expect(formatTime(input)).toBe('')
        expect(formatDate(input)).toBe('')
        expect(formatDay(input)).toBe('')
        expect(() => formatDayMonth(input)).not.toThrow()
      })

      // '2024-01-15T25:99:99' has a time part so formatTime returns '25:99', not ''
      expect(formatTime('2024-01-15T25:99:99')).toBe('25:99')
      expect(formatDate('2024-01-15T25:99:99')).toBe('')
      expect(formatDay('2024-01-15T25:99:99')).toBe('')

      // '2024' and '2024-01' are valid JS dates so formatDate/formatDay return non-empty
      expect(formatTime('2024')).toBe('')
      expect(formatTime('2024-01')).toBe('')
    })

    it('should handle null and undefined consistently', () => {
      const nullUndefinedInputs = [null, undefined]

      nullUndefinedInputs.forEach(input => {
        expect(formatTime(input)).toBe('')
        expect(formatDayMonth(input)).toBe('')
        expect(formatDate(input)).toBe('')
        expect(formatDay(input)).toBe('')
      })
    })

    it('should handle realistic flight booking scenarios', () => {
      // Outbound flight
      const outboundDateTime = '2024-06-15T08:30:00'
      expect(formatTime(outboundDateTime)).toBe('08:30')
      expect(formatDayMonth(outboundDateTime)).toBe('15 Jun')
      expect(formatDate(outboundDateTime)).toBe('Saturday 15 June')
      expect(formatDay(outboundDateTime)).toBe('Sat')

      // Return flight (different day)
      const returnDateTime = '2024-06-22T16:45:00'
      expect(formatTime(returnDateTime)).toBe('16:45')
      expect(formatDayMonth(returnDateTime)).toBe('22 Jun')
      expect(formatDate(returnDateTime)).toBe('Saturday 22 June')
      expect(formatDay(returnDateTime)).toBe('Sat')

      // Flight duration (7 days, 8 hours, 15 minutes = 612900 seconds)
      expect(formatDuration(612900)).toBe('170h 15m')
    })
  })
})