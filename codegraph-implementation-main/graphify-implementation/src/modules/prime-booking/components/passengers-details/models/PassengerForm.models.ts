import { RefObject } from 'react'
import { FieldConfigWrapper } from './Config.models'
import { PassengerData, PassengerErrorData, PersonalDetail, ContactInfo, AddressInfo, PassengerErrorType, PersonalErrorDetail, ContactErrorInfo, AddressErrorInfo,TravelDocument, TravelDocumentErrorDetail, CombinedPassengerData } from './PassengerDetails.models'
import { PassengerAssociation } from './PassengerFormComposer.models'
import { SalesforceCustomerDisplayData } from '@/common/components/CustomerInfo/useSalesforceCustomer'

// Grouped interface for all usePassengerReducer related state and functions
interface PassengerReducerProps {
	// State from reducer
	passengerState: CombinedPassengerData  // Current passenger state from usePassengerReducer
	passengerAssociations: PassengerAssociation[]

	// Raw reducer functions - exactly as provided by usePassengerReducer
	updatePersonalDetails: (passengerId: string, data: Partial<PersonalDetail>) => void
	updateContactInfo: (passengerId: string, index: number, data: Partial<ContactInfo>) => void
	addContactInfo: (passengerId: string) => void
	removeContactInfo: (passengerId: string, index: number) => void
	updateAddressInfo: (passengerId: string, index: number, data: Partial<AddressInfo>) => void
	addAddressInfo: (passengerId: string) => void
	removeAddressInfo: (passengerId: string, index: number) => void
	updateTravelDocument?: (passengerId: string, index: number, data: Partial<TravelDocument>) => void
	addTravelDocument?: (passengerId: string) => void
	removeTravelDocument?: (passengerId: string, index: number) => void
	resetPassenger: (passengerId: string) => void
	
	// Error handling functions
	updatePersonalError: (passengerId: string, field: keyof PersonalErrorDetail, errorType: PassengerErrorType) => void
	updateContactError: (passengerId: string, index: number, field: keyof ContactErrorInfo, errorType: PassengerErrorType) => void
	updateAddressError: (passengerId: string, index: number, field: keyof AddressErrorInfo, errorType: PassengerErrorType) => void
	updateTravelDocumentError?: (passengerId: string, index: number, field: keyof TravelDocumentErrorDetail, errorType: PassengerErrorType) => void

	// Association handlers from reducer - uses passenger names
	updateAssociationSelection: (passengerName: string, isSelected: boolean, selectedBy?: string) => void
	
	// Primary Contact handler (Adults only)
	setPrimaryContact: (passengerId: string, isPrimary: boolean) => void
	setContactInfoToggle: (passengerId: string, isActive: boolean) => void
	
	// Computed functions from reducer
	getPassengerTitle: (passengerId: string, defaultPassengerName: string) => string
	
	// Additional props moved into reducerProps
	getErrorInformation: () => Partial<PassengerErrorData>
}

// Updated PassengerFormProps using grouped reducer props
interface PassengerFormProps {
	passengerId: string
	fieldConfigWrapper: FieldConfigWrapper
	typeIndex: number
	isSecureFlight?: boolean
	isFormLocked?: boolean
	// Grouped reducer state and functions
	reducerProps: PassengerReducerProps
	isLast? : boolean,
	formRef?: RefObject<HTMLDivElement>
	// Salesforce auto-fill props (adults only)
	salesforceData?: SalesforceCustomerDisplayData | null
	isSalesforceAutoFillChecked?: boolean
	isSalesforceAutoFillDisabled?: boolean
	onSalesforceAutoFillToggle?: (checked: boolean) => void
}

export type {
	PassengerFormProps,
	PassengerReducerProps
}