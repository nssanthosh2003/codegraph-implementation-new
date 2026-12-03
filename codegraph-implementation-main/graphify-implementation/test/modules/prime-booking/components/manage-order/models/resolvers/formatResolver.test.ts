import {
  formatManageOrderDuration,
  formatManageOrderCityName,
  formatManageOrderPassengerTitle,
  formatManageOrderProperCase,
  formatManageOrderContactEmail,
  formatManageOrderPaymentDeadline,
  formatManageOrderLocationDisplay,
} from '@/modules/prime-booking/components/manage-order/models/resolvers/formatResolver';

describe('formatManageOrderDuration', () => {
  it('converts seconds to hours and minutes', () => {
    expect(formatManageOrderDuration(5400)).toBe('1h 30m');
  });

  it('handles exact hours', () => {
    expect(formatManageOrderDuration(7200)).toBe('2h 0m');
  });

  it('handles minutes only (less than 1 hour)', () => {
    expect(formatManageOrderDuration(1800)).toBe('0h 30m');
  });

  it('returns empty string for 0', () => {
    expect(formatManageOrderDuration(0)).toBe('');
  });

  it('returns empty string for falsy value', () => {
    expect(formatManageOrderDuration(null as any)).toBe('');
  });

  it('handles large durations', () => {
    expect(formatManageOrderDuration(36000)).toBe('10h 0m');
  });
});

describe('formatManageOrderCityName', () => {
  it('capitalizes first letter of each word', () => {
    expect(formatManageOrderCityName('new york')).toBe('New York');
  });

  it('handles all-uppercase input', () => {
    expect(formatManageOrderCityName('HELSINKI')).toBe('Helsinki');
  });

  it('handles already proper-cased input', () => {
    expect(formatManageOrderCityName('London')).toBe('London');
  });

  it('returns empty string for empty input', () => {
    expect(formatManageOrderCityName('')).toBe('');
  });

  it('returns empty string for falsy input', () => {
    expect(formatManageOrderCityName(null as any)).toBe('');
  });

  it('handles multi-word city names', () => {
    expect(formatManageOrderCityName('los angeles')).toBe('Los Angeles');
  });
});

describe('formatManageOrderPassengerTitle', () => {
  it('maps MR to Mr.', () => {
    expect(formatManageOrderPassengerTitle('MR')).toBe('Mr.');
  });

  it('maps MRS to Mrs.', () => {
    expect(formatManageOrderPassengerTitle('MRS')).toBe('Mrs.');
  });

  it('maps MS to Ms.', () => {
    expect(formatManageOrderPassengerTitle('MS')).toBe('Ms.');
  });

  it('maps MISS to Miss', () => {
    expect(formatManageOrderPassengerTitle('MISS')).toBe('Miss');
  });

  it('maps DR to Dr.', () => {
    expect(formatManageOrderPassengerTitle('DR')).toBe('Dr.');
  });

  it('maps PROF to Prof.', () => {
    expect(formatManageOrderPassengerTitle('PROF')).toBe('Prof.');
  });

  it('returns the original title for unknown codes', () => {
    expect(formatManageOrderPassengerTitle('UNKNOWN')).toBe('UNKNOWN');
  });

  it('returns empty string for empty input', () => {
    expect(formatManageOrderPassengerTitle('')).toBe('');
  });

  it('is case-insensitive', () => {
    expect(formatManageOrderPassengerTitle('mr')).toBe('Mr.');
  });
});

describe('formatManageOrderProperCase', () => {
  it('capitalizes first letter of each word', () => {
    expect(formatManageOrderProperCase('hello world')).toBe('Hello World');
  });

  it('handles all-caps input', () => {
    expect(formatManageOrderProperCase('EXTRA BAGGAGE')).toBe('Extra Baggage');
  });

  it('returns empty string for empty input', () => {
    expect(formatManageOrderProperCase('')).toBe('');
  });

  it('returns empty string for falsy input', () => {
    expect(formatManageOrderProperCase(null as any)).toBe('');
  });

  it('handles single word', () => {
    expect(formatManageOrderProperCase('meal')).toBe('Meal');
  });
});

describe('formatManageOrderContactEmail', () => {
  it('lowercases the email', () => {
    expect(formatManageOrderContactEmail('USER@EXAMPLE.COM')).toBe('user@example.com');
  });

  it('leaves already lowercase email unchanged', () => {
    expect(formatManageOrderContactEmail('user@example.com')).toBe('user@example.com');
  });

  it('returns empty string for falsy input', () => {
    expect(formatManageOrderContactEmail('')).toBe('');
    expect(formatManageOrderContactEmail(null as any)).toBe('');
  });
});

describe('formatManageOrderPaymentDeadline', () => {
  it('formats a valid ISO date string', () => {
    const result = formatManageOrderPaymentDeadline('2026-06-15T10:00:00Z');
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });

  it('returns empty string for null', () => {
    expect(formatManageOrderPaymentDeadline(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(formatManageOrderPaymentDeadline(undefined)).toBe('');
  });

  it('returns empty string for empty string', () => {
    expect(formatManageOrderPaymentDeadline('')).toBe('');
  });

  it('returns empty string for an invalid date string', () => {
    expect(formatManageOrderPaymentDeadline('not-a-date')).toBe('');
  });
});

describe('formatManageOrderLocationDisplay', () => {
  it('formats location without terminal', () => {
    expect(formatManageOrderLocationDisplay('Helsinki Airport', 'Finland')).toBe('Helsinki Airport, Finland');
  });

  it('formats location with terminal', () => {
    expect(formatManageOrderLocationDisplay('Heathrow', 'UK', 2)).toBe('Heathrow, UK, T2');
  });

  it('filters out empty parts', () => {
    expect(formatManageOrderLocationDisplay('', 'Finland')).toBe('Finland');
    expect(formatManageOrderLocationDisplay('Airport', '')).toBe('Airport');
  });

  it('returns empty string when both are empty and no terminal', () => {
    expect(formatManageOrderLocationDisplay('', '')).toBe('');
  });

  it('does not append terminal for terminal value 0 (falsy)', () => {
    expect(formatManageOrderLocationDisplay('Airport', 'Country', 0)).toBe('Airport, Country');
  });
});
