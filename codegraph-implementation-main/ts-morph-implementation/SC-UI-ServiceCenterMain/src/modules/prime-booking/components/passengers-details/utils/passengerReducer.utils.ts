import { PersonalDetail, ContactInfo, AddressInfo, PassengerErrorType, PersonalErrorDetail, ContactErrorInfo, AddressErrorInfo, PassengerErrorData, CombinedPassengerData, TravelDocument, TravelDocumentErrorDetail } from '../models/PassengerDetails.models'
import { FieldConfig, FieldConfigWrapper } from '../models/Config.models'
import { getPersonalUIKeyToFieldMaps } from './PersonalDetails.utils'
import { getAddressUIKeyToFieldMaps } from './AddressDetails.utils'
import { getTravelDocumentUIKeyToFieldMaps } from './TravelDocuments.utils'
import { getContactUIKeyToFieldMaps, getFirstOptionAsArray } from './ContactDetails.utils'
import keyTrans from '../../../../../ui-key-translation.json'

const createDefaultPersonalDetails = (): PersonalDetail => ({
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
})

const createDefaultContactInfo = (): ContactInfo => ({
    contactCategory:'',
    purpose: '',
    contactType: '',
    mobileNumber: {tid:'',mobileNumber:''},
    countryCode: '',
    email: {tid:'',email:''}
})

const createDefaultAddressInfo = (): AddressInfo => ({
    addressPurpose: '',
    street: '',
    city: '',
    state: '',
    country: '',
    postalCode: ''
})

const createDefaultTravelDocument = (): TravelDocument => ({
    title: '',
    firstName: '',
    lastName: '',
    gender: '',
    DocumentType: '',
    number: '',
    issuanceDate: undefined,
    expiryDate: undefined,
    issuanceCountry: '',
    nationality: ''
})

// Default error state initializers
const createDefaultPersonalErrors = (): PersonalErrorDetail => ({
    title: PassengerErrorType.INITIAL,
    firstName: PassengerErrorType.INITIAL,
    lastName: PassengerErrorType.INITIAL,
    gender: PassengerErrorType.INITIAL,
    dob: PassengerErrorType.INITIAL,
    memberId: PassengerErrorType.INITIAL,
    loyaltyProgram: PassengerErrorType.INITIAL,
    associationId: PassengerErrorType.INITIAL
})

const createDefaultContactErrors = (): ContactErrorInfo => ({
    contactCategory: PassengerErrorType.INITIAL,
    purpose: PassengerErrorType.INITIAL,
    contactType: PassengerErrorType.INITIAL,
    mobileNumber: PassengerErrorType.INITIAL,
    countryCode: PassengerErrorType.INITIAL,
    email: PassengerErrorType.INITIAL
})

const createDefaultAddressErrors = (): AddressErrorInfo => ({
    addressPurpose: PassengerErrorType.INITIAL,
    street: PassengerErrorType.INITIAL,
    city: PassengerErrorType.INITIAL,
    state: PassengerErrorType.INITIAL,
    country: PassengerErrorType.INITIAL,
    postalCode: PassengerErrorType.INITIAL
})

const createDefaultTravelDocumentErrors = (): TravelDocumentErrorDetail => ({
     title: PassengerErrorType.INITIAL,
    firstName: PassengerErrorType.INITIAL,
    lastName: PassengerErrorType.INITIAL,
    gender: PassengerErrorType.INITIAL,
    DocumentType: PassengerErrorType.INITIAL,
    number: PassengerErrorType.INITIAL,
    issuanceDate: PassengerErrorType.INITIAL,
    expiryDate: PassengerErrorType.INITIAL,
    issuanceCountry: PassengerErrorType.INITIAL,
    nationality: PassengerErrorType.INITIAL
})

export {
    createDefaultPersonalDetails,
    createDefaultContactInfo,
    createDefaultAddressInfo,
    createDefaultTravelDocument,
    createDefaultPersonalErrors,
    createDefaultContactErrors,
    createDefaultAddressErrors,
    createDefaultTravelDocumentErrors,
    initializeDropdownValues,
    initializeDropdownErrors
}

