import { FieldConfig, FormType, PassengerErrorData, PassengerErrorType, PersonalErrorDetail, ContactErrorInfo, AddressErrorInfo } from "../models";
import keyTrans from "../../../../../ui-key-translation.json";

function initialPassengerErrorInformationFilteredByFieldConfig(errorInfo: PassengerErrorData, fieldConfig: FieldConfig[]): PassengerErrorData {
    return {
        ...errorInfo,
        personalDetails: personalPassengerErrorInfoFiltered(errorInfo, fieldConfig),
        contact: errorInfo.contact && errorInfo.contact.map((contactItem, index) => contactPassengerErrorInfoFiltered(errorInfo, fieldConfig, index)) || undefined,
        address: errorInfo.address && errorInfo.address.map((addressItem, index) => addressPassengerErrorInfoFiltered(errorInfo, fieldConfig, index)) || undefined
    };
}

function personalFieldIdToNameConversion(id: string): keyof PersonalErrorDetail | "" {
    switch (id) {
        case keyTrans.fields['passengerTitle']:
            return 'title';
        case keyTrans.fields['passengerFirstname']:
            return 'firstName';
        case keyTrans.fields['passengerLastname']:
            return 'lastName';
        case keyTrans.fields['passengerGender']:
            return 'gender';
        case keyTrans.fields['passengerDateOfBirth']:
            return 'dob';
        case keyTrans.fields['passengerLoyaltyProgramCodePassengerForm']:
            return 'loyaltyProgram';
        case keyTrans.fields['passengerMemberIdPassengerForm']:
            return 'memberId';
        default:
            return "";
    }
}

function contactFieldIdToNameConversion(id: string): keyof ContactErrorInfo | "" {
    switch (id) {
        case keyTrans.fields['contactCategory']:
            return 'contactCategory';
        case keyTrans.fields['contactPurpose']:
            return 'purpose';
        case keyTrans.fields['contactDeviceType']:
            return 'contactType';
        case keyTrans.fields['contactNumber']:
            return 'mobileNumber';
        case keyTrans.fields['contactCountryExtensionCode']:
            return 'countryCode';
        case keyTrans.fields['contactEmailId']:
            return 'email';
        default:
            return "";
    }
}

function addressFieldIdToNameConversion(id: string): keyof AddressErrorInfo | "" {
    switch (id) {
        case keyTrans.fields['addressCategory']:
            return 'addressPurpose';
        case keyTrans.fields['addressStreet']:
            return 'street';
        case keyTrans.fields['addressCity']:
            return 'city';
        case keyTrans.fields['addressState']:
            return 'state';
        case keyTrans.fields['addressCountry']:
            return 'country';
        case keyTrans.fields['addressPostalCode']:
            return 'postalCode';
        default:
            return "";
    }
}

function personalPassengerErrorInfoFiltered(errorInfo: PassengerErrorData, fieldConfig: FieldConfig[]): PersonalErrorDetail {
    const personalFiltered = fieldConfig.filter(e => e.formType === FormType.PERSONAL)
        .map(e => personalFieldIdToNameConversion(e.ui_id))
        .filter(name => name !== "");

    const filteredPersonalDetails: PersonalErrorDetail = {} as PersonalErrorDetail;

    Object.entries(errorInfo.personalDetails).forEach(([key, value]) => {
        const typedKey = key as keyof PersonalErrorDetail;
        if (personalFiltered.includes(typedKey)) {
            filteredPersonalDetails[typedKey] = value;
        } else {
            filteredPersonalDetails[typedKey] = PassengerErrorType.DISCARD;
        }
    });

    return filteredPersonalDetails;
}

function contactPassengerErrorInfoFiltered(errorInfo: PassengerErrorData, fieldConfig: FieldConfig[], contactIndex: number = 0): ContactErrorInfo {
    const contactFiltered = fieldConfig.filter(e => e.formType === FormType.CONTACT)
        .map(e => contactFieldIdToNameConversion(e.ui_id))
        .filter(name => name !== "");

    const filteredContactDetails: ContactErrorInfo = {} as ContactErrorInfo;

    // Use the specific contact's error info based on index
    const currentContactError = errorInfo.contact?.[contactIndex] || {} as ContactErrorInfo;

    Object.entries(currentContactError).forEach(([key, value]) => {
        const typedKey = key as keyof ContactErrorInfo;
        if (contactFiltered.includes(typedKey)) {
            filteredContactDetails[typedKey] = value;
        } else {
            filteredContactDetails[typedKey] = PassengerErrorType.DISCARD;
        }
    });

    return filteredContactDetails;
}

function addressPassengerErrorInfoFiltered(errorInfo: PassengerErrorData, fieldConfig: FieldConfig[], addressIndex: number = 0): AddressErrorInfo {
    const addressFiltered = fieldConfig.filter(e => e.formType === FormType.ADDRESS)
        .map(e => addressFieldIdToNameConversion(e.ui_id))
        .filter(name => name !== "");

    const filteredAddressDetails: AddressErrorInfo = {} as AddressErrorInfo;

    // Use the specific address's error info based on index
    const currentAddressError = errorInfo.address?.[addressIndex] || {} as AddressErrorInfo;

    Object.entries(currentAddressError).forEach(([key, value]) => {
        const typedKey = key as keyof AddressErrorInfo;
        if (addressFiltered.includes(typedKey)) {
            filteredAddressDetails[typedKey] = value;
        } else {
            filteredAddressDetails[typedKey] = PassengerErrorType.DISCARD;
        }
    });

    return filteredAddressDetails;
}

function getPassengerDisplayName(firstName: string, lastName: string, typeName: string, typeIndex: number) {
    // Capitalize first letter of first name and last name
    const capitalizeFirstLetter = (text: string): string => {
        if (!text || text.length === 0) return text;
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    };

    const capitalizedFirstName = capitalizeFirstLetter(firstName);
    const capitalizedLastName = capitalizeFirstLetter(lastName);
    const passengerDisplayName = `${capitalizedFirstName} ${capitalizedLastName}`.trim();

    if (!passengerDisplayName || passengerDisplayName === "") {
        return `${typeName || 'Passenger'} ${typeIndex || 1}`;
    }
    return passengerDisplayName;
}

// Export the main function
export { initialPassengerErrorInformationFilteredByFieldConfig, getPassengerDisplayName };