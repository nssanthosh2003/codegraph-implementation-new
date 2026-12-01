// Request and Response types for Passengers API

export interface EmailContact {
  id: string;
  tid: string;
  isDefault: boolean;
  category: string;
  purposes: string[];
  emailAddress: string;
}

export interface MobileContact {
  id: string;
  tid: string;
  isDefault: boolean;
  category: string;
  number: string;
  countryCode?: string;
  purposes: string[];
}

export interface AddressContact {
  isDefault: boolean;
  category: string;
  addresseeName: string;
  countryCode: string;
  stateCode: string;
  zipCode: string;
  cityName: string;
  postalBox: string;
  lines: string[];
  purposes: string[];
}

export interface ContactDetails {
  email: EmailContact[];
  mobile: MobileContact[];
  address: AddressContact[];
}

export interface IdentityDetails {
  firstName: string;
  lastName: string;
  gender: string;
  nameType: string;
  dateOfBirth: string;
  title: string;
}

export interface Passenger {
  id: string;
  passengerTypeCode: string;
  identityDetails: IdentityDetails;
  contactDetails: ContactDetails;
  associatedPassengerId?: string; // Optional field for infant passengers to associate with adult guardian
}

export interface Warnings {
  code: string;
  title: string;
  detail: string;
}

export interface PassengerInput {
  checkoutId: string;
  passengers: Passenger[];
}

export interface PassengersRequest {
  passengerInput: PassengerInput;
}

export interface UpdatePassengerInformationResponse {
  checkoutId: string;
  warnings: Warnings[]
  passengers: Passenger[];
}

export interface PassengersResponse {
  updatePassengerInformation: UpdatePassengerInformationResponse;
}
