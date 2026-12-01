import { getDatePickerError, getDatePickerValue, getDOBDateBounds, getPersonalUIKeyToFieldMaps, mapTitleGender, getGenderFromTitle } from '../../../../../src/modules/prime-booking/components/passengers-details/utils/PersonalDetails.utils'
import { PassengerErrorType } from '../../../../../src/modules/prime-booking/components/passengers-details/models'

// Mock useGlobalStore — default: no connections (falls back to new Date()).
// Individual tests can override via mockGetState.
const mockGetState = jest.fn(() => ({ connections: [] as any[] }));
jest.mock('@/common/store/store/globalStore', () => ({
    useGlobalStore: {
        getState: () => mockGetState()
    }
}))

describe('PersonalDetails.utils - Enhanced Age Validation', () => {
    const mockToday = new Date('2026-04-28');

    beforeEach(() => {
        jest.useFakeTimers().setSystemTime(mockToday);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('getDatePickerError - Child Age Bounds (2-12 years)', () => {
        const childLowerBound = 2;
        const childUpperBound = 12;

        it('should reject child who is 12+ years old (the reported issue)', () => {
            // Born 2014-04-01 → age = 12 years, 0 months, 27 days → age >= 12 → error
            const birthDate = new Date('2014-04-01');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBe('Age must be between 2 and 12 years');
        });

        it('should reject child who is exactly 12 years old (on birthday)', () => {
            // Born 2014-04-28 → age = exactly 12 → age >= 12 → error (exclusive upper bound)
            const birthDate = new Date('2014-04-28');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBe('Age must be between 2 and 12 years');
        });

        it('should accept child who is 11 years, 11 months old', () => {
            // Born 2014-05-15 → age = 11 years → valid child
            const birthDate = new Date('2014-05-15');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBeUndefined();
        });

        it('should reject child who is too young (under 2)', () => {
            // Born 2025-01-01 → age = 1 year → age < 2 → error
            const birthDate = new Date('2025-01-01');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBe('Age must be between 2 and 12 years');
        });

        it('should reject child who is clearly adult age (15+ years)', () => {
            // Born 2010-04-01 → age = 16 years → age >= 12 → error
            const birthDate = new Date('2010-04-01');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBe('Age must be between 2 and 12 years');
        });
    });

    describe('getDatePickerError - Adult Age Bounds (12-100 years)', () => {
        const adultLowerBound = 12;
        const adultUpperBound = 100;

        it('should accept adult who is 12+ years old', () => {
            // Born 2014-04-01 → age = 12 years, 0 months, 27 days → age >= 12 → valid
            const birthDate = new Date('2014-04-01');
            const result = getDatePickerError(birthDate, adultLowerBound, adultUpperBound, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });

        it('should accept adult who is exactly 12 years old', () => {
            // Born 2014-04-28 → age = exactly 12 → age >= 12 → valid
            const birthDate = new Date('2014-04-28');
            const result = getDatePickerError(birthDate, adultLowerBound, adultUpperBound, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });

        it('should reject adult who is too young (under 12)', () => {
            // Born 2015-01-01 → age = 11 years → age < 12 → error
            const birthDate = new Date('2015-01-01');
            const result = getDatePickerError(birthDate, adultLowerBound, adultUpperBound, PassengerErrorType.TRUE, true, false);
            expect(result).toBe('Age must be between 12 and 100 years');
        });
    });

    describe('getDatePickerError - Infant Age Bounds (0-2 years)', () => {
        const infantLowerBound = 0;
        const infantUpperBound = 2;

        it('should reject infant who is 2+ years old', () => {
            // Born 2024-03-01 → age = 2 years, 1 month → age >= 2 → error
            const birthDate = new Date('2024-03-01');
            const result = getDatePickerError(birthDate, infantLowerBound, infantUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBe('Age must be between 0 and 2 years');
        });

        it('should reject infant who is exactly 2 years old', () => {
            // Born 2024-04-28 → age = exactly 2 → age >= 2 → error (exclusive upper bound)
            const birthDate = new Date('2024-04-28');
            const result = getDatePickerError(birthDate, infantLowerBound, infantUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBe('Age must be between 0 and 2 years');
        });

        it('should accept infant who is under 2 years old', () => {
            // Born 2025-01-01 → age = 1 year → valid infant
            const birthDate = new Date('2025-01-01');
            const result = getDatePickerError(birthDate, infantLowerBound, infantUpperBound, PassengerErrorType.TRUE, false, false);
            expect(result).toBeUndefined();
        });
    });

    describe('getDatePickerError - Edge Cases', () => {
        it('should return undefined for INITIAL error state', () => {
            const birthDate = new Date('2010-01-01');
            const result = getDatePickerError(birthDate, 12, 100, PassengerErrorType.INITIAL, true, false);
            expect(result).toBeUndefined();
        });

        it('should return undefined for FALSE error state', () => {
            const birthDate = new Date('2010-01-01');
            const result = getDatePickerError(birthDate, 12, 100, PassengerErrorType.FALSE, true, false);
            expect(result).toBeUndefined();
        });

        it('should require date of birth when undefined and passenger is non-adult', () => {
            const result = getDatePickerError(undefined, 0, 2, PassengerErrorType.TRUE, false, false);
            expect(result).toBe('Date of birth is required');
        });

        it('should require date of birth when undefined and isSecureFlight is true', () => {
            const result = getDatePickerError(undefined, 12, 100, PassengerErrorType.TRUE, true, true);
            expect(result).toBe('Date of birth is required');
        });

        it('should return undefined when date is undefined for adult without secure flight', () => {
            const result = getDatePickerError(undefined, 12, 100, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });

        it('should reject future dates', () => {
            const futureDate = new Date('2030-01-01');
            const result = getDatePickerError(futureDate, 12, 100, PassengerErrorType.TRUE, true, false);
            expect(result).toBe('Date of birth cannot be in the future');
        });
    });

    describe('getDatePickerValue', () => {
        it('should return a Date when a valid date string is provided', () => {
            const result = getDatePickerValue('2000-06-15');
            expect(result).toBeInstanceOf(Date);
            expect(result?.getFullYear()).toBe(2000);
        });

        it('should return undefined when no date string is provided', () => {
            const result = getDatePickerValue(undefined);
            expect(result).toBeUndefined();
        });
    });

    describe('getDOBDateBounds', () => {
        it('should return correct minDate and maxDate for adult (12-100)', () => {
            const { minDate, maxDate } = getDOBDateBounds(12, 100);
            expect(maxDate.getFullYear()).toBe(mockToday.getFullYear() - 12);
            expect(minDate.getFullYear()).toBe(mockToday.getFullYear() - 100);
        });

        it('should return correct minDate and maxDate for infant (0-2)', () => {
            const { minDate, maxDate } = getDOBDateBounds(0, 2);
            expect(maxDate.getFullYear()).toBe(mockToday.getFullYear());
            expect(minDate.getFullYear()).toBe(mockToday.getFullYear() - 2);
        });
    });

    describe('getPersonalUIKeyToFieldMaps', () => {
        it('should return mappings for title and gender', () => {
            const maps = getPersonalUIKeyToFieldMaps();
            expect(maps).toHaveLength(2);
            expect(maps.find(m => m.UIKey === 'passengerTitle')?.field).toBe('title');
            expect(maps.find(m => m.UIKey === 'passengerGender')?.field).toBe('gender');
        });
    });

    describe('mapTitleGender', () => {
        it('should map mr title to Male gender', () => {
            expect(mapTitleGender('mr', 'titleToGender')).toBe('Male');
        });

        it('should map mrs title to Female gender', () => {
            expect(mapTitleGender('mrs', 'titleToGender')).toBe('Female');
        });

        it('should map ms title to Female gender', () => {
            expect(mapTitleGender('ms', 'titleToGender')).toBe('Female');
        });

        it('should return undefined for dr title to gender', () => {
            expect(mapTitleGender('dr', 'titleToGender')).toBeUndefined();
        });

        it('should map male gender to Mr title', () => {
            expect(mapTitleGender('male', 'genderToTitle')).toBe('Mr');
        });

        it('should map female gender to Ms title', () => {
            expect(mapTitleGender('female', 'genderToTitle')).toBe('Ms');
        });

        it('should return undefined for unknown input', () => {
            expect(mapTitleGender('unknown_value', 'titleToGender')).toBeUndefined();
        });

        it('should return undefined for undefined input', () => {
            expect(mapTitleGender(undefined, 'titleToGender')).toBeUndefined();
        });
    });

    describe('getGenderFromTitle', () => {
        it('should return Male for mr', () => {
            expect(getGenderFromTitle('mr')).toBe('Male');
        });

        it('should return Female for ms', () => {
            expect(getGenderFromTitle('ms')).toBe('Female');
        });

        it('should return undefined for undefined', () => {
            expect(getGenderFromTitle(undefined)).toBeUndefined();
        });
    });

    describe('getDatePickerError - with flight connection reference date', () => {
        afterEach(() => {
            // Reset to no connections after each test in this block
            mockGetState.mockReturnValue({ connections: [] });
        });

        it('should use arrival date from single connection when available', () => {
            // Provide a one-way connection with a valid arrivalFormatedDate
            // Reference date becomes 28 Apr 2026 (same as mockToday)
            mockGetState.mockReturnValue({
                connections: [
                    { arrivalFormatedDate: '28 Apr', arrivalYear: '2026' }
                ]
            });
            // Adult born 2014-04-01 → age 12 → valid for 12-100
            const result = getDatePickerError(new Date('2014-04-01'), 12, 100, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });

        it('should use second connection arrival date for round-trip', () => {
            // Round-trip: two connections; should use connections[1]
            mockGetState.mockReturnValue({
                connections: [
                    { arrivalFormatedDate: '01 Jan', arrivalYear: '2026' },
                    { arrivalFormatedDate: '28 Apr', arrivalYear: '2026' }
                ]
            });
            const result = getDatePickerError(new Date('2014-04-01'), 12, 100, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });

        it('should fall back to new Date() when arrivalFormatedDate is invalid', () => {
            mockGetState.mockReturnValue({
                connections: [
                    { arrivalFormatedDate: 'invalid date', arrivalYear: '2026' }
                ]
            });
            // Falls back to mockToday (2026-04-28); adult born 2014-04-01 → age 12 → valid
            const result = getDatePickerError(new Date('2014-04-01'), 12, 100, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });

        it('should fall back to new Date() when arrivalFormatedDate is missing', () => {
            mockGetState.mockReturnValue({
                connections: [
                    { arrivalFormatedDate: undefined, arrivalYear: '2026' }
                ]
            });
            const result = getDatePickerError(new Date('2014-04-01'), 12, 100, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });

        it('should handle Sept month abbreviation in parseDayMonthDate', () => {
            mockGetState.mockReturnValue({
                connections: [
                    { arrivalFormatedDate: '15 Sept', arrivalYear: '2026' }
                ]
            });
            // Reference date: 15 Sep 2026; adult born 2014-09-01 → age 12 → valid
            const result = getDatePickerError(new Date('2014-09-01'), 12, 100, PassengerErrorType.TRUE, true, false);
            expect(result).toBeUndefined();
        });
    });
});