// Dropdown initialization utility functions
/**
 * Initialize dropdown values for a passenger based on field configuration
 * This replaces the resetFlag useEffect pattern with direct initialization in the reducer
 */
const initializeDropdownValues = (
    personalDetails: PersonalDetail,
    contact: ContactInfo[],
    address: AddressInfo[],
    travelDocument: TravelDocument[],
    fieldConfigWrapper: FieldConfigWrapper
): {
    personalDetails: PersonalDetail,
    contact: ContactInfo[],
    address: AddressInfo[],
    travelDocument: TravelDocument[]
} => {
    if (!fieldConfigWrapper || !fieldConfigWrapper.fieldConfigs) {
        return { personalDetails, contact, address, travelDocument }
    }

    const fieldConfigs = fieldConfigWrapper.fieldConfigs

    // Initialize Personal Details dropdowns
    const initializedPersonalDetails = initializePersonalDetailsDropdowns(personalDetails, fieldConfigs)
    
    // Initialize Contact dropdowns (for each contact)
    const initializedContact = contact.map(contactInfo => 
        initializeContactDropdowns(contactInfo, fieldConfigs)
    )
    
    // Initialize Address dropdowns (for each address)
    const initializedAddress = address.map(addressInfo => 
        initializeAddressDropdowns(addressInfo, fieldConfigs)
    )
    
    // Initialize Travel Document dropdowns (for each document)
    const initializedTravelDocument = travelDocument.map(docInfo => 
        initializeTravelDocumentDropdowns(docInfo, fieldConfigs)
    )

    return {
        personalDetails: initializedPersonalDetails,
        contact: initializedContact,
        address: initializedAddress,
        travelDocument: initializedTravelDocument
    }
}

/**
 * Initialize error information for dropdown fields that received valid default values
 * When dropdowns are initialized with valid values, their error state should be FALSE, not INITIAL
 */
const initializeDropdownErrors = (
    personalErrors: PersonalErrorDetail,
    contactErrors: ContactErrorInfo[],
    addressErrors: AddressErrorInfo[],
    travelDocumentErrors: TravelDocumentErrorDetail[],
    fieldConfigWrapper: FieldConfigWrapper,
    personalDetails: PersonalDetail,
    contact: ContactInfo[],
    address: AddressInfo[],
    travelDocument: TravelDocument[]
): {
    personalErrors: PersonalErrorDetail,
    contactErrors: ContactErrorInfo[],
    addressErrors: AddressErrorInfo[],
    travelDocumentErrors: TravelDocumentErrorDetail[]
} => {
    if (!fieldConfigWrapper || !fieldConfigWrapper.fieldConfigs) {
        return { personalErrors, contactErrors, addressErrors, travelDocumentErrors }
    }

    const fieldConfigs = fieldConfigWrapper.fieldConfigs

    // Initialize Personal Details dropdown errors
    const initializedPersonalErrors = initializePersonalDetailsDropdownErrors(personalErrors, fieldConfigs, personalDetails)
    
    // Initialize Contact dropdown errors (for each contact)
    const initializedContactErrors = contactErrors.map((contactError, index) => 
        initializeContactDropdownErrors(contactError, fieldConfigs, contact[index])
    )
    
    // Initialize Address dropdown errors (for each address)
    const initializedAddressErrors = addressErrors.map((addressError, index) => 
        initializeAddressDropdownErrors(addressError, fieldConfigs, address[index])
    )
    
    // Initialize Travel Document dropdown errors (for each document)
    const initializedTravelDocumentErrors = travelDocumentErrors.map((docError, index) => 
        initializeTravelDocumentDropdownErrors(docError, fieldConfigs, travelDocument[index])
    )

    return {
        personalErrors: initializedPersonalErrors,
        contactErrors: initializedContactErrors,
        addressErrors: initializedAddressErrors,
        travelDocumentErrors: initializedTravelDocumentErrors
    }
}

/**
 * Initialize personal details dropdown values
 * Only initialize if field is empty - preserves existing values
 */
