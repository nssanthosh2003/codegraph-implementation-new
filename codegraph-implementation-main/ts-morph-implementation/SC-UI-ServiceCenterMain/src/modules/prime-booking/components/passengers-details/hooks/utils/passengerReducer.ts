import { PassengerState, PassengerAction, PassengerReducerState, PassengerAssociation } from './types'
import { PassengerErrorType, PassengerErrorData, CombinedPassengerData } from '../../models/PassengerDetails.models'
import keyTrans from '@/ui-key-translation.json'
import {
    createDefaultPersonalDetails,
    createDefaultContactInfo,
    createDefaultAddressInfo,
    createDefaultTravelDocument,
    createDefaultPersonalErrors,
    createDefaultAddressErrors,
    createDefaultContactErrors,
    createDefaultTravelDocumentErrors,
    initializeDropdownValues,
    initializeDropdownErrors
} from '../../utils/passengerReducer.utils'
import { isValid } from 'date-fns'
import { FormType } from '../../models/Config.models'
import { fieldConfig } from '../../config/passengerField.config'
import { passengerFieldMappings } from '../../config/passengerFieldMapping.config'
// import { passengerConfig } from '../../config/DemoPassenger.config.impl'
import { dynamicPassengerConfig as passengerConfig } from '../../config/DynamicPassengers.config.impl'
import { getCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { fieldMiddleWare } from '@/shared/services/middleware'

const getByPath = (source: unknown, path: string): unknown => {
    if (!source || !path) return undefined
    return path.split('.').reduce<unknown>((acc, part) => {
        if (acc === undefined || acc === null) return undefined
        return (acc as Record<string, unknown>)[part]
    }, source)
}

const isValueEmpty = (value: unknown): boolean => {
    if (value === undefined || value === null) return true
    if (typeof value === 'string') return value.trim() === ''
    if (Array.isArray(value)) return value.length === 0
    if (value instanceof Date) return Number.isNaN(value.getTime())

    if (typeof value === 'object') {
        const objectValues = Object.values(value as Record<string, unknown>)
        if (objectValues.length === 0) return true
        return objectValues.every(item => isValueEmpty(item))
    }

    return false
}

const hasMissingRequiredValue = (
    passenger: CombinedPassengerData,
    options?: { ignoreDobForAdultNonSecure?: boolean; isFirstAdult?: boolean }
): boolean => {
    const currentFeatureUIID = getCurrentFeatureUIID()
    const configuredFieldUIIds = new Set(
        (passengerConfig.getFieldConfig(passenger.passengerType)?.fieldConfigs || []).map(field => field.ui_id)
    )

    return Object.entries(passengerFieldMappings).some(([, mapping]) => {
        // If type-specific field config exists, validate only configured fields.
        if (configuredFieldUIIds.size > 0 && !configuredFieldUIIds.has(mapping.fieldUIId)) {
            return false
        }

        const isRequired = currentFeatureUIID
            ? fieldMiddleWare.isRequired(
                currentFeatureUIID,
                mapping.componentUIId,
                mapping.fieldUIId,
                mapping.required
            )
            : mapping.required

        if (!isRequired) return false

        // Title is optional by default, but permission-required must be honored.
        if (mapping.fieldUIId === keyTrans.fields.passengerTitle && !isRequired) return false

        // Country extension is no longer collected in the UI.
        if (mapping.fieldUIId === keyTrans.fields.contactCountryExtensionCode) return false

        // Country extension is no longer collected in the UI.
        if (mapping.fieldUIId === keyTrans.fields.contactCountryExtensionCode) return false

        const { statePath } = mapping

        // Contact array fields
        if (statePath.startsWith('contact[].')) {
            if (!options?.isFirstAdult) return false
            if (!passenger.contact || passenger.contact.length === 0) return true
            const fieldPath = statePath.replace('contact[].', '')
            return isValueEmpty(getByPath(passenger.contact[0], fieldPath))
        }

        // Address fields apply only to first adult. Travel document fields are validated separately.
        if (statePath.startsWith('address[].')) {
            if (!options?.isFirstAdult) return false
            if (!passenger.address || passenger.address.length === 0) return true
            const fieldPath = statePath.replace('address[].', '')
            return isValueEmpty(getByPath(passenger.address[0], fieldPath))
        }

        if (statePath.startsWith('travelDocument[].')) {
            return false
        }

        // personalDetails fields
        const fieldPath = statePath.replace('personalDetails.', '')

        // associationId is mandatory only for infants
        if (fieldPath === 'associationId' && passenger.passengerType !== 'INF') {
            return false
        }

        // DOB is not mandatory for ADT when secure flight is disabled.
        if (
            fieldPath === 'dob'
            // && options?.ignoreDobForAdultNonSecure
            && passenger.passengerType === 'ADT'
            && !passenger.isSecureFlight
            && !isRequired
        ) {
            return false
        }

        return isValueEmpty(getByPath(passenger.personalDetails, fieldPath))
    })
}


// Create initial passenger state with optional error state
export const createInitialPassengerState = (
    passengerId: string,
    passengerTypeCode: string,
    initialErrorState?: Partial<PassengerErrorData>
): PassengerState => ({
    id: passengerId,
    typeIndex: -1,
    passengerType: passengerTypeCode,
    personalDetails: createDefaultPersonalDetails(),
    contact: [createDefaultContactInfo()],
    address: [createDefaultAddressInfo()],
    travelDocument: [], // Start with empty travel documents
    isSecureFlight: false,
    // Initialize isPrimaryContact: false for adults, undefined for others
    isPrimaryContact: passengerTypeCode === 'ADT' ? false : undefined,
    isContactInfoToggleActive: true,
    _apiData: {
        passengerTypeCode,
        oldPassengerId: passengerId
    },
    isLoading: false,
    isDirty: false,
    errorInformation: {
        id: passengerId,
        typeIndex: -1,
        passengerType: passengerTypeCode,
        personalDetails: createDefaultPersonalErrors(),
        contact: [createDefaultContactErrors()],
        address: [createDefaultAddressErrors()],
        travelDocument: [], // Start with empty travel document errors
        resetFlag: false,
        ...initialErrorState // Override with provided error state if any
    }
})

// Passenger Reducer - Updated to work with PassengerReducerState that includes associations
export function passengerReducer(
    state: PassengerReducerState,
    action: PassengerAction
): PassengerReducerState {
    switch (action.type) {
        // Set isSecureFlight for all passengers
        case 'SET_SECURE_FLIGHT': {
            const { isSecureFlight } = action.payload;
            return {
                ...state,
                passengers: state.passengers.map(passenger => ({
                    ...passenger,
                    isSecureFlight
                }))
            };
        }
        // Personal Details Actions
        case 'UPDATE_PERSONAL_DETAILS': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]
            
            // Clear error flags for updated fields
            const updatedErrors = { ...passenger.errorInformation.personalDetails }
            Object.keys(action.payload).forEach(key => {
                updatedErrors[key as keyof typeof updatedErrors] = PassengerErrorType.FALSE
            })

            const updatedPassenger = {
                ...passenger,
                personalDetails: {
                    ...passenger.personalDetails,
                    ...action.payload
                },
                errorInformation: {
                    ...passenger.errorInformation,
                    personalDetails: updatedErrors
                },
                isDirty: true
            }
            updatedPassengers[action.passengerIndex] = updatedPassenger

            // If firstName or lastName changed, update association titles for this passenger
            const updatedAssociations = state.associations.map(association => {
                if (association.passengerId === updatedPassenger.id) {
                    return association
                }
                return association
            })

            return {
                ...state,
                passengers: updatedPassengers,
                associations: updatedAssociations
            }
        }

        // Contact Info Actions
        case 'UPDATE_CONTACT_INFO': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index, data } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]
            const newContact = [...(passenger.contact || [])]
            const newContactErrors = [...(passenger.errorInformation.contact || [])]

            if (index >= 0 && index < newContact.length) {
                newContact[index] = {
                    ...newContact[index],
                    ...data
                }
                // Clear error flags for updated fields
                if (newContactErrors[index]) {
                    const updatedContactError = { ...newContactErrors[index] }
                    Object.keys(data).forEach(key => {
                        updatedContactError[key as keyof typeof updatedContactError] = PassengerErrorType.FALSE
                    })
                    newContactErrors[index] = updatedContactError
                }
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                contact: newContact,
                errorInformation: {
                    ...passenger.errorInformation,
                    contact: newContactErrors
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'ADD_CONTACT_INFO': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]

            // Create new contact item - either use provided data or create default
            let newContactInfo = action.payload || createDefaultContactInfo()
            let newContactErrors = createDefaultContactErrors()

            // Initialize dropdown values and errors for the new contact if fieldConfig is provided
            if (action.fieldConfigWrapper && action.fieldConfigWrapper.fieldConfigs) {
                const { fieldConfigs } = action.fieldConfigWrapper
                
                // Initialize dropdown values for new contact
                const contactInitialized = initializeDropdownValues(
                    passenger.personalDetails,
                    [newContactInfo], // Initialize just the new contact
                    passenger.address || [],
                    passenger.travelDocument || [],
                    action.fieldConfigWrapper
                )
                newContactInfo = contactInitialized.contact[0] // Get the initialized contact
                
                // Initialize error states for new contact
                const errorsInitialized = initializeDropdownErrors(
                    passenger.errorInformation.personalDetails,
                    [newContactErrors], // Initialize just the new contact errors
                    passenger.errorInformation.address || [],
                    passenger.errorInformation.travelDocument || [],
                    action.fieldConfigWrapper,
                    passenger.personalDetails,
                    [newContactInfo], // Pass the initialized contact data
                    passenger.address || [],
                    passenger.travelDocument || []
                )
                newContactErrors = errorsInitialized.contactErrors[0] // Get the initialized contact errors
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                contact: [
                    ...(passenger.contact || []),
                    newContactInfo
                ],
                errorInformation: {
                    ...passenger.errorInformation,
                    contact: [
                        ...(passenger.errorInformation.contact || []),
                        newContactErrors
                    ]
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'REMOVE_CONTACT_INFO': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]

            const newContact = (passenger.contact || []).filter((_, i) => i !== index)
            const newContactErrors = (passenger.errorInformation.contact || []).filter((_, i) => i !== index)

            // Ensure at least one contact info remains
            const finalContact = newContact.length > 0 ? newContact : [createDefaultContactInfo()]
            const finalContactErrors = newContactErrors.length > 0 ? newContactErrors : [createDefaultContactErrors()]

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                contact: finalContact,
                errorInformation: {
                    ...passenger.errorInformation,
                    contact: finalContactErrors
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        // Address Info Actions
        case 'UPDATE_ADDRESS_INFO': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index, data } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]
            const newAddress = [...(passenger.address || [])]
            const newAddressErrors = [...(passenger.errorInformation.address || [])]

            if (index >= 0 && index < newAddress.length) {
                newAddress[index] = {
                    ...newAddress[index],
                    ...data
                }
                // Clear error flags for updated fields
                if (newAddressErrors[index]) {
                    const updatedAddressError = { ...newAddressErrors[index] }
                    Object.keys(data).forEach(key => {
                        updatedAddressError[key as keyof typeof updatedAddressError] = PassengerErrorType.FALSE
                    })
                    newAddressErrors[index] = updatedAddressError
                }
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                address: newAddress,
                errorInformation: {
                    ...passenger.errorInformation,
                    address: newAddressErrors
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'ADD_ADDRESS_INFO': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]

            // Create new address item - either use provided data or create default
            let newAddressInfo = action.payload || createDefaultAddressInfo()
            let newAddressErrors = createDefaultAddressErrors()

            // Initialize dropdown values and errors for the new address if fieldConfig is provided
            if (action.fieldConfigWrapper && action.fieldConfigWrapper.fieldConfigs) {
                const { fieldConfigs } = action.fieldConfigWrapper
                
                // Initialize dropdown values for new address
                const addressInitialized = initializeDropdownValues(
                    passenger.personalDetails,
                    passenger.contact || [],
                    [newAddressInfo], // Initialize just the new address
                    passenger.travelDocument || [],
                    action.fieldConfigWrapper
                )
                newAddressInfo = addressInitialized.address[0] // Get the initialized address
                
                // Initialize error states for new address
                const errorsInitialized = initializeDropdownErrors(
                    passenger.errorInformation.personalDetails,
                    passenger.errorInformation.contact || [],
                    [newAddressErrors], // Initialize just the new address errors
                    passenger.errorInformation.travelDocument || [],
                    action.fieldConfigWrapper,
                    passenger.personalDetails,
                    passenger.contact || [],
                    [newAddressInfo], // Pass the initialized address data
                    passenger.travelDocument || []
                )
                newAddressErrors = errorsInitialized.addressErrors[0] // Get the initialized address errors
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                address: [
                    ...(passenger.address || []),
                    newAddressInfo
                ],
                errorInformation: {
                    ...passenger.errorInformation,
                    address: [
                        ...(passenger.errorInformation.address || []),
                        newAddressErrors
                    ]
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'REMOVE_ADDRESS_INFO': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]

            const newAddress = (passenger.address || []).filter((_, i) => i !== index)
            const newAddressErrors = (passenger.errorInformation.address || []).filter((_, i) => i !== index)

            // Ensure at least one address info remains
            const finalAddress = newAddress.length > 0 ? newAddress : [createDefaultAddressInfo()]
            const finalAddressErrors = newAddressErrors.length > 0 ? newAddressErrors : [createDefaultAddressErrors()]

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                address: finalAddress,
                errorInformation: {
                    ...passenger.errorInformation,
                    address: finalAddressErrors
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        // Travel Document Actions
        case 'UPDATE_TRAVEL_DOCUMENT': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index, data } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]
            const newTravelDocument = [...(passenger.travelDocument || [])]
            const newTravelDocErrors = [...(passenger.errorInformation.travelDocument || [])]

            if (index >= 0 && index < newTravelDocument.length) {
                newTravelDocument[index] = {
                    ...newTravelDocument[index],
                    ...data
                }
                // Clear error flags for updated fields
                if (newTravelDocErrors[index]) {
                    const updatedTravelDocError = { ...newTravelDocErrors[index] }
                    Object.keys(data).forEach(key => {
                        updatedTravelDocError[key as keyof typeof updatedTravelDocError] = PassengerErrorType.FALSE
                    })
                    newTravelDocErrors[index] = updatedTravelDocError
                }
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                travelDocument: newTravelDocument,
                errorInformation: {
                    ...passenger.errorInformation,
                    travelDocument: newTravelDocErrors
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'ADD_TRAVEL_DOCUMENT': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]

            // Create new travel document item - either use provided data or create default
            let newTravelDocument = action.payload || createDefaultTravelDocument()
            let newTravelDocumentErrors = createDefaultTravelDocumentErrors()

            // Initialize dropdown values and errors for the new travel document if fieldConfig is provided
            if (action.fieldConfigWrapper && action.fieldConfigWrapper.fieldConfigs) {
                const { fieldConfigs } = action.fieldConfigWrapper
                
                // Initialize dropdown values for new travel document
                const travelDocInitialized = initializeDropdownValues(
                    passenger.personalDetails,
                    passenger.contact || [],
                    passenger.address || [],
                    [newTravelDocument], // Initialize just the new travel document
                    action.fieldConfigWrapper
                )
                newTravelDocument = travelDocInitialized.travelDocument[0] // Get the initialized travel document
                
                // Initialize error states for new travel document
                const errorsInitialized = initializeDropdownErrors(
                    passenger.errorInformation.personalDetails,
                    passenger.errorInformation.contact || [],
                    passenger.errorInformation.address || [],
                    [newTravelDocumentErrors], // Initialize just the new travel document errors
                    action.fieldConfigWrapper,
                    passenger.personalDetails,
                    passenger.contact || [],
                    passenger.address || [],
                    [newTravelDocument] // Pass the initialized travel document data
                )
                newTravelDocumentErrors = errorsInitialized.travelDocumentErrors[0] // Get the initialized travel document errors
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                travelDocument: [
                    ...(passenger.travelDocument || []),
                    newTravelDocument
                ],
                errorInformation: {
                    ...passenger.errorInformation,
                    travelDocument: [
                        ...(passenger.errorInformation.travelDocument || []),
                        newTravelDocumentErrors
                    ]
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'REMOVE_TRAVEL_DOCUMENT': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]

            const newTravelDocument = (passenger.travelDocument || []).filter((_, i) => i !== index)
            const newTravelDocumentErrors = (passenger.errorInformation.travelDocument || []).filter((_, i) => i !== index)

            // Ensure at least one travel document remains
            const finalTravelDocument = newTravelDocument.length > 0 ? newTravelDocument : [createDefaultTravelDocument()]
            const finalTravelDocumentErrors = newTravelDocumentErrors.length > 0 ? newTravelDocumentErrors : [createDefaultTravelDocumentErrors()]

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                travelDocument: finalTravelDocument,
                errorInformation: {
                    ...passenger.errorInformation,
                    travelDocument: finalTravelDocumentErrors
                },
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        // Error Management Actions
        case 'SET_PERSONAL_ERROR': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { field, errorType } = action.payload
            const updatedPassengers = [...state.passengers]

            updatedPassengers[action.passengerIndex] = {
                ...updatedPassengers[action.passengerIndex],
                errorInformation: {
                    ...updatedPassengers[action.passengerIndex].errorInformation,
                    personalDetails: {
                        ...updatedPassengers[action.passengerIndex].errorInformation.personalDetails,
                        [field]: errorType
                    }
                }
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'SET_CONTACT_ERROR': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index, field, errorType } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]
            const newContactErrors = [...(passenger.errorInformation.contact || [])]

            // Ensure the contact error array has enough entries
            while (newContactErrors.length <= index) {
                newContactErrors.push(createDefaultContactErrors())
            }

            newContactErrors[index] = {
                ...newContactErrors[index],
                [field]: errorType
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                errorInformation: {
                    ...passenger.errorInformation,
                    contact: newContactErrors
                }
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'SET_ADDRESS_ERROR': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index, field, errorType } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]
            const newAddressErrors = [...(passenger.errorInformation.address || [])]

            // Ensure the address error array has enough entries
            while (newAddressErrors.length <= index) {
                newAddressErrors.push(createDefaultAddressErrors())
            }

            newAddressErrors[index] = {
                ...newAddressErrors[index],
                [field]: errorType
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                errorInformation: {
                    ...passenger.errorInformation,
                    address: newAddressErrors
                }
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'SET_TRAVEL_DOCUMENT_ERROR': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { index, field, errorType } = action.payload
            const updatedPassengers = [...state.passengers]
            const passenger = updatedPassengers[action.passengerIndex]
            const newTravelDocumentErrors = [...(passenger.errorInformation.travelDocument || [])]

            // Ensure the travel document error array has enough entries
            while (newTravelDocumentErrors.length <= index) {
                newTravelDocumentErrors.push(createDefaultTravelDocumentErrors())
            }

            newTravelDocumentErrors[index] = {
                ...newTravelDocumentErrors[index],
                [field]: errorType
            }

            updatedPassengers[action.passengerIndex] = {
                ...passenger,
                errorInformation: {
                    ...passenger.errorInformation,
                    travelDocument: newTravelDocumentErrors
                }
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        // Form State Actions
        case 'SET_DIRTY': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const updatedPassengers = [...state.passengers]
            updatedPassengers[action.passengerIndex] = {
                ...updatedPassengers[action.passengerIndex],
                isDirty: action.payload
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

         case 'RESET_PASSENGER': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const passengerToReset = state.passengers[action.passengerIndex]
            const { fieldConfigWrapper } = action.payload

             // Determine which sections are actually configured for this passenger type
        const hasContactFields = fieldConfigWrapper?.fieldConfigs?.some(f => f.formType === FormType.CONTACT) ?? true
        const hasAddressFields = fieldConfigWrapper?.fieldConfigs?.some(f => f.formType === FormType.ADDRESS) ?? true

            // Create default fresh data
            let personalDetails = createDefaultPersonalDetails()
            // let contact = passengerToReset.contact && passengerToReset.contact.length > 0
            //     ? passengerToReset.contact.map(() => createDefaultContactInfo())
            //     : [createDefaultContactInfo()]
            let contact = hasContactFields
        ? (passengerToReset.contact && passengerToReset.contact.length > 0
            ? passengerToReset.contact.map(() => createDefaultContactInfo())
            : [createDefaultContactInfo()])
        : []
            // let address = passengerToReset.address && passengerToReset.address.length > 0
            //     ? passengerToReset.address.map(() => createDefaultAddressInfo())
            //     : [createDefaultAddressInfo()]
                let address = hasAddressFields
        ? (passengerToReset.address && passengerToReset.address.length > 0
            ? passengerToReset.address.map(() => createDefaultAddressInfo())
            : [createDefaultAddressInfo()])
        : []
            let travelDocument = passengerToReset.travelDocument && passengerToReset.travelDocument.length > 0
                ? passengerToReset.travelDocument.map(() => createDefaultTravelDocument())
                : [createDefaultTravelDocument()]

            // Initialize dropdown values if field configuration is provided
            if (fieldConfigWrapper) {
                const initialized = initializeDropdownValues(
                    personalDetails,
                    contact,
                    address,
                    travelDocument,
                    fieldConfigWrapper
                )

                personalDetails = initialized.personalDetails
                contact = initialized.contact
                address = initialized.address
                travelDocument = initialized.travelDocument
            }

            // Create default error states
            let personalErrors = createDefaultPersonalErrors()
            // let contactErrors = contact.map(() => createDefaultContactErrors())
            // let addressErrors = address.map(() => createDefaultAddressErrors())
             let contactErrors = hasContactFields ? contact.map(() => createDefaultContactErrors()) : []
    let addressErrors = hasAddressFields ? address.map(() => createDefaultAddressErrors()) : []
            let travelDocumentErrors = travelDocument.map(() => createDefaultTravelDocumentErrors())

            // Initialize error states for dropdown fields that received valid values
            if (fieldConfigWrapper) {
                const errorInitialized = initializeDropdownErrors(
                    personalErrors,
                    contactErrors,
                    addressErrors,
                    travelDocumentErrors,
                    fieldConfigWrapper,
                    personalDetails,
                    contact,
                    address,
                    travelDocument
                )

                personalErrors = errorInitialized.personalErrors
                contactErrors = errorInitialized.contactErrors
                addressErrors = errorInitialized.addressErrors
                travelDocumentErrors = errorInitialized.travelDocumentErrors
            }

            // Reset specific passenger - create fresh state with initialized dropdowns
            const resetPassenger: CombinedPassengerData = {
                ...passengerToReset,
                personalDetails,
                contact,
                address,
                travelDocument,
                // Reset isPrimaryContact: false for adults, undefined for others
                isPrimaryContact: passengerToReset.passengerType === 'ADT' ? false : undefined,
                isContactInfoToggleActive: true,
                errorInformation: {
                    ...passengerToReset.errorInformation, // Preserve existing error structure
                    personalDetails: personalErrors,
                    contact: contactErrors,
                    address: addressErrors,
                    travelDocument: travelDocumentErrors,
                    // Toggle resetFlag to signal a reset occurred
                    resetFlag: !passengerToReset.errorInformation.resetFlag
                },
                isDirty: false
            }

            // Update the passengers array
            const updatedPassengers = [...state.passengers]
            updatedPassengers[action.passengerIndex] = resetPassenger

            // Update associations: clear any association that was selected by this passenger
            const updatedAssociations = state.associations.map(association =>
                association.selectedBy === passengerToReset.id
                    ? { ...association, isSelected: false, selectedBy: '' }
                    : association
            )

            return {
                ...state,
                passengers: updatedPassengers,
                associations: updatedAssociations
            }
        }

        case 'INITIALIZE_PASSENGER': {
            const { passengerId, initialData, initialErrorState } = action.payload

            // Create a CombinedPassengerData structure
            const passengerType = initialData?.passengerType || initialData?._apiData?.passengerTypeCode || 'ADT'
            const basePassenger: CombinedPassengerData = {
                id: passengerId,
                typeIndex: initialData?.typeIndex || -1,
                passengerType,
                personalDetails: initialData?.personalDetails || createDefaultPersonalDetails(),
                contact: initialData?.contact || [createDefaultContactInfo()],
                address: initialData?.address || [createDefaultAddressInfo()],
                travelDocument: initialData?.travelDocument || [createDefaultTravelDocument()],
                isSecureFlight: initialData?.isSecureFlight || false,
                // Initialize isPrimaryContact: false for adults, undefined for others
                isPrimaryContact: passengerType === 'ADT' ? (initialData?.isPrimaryContact ?? false) : undefined,
                isContactInfoToggleActive: initialData?.isContactInfoToggleActive ?? true,
                _apiData: initialData?._apiData || {
                    passengerTypeCode: passengerType,
                    oldPassengerId: passengerId
                },
                errorInformation: {
                    personalDetails: createDefaultPersonalErrors(),
                    contact: [createDefaultContactErrors()],
                    address: [createDefaultAddressErrors()],
                    travelDocument: [createDefaultTravelDocumentErrors()],
                    resetFlag: !initialErrorState?.resetFlag,
                    ...initialErrorState
                },
                isDirty: false
            }

            return {
                ...state,
                passengers: [...state.passengers, basePassenger]
            }
        }

        // Association Actions
        case 'INITIALIZE_ASSOCIATIONS': {
            return {
                ...state,
                associations: action.payload
            }
        }

        case 'UPDATE_ASSOCIATION_SELECTION': {
            const { passengerName, isSelected, selectedBy } = action.payload

            let updatedAssociations = state.associations;

            // If selecting an association (isSelected = true) and selectedBy is provided
            if (isSelected && selectedBy) {
                // First, remove any existing association selected by this infant
                updatedAssociations = updatedAssociations.map(association =>
                    association.selectedBy === selectedBy
                        ? { ...association, isSelected: false, selectedBy: '' }
                        : association
                )

                // Then set the new association by finding the passenger by name
                updatedAssociations = updatedAssociations.map(association =>
                    association.passengerTitle === passengerName
                        ? { ...association, isSelected: true, selectedBy }
                        : association
                )
            } else {
                // If deselecting or no selectedBy provided, find by name and update
                updatedAssociations = updatedAssociations.map(association =>
                    association.passengerTitle === passengerName
                        ? { ...association, isSelected, selectedBy: isSelected ? (selectedBy || '') : '' }
                        : association
                )
            }

            return {
                ...state,
                associations: updatedAssociations
            }
        }

        case 'UPDATE_ASSOCIATION_TITLE': {
            const { passengerId, passengerTitle } = action.payload

            const updatedAssociations = state.associations.map(association =>
                association.passengerId === passengerId
                    ? { ...association, passengerTitle }
                    : association
            )

            return {
                ...state,
                associations: updatedAssociations
            }
        }

        // Primary Contact Action (Adults only)
        case 'SET_PRIMARY_CONTACT': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { isPrimary } = action.payload
            const targetPassenger = state.passengers[action.passengerIndex]

            // Only allow primary contact for ADT (Adult) passengers
            if (targetPassenger.passengerType !== 'ADT') return state

            const updatedPassengers = [...state.passengers]

            // First, set the targeted passenger as primary or not
            updatedPassengers[action.passengerIndex] = {
                ...targetPassenger,
                isPrimaryContact: isPrimary,
                isDirty: true
            }

            // If setting this passenger as primary, ensure all other adults are not primary
            if (isPrimary) {
                for (let i = 0; i < updatedPassengers.length; i++) {
                    if (i !== action.passengerIndex &&
                        updatedPassengers[i].passengerType === 'ADT' &&
                        updatedPassengers[i].isPrimaryContact === true) {
                        updatedPassengers[i] = {
                            ...updatedPassengers[i],
                            isPrimaryContact: false,
                            isDirty: true
                        }
                    }
                }
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        case 'SET_CONTACT_INFO_TOGGLE': {
            if (action.passengerIndex < 0 || action.passengerIndex >= state.passengers.length) return state

            const { isActive } = action.payload
            const updatedPassengers = [...state.passengers]
            const targetPassenger = updatedPassengers[action.passengerIndex]

            updatedPassengers[action.passengerIndex] = {
                ...targetPassenger,
                isContactInfoToggleActive: isActive,
                isDirty: true
            }

            return {
                ...state,
                passengers: updatedPassengers
            }
        }

        // Set default primary contact - ensure at least one adult is primary
        case 'SET_DEFAULT_PRIMARY_CONTACT': {
            const adults = state.passengers.filter(p => p.passengerType === 'ADT');
            const hasPrimary = adults.some(p => p.isPrimaryContact === true);
            if (!hasPrimary && adults.length > 0) {
                const firstAdultId = adults[0].id;
                const updatedPassengers = state.passengers.map(p =>
                    p.id === firstAdultId && p.passengerType === 'ADT'
                        ? { ...p, isPrimaryContact: true, isDirty: true }
                        : p.passengerType === 'ADT' ? { ...p, isPrimaryContact: false } : p
                );
                return { ...state, passengers: updatedPassengers };
            }
            return state;
        }

        case 'REINITIALIZE_STATE': {
            return action.payload;
        }

        case 'CLEAR_ALL_DIRTY': {
            return {
                ...state,
                passengers: state.passengers.map(passenger => ({
                    ...passenger,
                    isDirty: false
                }))
            };
        }

        default:
            return state
    }
}

// Helper function to create initial associations from passengers
export const createInitialAssociations = (passengers: CombinedPassengerData[]): PassengerAssociation[] => {
    const getPassengerDisplayName = (firstName: string, lastName: string, defaultName: string, index: number): string => {
        // Simple implementation - can be enhanced later
        if (firstName || lastName) {
            return `${firstName} ${lastName}`.trim()
        }
        return `${defaultName} ${index}`
    }

    // Filter for ADT (Adult) passengers only
    const adtPassengers = passengers.filter(passenger =>
        passenger.passengerType === 'ADT'
    )

    return adtPassengers.map(passenger => {
        // Check if any passenger has this passenger as their association
        const associatedPassenger = passengers.find(p =>
            p.personalDetails.associationId === passenger.id
        )
        const isAssociated = !!associatedPassenger

        return {
            passengerId: passenger.id,
            passengerTitle: getPassengerDisplayName(
                passenger.personalDetails.firstName || '',
                passenger.personalDetails.lastName || '',
                `Adult`,
                passenger.typeIndex
            ),
            isSelected: isAssociated,
            selectedBy: isAssociated ? associatedPassenger?.id || '' : ''
        }
    })

}


// Computed selectors for derived state - Updated to work with PassengerReducerState
export const passengerSelectors = {
    // Check if any passenger has data filled
    hasAnyData: (state: PassengerReducerState): boolean => {
        return state.passengers.some(passenger => passengerSelectors.hasData(passenger))
    },

    // Check if specific passenger has any data filled
    hasData: (passenger: CombinedPassengerData): boolean => {
        const hasPersonalData = Object.values(passenger.personalDetails).some(value =>
            value !== '' && value !== undefined && value !== null
        )

        const hasContactData = (passenger.contact || []).some(contact =>
            Object.values(contact).some(value => {
                if (Array.isArray(value)) return value.length > 0
                return value !== '' && value !== undefined && value !== null
            })
        )

        const hasAddressData = (passenger.address || []).some(address =>
            Object.values(address).some(value =>
                value !== '' && value !== undefined && value !== null
            )
        )

        const hasTravelDocumentData = (passenger.travelDocument || []).some(travelDoc =>
            Object.values(travelDoc).some(value => {
                if (value instanceof Date) return true // Date objects are considered as data
                return value !== '' && value !== undefined && value !== null
            })
        )

        return hasPersonalData || hasContactData || hasAddressData || hasTravelDocumentData
    },

    // Check if any passenger has errors
    hasAnyErrors: (state: PassengerReducerState): boolean => {
        return state.passengers.some(passenger => passengerSelectors.hasErrors(passenger))
    },

    // Check if specific passenger has any errors
    hasErrors: (passenger: CombinedPassengerData): boolean => {
        return !isValid(passenger);
    },

    // Check if all passengers are valid (no true errors)
    areAllValid: (state: PassengerReducerState): boolean => {
        const adults = state.passengers.filter(p => p.passengerType === 'ADT');
        const firstAdultId = adults.length > 0 ? adults[0].id : null;
        const result = state.passengers.every(passenger =>
            passengerSelectors.isValid(passenger, passenger.id === firstAdultId)
        );
        return result;
    },

    // Check if specific passenger data is valid (no true errors)
    // isFirstAdult: when true, contact fields are mandatory; otherwise contact errors are skipped
    isValid: (passenger: CombinedPassengerData, isFirstAdult: boolean = true): boolean => {
        // Check if required fields have values (using middleware), with DOB exception for ADT non-secure-flight
        const ignoreDobForAdultNonSecure = passenger.passengerType === 'ADT' && !passenger.isSecureFlight
        if (hasMissingRequiredValue(passenger, { ignoreDobForAdultNonSecure, isFirstAdult })) {
            return false;
        }

        const hasLoyaltyProgram = !!passenger.personalDetails.loyaltyProgram?.trim();
        const hasMemberId = !!passenger.personalDetails.memberId?.trim();
        const hasAnyLoyaltyValue = hasLoyaltyProgram || hasMemberId;

        // Cross-field: if one loyalty field has a value, the other must also have a value
        if (hasAnyLoyaltyValue && !(hasLoyaltyProgram && hasMemberId)) {
            return false;
        }

        const hasntPersonalErrors = Object.entries(passenger.errorInformation.personalDetails).every(([key, error]) => {
            // For INF passengers, associationId is mandatory so include it in error checking
            if ((passenger.passengerType !== 'INF' && key === 'associationId')
                || (key === 'loyaltyProgram' && !hasAnyLoyaltyValue)
                || (key === 'memberId' && !hasAnyLoyaltyValue)
                || (key === 'dob' && passenger.passengerType === 'ADT' && !passenger.isSecureFlight)
                || (key === 'title' && (error === PassengerErrorType.INITIAL || error === PassengerErrorType.DISCARD || error === PassengerErrorType.FALSE))) {
                return true;
            }
            // if((passenger.passengerType == 'ADT') && key === 'dob'){
            //     return true;
            // }
            return error === PassengerErrorType.FALSE
        });

        const hiddenContactFields = new Set(['contactCategory', 'purpose', 'contactType', 'countryCode'])

        const hasntContactErrors = !isFirstAdult || (passenger.errorInformation.contact || []).every(contactErrors =>
            Object.entries(contactErrors).every(([key, error]) => {
                if (hiddenContactFields.has(key)) {
                    return true
                }
                return error === PassengerErrorType.FALSE
            })
        )

        const hasntAddressErrors = (passenger.errorInformation.address || []).every(addressErrors =>
            Object.values(addressErrors).every(error => error === PassengerErrorType.FALSE) // Only TRUE is considered an error
        )

        // Commented lines because travel documents is not displaye now, if travel documents displayed enable the lines

        // let hasntTravelDocumentErrors = true;

        // if (passenger.isSecureFlight) {
        //     hasntTravelDocumentErrors = (passenger.errorInformation.travelDocument || []).every(travelDocErrors =>
        //         Object.values(travelDocErrors).every(error => error === PassengerErrorType.FALSE) // Only TRUE is considered an error
        //     )
        // }


        return hasntPersonalErrors
            && hasntContactErrors
            && hasntAddressErrors
            // && hasntTravelDocumentErrors;
    },

    // Check if any passenger is dirty
    hasAnyDirty: (passengers: CombinedPassengerData[]): boolean => {
        return passengers.some(passenger => passenger.isDirty === true)
    },

    // Get passenger by index
    getByIndex: (passengers: CombinedPassengerData[], index: number): CombinedPassengerData | undefined => {
        return passengers[index]
    },

    // Get passenger by ID
    getById: (passengers: CombinedPassengerData[], id: string): CombinedPassengerData | undefined => {
        return passengers.find(passenger => passenger.id === id)
    }
}