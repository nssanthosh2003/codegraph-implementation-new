
import { PersonalDetail, ContactInfo, AddressInfo, PassengerData, PassengerTypeCode, PassengerErrorData, PersonalErrorDetail, ContactErrorInfo, AddressErrorInfo, PassengerErrorType, CombinedPassengerData, TravelDocument, TravelDocumentErrorDetail } from '../../models/PassengerDetails.models'
import { FieldConfigWrapper } from '../../models/Config.models'

// Passenger Association Interface
export interface PassengerAssociation {
    passengerId: string
    passengerTitle: string
    isSelected: boolean
	selectedBy: string
}

// Enhanced state structure to include associations
export interface PassengerReducerState {
    passengers: CombinedPassengerData[]
    associations: PassengerAssociation[]
}

// Extend PassengerData to include form state for reducer
export interface PassengerState extends PassengerData {
	// Form state properties
	isLoading: boolean
	isDirty: boolean
	// Error state for single passenger form
	errorInformation: PassengerErrorData
}

// Action Types
export type PassengerAction =
	// Personal Details Actions
	| { type: 'UPDATE_PERSONAL_DETAILS'; payload: Partial<PersonalDetail>; passengerIndex: number }

	// Contact Info Actions  
	| { type: 'UPDATE_CONTACT_INFO'; payload: { index: number; data: Partial<ContactInfo> }; passengerIndex: number }
	| { type: 'ADD_CONTACT_INFO'; payload?: ContactInfo; passengerIndex: number; fieldConfigWrapper?: FieldConfigWrapper }
	| { type: 'REMOVE_CONTACT_INFO'; payload: { index: number }; passengerIndex: number }

	// Address Info Actions
	| { type: 'UPDATE_ADDRESS_INFO'; payload: { index: number; data: Partial<AddressInfo> }; passengerIndex: number }
	| { type: 'ADD_ADDRESS_INFO'; payload?: AddressInfo; passengerIndex: number; fieldConfigWrapper?: FieldConfigWrapper }
	| { type: 'REMOVE_ADDRESS_INFO'; payload: { index: number }; passengerIndex: number }

	// Travel Document Actions
	| { type: 'UPDATE_TRAVEL_DOCUMENT'; payload: { index: number; data: Partial<TravelDocument> }; passengerIndex: number }
	| { type: 'ADD_TRAVEL_DOCUMENT'; payload?: TravelDocument; passengerIndex: number; fieldConfigWrapper?: FieldConfigWrapper }
	| { type: 'REMOVE_TRAVEL_DOCUMENT'; payload: { index: number }; passengerIndex: number }

	// Error Management Actions
	| { type: 'SET_PERSONAL_ERROR'; payload: { field: keyof PersonalErrorDetail; errorType: PassengerErrorType }; passengerIndex: number }
	| { type: 'SET_CONTACT_ERROR'; payload: { index: number; field: keyof ContactErrorInfo; errorType: PassengerErrorType }; passengerIndex: number }
	| { type: 'SET_ADDRESS_ERROR'; payload: { index: number; field: keyof AddressErrorInfo; errorType: PassengerErrorType }; passengerIndex: number }
	| { type: 'SET_TRAVEL_DOCUMENT_ERROR'; payload: { index: number; field: keyof TravelDocumentErrorDetail; errorType: PassengerErrorType }; passengerIndex: number }


	// Form State Actions
	| { type: 'SET_DIRTY'; payload: boolean; passengerIndex: number }
	| { type: 'RESET_PASSENGER'; payload: { fieldConfigWrapper?: FieldConfigWrapper }; passengerIndex: number }
	| { type: 'INITIALIZE_PASSENGER'; payload: { passengerId: string; initialData?: Partial<PassengerData>; initialErrorState?: Partial<PassengerErrorData> }; passengerIndex: number }

	// Association Actions
	| { type: 'INITIALIZE_ASSOCIATIONS'; payload: PassengerAssociation[] }
	| { type: 'UPDATE_ASSOCIATION_SELECTION'; payload: { passengerName: string; isSelected: boolean; selectedBy?: string } }
	| { type: 'UPDATE_ASSOCIATION_TITLE'; payload: { passengerId: string; passengerTitle: string } }
	
	// Primary Contact Action (Adults only)
	| { type: 'SET_PRIMARY_CONTACT'; payload: { isPrimary: boolean }; passengerIndex: number }
	| { type: 'SET_CONTACT_INFO_TOGGLE'; payload: { isActive: boolean }; passengerIndex: number }
	
	// Set default primary contact (adults)
	| { type: 'SET_DEFAULT_PRIMARY_CONTACT' }
	
	// Secure Flight Action
	| { type: 'SET_SECURE_FLIGHT'; payload: { isSecureFlight: boolean } }

	// Reinitialize entire state
	| { type: 'REINITIALIZE_STATE'; payload: PassengerReducerState }

	// Clear dirty flag for all passengers
	| { type: 'CLEAR_ALL_DIRTY' }