const initializePersonalDetailsDropdowns = (
    personalDetails: PersonalDetail,
    fieldConfigs: FieldConfig[]
): PersonalDetail => {
    const updatedPersonalDetails = { ...personalDetails }
    
    getPersonalUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            // Skip title — it should default to empty so the 'Select Title' placeholder shows
            if (mapping.UIKey === 'passengerTitle') return

            const fieldName = mapping.field as keyof PersonalDetail
            const currentValue = (updatedPersonalDetails as any)[fieldName]
            
            // Only initialize if field is empty/undefined - preserve existing values
            if (!currentValue || currentValue === '') {
                (updatedPersonalDetails as any)[fieldName] = fieldConfig.allowedValues[0].value
            }
        }
    })
    
    return updatedPersonalDetails
}

/**
 * Initialize contact dropdown values
 * Only initialize if field is empty - preserves existing values
 */
const initializeContactDropdowns = (
    contact: ContactInfo,
    fieldConfigs: FieldConfig[]
): ContactInfo => {
    const updatedContact = { ...contact }
    
    getContactUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            const fieldName = mapping.field as keyof ContactInfo
            const currentValue = (updatedContact as any)[fieldName]
            
            if (mapping.isMultiValued) {
                // For multi-valued fields, preserve existing arrays with multiple values
                if (!currentValue) {
                    // No value at all - initialize with first option
                    ;(updatedContact as any)[fieldName] = getFirstOptionAsArray(fieldConfig.allowedValues)
                } else if (!Array.isArray(currentValue)) {
                    // Value exists but is not an array - wrap it in an array or initialize
                    if (typeof currentValue === 'string' && currentValue !== '') {
                        ;(updatedContact as any)[fieldName] = [currentValue]
                    } else {
                        ;(updatedContact as any)[fieldName] = getFirstOptionAsArray(fieldConfig.allowedValues)
                    }
                } else if (currentValue.length === 0) {
                    // Empty array - initialize with first option
                    ;(updatedContact as any)[fieldName] = getFirstOptionAsArray(fieldConfig.allowedValues)
                }
                // If currentValue is a valid array with items, don't touch it - preserve as-is
            } else {
                // For single-valued fields, only initialize if empty
                if (!currentValue || currentValue === '') {
                    ;(updatedContact as any)[fieldName] = fieldConfig.allowedValues[0].value
                }
                // If currentValue has a value, preserve it
            }
        }
    })
    
    return updatedContact
}

/**
 * Initialize address dropdown values
 * Only initialize if field is empty - preserves existing values
 */
const initializeAddressDropdowns = (
    address: AddressInfo,
    fieldConfigs: FieldConfig[]
): AddressInfo => {
    const updatedAddress = { ...address }
    
    getAddressUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            // Set first dropdown value as default (except for country which has special handling)
            if (mapping.UIKey !== 'addressCountry') {
                const fieldName = mapping.field as keyof AddressInfo
                const currentValue = (updatedAddress as any)[fieldName]
                
                // Only initialize if field is empty/undefined - preserve existing values
                if (!currentValue || currentValue === '') {
                    (updatedAddress as any)[fieldName] = fieldConfig.allowedValues[0].value
                }
            }
        }
    })
    
    return updatedAddress
}

/**
 * Initialize travel document dropdown values
 * Only initialize if field is empty - preserves existing values
 */
const initializeTravelDocumentDropdowns = (
    travelDocument: TravelDocument,
    fieldConfigs: FieldConfig[]
): TravelDocument => {
    const updatedTravelDocument = { ...travelDocument }
    
    getTravelDocumentUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            // Set first dropdown value as default (except for nationality and issuance country which have special handling)
            if (mapping.UIKey !== 'travelDocumentNationality' && mapping.UIKey !== 'travelDocumentIssuanceCountry') {
                const fieldName = mapping.field as keyof TravelDocument
                const currentValue = (updatedTravelDocument as any)[fieldName]
                
                // Only initialize if field is empty/undefined - preserve existing values
                if (!currentValue || currentValue === '') {
                    (updatedTravelDocument as any)[fieldName] = fieldConfig.allowedValues[0].value
                }
            }
        }
    })
    
    return updatedTravelDocument
}

