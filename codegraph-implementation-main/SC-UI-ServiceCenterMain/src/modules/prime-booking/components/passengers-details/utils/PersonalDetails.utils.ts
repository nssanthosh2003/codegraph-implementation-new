import { PassengerErrorType, UIKeyToFieldMapPersonalDetails,AllowedValue } from "../models";
import { useGlobalStore } from "@/common/store/store/globalStore";
import { useFlightSearchStore } from "../../flights/components/flight-search/stores/store";



function parseFlightDate(value: string): Date | null {
    if (!value) return null;
    const trimmed = value.trim();
    if (trimmed.includes('/')) {
        const [day, month, year] = trimmed.split('/');
        if (!day || !month || !year) return null;
        const parsed = new Date(Number(year), Number(month) - 1, Number(day));
        return isNaN(parsed.getTime()) ? null : parsed;
    }
    const isoDatePart = trimmed.includes('T') ? trimmed.split('T')[0] : trimmed;
    const parsed = new Date(isoDatePart);
    return isNaN(parsed.getTime()) ? null : new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function getReferenceDateForValidation(): Date {
    const { isRoundTrip, returnDate } = useFlightSearchStore.getState().flightSearch;
    if (isRoundTrip && returnDate) {
        const parsed = parseFlightDate(returnDate);
        if (parsed) return parsed;
    }
    const dep = useGlobalStore.getState().departureDate;
    return dep ? new Date(dep) : new Date();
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