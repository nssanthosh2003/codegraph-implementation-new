/**
 * passengerFieldMapping.config.ts
 *
 * Single source of truth for mapping each passenger field to:
 *  - dtoPath       : dot-notation path used for DTO / middleware lookup (featureMapping)
 *  - statePath     : dot-notation path used to read the value from CombinedPassengerData
 *  - componentUIId : component-level ID for componentMiddleWare
 *  - fieldUIId     : field-level ID for fieldMiddleWare
 *  - required      : static fallback when featureMapping is not loaded
 *
 * The reducer's hasMissingRequiredValue uses fieldMiddleWare.isRequired(
 *   featureUIID, componentUIId, fieldUIId, required   <- fallback
 * ) to decide at runtime whether a field blocks form submission.
 *
 * To add or remove a field from required-validation, change it here only.
 */

import keyTrans from '@/ui-key-translation.json'

export interface PassengerFieldMapping {
    /** Dot-notation path in the DTO / api tree, used by fieldMiddleWare */
    dtoPath: string
    /** Dot-notation path inside CombinedPassengerData to read the live value */
    statePath: string
    /** Component-level UI ID for middleware lookup */
    componentUIId: string
    /** Field-level UI ID for middleware lookup */
    fieldUIId: string
    /** Static required fallback (used when featureMapping not yet loaded) */
    required: boolean
}

