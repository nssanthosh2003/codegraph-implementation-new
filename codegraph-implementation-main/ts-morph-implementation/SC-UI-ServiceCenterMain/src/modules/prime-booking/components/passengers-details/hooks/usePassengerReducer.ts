import { useReducer, useEffect, useCallback, useMemo, useRef } from 'react'
import { passengerReducer, passengerSelectors, createInitialAssociations } from './utils/passengerReducer'
import { passengerActions } from './utils/types'
import { getPassengerDisplayName } from '../utils/PassengerForm.utils'
import { initializeDropdownValues, initializeDropdownErrors, createDefaultContactInfo, createDefaultContactErrors, createDefaultAddressInfo, createDefaultAddressErrors } from '../utils/passengerReducer.utils'
import type { PassengerReducerState, PassengerAssociation } from './utils/types'
import type { PersonalDetail, ContactInfo, AddressInfo, PersonalErrorDetail, ContactErrorInfo, AddressErrorInfo, CombinedPassengerData, TravelDocument, TravelDocumentErrorDetail } from '../models/PassengerDetails.models'
import { PassengerErrorType } from '../models/PassengerDetails.models'
import type { FieldConfigWrapper } from '../models/Config.models'
import type { AbstractPassengerConfig } from '../config/abstract/AbstractPassenger.config'
import { FormType } from '../models/Config.models'


// Hook interface - Updated for PassengerReducerState management
interface UsePassengerReducerResult {
    // State - Now managing PassengerReducerState with passengers and associations
    passengers: CombinedPassengerData[]
    passengerAssociations: PassengerAssociation[]

    // Exposed state as CombinedPassengerData[] for downstream components
    getPassengerData: () => CombinedPassengerData[]

    // Individual Passenger Actions - All require passengerId
    updatePersonalDetails: (passengerId: string, data: Partial<PersonalDetail>) => void

    // Contact Info Actions
    updateContactInfo: (passengerId: string, index: number, data: Partial<ContactInfo>) => void
    addContactInfo: (passengerId: string) => void
    removeContactInfo: (passengerId: string, index: number) => void

    // Address Info Actions
    updateAddressInfo: (passengerId: string, index: number, data: Partial<AddressInfo>) => void
    addAddressInfo: (passengerId: string) => void
    removeAddressInfo: (passengerId: string, index: number) => void

     // Travel Document Actions
    updateTravelDocument: (passengerId: string, index: number, data: Partial<TravelDocument>) => void
    addTravelDocument: (passengerId: string) => void
    removeTravelDocument: (passengerId: string, index: number) => void

    // Form Actions
    resetPassenger: (passengerId: string) => void

    // Error Management Actions
    updatePersonalError: (passengerId: string, field: keyof PersonalErrorDetail, errorType: PassengerErrorType) => void
    updateContactError: (passengerId: string, index: number, field: keyof ContactErrorInfo, errorType: PassengerErrorType) => void
    updateAddressError: (passengerId: string, index: number, field: keyof AddressErrorInfo, errorType: PassengerErrorType) => void
    updateTravelDocumentError: (passengerId: string, index: number, field: keyof TravelDocumentErrorDetail, errorType: PassengerErrorType) => void

    // Computed Properties
    isAllValid: boolean
    hasAnyErrors: () => boolean
    getPassengerTitle: (passengerId: string, defaultPassengerName: string) => string

    // Passenger Association Management - Now managed by reducer with selectedBy support, uses passenger names
    updateAssociationSelection: (passengerName: string, isSelected: boolean, selectedBy?: string) => void
    
    // Secure Flight Management
    setSecureFlightForAll: (isSecureFlight: boolean) => void

    // Sync API-returned IDs (e.g. frequentFlyerId) directly into stateRef so the
    // unmount-save effect persists them to the store even when navigation and unmount
    // happen in the same React batch (before useEffect([state]) can fire).
    syncPassengerApiIds: (updates: Array<{ passengerId: string; frequentFlyerId?: string; frequentFlyerTid?: string }>) => void

