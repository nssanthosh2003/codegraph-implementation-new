import { AddPassengerResponse, Passenger } from "@/shared/services/passengers/api.models";
import { CombinedPassengerData } from "./PassengerDetails.models";
import { PassengerTypes, Country, FrequentFlyerPrograms } from "@/shared/services/searchPanel";

// API Response Types
export interface OneShotCartPassenger {
	passengerTypeCode: string; // 'ADT', 'CHD', 'INF'
	passengerId: string;
	oldPassengerId?: string;
}

// Loyalty data keyed by sorted passenger index (matches store sort order)
export interface PassengerLoyaltyData {
	loyaltyProgram: string;
	memberId: string;
}

// Passenger Store Interface - Updated to use combined structure
export interface PassengerStore {
	// Combined passenger data (information + errors)
	isPassengerComposerDisabled: boolean;
	passengers: CombinedPassengerData[];
	checkoutId: string
	initialLoyaltyData: PassengerLoyaltyData[]
	salesforceAutoFillPassengerId: string | null
	latestPassengerServiceResponseStatus: boolean
	latestPassengerServiceResponse: AddPassengerResponse
	oneShotCartPassengers: OneShotCartPassenger[]

	// Core Actions
	replacingPassengerIds: (apiPassengers: OneShotCartPassenger[], checkoutId: string) => void;
	initializePassengersFromAPI: (apiPassengers: OneShotCartPassenger[], checkoutId: string, loyaltyData?: PassengerLoyaltyData[]) => void;
	updatePassengers: (passengerData: CombinedPassengerData[]) => void;
	resetPassenger: () => void;
	getPassengers: () => CombinedPassengerData[];
	initializeDynamicPassengerConfig: (passengerConfig: any, countryData?: Array<Country>, frequentFlyerPrograms?: Array<FrequentFlyerPrograms>) => void;


	// Configuration Actions
	initializePassengerConfig: (passengerTypes: Array<PassengerTypes>, countryData?: Array<Country>, frequentFlyerPrograms?: Array<FrequentFlyerPrograms>) => void;

	// Latest Service Response Actions
	updateLatestPassengerServiceResponseStatus: (status: boolean) => void;
	updateLatestPassengerServiceResponse: (response: AddPassengerResponse) => void;

	setPassengerComposerDisabled:(disabled: boolean) => void;
	setSalesforceAutoFillPassengerId: (passengerId: string | null) => void;

	clearPassengerInformation: () => void;

	updateContactIds: (storePassengers: CombinedPassengerData[], apiPassengers: Passenger[]) => void;

}