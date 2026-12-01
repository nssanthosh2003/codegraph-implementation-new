import {
  validateDepartureLocationRealTime,
  validateArrivalLocationRealTime,
  validateDepartureLocation,
  validateArrivalLocation,
  validateDifferentLocations,
  validateFlightSearchForm,
  isFlightSearchFormValid,
  getFieldError,
  hasLocationError,
  ValidationError
} from '@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-validation';
import { Country } from '@/shared/services/searchPanel/SearchPanelService';
import { FlightSearchFormData } from '@/modules/prime-booking/components/flights/components/flight-search/models/flight-search.model';

describe('Flight Search Validation', () => {
  const mockCountries: Country[] = [
    {
      countrycode: 'US',
      countryname: 'United States',
      cities: [
        {
          citycode: 'NYC',
          cityname: 'New York',
          airports: [
            {
              airportcode: 'JFK',
              airportname: 'John F Kennedy International'
            },
            {
              airportcode: 'LGA',
              airportname: 'LaGuardia Airport'
            }
          ]
        },
        {
          citycode: 'LAX',
          cityname: 'Los Angeles',
          airports: [
            {
              airportcode: 'LAX',
              airportname: 'Los Angeles International'
            }
          ]
        }
      ]
    },
    {
      countrycode: 'GB',
      countryname: 'United Kingdom',
      cities: [
        {
          citycode: 'LON',
          cityname: 'London',
          airports: [
            {
              airportcode: 'LHR',
              airportname: 'Heathrow Airport'
            },
            {
              airportcode: 'LGW',
              airportname: 'Gatwick Airport'
            }
          ]
        }
      ]
    }
  ];

  describe('validateDepartureLocationRealTime', () => {
    it('should return no errors for valid airport code', () => {
      const errors = validateDepartureLocationRealTime('JFK', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return no errors for valid city code', () => {
      const errors = validateDepartureLocationRealTime('NYC', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return error for input less than 3 characters', () => {
      const errors = validateDepartureLocationRealTime('JF', mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('from');
      expect(errors[0].message).toContain('at least 3 characters');
    });

    it('should return error for invalid location code', () => {
      const errors = validateDepartureLocationRealTime('XYZ', mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('from');
      expect(errors[0].message).toContain('No results found');
    });

    it('should return no errors for empty input', () => {
      const errors = validateDepartureLocationRealTime('', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should handle case insensitive airport codes', () => {
      const errors = validateDepartureLocationRealTime('jfk', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return no errors when countries data is empty', () => {
      const errors = validateDepartureLocationRealTime('JFK', []);
      expect(errors).toHaveLength(0);
    });

    it('should handle whitespace in input', () => {
      const errors = validateDepartureLocationRealTime('  JFK  ', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should handle airport code in parentheses format', () => {
      const errors = validateDepartureLocationRealTime('New York (JFK)', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return error for airport code not in API data', () => {
      const errors = validateDepartureLocationRealTime('DXB', mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].message).toContain('No results found');
    });
  });

  describe('validateArrivalLocationRealTime', () => {
    it('should return no errors for valid airport code', () => {
      const errors = validateArrivalLocationRealTime('LAX', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return no errors for valid city code', () => {
      const errors = validateArrivalLocationRealTime('LON', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return error for input less than 3 characters', () => {
      const errors = validateArrivalLocationRealTime('LA', mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('to');
      expect(errors[0].message).toContain('at least 3 characters');
    });

    it('should return error for invalid location code', () => {
      const errors = validateArrivalLocationRealTime('ABC', mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('to');
      expect(errors[0].message).toContain('No results found');
    });

    it('should return no errors for empty input', () => {
      const errors = validateArrivalLocationRealTime('', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should handle case insensitive codes', () => {
      const errors = validateArrivalLocationRealTime('lax', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return no errors when countries data is empty', () => {
      const errors = validateArrivalLocationRealTime('LAX', []);
      expect(errors).toHaveLength(0);
    });

    it('should handle whitespace in input', () => {
      const errors = validateArrivalLocationRealTime('  LAX  ', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should handle airport code in parentheses format', () => {
      const errors = validateArrivalLocationRealTime('Los Angeles (LAX)', mockCountries);
      expect(errors).toHaveLength(0);
    });
  });

  describe('validateDepartureLocation', () => {
    it('should return no errors for valid airport code', () => {
      const errors = validateDepartureLocation('JFK', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return no errors for empty input (optional field)', () => {
      const errors = validateDepartureLocation('', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return error for invalid location code', () => {
      const errors = validateDepartureLocation('INVALID', mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('from');
      expect(errors[0].message).toContain('No results found');
    });

    it('should handle whitespace only input', () => {
      const errors = validateDepartureLocation('   ', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should validate city codes', () => {
      const errors = validateDepartureLocation('NYC', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should handle display format with parentheses', () => {
      const errors = validateDepartureLocation('New York - JFK (JFK)', mockCountries);
      expect(errors).toHaveLength(0);
    });
  });

  describe('validateArrivalLocation', () => {
    it('should return no errors for valid airport code', () => {
      const errors = validateArrivalLocation('LHR', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return no errors for empty input (optional field)', () => {
      const errors = validateArrivalLocation('', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return error for invalid location code', () => {
      const errors = validateArrivalLocation('BADCODE', mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('to');
      expect(errors[0].message).toContain('No results found');
    });

    it('should handle whitespace only input', () => {
      const errors = validateArrivalLocation('   ', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should validate city codes', () => {
      const errors = validateArrivalLocation('LON', mockCountries);
      expect(errors).toHaveLength(0);
    });
  });

  describe('validateDifferentLocations', () => {
    it('should return error when locations are the same', () => {
      const errors = validateDifferentLocations('JFK', 'JFK');
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('to');
      expect(errors[0].message).toContain('must be different');
    });

    it('should return error when locations are same but different case', () => {
      const errors = validateDifferentLocations('jfk', 'JFK');
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('to');
      expect(errors[0].message).toContain('must be different');
    });

    it('should return no errors when locations are different', () => {
      const errors = validateDifferentLocations('JFK', 'LAX');
      expect(errors).toHaveLength(0);
    });

    it('should return no errors when one location is empty', () => {
      const errors = validateDifferentLocations('JFK', '');
      expect(errors).toHaveLength(0);
    });

    it('should return no errors when both locations are empty', () => {
      const errors = validateDifferentLocations('', '');
      expect(errors).toHaveLength(0);
    });

    it('should handle whitespace correctly', () => {
      const errors = validateDifferentLocations('  JFK  ', 'JFK');
      expect(errors).toHaveLength(1);
      expect(errors[0].message).toContain('must be different');
    });
  });

  describe('validateFlightSearchForm', () => {
    const validFormData: FlightSearchFormData = {
      from: 'JFK',
      to: 'LAX',
      departureDate: '2026-06-01',
      returnDate: '2026-06-10',
      isRoundTrip: true,
      adults: 1,
      children: 0,
      infants: 0,
      classTypes: ['Economy']
    };

    it('should return no errors for valid form data', () => {
      const errors = validateFlightSearchForm(validFormData, mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should return error when departure date is missing', () => {
      const formData = { ...validFormData, departureDate: '' };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'departureDate')).toBe(true);
    });

    it('should return error when return date is missing for round trip', () => {
      const formData = { ...validFormData, returnDate: '' };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'returnDate')).toBe(true);
    });

    it('should not require return date for one-way trip', () => {
      const formData = { ...validFormData, isRoundTrip: false, returnDate: '' };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'returnDate')).toBe(false);
    });

    it('should return error when class types are empty', () => {
      const formData = { ...validFormData, classTypes: [] };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'classTypes')).toBe(true);
    });

    it('should return error when departure and arrival are the same', () => {
      const formData = { ...validFormData, from: 'JFK', to: 'JFK' };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'to')).toBe(true);
    });

    it('should return error for invalid departure location', () => {
      const formData = { ...validFormData, from: 'INVALID' };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'from')).toBe(true);
    });

    it('should return error for invalid arrival location', () => {
      const formData = { ...validFormData, to: 'BADCODE' };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'to')).toBe(true);
    });

    it('should return multiple errors when multiple fields are invalid', () => {
      const formData = {
        ...validFormData,
        from: 'INVALID',
        to: 'BADCODE',
        departureDate: '',
        classTypes: []
      };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.length).toBeGreaterThan(3);
    });

    it('should handle missing class types field', () => {
      const formData = { ...validFormData, classTypes: undefined as any };
      const errors = validateFlightSearchForm(formData, mockCountries);
      expect(errors.some(e => e.field === 'classTypes')).toBe(true);
    });
  });

  describe('isFlightSearchFormValid', () => {
    const validFormData: FlightSearchFormData = {
      from: 'JFK',
      to: 'LAX',
      departureDate: '2026-06-01',
      returnDate: '2026-06-10',
      isRoundTrip: true,
      adults: 1,
      children: 0,
      infants: 0,
      classTypes: ['Economy']
    };

    it('should return true for valid form data', () => {
      const isValid = isFlightSearchFormValid(validFormData, mockCountries);
      expect(isValid).toBe(true);
    });

    it('should return false when departure date is missing', () => {
      const formData = { ...validFormData, departureDate: '' };
      const isValid = isFlightSearchFormValid(formData, mockCountries);
      expect(isValid).toBe(false);
    });

    it('should return false when return date is missing for round trip', () => {
      const formData = { ...validFormData, returnDate: '' };
      const isValid = isFlightSearchFormValid(formData, mockCountries);
      expect(isValid).toBe(false);
    });

    it('should return false when locations are invalid', () => {
      const formData = { ...validFormData, from: 'INVALID' };
      const isValid = isFlightSearchFormValid(formData, mockCountries);
      expect(isValid).toBe(false);
    });

    it('should return false when class types are empty', () => {
      const formData = { ...validFormData, classTypes: [] };
      const isValid = isFlightSearchFormValid(formData, mockCountries);
      expect(isValid).toBe(false);
    });

    it('should return true for valid one-way trip', () => {
      const formData = { ...validFormData, isRoundTrip: false, returnDate: '' };
      const isValid = isFlightSearchFormValid(formData, mockCountries);
      expect(isValid).toBe(true);
    });
  });

  describe('getFieldError', () => {
    const errors: ValidationError[] = [
      { field: 'from', message: 'Invalid departure' },
      { field: 'to', message: 'Invalid arrival' },
      { field: 'departureDate', message: 'Date required' }
    ];

    it('should return error message for existing field', () => {
      const error = getFieldError(errors, 'from');
      expect(error).toBe('Invalid departure');
    });

    it('should return undefined for non-existing field', () => {
      const error = getFieldError(errors, 'returnDate');
      expect(error).toBeUndefined();
    });

    it('should return first error message if multiple errors for same field', () => {
      const duplicateErrors = [
        { field: 'from', message: 'Error 1' },
        { field: 'from', message: 'Error 2' }
      ];
      const error = getFieldError(duplicateErrors, 'from');
      expect(error).toBe('Error 1');
    });

    it('should return undefined for empty errors array', () => {
      const error = getFieldError([], 'from');
      expect(error).toBeUndefined();
    });
  });

  describe('hasLocationError', () => {
    const errors: ValidationError[] = [
      { field: 'from', message: 'Invalid departure' },
      { field: 'departureDate', message: 'Date required' }
    ];

    it('should return true when field has error', () => {
      const hasError = hasLocationError(errors, 'from');
      expect(hasError).toBe(true);
    });

    it('should return false when field has no error', () => {
      const hasError = hasLocationError(errors, 'to');
      expect(hasError).toBe(false);
    });

    it('should return false for empty errors array', () => {
      const hasError = hasLocationError([], 'from');
      expect(hasError).toBe(false);
    });

    it('should work with "to" field', () => {
      const toErrors = [{ field: 'to', message: 'Invalid arrival' }];
      const hasError = hasLocationError(toErrors, 'to');
      expect(hasError).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle null countries array gracefully', () => {
      const errors = validateDepartureLocationRealTime('JFK', null as any);
      expect(errors).toHaveLength(0);
    });

    it('should handle undefined countries array gracefully', () => {
      const errors = validateArrivalLocationRealTime('LAX', undefined as any);
      expect(errors).toHaveLength(0);
    });

    it('should handle special characters in location input', () => {
      const errors = validateDepartureLocationRealTime('JFK-NYC', mockCountries);
      expect(errors).toHaveLength(1);
    });

    it('should handle numbers in location input', () => {
      const errors = validateArrivalLocationRealTime('123', mockCountries);
      expect(errors).toHaveLength(1);
    });

    it('should handle very long location strings', () => {
      const longString = 'A'.repeat(100);
      const errors = validateDepartureLocationRealTime(longString, mockCountries);
      expect(errors).toHaveLength(1);
      expect(errors[0].message).toContain('No results found');
    });

    it('should handle location code with trailing spaces', () => {
      const errors = validateDepartureLocation('JFK   ', mockCountries);
      expect(errors).toHaveLength(0);
    });

    it('should handle location code with leading spaces', () => {
      const errors = validateArrivalLocation('   LAX', mockCountries);
      expect(errors).toHaveLength(0);
    });
  });
});