    // Sync full API-enriched passengers (including contact ids) into stateRef so
    // unmount persistence cannot overwrite them with stale reducer data.
    syncPassengersSnapshot: (passengers: CombinedPassengerData[]) => void
    
    // Primary Contact Management (Adults only)
    setPrimaryContact: (passengerId: string, isPrimary: boolean) => void
    setContactInfoToggle: (passengerId: string, isActive: boolean) => void
    setDefaultPrimaryContact: () => CombinedPassengerData[]
    getAllPassengers: () => CombinedPassengerData[]
    clearAllDirty: () => void
}

// Store action hooks interface - Updated for simplified store
interface StoreActionHooks {
    updatePassengers: (passengerData: CombinedPassengerData[]) => void;
}

// Hook Options
interface UsePassengerReducerOptions {
    // Zustand store integration
    enablePersistence?: boolean
    autoSave?: boolean
    autoSaveDelay?: number
    // Store action hooks for component unmount operations
    storeActions?: StoreActionHooks
    // Passenger configuration for dropdown initialization
    passengerConfig?: AbstractPassengerConfig<any, any>
}

/**
 * Custom hook for managing multiple passengers' form state using useReducer
 * Acts as middleware between form components and Zustand store
 * Updated to manage array of passengers instead of single passenger
 * 
 * @param initialPassengers - Array of initial passenger data to populate the forms
 * @param options - Configuration options
 */
