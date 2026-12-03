import {
  extractServiceCategory,
  resolveServiceStatus,
  getCurrencyDecimalPlaces,
} from '@/modules/prime-booking/components/order-confirmation/models/config/serviceCategories';

// ─── extractServiceCategory ──────────────────────────────────────────────────

describe('extractServiceCategory', () => {
  it('returns categoryType when directly provided on service', () => {
    const service = { categoryType: 'Baggage', description: 'Checked bag' };
    expect(extractServiceCategory(service)).toBe('Baggage');
  });

  it('extracts category from parameters array (code = category)', () => {
    const service = {
      description: 'Random service',
      parameters: [{ code: 'category', value: 'Meals' }],
    };
    expect(extractServiceCategory(service)).toBe('Meals');
  });

  it('extracts category from parameters array (code = categoryType)', () => {
    const service = {
      description: 'Random service',
      parameters: [{ code: 'categoryType', value: 'Internet' }],
    };
    expect(extractServiceCategory(service)).toBe('Internet');
  });

  it('uses keyword rule to categorise meals', () => {
    const service = { description: 'Chicken meal choice' };
    expect(extractServiceCategory(service)).toBe('Meals');
  });

  it('uses keyword rule to categorise baggage', () => {
    const service = { description: 'Checked baggage 20kg' };
    expect(extractServiceCategory(service)).toBe('Baggage');
  });

  it('uses keyword rule to categorise wifi/internet', () => {
    const service = { description: 'In-flight wifi access' };
    expect(extractServiceCategory(service)).toBe('Internet');
  });

  it('uses keyword rule to categorise seat upgrades', () => {
    const service = { description: 'Extra legroom seat' };
    expect(extractServiceCategory(service)).toBe('Seats');
  });

  it('uses keyword rule to categorise lounge access', () => {
    const service = { description: 'Priority boarding lounge' };
    expect(extractServiceCategory(service)).toBe('Lounge');
  });

  it('uses name field when description is missing', () => {
    const service = { name: 'Snack pack' };
    expect(extractServiceCategory(service)).toBe('Meals');
  });

  it('returns default category for unknown service', () => {
    const service = { description: 'Mystery extra service' };
    expect(extractServiceCategory(service)).toBe('Extras');
  });

  it('handles empty service object', () => {
    expect(extractServiceCategory({})).toBe('Extras');
  });

  it('handles null description gracefully', () => {
    const service = { description: null };
    expect(extractServiceCategory(service)).toBe('Extras');
  });

  it('ignores parameters without matching category code', () => {
    const service = {
      description: 'Baggage',
      parameters: [{ code: 'weight', value: '20kg' }],
    };
    expect(extractServiceCategory(service)).toBe('Baggage');
  });

  it('handles empty parameters array', () => {
    const service = { description: 'Meal', parameters: [] };
    expect(extractServiceCategory(service)).toBe('Meals');
  });
});

// ─── resolveServiceStatus ────────────────────────────────────────────────────

describe('resolveServiceStatus', () => {
  it('maps CONFIRMED status code', () => {
    expect(resolveServiceStatus('CONFIRMED')).toBe('Confirmed');
  });

  it('maps PENDING status code', () => {
    expect(resolveServiceStatus('PENDING')).toBe('Pending');
  });

  it('maps CANCELLED status code', () => {
    expect(resolveServiceStatus('CANCELLED')).toBe('Cancelled');
  });

  it('maps REFUNDED status code', () => {
    expect(resolveServiceStatus('REFUNDED')).toBe('Refunded');
  });

  it('maps KK status code', () => {
    expect(resolveServiceStatus('KK')).toBe('Confirmed');
  });

  it('maps HK status code', () => {
    expect(resolveServiceStatus('HK')).toBe('Holding Confirmed');
  });

  it('maps PROCESSING status code', () => {
    expect(resolveServiceStatus('PROCESSING')).toBe('Processing');
  });

  it('is case-insensitive for status codes', () => {
    expect(resolveServiceStatus('confirmed')).toBe('Confirmed');
    expect(resolveServiceStatus('kk')).toBe('Confirmed');
  });

  it('returns "Unknown" for empty status code', () => {
    expect(resolveServiceStatus('')).toBe('Unknown');
    expect(resolveServiceStatus(null as any)).toBe('Unknown');
    expect(resolveServiceStatus(undefined as any)).toBe('Unknown');
  });

  it('looks up bookingStatus dataList when config has no match', () => {
    const dataList = { bookingStatus: { 'XK': { name: 'Waitlisted' } } };
    expect(resolveServiceStatus('XK', dataList)).toBe('Waitlisted');
  });

  it('falls back to bookingStatus string value when no .name', () => {
    const dataList = { bookingStatus: { 'XX': 'Direct String' } };
    expect(resolveServiceStatus('XX', dataList)).toBe('Direct String');
  });

  it('looks up serviceStatus dataList as a fallback', () => {
    const dataList = { serviceStatus: { 'RQ': 'On Request' } };
    expect(resolveServiceStatus('RQ', dataList)).toBe('On Request');
  });

  it('returns formatted status code when no lookup succeeds', () => {
    expect(resolveServiceStatus('unknown_code')).toBe('Unknown_code');
  });
});

// ─── getCurrencyDecimalPlaces ─────────────────────────────────────────────────

describe('getCurrencyDecimalPlaces', () => {
  it('returns a number for any currency code', () => {
    const result = getCurrencyDecimalPlaces('EUR');
    expect(typeof result).toBe('number');
  });

  it('returns 2 for EUR', () => {
    expect(getCurrencyDecimalPlaces('EUR')).toBe(2);
  });

  it('returns 2 for USD', () => {
    expect(getCurrencyDecimalPlaces('USD')).toBe(2);
  });

  it('returns a number for JPY', () => {
    const result = getCurrencyDecimalPlaces('JPY');
    expect(typeof result).toBe('number');
  });

  it('returns a number for unknown currency', () => {
    const result = getCurrencyDecimalPlaces('XYZ');
    expect(typeof result).toBe('number');
  });
});