export const passengerFieldMappings = {

    // Personal Details
    title: {
        dtoPath:       'passenger.title',
        statePath:     'personalDetails.title',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.passengerTitle,
        required:      false,
    },
    firstName: {
        dtoPath:       'passenger.firstName',
        statePath:     'personalDetails.firstName',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.passengerFirstname,
        required:      true,
    },
    lastName: {
        dtoPath:       'passenger.lastName',
        statePath:     'personalDetails.lastName',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.passengerLastname,
        required:      true,
    },
    gender: {
        dtoPath:       'passenger.gender',
        statePath:     'personalDetails.gender',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.passengerGender,
        required:      true,
    },
    dob: {
        dtoPath:       'passenger.dob',
        statePath:     'personalDetails.dob',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.passengerDateOfBirth,
        required:      true,
    },
    loyaltyProgram: {
        dtoPath:       'passenger.loyaltyProgram',
        statePath:     'personalDetails.loyaltyProgram',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.passengerLoyaltyProgramCodePassengerForm,
        required:      false,
    },
    memberId: {
        dtoPath:       'passenger.memberId',
        statePath:     'personalDetails.memberId',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.passengerMemberIdPassengerForm,
        required:      false,
    },
    associationId: {
        dtoPath:       'passenger.associationId',
        statePath:     'personalDetails.associationId',
        componentUIId: keyTrans.components.personalDetailsForm,
        fieldUIId:     keyTrans.fields.infantAssociationSelection,
        required:      true,
    },

    // Contact Details
    contactCategory: {
        dtoPath:       'passenger.contact[].contactCategory',
        statePath:     'contact[].contactCategory',
        componentUIId: keyTrans.components.contactDetailsForm,
        fieldUIId:     keyTrans.fields.contactCategory,
        required:      true,
    },
    contactPurpose: {
        dtoPath:       'passenger.contact[].purpose',
        statePath:     'contact[].purpose',
        componentUIId: keyTrans.components.contactDetailsForm,
        fieldUIId:     keyTrans.fields.contactPurpose,
        required:      true,
    },
    contactType: {
        dtoPath:       'passenger.contact[].contactType',
        statePath:     'contact[].contactType',
        componentUIId: keyTrans.components.contactDetailsForm,
        fieldUIId:     keyTrans.fields.contactDeviceType,
        required:      true,
    },
    countryCode: {
        dtoPath:       'passenger.contact[].countryCode',
        statePath:     'contact[].countryCode',
        componentUIId: keyTrans.components.contactDetailsForm,
        fieldUIId:     keyTrans.fields.contactCountryExtensionCode,
        required:      true,
    },
    mobileNumber: {
        dtoPath:       'passenger.contact[].mobileNumber.mobileNumber',
        statePath:     'contact[].mobileNumber.mobileNumber',
        componentUIId: keyTrans.components.contactDetailsForm,
        fieldUIId:     keyTrans.fields.contactNumber,
        required:      true,
    },
    email: {
        dtoPath:       'passenger.contact[].email.email',
        statePath:     'contact[].email.email',
        componentUIId: keyTrans.components.contactDetailsForm,
        fieldUIId:     keyTrans.fields.contactEmailId,
        required:      true,
    },

    // Address Details
    addressPurpose: {
        dtoPath:       'passenger.address[].addressPurpose',
        statePath:     'address[].addressPurpose',
        componentUIId: keyTrans.components.addressDetailsForm,
        fieldUIId:     keyTrans.fields.addressCategory,
        required:      true,
    },
    street: {
        dtoPath:       'passenger.address[].street',
        statePath:     'address[].street',
        componentUIId: keyTrans.components.addressDetailsForm,
        fieldUIId:     keyTrans.fields.addressStreet,
        required:      true,
    },
    city: {
        dtoPath:       'passenger.address[].city',
        statePath:     'address[].city',
        componentUIId: keyTrans.components.addressDetailsForm,
        fieldUIId:     keyTrans.fields.addressCity,
        required:      true,
    },
    state: {
        dtoPath:       'passenger.address[].state',
        statePath:     'address[].state',
        componentUIId: keyTrans.components.addressDetailsForm,
        fieldUIId:     keyTrans.fields.addressState,
        required:      true,
    },
    country: {
        dtoPath:       'passenger.address[].country',
        statePath:     'address[].country',
        componentUIId: keyTrans.components.addressDetailsForm,
        fieldUIId:     keyTrans.fields.addressCountry,
        required:      true,
    },
    postalCode: {
        dtoPath:       'passenger.address[].postalCode',
        statePath:     'address[].postalCode',
        componentUIId: keyTrans.components.addressDetailsForm,
        fieldUIId:     keyTrans.fields.addressPostalCode,
        required:      true,
    },

    // Travel Document
    travelDocumentTitle: {
        dtoPath:       'passenger.travelDocument[].title',
        statePath:     'travelDocument[].title',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentTitle,
        required:      true,
    },
    travelDocumentFirstName: {
        dtoPath:       'passenger.travelDocument[].firstName',
        statePath:     'travelDocument[].firstName',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentFirstName,
        required:      true,
    },
    travelDocumentLastName: {
        dtoPath:       'passenger.travelDocument[].lastName',
        statePath:     'travelDocument[].lastName',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentLastName,
        required:      true,
    },
    travelDocumentGender: {
        dtoPath:       'passenger.travelDocument[].gender',
        statePath:     'travelDocument[].gender',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentGender,
        required:      true,
    },
    travelDocumentType: {
        dtoPath:       'passenger.travelDocument[].DocumentType',
        statePath:     'travelDocument[].DocumentType',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentType,
        required:      true,
    },
    travelDocumentNumber: {
        dtoPath:       'passenger.travelDocument[].number',
        statePath:     'travelDocument[].number',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentNumber,
        required:      true,
    },
    travelDocumentIssuanceDate: {
        dtoPath:       'passenger.travelDocument[].issuanceDate',
        statePath:     'travelDocument[].issuanceDate',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentIssuanceDate,
        required:      true,
    },
    travelDocumentExpiryDate: {
        dtoPath:       'passenger.travelDocument[].expiryDate',
        statePath:     'travelDocument[].expiryDate',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentExpiryDate,
        required:      true,
    },
    travelDocumentIssuanceCountry: {
        dtoPath:       'passenger.travelDocument[].issuanceCountry',
        statePath:     'travelDocument[].issuanceCountry',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentIssuanceCountry,
        required:      true,
    },
    travelDocumentNationality: {
        dtoPath:       'passenger.travelDocument[].nationality',
        statePath:     'travelDocument[].nationality',
        componentUIId: keyTrans.components.travelDocumentDetailsForm,
        fieldUIId:     keyTrans.fields.travelDocumentNationality,
        required:      true,
    },

} satisfies Record<string, PassengerFieldMapping>

export type PassengerFieldMappingKey = keyof typeof passengerFieldMappings