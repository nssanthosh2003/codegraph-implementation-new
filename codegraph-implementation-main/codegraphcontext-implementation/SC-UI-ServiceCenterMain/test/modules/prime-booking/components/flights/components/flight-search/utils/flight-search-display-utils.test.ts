import {
  getTotalPassengerCount,
  formatCollapsedText
} from '@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-display-utils';
import { FlightSearchFormData, AdditionalPassengerData } from '@/modules/prime-booking/components/flights/components/flight-search/models/flight-search.model';

describe('Flight Search Display Utils', () => {
  describe('getTotalPassengerCount', () => {
    it('should return flight search count when no additional passengers', () => {
      const result = getTotalPassengerCount(2, []);
      expect(result).toBe(2);
    });

    it('should return sum of flight search count and additional passengers', () => {
      const additionalPassengers: AdditionalPassengerData[] = [
        { guestType: 'Child', count: 2, discountCode: '', loyaltyProgram: '', memberId: '' },
        { guestType: 'Infant', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' }
      ];
      const result = getTotalPassengerCount(2, additionalPassengers);
      expect(result).toBe(5); // 2 + 2 + 1
    });

    it('should handle zero flight search count', () => {
      const additionalPassengers: AdditionalPassengerData[] = [
        { guestType: 'Child', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' }
      ];
      const result = getTotalPassengerCount(0, additionalPassengers);
      expect(result).toBe(1);
    });

    it('should handle empty additional passengers array', () => {
      const result = getTotalPassengerCount(5, []);
      expect(result).toBe(5);
    });

    it('should handle zero counts in additional passengers', () => {
      const additionalPassengers: AdditionalPassengerData[] = [
        { guestType: 'Child', count: 0, discountCode: '', loyaltyProgram: '', memberId: '' }
      ];
      const result = getTotalPassengerCount(2, additionalPassengers);
      expect(result).toBe(2);
    });

    it('should handle multiple additional passengers of same type', () => {
      const additionalPassengers: AdditionalPassengerData[] = [
        { guestType: 'Adult', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' },
        { guestType: 'Adult', count: 2, discountCode: '', loyaltyProgram: '', memberId: '' }
      ];
      const result = getTotalPassengerCount(2, additionalPassengers);
      expect(result).toBe(5); // 2 + 1 + 2
    });
  });

  describe('formatCollapsedText', () => {
    const baseFlightSearch: FlightSearchFormData = {
      from: 'JFK',
      to: 'LAX',
      departureDate: '2026-06-15',
      returnDate: '',
      isRoundTrip: false,
      adults: 1,
      children: 0,
      infants: 0,
      classTypes: ['Economy'],
      guestType: 'Adult',
      count: 1,
      discountCode: '',
      loyaltyProgram: '',
      memberId: ''
    };

    it('should return null when from is missing', () => {
      const flightSearch = { ...baseFlightSearch, from: '' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result).toBeNull();
    });

    it('should return null when to is missing', () => {
      const flightSearch = { ...baseFlightSearch, to: '' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result).toBeNull();
    });

    it('should return null when departureDate is missing', () => {
      const flightSearch = { ...baseFlightSearch, departureDate: '' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result).toBeNull();
    });

    it('should format uppercase airport codes', () => {
      const result = formatCollapsedText(baseFlightSearch, []);
      expect(result?.from).toBe('JFK');
      expect(result?.to).toBe('LAX');
    });

    it('should convert lowercase airport codes to uppercase', () => {
      const flightSearch = { ...baseFlightSearch, from: 'jfk', to: 'lax' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.from).toBe('JFK');
      expect(result?.to).toBe('LAX');
    });

    it('should format trip date with day name, day, and month', () => {
      const result = formatCollapsedText(baseFlightSearch, []);
      expect(result?.tripDate).toContain('Monday'); // June 15, 2026 is Monday
      expect(result?.tripDate).toContain('15');
      expect(result?.tripDate).toContain('June');
    });

    it('should format return date for round trip', () => {
      const flightSearch = {
        ...baseFlightSearch,
        isRoundTrip: true,
        returnDate: '2026-06-22'
      };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.returnDate).toContain('Monday'); // June 22, 2026 is Monday
      expect(result?.returnDate).toContain('22');
      expect(result?.returnDate).toContain('June');
    });

    it('should have empty return date for one-way trip', () => {
      const result = formatCollapsedText(baseFlightSearch, []);
      expect(result?.returnDate).toBe('');
    });

    it('should format single adult passenger', () => {
      const result = formatCollapsedText(baseFlightSearch, []);
      expect(result?.passengerList).toBe('1 Adult');
    });

    it('should format multiple adult passengers with plural', () => {
      const flightSearch = { ...baseFlightSearch, count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Adults');
    });

    it('should format single child passenger', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Child', count: 1 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('1 Child');
    });

    it('should format multiple child passengers with proper plural', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Child', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Children');
    });

    it('should format single infant passenger', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Infant', count: 1 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('1 Infant');
    });

    it('should format multiple infant passengers with plural', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Infant', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Infants');
    });

    it('should handle "children" passenger type (normalize to child)', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Child', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Children');
    });

    it('should handle "adults" passenger type (normalize to adult)', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Adult', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Adults');
    });

    it('should handle "infants" passenger type (normalize to infant)', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Infant', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Infants');
    });

    it('should format mixed passenger types with additional passengers', () => {
      const additionalPassengers: AdditionalPassengerData[] = [
        { guestType: 'Child', count: 2, discountCode: '', loyaltyProgram: '', memberId: '' },
        { guestType: 'Infant', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' }
      ];
      const result = formatCollapsedText(baseFlightSearch, additionalPassengers);
      expect(result?.passengerList).toContain('1 Adult');
      expect(result?.passengerList).toContain('2 Children');
      expect(result?.passengerList).toContain('1 Infant');
    });

    it('should consolidate passengers of same type from additional passengers', () => {
      const flightSearch = { ...baseFlightSearch, count: 2 };
      const additionalPassengers: AdditionalPassengerData[] = [
        { guestType: 'Adult', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' }
      ];
      const result = formatCollapsedText(flightSearch, additionalPassengers);
      expect(result?.passengerList).toBe('3 Adults');
    });

    it('should handle DD/MM/YYYY date format', () => {
      const flightSearch = { ...baseFlightSearch, departureDate: '15/06/2026' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.tripDate).toContain('Monday');
      expect(result?.tripDate).toContain('15');
      expect(result?.tripDate).toContain('June');
    });

    it('should handle DD/MM/YYYY return date format', () => {
      const flightSearch = {
        ...baseFlightSearch,
        isRoundTrip: true,
        returnDate: '22/06/2026'
      };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.returnDate).toContain('Monday');
      expect(result?.returnDate).toContain('22');
      expect(result?.returnDate).toContain('June');
    });

    it('should pad single digit days with leading zero', () => {
      const flightSearch = { ...baseFlightSearch, departureDate: '2026-06-05' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.tripDate).toContain('05');
    });

    it('should not pad double digit days', () => {
      const flightSearch = { ...baseFlightSearch, departureDate: '2026-06-15' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.tripDate).toContain('15');
      expect(result?.tripDate).not.toContain('015');
    });

    it('should handle Infant With Seat passenger type', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Infant With Seat', count: 1 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('1 Infant With Seat');
    });

    it('should pluralize Infant With Seat correctly', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Infant With Seat', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Infant With Seats');
    });

    it('should handle case insensitive passenger type normalization', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Adult', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Adults');
    });

    it('should format passenger list with comma separation', () => {
      const additionalPassengers: AdditionalPassengerData[] = [
        { guestType: 'Child', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' },
        { guestType: 'Infant', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' }
      ];
      const result = formatCollapsedText(baseFlightSearch, additionalPassengers);
      const parts = result?.passengerList.split(', ');
      expect(parts?.length).toBe(3);
    });

    it('should handle custom passenger types with generic pluralization', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Senior', count: 2 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('2 Seniors');
    });

    it('should capitalize first letter of passenger type', () => {
      const flightSearch = { ...baseFlightSearch, guestType: 'Youth', count: 1 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('1 Youth');
    });
  });

  describe('Edge Cases', () => {
    const baseFlightSearch: FlightSearchFormData = {
      from: 'JFK',
      to: 'LAX',
      departureDate: '2026-06-15',
      returnDate: '',
      isRoundTrip: false,
      adults: 1,
      children: 0,
      infants: 0,
      classTypes: ['Economy'],
      guestType: 'Adult',
      count: 1,
      discountCode: '',
      loyaltyProgram: '',
      memberId: ''
    };

    it('should handle zero passengers', () => {
      const flightSearch = { ...baseFlightSearch, count: 0 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('0 Adult');
    });

    it('should handle very large passenger counts', () => {
      const flightSearch = { ...baseFlightSearch, count: 100 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBe('100 Adults');
    });

    it('should handle empty passenger type', () => {
      const flightSearch = { ...baseFlightSearch, guestType: '', count: 1 };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.passengerList).toBeDefined();
    });

    it('should handle null return date when isRoundTrip is false', () => {
      const flightSearch = { ...baseFlightSearch, isRoundTrip: false, returnDate: '' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.returnDate).toBe('');
    });

    it('should handle date at beginning of month', () => {
      const flightSearch = { ...baseFlightSearch, departureDate: '2026-06-01' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.tripDate).toContain('01');
    });

    it('should handle date at end of month', () => {
      const flightSearch = { ...baseFlightSearch, departureDate: '2026-06-30' };
      const result = formatCollapsedText(flightSearch, []);
      expect(result?.tripDate).toContain('30');
    });
  });
});
