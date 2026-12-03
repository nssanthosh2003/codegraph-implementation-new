import type { OneShotCartPassenger } from '../models/Passengerscommon.model'
import type { PassengerData, CombinedPassengerData } from '../models/PassengerDetails.models'
import { PassengerErrorType } from '../models/PassengerDetails.models'
import { passengerConfig } from '../config/DemoPassenger.config.impl'
import { FormType } from '../models/Config.models'
import { title } from 'process'

/**
 * Convert single API passenger to PassengerData format
 */
export const convertAPIPassengerToPassengerData = (apiPassenger: OneShotCartPassenger): CombinedPassengerData => {
    // Get field configuration for this passenger type
    const fieldConfigWrapper = passengerConfig.getFieldConfig(apiPassenger.passengerTypeCode);
    const fieldConfigs = fieldConfigWrapper?.fieldConfigs || [];
    
    // Check what form types are configured for this passenger type
    const hasContactFields = fieldConfigs.some(config => config.formType === FormType.CONTACT);
    const hasAddressFields = fieldConfigs.some(config => config.formType === FormType.ADDRESS);
    const hasTravelDocumentFields = fieldConfigs.some(config => config.formType === FormType.TRAVEL_DOCUMENT);

    // Initialize contact info only if contact fields are configured
    const contactInfo = hasContactFields ? [{
        contactCategory: [] ,
        purpose: [] ,
        contactType: '',
      mobileNumber: { tid: '', mobileNumber: '' },
        countryCode: '',
        email: { tid: '', email: '' },
        // Apply default values for dropdown fields
        // ...initializeDefaultFieldValues(fieldConfigs, FormType.CONTACT)
    }] : undefined;
    
    // Initialize contact error info only if contact fields are configured
    const contactErrorInfo = hasContactFields ? [{
        contactCategory: PassengerErrorType.INITIAL,
        purpose: PassengerErrorType.INITIAL,
        contactType: PassengerErrorType.INITIAL,
        mobileNumber: PassengerErrorType.INITIAL,
        countryCode: PassengerErrorType.INITIAL,
        email: PassengerErrorType.INITIAL
    }] : undefined;
    
    // Initialize address info only if address fields are configured
    const addressInfo = hasAddressFields ? [{
        addressPurpose: '',
        street: '',
        city: '',
        state: '',
        country: '',
        postalCode: '',
        // Apply default values for dropdown fields
        // ...initializeDefaultFieldValues(fieldConfigs, FormType.ADDRESS)
    }] : undefined;
    
    // Initialize address error info only if address fields are configured
    const addressErrorInfo = hasAddressFields ? [{
        addressPurpose: PassengerErrorType.INITIAL,
        street: PassengerErrorType.INITIAL,
        city: PassengerErrorType.INITIAL,
        state: PassengerErrorType.INITIAL,
        country: PassengerErrorType.INITIAL,
        postalCode: PassengerErrorType.INITIAL
    }] : undefined;

    const travelDocument = hasTravelDocumentFields ? [{
        title:'',
        firstName: '',
	        lastName: '',
            gender:'',
         DocumentType: '',
	        number: '',
	        issuanceDate: undefined,
	        expiryDate: undefined,
	        issuanceCountry: '',
	        nationality: ''
    }] : undefined;

    const travelDocumentErrorInfo = hasTravelDocumentFields ? [{
        title: PassengerErrorType.INITIAL,
	firstName: PassengerErrorType.INITIAL,
	lastName: PassengerErrorType.INITIAL,
    gender: PassengerErrorType.INITIAL,
        DocumentType:PassengerErrorType.INITIAL,
                number:PassengerErrorType.INITIAL,
                issuanceDate:PassengerErrorType.INITIAL,
                expiryDate:PassengerErrorType.INITIAL,
                issuanceCountry:PassengerErrorType.INITIAL,
                nationality:PassengerErrorType.INITIAL
    }] : undefined;

    return {
        id: apiPassenger.passengerId,
        passengerType: apiPassenger.passengerTypeCode,
        typeIndex: -1,
        personalDetails: {
            title: '',
            firstName: '',
            lastName: '',
            gender: '',
            dob: undefined,
            memberId: '',
            loyaltyProgram: '',
            associationId: '',
            frequentFlyerId: '',
            frequentFlyerTid: ''
        },
        contact: contactInfo,
        address: addressInfo,
        travelDocument: travelDocument,
        isSecureFlight: false,
        isPrimaryContact: apiPassenger.passengerTypeCode === 'ADT' ? false : undefined,

        _apiData: {
            passengerTypeCode: apiPassenger.passengerTypeCode,
            oldPassengerId: apiPassenger.oldPassengerId
        },
        // Error Information
        errorInformation: {
            personalDetails: {
                title: PassengerErrorType.INITIAL,
                firstName: PassengerErrorType.INITIAL,
                lastName: PassengerErrorType.INITIAL,
                gender: PassengerErrorType.INITIAL,
                dob: PassengerErrorType.INITIAL,
                memberId: PassengerErrorType.INITIAL,
                loyaltyProgram: PassengerErrorType.INITIAL,
                associationId: PassengerErrorType.INITIAL
            },
            contact: contactErrorInfo,
            address: addressErrorInfo,
            travelDocument: travelDocumentErrorInfo,
            resetFlag: false
        },
        isDirty: false
    }
}

/**
 * Process array of API passengers to CombinedPassengerData array with error information initialization
 */
export const processOneShotCartPassengers = (apiPassengers: OneShotCartPassenger[]): CombinedPassengerData[] => {
    return apiPassengers.map(convertAPIPassengerToPassengerData);
}