export function usePassengerReducer(
       
    initialPassengers: CombinedPassengerData[],
    options: UsePassengerReducerOptions = {}
): UsePassengerReducerResult {

    // Extract options with defaults
    const {
        enablePersistence, // DISABLED to prevent store update cycles
        autoSave = false, // Disabled auto-save as requested
        autoSaveDelay = 1000,
        storeActions,
        passengerConfig
    } = options

    // Create initial state with passengers and associations
    const getInitialReducerState = (): PassengerReducerState => {
        const passengers = initialPassengers.map(passenger => {
            // Start with the original passenger data
            let personalDetails = passenger.personalDetails
            let contact = passenger.contact
                ? (Array.isArray(passenger.contact) ? passenger.contact : [passenger.contact])
                : []
            let address = passenger.address
                ? (Array.isArray(passenger.address) ? passenger.address : [passenger.address])
                : []
            let travelDocument = passenger.travelDocument
                ? (Array.isArray(passenger.travelDocument) ? passenger.travelDocument : [passenger.travelDocument])
                : []

            // Apply dropdown initialization if passengerConfig is available
            if (passengerConfig && passenger.passengerType) {
                try {
                    const fieldConfigWrapper = passengerConfig.getFieldConfig(passenger.passengerType)
                    if (fieldConfigWrapper) {
                           // Ensure contact/address arrays are populated when config has those fields
                        // but external.utils initialized them as empty (DemoPassenger config not loaded)
                        const hasContactFields = fieldConfigWrapper.fieldConfigs.some(f => f.formType === FormType.CONTACT)
                        const hasAddressFields = fieldConfigWrapper.fieldConfigs.some(f => f.formType === FormType.ADDRESS)
                        if (hasContactFields && contact.length === 0) {
                            contact = [createDefaultContactInfo()]
                            passenger = {
                                ...passenger,
                                errorInformation: {
                                    ...passenger.errorInformation,
                                    contact: passenger.errorInformation.contact?.length
                                        ? passenger.errorInformation.contact
                                        : [createDefaultContactErrors()]
                                }
                            }
                        }
                        if (hasAddressFields && address.length === 0) {
                            address = [createDefaultAddressInfo()]
                            passenger = {
                                ...passenger,
                                errorInformation: {
                                    ...passenger.errorInformation,
                                    address: passenger.errorInformation.address?.length
                                        ? passenger.errorInformation.address
                                        : [createDefaultAddressErrors()]
                                }
                            }
                        }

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

                        // Also initialize error information for dropdown fields that received valid values
                        const errorInitialized = initializeDropdownErrors(
                            passenger.errorInformation.personalDetails,
                            passenger.errorInformation.contact || [],
                            passenger.errorInformation.address || [],
                            passenger.errorInformation.travelDocument || [],
                            fieldConfigWrapper,
                            personalDetails,
                            contact,
                            address,
                            travelDocument
                        )

                        // Update error information with initialized dropdown errors
                        const updatedErrorInformation = {
                            ...passenger.errorInformation,
                            personalDetails: errorInitialized.personalErrors,
                            contact: errorInitialized.contactErrors,
                            address: errorInitialized.addressErrors,
                            travelDocument: errorInitialized.travelDocumentErrors
                        }

                        return {
                            id: passenger.id,
                            typeIndex: passenger.typeIndex,
                            passengerType: passenger.passengerType,
                            personalDetails,
                            contact,
                            address,
                            travelDocument,
                            isSecureFlight: passenger.isSecureFlight,
                            isPrimaryContact: passenger.isPrimaryContact,
                            isContactInfoToggleActive: passenger.isContactInfoToggleActive ?? true,
                            _apiData: passenger._apiData,
                            errorInformation: updatedErrorInformation,
                            isDirty: false
                        }
                    }
                } catch (error) {
                    console.warn(`Could not initialize dropdowns for passenger type: ${passenger.passengerType}`, error)
                }
            }

            return {
                id: passenger.id,
                typeIndex: passenger.typeIndex,
                passengerType: passenger.passengerType,
                personalDetails,
                contact,
                address,
                travelDocument,
                isSecureFlight: passenger.isSecureFlight,
                isPrimaryContact: passenger.isPrimaryContact,
                isContactInfoToggleActive: passenger.isContactInfoToggleActive ?? true,
                _apiData: passenger._apiData,
                errorInformation: passenger.errorInformation,
                isDirty: false
            }
        });

        // Create associations from the passengers
        const associations = createInitialAssociations(passengers);

        return {
            passengers,
            associations
        };
    }

    // Initialize reducer with PassengerReducerState
    const [state, dispatch] = useReducer(
        passengerReducer,
        getInitialReducerState()
    )

    // Ref to store current state for unmount cleanup
    const stateRef = useRef(state)
    
    // // Update refs whenever state or options change
    useEffect(() => {
        stateRef.current = state
    }, [state])

    // // Re-sync reducer when initialPassengers changes externally (e.g. cart delete while panel is open)
    const prevPassengersRef = useRef(initialPassengers)
    useEffect(() => {
        if (prevPassengersRef.current !== initialPassengers) {
            prevPassengersRef.current = initialPassengers
            const newState = getInitialReducerState()
            
            // Reinitialize state with dropdown initialization applied
            dispatch(passengerActions.reinitializeState(newState))
        }
    }, [initialPassengers])

    // Component unmount hook - Save state to store when component unmounts
    // This effect should only run ONCE on mount, and cleanup only on unmount
    useEffect(() => {
        return () => {
            // Save passenger data to store on component unmount only if dirty
            if (enablePersistence && storeActions) {
                // Use ref to get current state at unmount time
                const currentPassengers = stateRef.current.passengers
                const hasDirtyPassengers = currentPassengers.some(passenger => passenger.isDirty === true)
                
                if (hasDirtyPassengers) {
                    storeActions.updatePassengers(currentPassengers)
                }
            }
        }
    }, []) // Empty dependency array - effect only runs once!

    // Set isSecureFlight for all passengers
        const setSecureFlightForAll = useCallback((isSecureFlight: boolean) => {
            dispatch(passengerActions.setSecureFlight(isSecureFlight));
        }, []);

    // Helper function to find passenger by ID
    const findPassengerIndex = useCallback((passengerId: string) => {
        return state.passengers.findIndex(p => p.id === passengerId)
    }, [state.passengers])

    // Primary Contact Management - Only for adults
    const setPrimaryContact = useCallback((passengerId: string, isPrimary: boolean) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.setPrimaryContact(passengerIndex, isPrimary))
    }, [findPassengerIndex])

    const setContactInfoToggle = useCallback((passengerId: string, isActive: boolean) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.setContactInfoToggle(passengerIndex, isActive))
    }, [findPassengerIndex])

    // Set default primary contact - ensure at least one adult is primary.
    // Also returns the updated passengers synchronously so callers don't have
    // to wait for the next render to get the correct state.
    const setDefaultPrimaryContact = useCallback((): CombinedPassengerData[] => {
        dispatch(passengerActions.setDefaultPrimaryContact())
        const updatedState = passengerReducer(stateRef.current, passengerActions.setDefaultPrimaryContact())
        return updatedState.passengers
    }, [])

    // Get all passengers (for checking if other adults are primary)
    const getAllPassengers = useCallback((): CombinedPassengerData[] => {
        return state.passengers
    }, [state.passengers])

    // Personal Details Actions - Updated to work with passengerId and auto-update association titles
    const updatePersonalDetails = useCallback((passengerId: string, data: Partial<PersonalDetail>) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        
        dispatch(passengerActions.updatePersonalDetails(passengerIndex, data))
        
        // Auto-update association title if firstName or lastName changed
        if (data.firstName !== undefined || data.lastName !== undefined) {
            // Get current passenger data to compute new title
            const currentPassenger = state.passengers[passengerIndex]
            const updatedPersonalDetails = { ...currentPassenger.personalDetails, ...data }
            
            // Compute new passenger title
            const passengerTypeDisplayName = currentPassenger.passengerType === 'ADT' ? 'Adult'
                : 'Passenger'
            const newPassengerTitle = getPassengerDisplayName(
                updatedPersonalDetails.firstName || '',
                updatedPersonalDetails.lastName || '',
                passengerTypeDisplayName,
                currentPassenger.typeIndex
            )
            
            // Update association title for this passenger
            dispatch(passengerActions.updateAssociationTitle(passengerId, newPassengerTitle))
        }

    }, [findPassengerIndex, state.passengers])

    // Contact Info Actions - Updated to work with passengerId
    const updateContactInfo = useCallback((passengerId: string, index: number, data: Partial<ContactInfo>) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.updateContactInfo(passengerIndex, index, data))
    }, [findPassengerIndex])

    const addContactInfo = useCallback((passengerId: string) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        
        // Get field config for dropdown initialization
        let fieldConfigWrapper = undefined
        const passenger = state.passengers[passengerIndex]
        if (passengerConfig && passenger?.passengerType) {
            fieldConfigWrapper = passengerConfig.getFieldConfig(passenger.passengerType)
        }
        
        dispatch(passengerActions.addContactInfo(passengerIndex, undefined, fieldConfigWrapper))
    }, [findPassengerIndex, state.passengers, passengerConfig])

    const removeContactInfo = useCallback((passengerId: string, index: number) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.removeContactInfo(passengerIndex, index))
    }, [findPassengerIndex])

    // Address Info Actions - Updated to work with passengerId
    const updateAddressInfo = useCallback((passengerId: string, index: number, data: Partial<AddressInfo>) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.updateAddressInfo(passengerIndex, index, data))
    }, [findPassengerIndex])

    const addAddressInfo = useCallback((passengerId: string) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        
        // Get field config for dropdown initialization
        let fieldConfigWrapper = undefined
        const passenger = state.passengers[passengerIndex]
        if (passengerConfig && passenger?.passengerType) {
            fieldConfigWrapper = passengerConfig.getFieldConfig(passenger.passengerType)
        }
        
        dispatch(passengerActions.addAddressInfo(passengerIndex, undefined, fieldConfigWrapper))
    }, [findPassengerIndex, state.passengers, passengerConfig])

    const removeAddressInfo = useCallback((passengerId: string, index: number) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.removeAddressInfo(passengerIndex, index))
    }, [findPassengerIndex])

        // Travel Document Actions
    const updateTravelDocument = useCallback((passengerId: string, index: number, data: Partial<TravelDocument>) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.updateTravelDocument(passengerIndex, index, data))
    }, [findPassengerIndex])

    const addTravelDocument = useCallback((passengerId: string) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        
        // Get field config for dropdown initialization
        let fieldConfigWrapper = undefined
        const passenger = state.passengers[passengerIndex]
        if (passengerConfig && passenger?.passengerType) {
            fieldConfigWrapper = passengerConfig.getFieldConfig(passenger.passengerType)
        }
        
        dispatch(passengerActions.addTravelDocument(passengerIndex, undefined, fieldConfigWrapper))
    }, [findPassengerIndex, state.passengers, passengerConfig])

    const removeTravelDocument = useCallback((passengerId: string, index: number) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.removeTravelDocument(passengerIndex, index))
    }, [findPassengerIndex])

    // Form Actions - Updated to work with passengerId and properly handle associations with dropdown initialization
    const resetPassenger = useCallback((passengerId: string) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        
        // First, check if this passenger is currently selected as an association
        const currentAssociation = state.associations.find(assoc => assoc.passengerId === passengerId)
        
        // If this passenger is currently selected as an association, deselect it first
        if (currentAssociation && currentAssociation.isSelected) {
            // Use the current passenger title to deselect the association
            dispatch(passengerActions.updateAssociationSelection(currentAssociation.passengerTitle, false))
        }
        
        // Get passenger type from current passenger to fetch field configuration
        const passenger = state.passengers[passengerIndex]
        const passengerTypeCode = passenger.passengerType
        
        // Get field configuration for dropdown initialization
        let fieldConfigWrapper: FieldConfigWrapper | undefined = undefined
        if (passengerConfig && passengerTypeCode) {
            try {
                fieldConfigWrapper = passengerConfig.getFieldConfig(passengerTypeCode)
            } catch (error) {
                console.warn(`Could not get field config for passenger type: ${passengerTypeCode}`, error)
            }
        }
        
        // Reset the passenger with field configuration for dropdown initialization
        dispatch(passengerActions.resetPassenger(passengerIndex, fieldConfigWrapper))
        
        // After reset, update the association title to reflect the cleared name
        const resetTypeDisplayName = passenger.passengerType === 'ADT' ? 'Adult'
            : 'Passenger'
        const defaultPassengerName = `${resetTypeDisplayName} ${passenger.typeIndex}`
        dispatch(passengerActions.updateAssociationTitle(passengerId, defaultPassengerName))
        
    }, [findPassengerIndex, state.passengers, state.associations, passengerConfig])

    // Error Management Actions - Updated to work with passengerId
    const updatePersonalError = useCallback((passengerId: string, field: keyof PersonalErrorDetail, errorType: PassengerErrorType) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.setPersonalError(passengerIndex, field, errorType))
    }, [findPassengerIndex])

    const updateContactError = useCallback((passengerId: string, index: number, field: keyof ContactErrorInfo, errorType: PassengerErrorType) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.setContactError(passengerIndex, index, field, errorType))
    }, [findPassengerIndex])

    const updateAddressError = useCallback((passengerId: string, index: number, field: keyof AddressErrorInfo, errorType: PassengerErrorType) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.setAddressError(passengerIndex, index, field, errorType))
    }, [findPassengerIndex])

       const updateTravelDocumentError = useCallback((passengerId: string, index: number, field: keyof TravelDocumentErrorDetail, errorType: PassengerErrorType) => {
        const passengerIndex = findPassengerIndex(passengerId)
        if (passengerIndex === -1) return
        dispatch(passengerActions.setTravelDocumentError(passengerIndex, index, field, errorType))
    }, [findPassengerIndex])

    const clearAllDirty = useCallback(() => {
        const clearedState = passengerReducer(stateRef.current, passengerActions.clearAllDirty())
        stateRef.current = clearedState
        dispatch(passengerActions.clearAllDirty())
    }, [])

    // Computed Properties - Using passengerSelectors with new state structure
    const hasAnyErrors = useCallback((): boolean => {
        return passengerSelectors.hasAnyErrors(state)
    }, [state])

    const isAllValid = useMemo((): boolean => {
        return passengerSelectors.areAllValid(state)
    }, [state])

    const getPassengerTitle = useCallback((passengerId: string, defaultPassengerName: string): string => {
        const passengerIndex = findPassengerIndex(passengerId);
        
        if (passengerIndex == -1) {
            return `${defaultPassengerName}`
        }

        const passenger = state.passengers[passengerIndex];

        return getPassengerDisplayName(
            passenger.personalDetails.firstName || '',
            passenger.personalDetails.lastName || '', 
            defaultPassengerName,
            passenger.typeIndex // Adding 1 since typeIndex is 0-based but display should be 1-based
        )
    }, [state.passengers, findPassengerIndex])

    // Synchronously write API-returned IDs into stateRef so the unmount-save effect
    // sees the correct data regardless of React batching / navigation timing.
    const syncPassengerApiIds = useCallback((updates: Array<{ passengerId: string; frequentFlyerId?: string; frequentFlyerTid?: string }>) => {
        let updatedPassengers = stateRef.current.passengers;
        let hasChanges = false;

        updates.forEach(({ passengerId, frequentFlyerId, frequentFlyerTid }) => {
            const idx = updatedPassengers.findIndex(p => p.id === passengerId);
            if (idx === -1) return;
            updatedPassengers = updatedPassengers.map((p, i) => {
                if (i !== idx) return p;
                return {
                    ...p,
                    personalDetails: {
                        ...p.personalDetails,
                        frequentFlyerId: frequentFlyerId ?? p.personalDetails.frequentFlyerId,
                        frequentFlyerTid: frequentFlyerTid ?? p.personalDetails.frequentFlyerTid
                    }
                };
            });
            hasChanges = true;
        });

        if (!hasChanges) return;

        // Update stateRef synchronously – guarantees the unmount cleanup saves the
        // correct frequentFlyerId even when navigation happens in the same batch.
        stateRef.current = { ...stateRef.current, passengers: updatedPassengers };

        // Also dispatch so React state stays in sync if the component remains mounted.
        dispatch(passengerActions.reinitializeState(stateRef.current));
    }, []);

    const syncPassengersSnapshot = useCallback((passengers: CombinedPassengerData[]) => {
        stateRef.current = {
            ...stateRef.current,
            passengers
        };

        // Keep local reducer state aligned when component remains mounted.
        dispatch(passengerActions.reinitializeState(stateRef.current));
    }, []);

    // Update passenger association selection - Now using dispatch with selectedBy support, uses passenger names
    const updateAssociationSelection = useCallback((passengerName: string, isSelected: boolean, selectedBy?: string) => {
        dispatch(passengerActions.updateAssociationSelection(passengerName, isSelected, selectedBy))
    }, [])

    // Convert PassengerReducerState to CombinedPassengerData[] for downstream components
    const getPassengerData = useCallback((): CombinedPassengerData[] => {
        return state.passengers
    }, [state.passengers])

    return {
        passengers: state.passengers,
        passengerAssociations: state.associations,
        getPassengerData,
        updatePersonalDetails,
        updateContactInfo,
        addContactInfo,
        removeContactInfo,
        updateAddressInfo,
        addAddressInfo,
        removeAddressInfo,
        updateTravelDocument,
        addTravelDocument,
        removeTravelDocument,
        resetPassenger,
        updatePersonalError,
        updateContactError,
        updateAddressError,
        updateTravelDocumentError,
        isAllValid,
        hasAnyErrors,
        getPassengerTitle,
        updateAssociationSelection,
        setSecureFlightForAll,
        syncPassengerApiIds,
        syncPassengersSnapshot,
        setPrimaryContact,
        setContactInfoToggle,
        setDefaultPrimaryContact,
        getAllPassengers,
        clearAllDirty
    }
}