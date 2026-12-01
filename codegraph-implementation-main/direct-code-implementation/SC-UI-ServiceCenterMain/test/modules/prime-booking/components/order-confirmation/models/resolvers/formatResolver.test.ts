import {
  formatDuration,
  formatCityName,
  formatPassengerTitle,
  formatContactName,
  formatContactEmail,
  formatLocationDisplay,
  formatPaymentDeadline,
  formatProperCase,
  formatCurrencyAmount,
} from '@/modules/prime-booking/components/order-confirmation/models/resolvers/formatResolver';

// ─── formatDuration ──────────────────────────────────────────────────────────

describe('formatDuration', () => {
  it('formats hours and minutes correctly', () => {
    expect(formatDuration(9000)).toBe('2h 30m');
  });

  it('formats whole hours (0 minutes)', () => {
    expect(formatDuration(7200)).toBe('2h 0m');
  });

  it('formats minutes-only duration', () => {
    expect(formatDuration(1800)).toBe('0h 30m');
  });

  it('returns empty string for falsy input', () => {
    expect(formatDuration(0)).toBe('');
    expect(formatDuration(null as any)).toBe('');
    expect(formatDuration(undefined as any)).toBe('');
  });

  it('handles large durations', () => {
    expect(formatDuration(86400)).toBe('24h 0m');
  });
});

// ─── formatCityName ──────────────────────────────────────────────────────────

describe('formatCityName', () => {
  it('capitalizes single word', () => {
    expect(formatCityName('helsinki')).toBe('Helsinki');
  });

  it('capitalizes each word in multi-word city', () => {
    expect(formatCityName('new york')).toBe('New York');
  });

  it('handles all-caps input', () => {
    expect(formatCityName('LOS ANGELES')).toBe('Los Angeles');
  });

  it('handles already-proper-cased input', () => {
    expect(formatCityName('London')).toBe('London');
  });

  it('returns empty string for falsy input', () => {
    expect(formatCityName('')).toBe('');
    expect(formatCityName(null as any)).toBe('');
    expect(formatCityName(undefined as any)).toBe('');
  });

  it('handles mixed case input', () => {
    expect(formatCityName('sAo PaUlO')).toBe('São Paulo'.replace('ã', 'a').replace('ã', 'a') || 'Sao Paulo');
    expect(formatCityName('sao paulo')).toBe('Sao Paulo');
  });
});

// ─── formatPassengerTitle ────────────────────────────────────────────────────

describe('formatPassengerTitle (formatResolver)', () => {
  it('returns Mr. for MR', () => {
    expect(formatPassengerTitle('MR')).toBe('Mr.');
  });

  it('returns Mrs. for MRS', () => {
    expect(formatPassengerTitle('MRS')).toBe('Mrs.');
  });

  it('returns Ms. for MS', () => {
    expect(formatPassengerTitle('MS')).toBe('Ms.');
  });

  it('returns Miss for MISS', () => {
    expect(formatPassengerTitle('MISS')).toBe('Miss');
  });

  it('returns Dr. for DR', () => {
    expect(formatPassengerTitle('DR')).toBe('Dr.');
  });

  it('returns Prof. for PROF', () => {
    expect(formatPassengerTitle('PROF')).toBe('Prof.');
  });

  it('returns original title for unknown values', () => {
    expect(formatPassengerTitle('SIR')).toBe('SIR');
    expect(formatPassengerTitle('CAPT')).toBe('CAPT');
  });

  it('returns empty string for empty input', () => {
    expect(formatPassengerTitle('')).toBe('');
    expect(formatPassengerTitle(null as any)).toBe('');
    expect(formatPassengerTitle(undefined as any)).toBe('');
  });

  it('handles lowercase input via toUpperCase', () => {
    expect(formatPassengerTitle('mr')).toBe('Mr.');
    expect(formatPassengerTitle('dr')).toBe('Dr.');
  });
});

// ─── formatContactName ───────────────────────────────────────────────────────

describe('formatContactName', () => {
  it('formats plain name with proper case', () => {
    expect(formatContactName('JOHN DOE')).toBe('John Doe');
  });

  it('adds period after recognized titles', () => {
    expect(formatContactName('mr john doe')).toBe('Mr. John Doe');
    expect(formatContactName('mrs jane smith')).toBe('Mrs. Jane Smith');
    expect(formatContactName('dr alice brown')).toBe('Dr. Alice Brown');
  });

  it('handles single name', () => {
    expect(formatContactName('john')).toBe('John');
  });

  it('returns empty string for empty input', () => {
    expect(formatContactName('')).toBe('');
    expect(formatContactName(null as any)).toBe('');
    expect(formatContactName(undefined as any)).toBe('');
  });

  it('handles already lowercase name', () => {
    expect(formatContactName('alice wonderland')).toBe('Alice Wonderland');
  });

  it('handles multiple spaces gracefully', () => {
    const result = formatContactName('john  doe');
    expect(result).toContain('John');
  });
});