/**
 * Initialize personal details dropdown error states
 * Set error state to FALSE only for fields that have valid values
 */
const initializePersonalDetailsDropdownErrors = (
    personalErrors: PersonalErrorDetail,
    fieldConfigs: FieldConfig[],
    personalDetails: PersonalDetail
): PersonalErrorDetail => {
    const updatedPersonalErrors = { ...personalErrors }
    
    getPersonalUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            const fieldName = mapping.field as keyof PersonalErrorDetail
            const currentValue = (personalDetails as any)[mapping.field]
            
            // Set error state to FALSE only if field has valid value
            if (currentValue && currentValue !== '') {
                (updatedPersonalErrors as any)[fieldName] = PassengerErrorType.FALSE
            }
        }
    })
    
    return updatedPersonalErrors
}

/**
 * Initialize contact dropdown error states
 * Set error state to FALSE only for fields that have valid values
 */
const initializeContactDropdownErrors = (
    contactErrors: ContactErrorInfo,
    fieldConfigs: FieldConfig[],
    contact: ContactInfo
): ContactErrorInfo => {
    const updatedContactErrors = { ...contactErrors }
    
    getContactUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            const fieldName = mapping.field as keyof ContactErrorInfo
            const currentValue = (contact as any)[mapping.field]
            
            // Set error state to FALSE only if field has valid value
            let hasValidValue = false
            if (mapping.isMultiValued) {
                hasValidValue = currentValue && Array.isArray(currentValue) && currentValue.length > 0
            } else {
                hasValidValue = currentValue && currentValue !== ''
            }
            
            if (hasValidValue) {
                (updatedContactErrors as any)[fieldName] = PassengerErrorType.FALSE
            }
        }
    })
    
    return updatedContactErrors
}

/**
 * Initialize address dropdown error states
 * Set error state to FALSE only for fields that have valid values
 */
const initializeAddressDropdownErrors = (
    addressErrors: AddressErrorInfo,
    fieldConfigs: FieldConfig[],
    address: AddressInfo
): AddressErrorInfo => {
    const updatedAddressErrors = { ...addressErrors }
    
    getAddressUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            // Set error state to FALSE for non-country fields that have valid values
            if (mapping.UIKey !== 'addressCountry') {
                const fieldName = mapping.field as keyof AddressErrorInfo
                const currentValue = (address as any)[mapping.field]
                
                // Set error state to FALSE only if field has valid value
                if (currentValue && currentValue !== '') {
                    (updatedAddressErrors as any)[fieldName] = PassengerErrorType.FALSE
                }
            }
        }
    })
    
    return updatedAddressErrors
}

/**
 * Initialize travel document dropdown error states
 * Set error state to FALSE only for fields that have valid values
 */
const initializeTravelDocumentDropdownErrors = (
    travelDocumentErrors: TravelDocumentErrorDetail,
    fieldConfigs: FieldConfig[],
    travelDocument: TravelDocument
): TravelDocumentErrorDetail => {
    const updatedTravelDocumentErrors = { ...travelDocumentErrors }
    
    getTravelDocumentUIKeyToFieldMaps().forEach(mapping => {
        const fieldConfig = fieldConfigs.find(config => 
            config.ui_id === (keyTrans.fields as any)[mapping.UIKey]
        )
        
        if (fieldConfig && fieldConfig.allowedValues && fieldConfig.allowedValues.length > 0) {
            // Set error state to FALSE for non-country fields that have valid values
            if (mapping.UIKey !== 'travelDocumentNationality' && mapping.UIKey !== 'travelDocumentIssuanceCountry') {
                const fieldName = mapping.field as keyof TravelDocumentErrorDetail
                const currentValue = (travelDocument as any)[mapping.field]
                
                // Set error state to FALSE only if field has valid value
                if (currentValue && currentValue !== '') {
                    (updatedTravelDocumentErrors as any)[fieldName] = PassengerErrorType.FALSE
                }
            }
        }
    })
    
    return updatedTravelDocumentErrors
}
