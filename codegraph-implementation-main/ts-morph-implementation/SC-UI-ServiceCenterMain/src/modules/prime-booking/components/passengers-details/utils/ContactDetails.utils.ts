import { UIKeyToFieldMapContactDetails } from "../models";
import { Email, MobileNumber } from "../models/PassengerDetails.models";

// Helper functions for multi-select dropdowns
const getFirstOptionAsArray = (allowedValues: { name: string; value: string }[] | undefined): string[] => {
    if (!allowedValues || allowedValues.length === 0) return [];
    return [allowedValues[0].value];
}

const getMultiSelectValue = (currentValue: string[] | undefined, allowedValues: { name: string; value: string }[] | undefined): string[] => {
    // If current value exists and is not empty, use it (preserve all selected values)
    if (currentValue && Array.isArray(currentValue) && currentValue.length > 0) {
        return currentValue;
    }
    // Otherwise, return first option as default
    return getFirstOptionAsArray(allowedValues);
}

function getContactUIKeyToFieldMaps (): UIKeyToFieldMapContactDetails[] {
    return [
        {
            UIKey: "contactCategory",
            field: "contactCategory",
            isMultiValued: true
        },
        {
            UIKey: "contactPurpose",
            field: "purpose",
            isMultiValued: true
        },
        {
            UIKey: "contactDeviceType",
            field: "contactType",
            isMultiValued: false
        }
    ]
}

function isValueEmpty(value: string | Email | MobileNumber): boolean {
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'string') return value.trim() === '';

    if ('email' in value) {
        return !value.email?.trim();
    }

    if ('mobileNumber' in value) {
        return !value.mobileNumber?.trim();
    }

    return false;
}

function removeRequiredErrorsForOptionalPassenger(
    scenarios: Array<{ condition: boolean; message: string }>,
    isContactMandatory: boolean
) {
    if (isContactMandatory) {
        return scenarios;
    }

    return scenarios.filter(scenario => !scenario.message.toLowerCase().includes('required'));
}

/**
 * Given an airport code or city code, looks up the country name from searchPanelData.
 * Matches against both airport.airportcode and city.citycode.
 * Returns null if not found.
 */
function getCountryNameByAirportCode(locationCode: string, searchPanelData: any): string | null {
    if (!locationCode || !searchPanelData?.countries) return null;
    const upperCode = locationCode.trim().toUpperCase();
    for (const country of searchPanelData.countries) {
        for (const city of country?.cities || []) {
            // Match city code directly (e.g. "NYC")
            if (city?.citycode?.toUpperCase() === upperCode) {
                return country.countryname ?? null;
            }
            // Match any airport code within the city (e.g. "JFK")
            for (const airport of city?.airports || []) {
                if (airport?.airportcode?.toUpperCase() === upperCode) {
                    return country.countryname ?? null;
                }
            }
        }
    }
    return null;
}

/**
 * Returns a sorted copy of countryOptions where entries matching the
 * departure/arrival countries appear first (in order: departure, arrival),
 * followed by ALL remaining countries in alphabetical order.
 */
function getPriorityCountryOptions(
    countryOptions: { name: string; value: string }[] | undefined,
    originAirportCode: string,
    destinationAirportCode: string,
    searchPanelData: any
): { name: string; value: string }[] {
    if (!countryOptions?.length) return [];

    const departureCountry = getCountryNameByAirportCode(originAirportCode, searchPanelData);
    const arrivalCountry = getCountryNameByAirportCode(destinationAirportCode, searchPanelData);

    const getBaseCountryName = (optionName: string): string =>
        optionName.split(' (')[0].trim();

    // If no priority countries found, return all sorted alphabetically
    if (!departureCountry && !arrivalCountry) {
        return [...countryOptions].sort((a, b) =>
            getBaseCountryName(a.name).localeCompare(getBaseCountryName(b.name))
        );
    }

    // Create array of priority countries in order [departure, arrival]
    const priorityCountryNames: string[] = [];
    if (departureCountry) priorityCountryNames.push(departureCountry);
    if (arrivalCountry && arrivalCountry !== departureCountry) {
        priorityCountryNames.push(arrivalCountry);
    }

    // Find the actual option objects for priority countries (match by country name, not extension)
    const priorityOptions: { name: string; value: string }[] = [];
    const priorityCountryNamesSet = new Set(priorityCountryNames);

    // Separate priority and non-priority options
    const remainingOptions: { name: string; value: string }[] = [];

    countryOptions.forEach(option => {
        const countryName = getBaseCountryName(option.name);
        if (priorityCountryNamesSet.has(countryName)) {
            priorityOptions.push(option);
        } else {
            remainingOptions.push(option);
        }
    });

    // Sort priority options in the order they appear in priorityCountryNames
    priorityOptions.sort((a, b) => {
        const indexA = priorityCountryNames.indexOf(getBaseCountryName(a.name));
        const indexB = priorityCountryNames.indexOf(getBaseCountryName(b.name));
        return indexA - indexB;
    });

    // Sort remaining options alphabetically by country name
    remainingOptions.sort((a, b) =>
        getBaseCountryName(a.name).localeCompare(getBaseCountryName(b.name))
    );

    // Return priority countries first, then all others alphabetically
    return [...priorityOptions, ...remainingOptions];
}

export {
    getMultiSelectValue,
    getFirstOptionAsArray,
    getContactUIKeyToFieldMaps,
    isValueEmpty,
    removeRequiredErrorsForOptionalPassenger,
    getPriorityCountryOptions
}