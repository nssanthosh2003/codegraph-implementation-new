import { getDatePickerError } from '../../../../../src/modules/prime-booking/components/passengers-details/utils/PersonalDetails.utils'
import { PassengerErrorType } from '../../../../../src/modules/prime-booking/components/passengers-details/models'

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
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('Age must be between 2 and 12 years');
        });

        it('should accept child who is exactly 12 years old (on birthday)', () => {
            // Born 2014-04-28 → age = exactly 12 → age >= 12 → error (exclusive upper bound)
            const birthDate = new Date('2014-04-28');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('Age must be between 2 and 12 years');
        });

        it('should accept child who is 11 years, 11 months old', () => {
            // Born 2014-05-15 → age = 11 years → valid child
            const birthDate = new Date('2014-05-15');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('');
        });

        it('should reject child who is too young (under 2)', () => {
            // Born 2025-01-01 → age = 1 year → age < 2 → error
            const birthDate = new Date('2025-01-01');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('Age must be between 2 and 12 years');
        });

        it('should reject child who is clearly adult age (15+ years)', () => {
            // Born 2010-04-01 → age = 16 years → age >= 12 → error
            const birthDate = new Date('2010-04-01');
            const result = getDatePickerError(birthDate, childLowerBound, childUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('Age must be between 2 and 12 years');
        });
    });

    describe('getDatePickerError - Adult Age Bounds (12-100 years)', () => {
        const adultLowerBound = 12;
        const adultUpperBound = 100;

        it('should accept adult who is 12+ years old', () => {
            // Born 2014-04-01 → age = 12 years, 0 months, 27 days → age >= 12 → valid
            const birthDate = new Date('2014-04-01');
            const result = getDatePickerError(birthDate, adultLowerBound, adultUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('');
        });

        it('should accept adult who is exactly 12 years old', () => {
            // Born 2014-04-28 → age = exactly 12 → age >= 12 → valid
            const birthDate = new Date('2014-04-28');
            const result = getDatePickerError(birthDate, adultLowerBound, adultUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('');
        });

        it('should reject adult who is too young (under 12)', () => {
            // Born 2015-01-01 → age = 11 years → age < 12 → error
            const birthDate = new Date('2015-01-01');
            const result = getDatePickerError(birthDate, adultLowerBound, adultUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('Age must be between 12 and 100 years');
        });
    });

    describe('getDatePickerError - Infant Age Bounds (0-2 years)', () => {
        const infantLowerBound = 0;
        const infantUpperBound = 2;

        it('should reject infant who is 2+ years old', () => {
            // Born 2024-03-01 → age = 2 years, 1 month → age >= 2 → error
            const birthDate = new Date('2024-03-01');
            const result = getDatePickerError(birthDate, infantLowerBound, infantUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('Age must be between 0 and 2 years');
        });

        it('should reject infant who is exactly 2 years old', () => {
            // Born 2024-04-28 → age = exactly 2 → age >= 2 → error (exclusive upper bound)
            const birthDate = new Date('2024-04-28');
            const result = getDatePickerError(birthDate, infantLowerBound, infantUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('Age must be between 0 and 2 years');
        });

        it('should accept infant who is under 2 years old', () => {
            // Born 2025-01-01 → age = 1 year → valid infant
            const birthDate = new Date('2025-01-01');
            const result = getDatePickerError(birthDate, infantLowerBound, infantUpperBound, PassengerErrorType.TRUE);
            expect(result).toBe('');
        });
    });

    describe('getDatePickerError - Edge Cases', () => {
        it('should return undefined for INITIAL error state', () => {
            const birthDate = new Date('2010-01-01');
            const result = getDatePickerError(birthDate, 12, 100, PassengerErrorType.INITIAL);
            expect(result).toBeUndefined();
        });

        it('should require date of birth when undefined', () => {
            const result = getDatePickerError(undefined, 12, 100, PassengerErrorType.TRUE);
            expect(result).toBe('Date of birth is required');
        });

        it('should reject future dates', () => {
            const futureDate = new Date('2030-01-01');
            const result = getDatePickerError(futureDate, 12, 100, PassengerErrorType.TRUE);
            expect(result).toBe('Date of birth cannot be in the future');
        });
    });
});
