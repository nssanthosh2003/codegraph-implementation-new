import { 
  capitalizeOperatorName, 
  capitalizeModelValue, 
  capitalizeCabinName 
} from '@/modules/prime-booking/components/flights/utils/stringFormatters';

describe('stringFormatters', () => {
  describe('capitalizeOperatorName', () => {
    it('should capitalize operator name correctly', () => {
      expect(capitalizeOperatorName('air india')).toBe('Air India');
      expect(capitalizeOperatorName('FINNAIR')).toBe('Finnair');
      expect(capitalizeOperatorName('british airways')).toBe('British Airways');
    });

    it('should handle single word names', () => {
      expect(capitalizeOperatorName('lufthansa')).toBe('Lufthansa');
      expect(capitalizeOperatorName('EMIRATES')).toBe('Emirates');
    });

    it('should handle empty or invalid input', () => {
      expect(capitalizeOperatorName('')).toBe('');
      expect(capitalizeOperatorName(null as any)).toBe('');
      expect(capitalizeOperatorName(undefined as any)).toBe('');
    });

    it('should handle names with extra spaces', () => {
      expect(capitalizeOperatorName('  air  india  ')).toBe('Air  India');
      expect(capitalizeOperatorName('   lufthansa   ')).toBe('Lufthansa');
    });

    it('should handle mixed case input', () => {
      expect(capitalizeOperatorName('AiR iNdIa')).toBe('Air India');
      expect(capitalizeOperatorName('BrItIsH aIrWaYs')).toBe('British Airways');
    });
  });

  describe('capitalizeModelValue', () => {
    it('should capitalize first letter of single words', () => {
      expect(capitalizeModelValue('economy')).toBe('Economy');
      expect(capitalizeModelValue('business')).toBe('Business');
      expect(capitalizeModelValue('first')).toBe('First');
    });

    it('should handle space-separated words', () => {
      expect(capitalizeModelValue('premium economy')).toBe('Premium Economy');
      expect(capitalizeModelValue('first class')).toBe('First Class');
    });

    it('should preserve camelCase for special values', () => {
      expect(capitalizeModelValue('ecopremium')).toBe('ecoPremium');
      expect(capitalizeModelValue('ecoPremium')).toBe('ecoPremium');
    });

    it('should handle empty or invalid input', () => {
      expect(capitalizeModelValue('')).toBe('');
      expect(capitalizeModelValue(null as any)).toBe('');
      expect(capitalizeModelValue(undefined as any)).toBe('');
    });

    it('should trim whitespace', () => {
      expect(capitalizeModelValue('  economy  ')).toBe('Economy');
      expect(capitalizeModelValue('  premium economy  ')).toBe('Premium Economy');
    });
  });

  describe('capitalizeCabinName', () => {
    it('should handle standard cabin names', () => {
      expect(capitalizeCabinName('economy')).toBe('Economy');
      expect(capitalizeCabinName('business')).toBe('Business');
      expect(capitalizeCabinName('first')).toBe('First Class');
    });

    it('should handle special cases', () => {
      expect(capitalizeCabinName('firstclass')).toBe('First Class');
      expect(capitalizeCabinName('first_class')).toBe('First Class');
      expect(capitalizeCabinName('premium_economy')).toBe('Premium Economy');
      expect(capitalizeCabinName('premiumeconomy')).toBe('Premium Economy');
    });

    it('should handle abbreviations', () => {
      expect(capitalizeCabinName('eco')).toBe('Economy');
      expect(capitalizeCabinName('bus')).toBe('Business');
      expect(capitalizeCabinName('fc')).toBe('First Class');
    });

    it('should handle case insensitivity', () => {
      expect(capitalizeCabinName('ECONOMY')).toBe('Economy');
      expect(capitalizeCabinName('BuSiNeSs')).toBe('Business');
      expect(capitalizeCabinName('FIRST')).toBe('First Class');
    });

    it('should handle empty or invalid input', () => {
      expect(capitalizeCabinName('')).toBe('');
      expect(capitalizeCabinName(null as any)).toBe('');
      expect(capitalizeCabinName(undefined as any)).toBe('');
    });

    it('should handle names with separators', () => {
      expect(capitalizeCabinName('premium-economy')).toBe('Premium Economy');
      expect(capitalizeCabinName('first class')).toBe('First Class');
    });

    it('should handle unknown cabin names', () => {
      expect(capitalizeCabinName('super deluxe')).toBe('Super Deluxe');
      expect(capitalizeCabinName('custom_cabin')).toBe('Custom Cabin');
    });
  });
});
