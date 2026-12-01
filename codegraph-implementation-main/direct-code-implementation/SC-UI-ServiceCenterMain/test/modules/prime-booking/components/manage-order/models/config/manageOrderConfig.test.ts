import {
  MANAGE_ORDER_SERVICE_CATEGORY_CONFIG,
  MANAGE_ORDER_STATUS_CODE_CONFIG,
  MANAGE_ORDER_PASSENGER_TITLE_CONFIG,
  extractManageOrderServiceCategory,
  resolveManageOrderServiceStatus,
} from '@/modules/prime-booking/components/manage-order/models/config/manageOrderConfig';

describe('MANAGE_ORDER_SERVICE_CATEGORY_CONFIG', () => {
  it('has a rules array', () => {
    expect(Array.isArray(MANAGE_ORDER_SERVICE_CATEGORY_CONFIG.rules)).toBe(true);
    expect(MANAGE_ORDER_SERVICE_CATEGORY_CONFIG.rules.length).toBeGreaterThan(0);
  });

  it('has a defaultCategory', () => {
    expect(MANAGE_ORDER_SERVICE_CATEGORY_CONFIG.defaultCategory).toBe('Extras');
  });
});

describe('MANAGE_ORDER_STATUS_CODE_CONFIG', () => {
  it('maps CONFIRMED to Confirmed', () => {
    expect(MANAGE_ORDER_STATUS_CODE_CONFIG['CONFIRMED']).toBe('Confirmed');
  });

  it('maps KK to Confirmed', () => {
    expect(MANAGE_ORDER_STATUS_CODE_CONFIG['KK']).toBe('Confirmed');
  });

  it('maps HK to Holding Confirmed', () => {
    expect(MANAGE_ORDER_STATUS_CODE_CONFIG['HK']).toBe('Holding Confirmed');
  });

  it('maps CANCELLED to Cancelled', () => {
    expect(MANAGE_ORDER_STATUS_CODE_CONFIG['CANCELLED']).toBe('Cancelled');
  });
});

describe('MANAGE_ORDER_PASSENGER_TITLE_CONFIG', () => {
  it('maps MR to Mr.', () => {
    expect(MANAGE_ORDER_PASSENGER_TITLE_CONFIG['MR']).toBe('Mr.');
  });

  it('maps MRS to Mrs.', () => {
    expect(MANAGE_ORDER_PASSENGER_TITLE_CONFIG['MRS']).toBe('Mrs.');
  });
});

describe('extractManageOrderServiceCategory', () => {
  it('uses categoryType if present on service', () => {
    expect(extractManageOrderServiceCategory({ categoryType: 'Baggage' })).toBe('Baggage');
  });

  it('uses parameters array to find category', () => {
    const service = {
      parameters: [{ code: 'categoryType', value: 'WiFi' }],
      description: ''
    };
    expect(extractManageOrderServiceCategory(service)).toBe('WiFi');
  });

  it('uses parameters with code "category"', () => {
    const service = {
      parameters: [{ code: 'category', value: 'Meals' }],
    };
    expect(extractManageOrderServiceCategory(service)).toBe('Meals');
  });

  it('matches "meal" keyword in description to Meals', () => {
    expect(extractManageOrderServiceCategory({ description: 'vegetarian meal' })).toBe('Meals');
  });

  it('matches "wifi" keyword to Internet', () => {
    expect(extractManageOrderServiceCategory({ description: 'in-flight wifi service' })).toBe('Internet');
  });

  it('matches "baggage" keyword to Baggage', () => {
    expect(extractManageOrderServiceCategory({ name: 'extra baggage 20kg' })).toBe('Baggage');
  });

  it('matches "lounge" keyword to Lounge', () => {
    expect(extractManageOrderServiceCategory({ description: 'airport lounge access' })).toBe('Lounge');
  });

  it('returns defaultCategory Extras for unrecognized service', () => {
    expect(extractManageOrderServiceCategory({ description: 'some unknown service' })).toBe('Extras');
  });

  it('returns defaultCategory for service with no name or description', () => {
    expect(extractManageOrderServiceCategory({})).toBe('Extras');
  });
});

describe('resolveManageOrderServiceStatus', () => {
  it('returns mapped status for known code', () => {
    expect(resolveManageOrderServiceStatus('CONFIRMED')).toBe('Confirmed');
  });

  it('is case-insensitive for config lookup', () => {
    expect(resolveManageOrderServiceStatus('confirmed')).toBe('Confirmed');
  });

  it('returns status from dataList bookingStatus if not in config', () => {
    const dataList = { bookingStatus: { NK: { name: 'No-show Cancelled' } } };
    expect(resolveManageOrderServiceStatus('NK', dataList)).toBe('No-show Cancelled');
  });

  it('returns string value from dataList bookingStatus if it is a string', () => {
    const dataList = { bookingStatus: { NK: 'No-show' } };
    // When bookingStatus value is a plain string, it is returned directly
    expect(resolveManageOrderServiceStatus('NK', dataList)).toBe('No-show');
  });

  it('capitalizes unknown status code', () => {
    expect(resolveManageOrderServiceStatus('UNKNOWN_CODE')).toBe('Unknown_code');
  });

  it('returns "Unknown" for empty statusCode', () => {
    expect(resolveManageOrderServiceStatus('')).toBe('Unknown');
  });
});
