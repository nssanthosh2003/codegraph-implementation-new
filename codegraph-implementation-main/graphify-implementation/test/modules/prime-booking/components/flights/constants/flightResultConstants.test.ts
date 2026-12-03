import { FLIGHT_CONSTANTS } from '@/modules/prime-booking/components/flights/constants/flightResultConstants';

describe('FLIGHT_CONSTANTS', () => {
  it('should export FLIGHT_CONSTANTS object', () => {
    expect(FLIGHT_CONSTANTS).toBeDefined();
    expect(typeof FLIGHT_CONSTANTS).toBe('object');
  });

  describe('PASSENGER_TYPE_LABELS', () => {
    it('should have ADT mapped to Adult', () => {
      expect(FLIGHT_CONSTANTS.PASSENGER_TYPE_LABELS.ADT).toBe('Adult');
    });

    it('should have CHD mapped to Child', () => {
      expect(FLIGHT_CONSTANTS.PASSENGER_TYPE_LABELS.CHD).toBe('Child');
    });

    it('should have INF mapped to Infant', () => {
      expect(FLIGHT_CONSTANTS.PASSENGER_TYPE_LABELS.INF).toBe('Infant');
    });

    it('should have YTH mapped to Youth', () => {
      expect(FLIGHT_CONSTANTS.PASSENGER_TYPE_LABELS.YTH).toBe('Youth');
    });

    it('should have SRC mapped to Senior', () => {
      expect(FLIGHT_CONSTANTS.PASSENGER_TYPE_LABELS.SRC).toBe('Senior Ctizen');
    });
  });

  describe('Table Configuration', () => {
    it('should have COLUMN_WIDTH as 237px', () => {
      expect(FLIGHT_CONSTANTS.COLUMN_WIDTH).toBe('237px');
    });

    it('should have VISIBLE_COLUMNS as 2', () => {
      expect(FLIGHT_CONSTANTS.VISIBLE_COLUMNS).toBe(2);
    });

    it('should have TOTAL_COLUMNS as 4', () => {
      expect(FLIGHT_CONSTANTS.TOTAL_COLUMNS).toBe(4);
    });

    it('should have LEFT_COLUMN_WIDTH as 400px', () => {
      expect(FLIGHT_CONSTANTS.LEFT_COLUMN_WIDTH).toBe('400px');
    });
  });

  describe('BUTTON_NAMES', () => {
    it('should have SERVICES button name', () => {
      expect(FLIGHT_CONSTANTS.BUTTON_NAMES.SERVICES).toBe('Services');
    });

    it('should have TERMS_CONDITIONS button name', () => {
      expect(FLIGHT_CONSTANTS.BUTTON_NAMES.TERMS_CONDITIONS).toBe('Terms & Conditions');
    });
  });

  describe('PRICES', () => {
    it('should have ECONOMY price', () => {
      expect(FLIGHT_CONSTANTS.PRICES.ECONOMY).toBe(15000);
    });

    it('should have PREMIUM_ECONOMY price', () => {
      expect(FLIGHT_CONSTANTS.PRICES.PREMIUM_ECONOMY).toBe(25000);
    });

    it('should have BUSINESS price', () => {
      expect(FLIGHT_CONSTANTS.PRICES.BUSINESS).toBe(45000);
    });
  });

  describe('CURRENCY', () => {
    it('should have INR currency code', () => {
      expect(FLIGHT_CONSTANTS.CURRENCY.CODE).toBe('INR');
    });

    it('should have ₹ currency symbol', () => {
      expect(FLIGHT_CONSTANTS.CURRENCY.SYMBOL).toBe('₹');
    });
  });

  describe('CLASS_TYPES', () => {
    it('should have Economy Class type', () => {
      expect(FLIGHT_CONSTANTS.CLASS_TYPES.ECONOMY).toBe('Economy Class');
    });

    it('should have Premium Economy class type', () => {
      expect(FLIGHT_CONSTANTS.CLASS_TYPES.PREMIUM_ECONOMY).toBe('Premium Economy');
    });

    it('should have Business Class type', () => {
      expect(FLIGHT_CONSTANTS.CLASS_TYPES.BUSINESS).toBe('Business Class');
    });
  });

  describe('FEATURES', () => {
    it('should have Economy features array', () => {
      expect(Array.isArray(FLIGHT_CONSTANTS.FEATURES.ECONOMY)).toBe(true);
      expect(FLIGHT_CONSTANTS.FEATURES.ECONOMY.length).toBeGreaterThan(0);
    });

    it('should have Premium Economy features array', () => {
      expect(Array.isArray(FLIGHT_CONSTANTS.FEATURES.PREMIUM_ECONOMY)).toBe(true);
      expect(FLIGHT_CONSTANTS.FEATURES.PREMIUM_ECONOMY.length).toBeGreaterThan(0);
    });

    it('should have Business features array', () => {
      expect(Array.isArray(FLIGHT_CONSTANTS.FEATURES.BUSINESS)).toBe(true);
      expect(FLIGHT_CONSTANTS.FEATURES.BUSINESS.length).toBeGreaterThan(0);
    });

    it('Business features should include lounge access', () => {
      const hasLounge = FLIGHT_CONSTANTS.FEATURES.BUSINESS.some(f =>
        f.toLowerCase().includes('lounge')
      );
      expect(hasLounge).toBe(true);
    });
  });

  describe('FILTER_DEFAULTS', () => {
    it('should have CABIN filter default', () => {
      expect(FLIGHT_CONSTANTS.FILTER_DEFAULTS.CABIN).toEqual({ label: 'All Cabin', value: '' });
    });

    it('should have STOP filter default', () => {
      expect(FLIGHT_CONSTANTS.FILTER_DEFAULTS.STOP).toEqual({ label: 'All Stops', value: '' });
    });

    it('should have PRICE filter default', () => {
      expect(FLIGHT_CONSTANTS.FILTER_DEFAULTS.PRICE).toEqual({ label: 'All Price', value: '' });
    });

    it('should have TIME_WINDOW filter default', () => {
      expect(FLIGHT_CONSTANTS.FILTER_DEFAULTS.TIME_WINDOW).toEqual({ label: 'All Times', value: '' });
    });

    it('should have DURATION filter default', () => {
      expect(FLIGHT_CONSTANTS.FILTER_DEFAULTS.DURATION).toEqual({ label: 'All Durations', value: '' });
    });

    it('should have FARE_FAMILY filter default', () => {
      expect(FLIGHT_CONSTANTS.FILTER_DEFAULTS.FARE_FAMILY).toEqual({ label: 'All Fare', value: '' });
    });
  });

  describe('COLORS', () => {
    it('should have DIVIDER_LINE color', () => {
      expect(FLIGHT_CONSTANTS.COLORS.DIVIDER_LINE).toBe('#CCCCCC');
    });

    it('should have HEADER_BACKGROUND color', () => {
      expect(FLIGHT_CONSTANTS.COLORS.HEADER_BACKGROUND).toBe('#E5E5E5');
    });
  });

  describe('BUTTON_TEXT', () => {
    it('should have CONTINUE button text', () => {
      expect(FLIGHT_CONSTANTS.BUTTON_TEXT.CONTINUE).toBe('Continue');
    });
  });

  describe('PRICE_DATA', () => {
    it('should have PRICE_DATA array with 4 items', () => {
      expect(Array.isArray(FLIGHT_CONSTANTS.PRICE_DATA)).toBe(true);
      expect(FLIGHT_CONSTANTS.PRICE_DATA).toHaveLength(4);
    });
  });
});