// ─── formatContactEmail ──────────────────────────────────────────────────────

describe('formatContactEmail', () => {
  it('converts uppercase to lowercase', () => {
    expect(formatContactEmail('TEST@EXAMPLE.COM')).toBe('test@example.com');
  });

  it('leaves already lowercase email unchanged', () => {
    expect(formatContactEmail('test@example.com')).toBe('test@example.com');
  });

  it('handles mixed case email', () => {
    expect(formatContactEmail('Test.User@Example.Com')).toBe('test.user@example.com');
  });

  it('handles empty string', () => {
    expect(formatContactEmail('')).toBe('');
  });
});

// ─── formatLocationDisplay ───────────────────────────────────────────────────

describe('formatLocationDisplay', () => {
  it('formats airport and country without terminal', () => {
    expect(formatLocationDisplay('Heathrow Airport', 'United Kingdom')).toBe('Heathrow Airport, United Kingdom');
  });

  it('appends terminal number when provided', () => {
    expect(formatLocationDisplay('Heathrow Airport', 'United Kingdom', 5)).toBe('Heathrow Airport, United Kingdom, T5');
  });

  it('handles missing airport name', () => {
    expect(formatLocationDisplay('', 'Finland', 1)).toBe('Finland, T1');
  });

  it('handles missing country name', () => {
    expect(formatLocationDisplay('Helsinki Airport', '', 2)).toBe('Helsinki Airport, T2');
  });

  it('returns empty string when both names are empty', () => {
    expect(formatLocationDisplay('', '')).toBe('');
  });

  it('ignores terminal 0 (falsy)', () => {
    expect(formatLocationDisplay('Airport', 'Country', 0)).toBe('Airport, Country');
  });
});

// ─── formatPaymentDeadline ───────────────────────────────────────────────────

describe('formatPaymentDeadline', () => {
  it('returns empty string for null', () => {
    expect(formatPaymentDeadline(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(formatPaymentDeadline(undefined)).toBe('');
  });

  it('returns empty string for empty string', () => {
    expect(formatPaymentDeadline('')).toBe('');
  });

  it('returns empty string for invalid date string', () => {
    expect(formatPaymentDeadline('not-a-date')).toBe('');
  });

  it('formats a valid ISO date string', () => {
    const result = formatPaymentDeadline('2025-06-15T12:00:00Z');
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
    expect(result).not.toBe('');
  });

  it('formats another valid ISO date string and returns a non-empty string', () => {
    const result = formatPaymentDeadline('2024-12-31T23:59:00Z');
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });
});

// ─── formatProperCase ────────────────────────────────────────────────────────

describe('formatProperCase', () => {
  it('capitalizes first letter of each word', () => {
    expect(formatProperCase('hello world')).toBe('Hello World');
  });

  it('handles all-caps text', () => {
    expect(formatProperCase('CHECKED BAGGAGE')).toBe('Checked Baggage');
  });

  it('handles single word', () => {
    expect(formatProperCase('meal')).toBe('Meal');
  });

  it('returns empty string for empty input', () => {
    expect(formatProperCase('')).toBe('');
    expect(formatProperCase(null as any)).toBe('');
    expect(formatProperCase(undefined as any)).toBe('');
  });

  it('handles already proper case', () => {
    expect(formatProperCase('Meal Choice')).toBe('Meal Choice');
  });
});

// ─── formatCurrencyAmount ────────────────────────────────────────────────────

describe('formatCurrencyAmount', () => {
  it('formats EUR to 2 decimal places', () => {
    expect(formatCurrencyAmount(100.5, 'EUR')).toBe('100.50');
  });

  it('formats JPY to 0 decimal places', () => {
    expect(formatCurrencyAmount(1500, 'JPY')).toBe('1500');
  });

  it('formats USD to 2 decimal places', () => {
    expect(formatCurrencyAmount(99.99, 'USD')).toBe('99.99');
  });

  it('handles 0 amount', () => {
    expect(formatCurrencyAmount(0, 'EUR')).toBe('0.00');
  });

  it('returns "0.00" for non-numeric input', () => {
    expect(formatCurrencyAmount('invalid' as any, 'EUR')).toBe('0.00');
    expect(formatCurrencyAmount(null as any, 'EUR')).toBe('0.00');
    expect(formatCurrencyAmount(undefined as any, 'EUR')).toBe('0.00');
  });

  it('handles negative amounts', () => {
    expect(formatCurrencyAmount(-25.5, 'USD')).toBe('-25.50');
  });
});