// Action Creators for cleaner usage
export const passengerActions = {
	// Personal Details
	updatePersonalDetails: (passengerIndex: number, data: Partial<PersonalDetail>): PassengerAction => ({
		type: 'UPDATE_PERSONAL_DETAILS',
		payload: data,
		passengerIndex
	}),

	// Contact Info
	updateContactInfo: (passengerIndex: number, index: number, data: Partial<ContactInfo>): PassengerAction => ({
		type: 'UPDATE_CONTACT_INFO',
		payload: { index, data },
		passengerIndex
	}),

	addContactInfo: (passengerIndex: number, data?: ContactInfo, fieldConfigWrapper?: FieldConfigWrapper): PassengerAction => ({
		type: 'ADD_CONTACT_INFO',
		payload: data,
		passengerIndex,
		fieldConfigWrapper
	}),

	removeContactInfo: (passengerIndex: number, index: number): PassengerAction => ({
		type: 'REMOVE_CONTACT_INFO',
		payload: { index },
		passengerIndex
	}),

	// Address Info
	updateAddressInfo: (passengerIndex: number, index: number, data: Partial<AddressInfo>): PassengerAction => ({
		type: 'UPDATE_ADDRESS_INFO',
		payload: { index, data },
		passengerIndex
	}),

	addAddressInfo: (passengerIndex: number, data?: AddressInfo, fieldConfigWrapper?: FieldConfigWrapper): PassengerAction => ({
		type: 'ADD_ADDRESS_INFO',
		payload: data,
		passengerIndex,
		fieldConfigWrapper
	}),

	removeAddressInfo: (passengerIndex: number, index: number): PassengerAction => ({
		type: 'REMOVE_ADDRESS_INFO',
		payload: { index },
		passengerIndex
	}),

		// Travel Document
	updateTravelDocument: (passengerIndex: number, index: number, data: Partial<TravelDocument>): PassengerAction => ({
		type: 'UPDATE_TRAVEL_DOCUMENT',
		payload: { index, data },
		passengerIndex
	}),

	addTravelDocument: (passengerIndex: number, data?: TravelDocument, fieldConfigWrapper?: FieldConfigWrapper): PassengerAction => ({
		type: 'ADD_TRAVEL_DOCUMENT',
		payload: data,
		passengerIndex,
		fieldConfigWrapper
	}),

	removeTravelDocument: (passengerIndex: number, index: number): PassengerAction => ({
		type: 'REMOVE_TRAVEL_DOCUMENT',
		payload: { index },
		passengerIndex
	}),

	// Error Management
	setPersonalError: (passengerIndex: number, field: keyof PersonalErrorDetail, errorType: PassengerErrorType): PassengerAction => ({
		type: 'SET_PERSONAL_ERROR',
		payload: { field, errorType },
		passengerIndex
	}),

	setContactError: (passengerIndex: number, index: number, field: keyof ContactErrorInfo, errorType: PassengerErrorType): PassengerAction => ({
		type: 'SET_CONTACT_ERROR',
		payload: { index, field, errorType },
		passengerIndex
	}),

	setAddressError: (passengerIndex: number, index: number, field: keyof AddressErrorInfo, errorType: PassengerErrorType): PassengerAction => ({
		type: 'SET_ADDRESS_ERROR',
		payload: { index, field, errorType },
		passengerIndex
	}),

	setTravelDocumentError: (passengerIndex: number, index: number, field: keyof TravelDocumentErrorDetail, errorType: PassengerErrorType): PassengerAction => ({
		type: 'SET_TRAVEL_DOCUMENT_ERROR',
		payload: { index, field, errorType },
		passengerIndex
	}),

	// Form State
	setDirty: (passengerIndex: number, dirty: boolean): PassengerAction => ({
		type: 'SET_DIRTY',
		payload: dirty,
		passengerIndex
	}),

	resetPassenger: (passengerIndex: number, fieldConfigWrapper?: FieldConfigWrapper): PassengerAction => ({
		type: 'RESET_PASSENGER',
		payload: { fieldConfigWrapper },
		passengerIndex
	}),

	initializePassenger: (passengerIndex: number, passengerId: string, initialData?: Partial<PassengerData>, initialErrorState?: Partial<PassengerErrorData>): PassengerAction => ({
		type: 'INITIALIZE_PASSENGER',
		payload: { passengerId, initialData, initialErrorState },
		passengerIndex
	}),

	// Association Actions
	initializeAssociations: (associations: PassengerAssociation[]): PassengerAction => ({
		type: 'INITIALIZE_ASSOCIATIONS',
		payload: associations
	}),

	updateAssociationSelection: (passengerName: string, isSelected: boolean, selectedBy?: string): PassengerAction => ({
		type: 'UPDATE_ASSOCIATION_SELECTION',
		payload: { passengerName, isSelected, selectedBy }
	}),

	updateAssociationTitle: (passengerId: string, passengerTitle: string): PassengerAction => ({
		type: 'UPDATE_ASSOCIATION_TITLE',
		payload: { passengerId, passengerTitle }
	}),

	// Primary Contact (Adults only)
	setPrimaryContact: (passengerIndex: number, isPrimary: boolean): PassengerAction => ({
		type: 'SET_PRIMARY_CONTACT',
		payload: { isPrimary },
		passengerIndex
	}),

	setContactInfoToggle: (passengerIndex: number, isActive: boolean): PassengerAction => ({
		type: 'SET_CONTACT_INFO_TOGGLE',
		payload: { isActive },
		passengerIndex
	}),

	// Set default primary contact
	setDefaultPrimaryContact: (): PassengerAction => ({
		type: 'SET_DEFAULT_PRIMARY_CONTACT'
	}),

	// Secure Flight
	setSecureFlight: (isSecureFlight: boolean): PassengerAction => ({
		type: 'SET_SECURE_FLIGHT',
		payload: { isSecureFlight }
	}),

	// Reinitialize entire state
	reinitializeState: (newState: PassengerReducerState): PassengerAction => ({
		type: 'REINITIALIZE_STATE',
		payload: newState
	}),

	// Clear dirty flag for all passengers
	clearAllDirty: (): PassengerAction => ({
		type: 'CLEAR_ALL_DIRTY'
	})
}