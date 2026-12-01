export enum TripType {
  ONE_WAY = "OW",
  ROUND_TRIP = "RT",
  MULTI_CITY = "MC",
}

/**
 * Search form modes
 */
export enum SearchMode {
  NEW = "new",
  MODIFY = "modify",
  CHANGE = "change",
}

/**
 * Main flight search form state
 */
export interface FlightSearchFormData {
  /** Origin location (airport code or display text) */
  from: string;
  /** Destination location (airport code or display text) */
  to: string;
  /** Departure date in YYYY-MM-DD format */
  departureDate: string;
  /** Return date in YYYY-MM-DD format (for round trips) */
  returnDate: string;
  /** Selected fare/cabin type names */
  classTypes: string[];
  /** Promotional code */
  promoCode: string;
  /** Selected passenger type (dynamic from API) */
  guestType: string;
  /** Number of main passengers */
  count: number;
  /** Frequent flyer program code */
  loyaltyProgram: string;
  /** Frequent flyer member ID */
  memberId: string;
  /** Passenger discount code */
  discountCode: string;
  /** Multi-city trip flag */
  isMulticity: boolean;
  /** Round trip flag */
  isRoundTrip: boolean;
}

/**
 * Additional passenger beyond the main passenger
 */
export interface AdditionalPassengerData {
  /** Passenger type (from API passenger types) */
  guestType: string;
  /** Number of this passenger type */
  count: number;
  /** Discount code */
  discountCode: string;
  /** Frequent flyer program */
  loyaltyProgram: string;
  /** Member ID */
  memberId: string;
}

export interface BoundData {
  from: string;
  to: string;
  departureDate: string;
}

/**
 * Frequent flyer information
 */
export interface FrequentFlyerData {
  /** Program code */
  code: string;
  /** Member number */
  number: string;
}

/**
 * Props for FlightSearchForm component
 */
export interface FlightSearchFormProps {
  /** Search panel configuration data */
  searchPanelData: any;
  /** Is the form in collapsed state */
  isSearchFormCollapsed: boolean;
  /** Current search mode */
  searchMode: string;
  /** Function to toggle collapsed state */
  setSearchFormCollapsed: (value: boolean) => void;
  /** Function to change search mode */
  setSearchMode: (value: string) => void;
}

/**
 * Props for CollapsedSearchForm component
 */
export interface CollapsedSearchFormProps {
  /** Flight search form data for display */
  flightSearch: FlightSearchFormData;
  /** Additional passengers data */
  additionalPassengers: AdditionalPassengerData[];
  /** Second bound data used for round-trip/multi-city display */
  secondBoundData?: BoundData;
  /** Function to change search mode */
  setSearchMode: (value: string) => void;
  /** Function to toggle collapsed state */
  setSearchFormCollapsed: (value: boolean) => void;
  /** Function to reset the form */
  resetForm: () => void;
}

/**
 * Props for PassengerFormFields component
 */
export interface PassengerFormFieldsProps {
  /** Current passenger data being edited */
  passenger: AdditionalPassengerData;
  /** Search panel configuration data */
  searchPanelData: any;
  /** Main flight search form data */
  flightSearch: FlightSearchFormData;
  /** Array of all additional passengers */
  additionalPassengers: AdditionalPassengerData[];
  /** Index of this passenger in the additionalPassengers array */
  index?: number;
  /** Callback when passenger field changes */
  onPassengerChange: (field: keyof AdditionalPassengerData, value: any) => void;
  /** Disable all fields */
  disabled?: boolean;
  featureUI_ID: string;
}

/**
 * Props for LocationAutoComplete component
 */
export interface LocationAutoCompleteProps {
  /** Current selected value */
  value: string;
  /** Change handler */
  onChange: (value: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Input label */
  label?: string;
  /** Additional CSS class name */
  className?: string;
  /** Test ID for testing */
  testId?: string;
  /** Has validation error */
  hasError?: boolean;
  /** Field is disabled (from parent component) */
  disabled?: boolean;
  isRequired?: boolean;
  isEnable?: boolean;
  isVisible?: boolean;
  featureUI_ID: string;
  componentUI_ID: string;
  fieldUI_ID: string;
}

/**
 * Flight search store state
 */
export interface FlightSearchStoreState {
  /** Search panel data */
  searchPanelData: any;
  /** Main form data */
  flightSearch: FlightSearchFormData;
  /** Additional passengers beyond main */
  additionalPassengers: AdditionalPassengerData[];
  /** Form validation errors */
  validationErrors: any[];
  /** Has user tried to submit */
  hasTriedToSubmit: boolean;
  /** Is search in progress */
  isSearching: boolean;
  /** Search error message */
  searchError: string | null;
}

/**
 * Flight search store actions
 */
export interface FlightSearchStoreActions {
  /** Set search panel data and update defaults */
  setSearchPanelData: (searchPanelData: any) => void;
  /** Update a field in the main form */
  updateFlightSearch: (field: keyof FlightSearchFormData, value: any) => void;
  /** Add an additional passenger */
  addAdditionalPassenger: () => void;
  /** Update an additional passenger */
  updateAdditionalPassenger: (
    index: number,
    field: keyof AdditionalPassengerData,
    value: any,
  ) => void;
  /** Remove an additional passenger */
  removeAdditionalPassenger: (index: number) => void;
  /** Clear all additional passengers */
  clearAdditionalPassengers: () => void;
  /** Set validation errors */
  setValidationErrors: (errors: any[]) => void;
  /** Set submit attempt flag */
  setHasTriedToSubmit: (value: boolean) => void;
  /** Set searching state */
  setSearching: (value: boolean) => void;
  /** Set search error */
  setSearchError: (error: string | null) => void;
  /** Start a new search */
  startNewSearch: () => void;
  /** Clear search results */
  clearSearch: () => void;
  /** Reset form to defaults */
  resetForm: () => void;
  /** Get current filtered passenger types */
  getFilteredPassengerTypes: (index?: number) => any[];
  /** Atomically swap origin and destination */
  swapLocations: () => void;
}

/**
 * Complete flight search store interface
 */
export interface FlightSearchStore
  extends FlightSearchStoreState, FlightSearchStoreActions {}
