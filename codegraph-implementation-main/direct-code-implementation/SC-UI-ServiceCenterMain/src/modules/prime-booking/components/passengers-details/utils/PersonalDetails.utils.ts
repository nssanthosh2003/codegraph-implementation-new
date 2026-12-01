import { PassengerErrorType, UIKeyToFieldMapPersonalDetails,AllowedValue } from "../models";
import { useGlobalStore } from "@/common/store/store/globalStore";



function parseDayMonthDate(value: string, year: string): Date | null {
    // Handles format like "25 Dec" produced by formatDayMonth()
    const months: Record<string, number> = {
        Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
        Jul: 6, Aug: 7, Sept: 8, Sep: 8, Oct: 9, Nov: 10, Dec: 11
    };
    const parts = value.trim().split(' ');
    if (parts.length !== 2) return null;
    const day = parseInt(parts[0], 10);
    const month = months[parts[1]];
    if (isNaN(day) || month === undefined) return null;
    const parsedYear = parseInt(year, 10);
    const resolvedYear = !isNaN(parsedYear) ? parsedYear : new Date().getFullYear();
    return new Date(resolvedYear, month, day);
}

function getReferenceDateForValidation(): Date {
    const connections = useGlobalStore.getState().connections;
    const isRoundTrip = connections && connections.length > 1;
    const targetConnection = isRoundTrip ? connections[1] : connections?.[0];
    if (targetConnection?.arrivalFormatedDate) {
        const parsed = parseDayMonthDate(targetConnection.arrivalFormatedDate, targetConnection.arrivalYear ?? '');
        if (parsed) return parsed;
    }
    return new Date();
}

function getDatePickerError(dateField: Date | undefined, ageLowerBound: number, ageUpperBound: number, errorData: PassengerErrorType,isAdult:boolean,isSecureFlight:boolean | undefined): string | undefined {
    
    if (errorData === PassengerErrorType.INITIAL || errorData === PassengerErrorType.FALSE) {
        return undefined;
    }
    
    if (!dateField && (isSecureFlight || !isAdult) ) {
        return 'Date of birth is required';
    }

    if (!dateField) return undefined;

    const departureDate = getReferenceDateForValidation();
    const birthDate = new Date(dateField);

    // Validate that the date is not in the future
    if (birthDate > departureDate) {
        return 'Date of birth cannot be in the future';
    }

    // Calculate age
    let age = departureDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = departureDate.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && departureDate.getDate() < birthDate.getDate())) {
        age--;
    }

    // const upperBoundExclusive = ageUpperBound + 1;
    if (age < ageLowerBound || age >= ageUpperBound) {
        return `Age must be between ${ageLowerBound} and ${ageUpperBound} years`;
    }

    return undefined;
}

function getDatePickerValue(dateString: string | undefined): Date | undefined {
    return dateString ? new Date(dateString) : undefined
}
function getDOBDateBounds(ageLowerBound: number, ageUpperBound: number): { minDate: Date; maxDate: Date } {
   
    const referenceDate = getReferenceDateForValidation();

    const maxDate = new Date(referenceDate);
    maxDate.setFullYear(maxDate.getFullYear() - ageLowerBound);

    const minDate = new Date(referenceDate);
    minDate.setFullYear(minDate.getFullYear() - ageUpperBound);
    return { minDate, maxDate };
}

function getPersonalUIKeyToFieldMaps (): UIKeyToFieldMapPersonalDetails[] {
    return [
        {
            UIKey: "passengerTitle",
            field: "title"
        },
        {
            UIKey: "passengerGender",
            field: "gender"
        }
    ];
}

function mapTitleGender(input: string | undefined, mode: 'titleToGender' | 'genderToTitle'): string | undefined {
    if (!input) return undefined;

    const map: Record<string, { gender?: string; title?: string }> = {
        'mr':     { gender: 'Male',   title: 'Mr' },
        'mrs':    { gender: 'Female', title: 'Ms' },
        'ms':     { gender: 'Female', title: 'Ms' },
        'miss':   { gender: 'Female', title: 'Ms' },
        'dr':     { gender: undefined, title: undefined },
        'male':   { title: 'Mr' },
        'female': { title: 'Ms' }
    };

    const entry = map[input.toLowerCase().trim()];
    if (!entry) return undefined;

    return mode === 'titleToGender' ? entry.gender : entry.title;
}

function getGenderFromTitle(title: string | undefined): string | undefined {
    return mapTitleGender(title, 'titleToGender');
}

export {
    getDatePickerError,
    getDatePickerValue,
    getDOBDateBounds,
    getPersonalUIKeyToFieldMaps,
    mapTitleGender,
    getGenderFromTitle
}