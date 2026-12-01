import { PassengerErrorType } from "../models";

function composeErrors([isValid, errorMessage]: [boolean, string?], defaultValue?: boolean) {

    if (defaultValue) {
        return {
            condition: defaultValue, // Show error when validation fails
            message: ""
        };
    }

    return {
        condition: !isValid, // Show error when validation fails
        message: errorMessage || ''
    }
}

function getErrorScenario(input: Array<(param: string) => [boolean, string?]>) {
    return (formValue: string, currentErrorStatus?: PassengerErrorType) => input.map(val => {
        if (currentErrorStatus && currentErrorStatus === PassengerErrorType.INITIAL) {
            return composeErrors(val(formValue), true);
        }
        return composeErrors(val(formValue));
    })
}

function getMultiValueErrorScenario(input: Array<(param: string) => [boolean, string?]>) {
    return (formValues: string[]) => input.flatMap(val => {
        return formValues.map(value => {
            const result = composeErrors(val(value));
            return result;   
        });
    });
}

/**
 * Validates a single field using its error scenarios
 * @param value - The field value to validate
 * @param errorScenarios - Array of error scenario functions
 * @returns true if field is valid (no errors), false if has errors
 */
function isFieldValid(value: string, errorScenarios: Array<{ condition: boolean; message: string }>) {
    if (!errorScenarios || errorScenarios.length === 0) {
        return true; // No validation rules means valid
    }

    // Field is valid if no error conditions are true
    return !errorScenarios.some(scenario => scenario.condition);
}

/**
 * Validates required fields to ensure they have values
 * @param value - The field value
 * @param isRequired - Whether the field is required
 * @returns true if field passes required validation
 */
function isRequiredFieldValid(value: string | undefined | null, isRequired: boolean): boolean {
    if (!isRequired) return true; // Not required means always valid

    // Required field must have a non-empty value
    return value !== undefined && value !== null && value.trim().length > 0;
}

/**
 * Validates date of birth field specifically
 * @param dobValue - Date of birth value
 * @param isRequired - Whether DOB is required
 * @returns true if DOB is valid
 */
function validateDateOfBirth(dobValue: string | undefined, isRequired: boolean): boolean {
    if (!isRequired && (!dobValue || dobValue.trim() === '')) {
        return true; // Not required and empty is valid
    }

    if (isRequired && (!dobValue || dobValue.trim() === '')) {
        return false; // Required but empty is invalid
    }

    if (dobValue && dobValue.trim() !== '') {
        // Basic date format validation (you can enhance this)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(dobValue)) {
            return false;
        }

        // Check if it's a valid date
        const date = new Date(dobValue);
        if (isNaN(date.getTime())) {
            return false;
        }

        // Check if date is not in the future
        const now = new Date();
        if (date > now) {
            return false;
        }

        // Check reasonable age limits (e.g., not older than 150 years)
        const age = now.getFullYear() - date.getFullYear();
        if (age > 150 || age < 0) {
            return false;
        }
    }

    return true;
}

function getValueFromAllowedValues(name: string, allowedValues: { name: string; value: string }[] | undefined): string {
    if (!allowedValues) return name; // If no allowed values, return the original value
    const matchedOption = allowedValues.find(option => option.name === name);
    return matchedOption ? matchedOption.value : name; // Return the name if found, otherwise return the original value
}

function getNameFromAllowedValues(value: string, allowedValues: { name: string; value: string }[] | undefined): string {
    if (!allowedValues) return value; // If no allowed values, return the original value
    const matchedOption = allowedValues.find(option => option.value === value);
    return matchedOption ? matchedOption.name : value; // Return the name if found, otherwise return the original value
}

function getValuesFromAllowedValues(names: string[], allowedValues: { name: string; value: string }[] | undefined): string[] {
    if (!allowedValues) return names; // If no allowed values, return the original names
    return names.map(name => {
        const matchedOption = allowedValues.find(option => option.name === name);
        return matchedOption ? matchedOption.value : name; // Return the value if found, otherwise return the original name
    });
}

function getNamesFromAllowedValues(values: string[], allowedValues: { name: string; value: string }[] | undefined): string[] {
    if (!allowedValues) return values; // If no allowed values, return the original values
    return values.map(value => {
        const matchedOption = allowedValues.find(option => option.value === value);
        return matchedOption ? matchedOption.name : value; // Return the name if found, otherwise return the original value
    });
}

function getSelectedValue (value: string | undefined, allowedValues: { name: string; value: string }[] | undefined) {
    if (value && value.length > 0) {
        return value;
    }   

    if (!allowedValues || allowedValues.length === 0) return "";
    return allowedValues[0].value;
}

export {
    getErrorScenario,
    isFieldValid,
    isRequiredFieldValid,
    validateDateOfBirth,
    getValueFromAllowedValues,
    getNameFromAllowedValues,
    getValuesFromAllowedValues,
    getNamesFromAllowedValues,
    getMultiValueErrorScenario,
    getSelectedValue
}