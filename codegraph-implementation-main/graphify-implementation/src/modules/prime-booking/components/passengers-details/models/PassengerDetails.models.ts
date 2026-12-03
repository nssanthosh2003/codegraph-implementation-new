export type PassengerTypeCode = 'ADT' | 'CHD' | 'INF' | 'C15' | 'INS';

export type PassengerTypeName = 'Adult' | 'Child' | 'Infant' | 'Youth' | 'Infant With Seat';

export interface PersonalDetail {
	title: string
	firstName: string
	lastName: string
	gender: string
	dob: Date | undefined
	memberId?: string
	loyaltyProgram?: string
	associationId?: string
	frequentFlyerId?: string
	frequentFlyerTid?: string
}
 
export interface ContactInfo {
	contactCategory: string
	purpose: string
	contactType: string
	mobileNumber: MobileNumber
	countryCode: string
	email: Email
}

export interface MobileNumber {
	id?: string
	tid: string
	mobileNumber: string
}

export interface Email {
	id?: string
	tid: string
	email: string
}

export interface MobileNumber {
	id?: string
	tid: string
	mobileNumber: string
}

export interface Email {
	id?: string
	tid: string
	email: string
}

export interface AddressInfo {
	addressPurpose: string
	street: string
	city: string
	state: string
	country: string
	postalCode: string
}

export interface TravelDocument {
	title: string
	firstName: string
	lastName: string
	gender: string
	DocumentType: string
	number: string
	issuanceDate: Date | undefined
	expiryDate: Date | undefined
	issuanceCountry: string
	nationality: string
}

export interface PassengerData {
	id: string
	typeIndex: number
	passengerType: string
	personalDetails: PersonalDetail
	contact?: ContactInfo[]
	address?: AddressInfo[]
	travelDocument?: TravelDocument[]
	isSecureFlight: boolean
	isPrimaryContact?:boolean
	isContactInfoToggleActive?: boolean

	// API reference data from one-shot-cart
	_apiData?: {
		passengerTypeCode: string
		oldPassengerId?: string
	}
}

export enum PassengerErrorType {
	INITIAL = "initial",
	TRUE = "true",
	FALSE = "false",
	DISCARD = "discard"
}

// error information
export interface PersonalErrorDetail {
	title: PassengerErrorType
	firstName: PassengerErrorType
	lastName: PassengerErrorType
	gender: PassengerErrorType
	dob: PassengerErrorType
	memberId?: PassengerErrorType
	loyaltyProgram?: PassengerErrorType
	associationId?: PassengerErrorType
}

export interface ContactErrorInfo {
	contactCategory: PassengerErrorType
	purpose: PassengerErrorType
	contactType: PassengerErrorType
	mobileNumber: PassengerErrorType
	countryCode: PassengerErrorType
	email: PassengerErrorType
}

export interface AddressErrorInfo {
	addressPurpose: PassengerErrorType
	street: PassengerErrorType
	city: PassengerErrorType
	state: PassengerErrorType
	country: PassengerErrorType
	postalCode: PassengerErrorType
}

export interface TravelDocumentErrorDetail {
	title: PassengerErrorType
	firstName: PassengerErrorType
	lastName: PassengerErrorType
	gender: PassengerErrorType
	DocumentType: PassengerErrorType
	number: PassengerErrorType
	issuanceDate: PassengerErrorType
	expiryDate: PassengerErrorType
	issuanceCountry: PassengerErrorType
	nationality: PassengerErrorType
}

export interface PassengerErrorData {
	id: string
	typeIndex: number
	passengerType: string
	personalDetails: PersonalErrorDetail
	contact?: ContactErrorInfo[]
	address?: AddressErrorInfo[]
	travelDocument? : TravelDocumentErrorDetail[]
	resetFlag: boolean
}

// Combined passenger data with both information and errors
export interface CombinedPassengerData {
	// Passenger Information
	id: string
	typeIndex: number
	passengerType: string
	personalDetails: PersonalDetail
	contact?: ContactInfo[]
	address?: AddressInfo[]
	travelDocument?: TravelDocument[]
	isSecureFlight: boolean
	isPrimaryContact?:boolean
	isContactInfoToggleActive?: boolean
	_apiData?: {
		passengerTypeCode: string
		oldPassengerId?: string
	}
	
	// Form State
	isDirty: boolean
	
	// Error Information  
	errorInformation: {
		personalDetails: PersonalErrorDetail
		contact?: ContactErrorInfo[]
		address?: AddressErrorInfo[]
		travelDocument?: TravelDocumentErrorDetail[]
		resetFlag: boolean
	}
}