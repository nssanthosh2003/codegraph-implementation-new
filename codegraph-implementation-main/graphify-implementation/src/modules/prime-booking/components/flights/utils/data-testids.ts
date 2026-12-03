/**
 * Data TestID Constants for Flights Components
 * Centralized test identifiers for E2E and unit testing
 * 
 * Usage:
 * import { FLIGHTS_TEST_IDS } from './utils/data-testids'
 * <div data-testid={FLIGHTS_TEST_IDS.flightSearch.container}>...</div>
 */

export const FLIGHTS_TEST_IDS = {
  // FlightSearch Component
  flightSearch: {
    container: 'flight-search-container',
    form: 'flight-search-form',
    collapsedForm: 'flight-search-collapsed-form',
    expandButton: 'flight-search-expand-button',
    submitButton: 'flight-search-submit-button',
    resetButton: 'flight-search-reset-button',
  },

  // FlightSearchForm Component
  flightSearchForm: {
    container: 'flight-search-form-container',
    tripTypeSelector: 'flight-search-trip-type',
    oneWayOption: 'flight-search-trip-type-oneway',
    roundTripOption: 'flight-search-trip-type-roundtrip',
    multiCityOption: 'flight-search-trip-type-multicity',
    departureInput: 'flight-search-departure',
    arrivalInput: 'flight-search-arrival',
    departureDateInput: 'flight-search-departure-date',
    returnDateInput: 'flight-search-return-date',
    passengerInput: 'flight-search-passenger',
    cabinClassInput: 'flight-search-cabin-class',
    fareTypeInput: 'flight-search-fare-type',
    promoCodeInput: 'flight-search-promo-code',
    searchButton: 'flight-search-search-button',
    swapButton: 'flight-search-swap-button',
  },

  // CollapsedSearchForm Component
  collapsedSearchForm: {
    container: 'collapsed-search-form-container',
    summaryText: 'collapsed-search-summary',
    editButton: 'collapsed-search-edit-button',
    routeInfo: 'collapsed-search-route',
    dateInfo: 'collapsed-search-date',
    passengerInfo: 'collapsed-search-passengers',
  },

  // LocationAutoComplete Component
  locationAutoComplete: {
    container: (fieldType: string) => `location-autocomplete-${fieldType}`,
    input: (fieldType: string) => `location-autocomplete-input-${fieldType}`,
    dropdown: (fieldType: string) => `location-autocomplete-dropdown-${fieldType}`,
    option: (fieldType: string, index: number) => `location-autocomplete-option-${fieldType}-${index}`,
    noResults: (fieldType: string) => `location-autocomplete-no-results-${fieldType}`,
    loading: (fieldType: string) => `location-autocomplete-loading-${fieldType}`,
    clearButton: (fieldType: string) => `location-autocomplete-clear-${fieldType}`,
  },

  // PassengerFormFields Component
  passengerFormFields: {
    container: 'passenger-form-fields-container',
    dropdown: 'passenger-form-dropdown',
    adultCount: 'passenger-adult-count',
    childCount: 'passenger-child-count',
    infantCount: 'passenger-infant-count',
    adultIncrement: 'passenger-adult-increment',
    adultDecrement: 'passenger-adult-decrement',
    childIncrement: 'passenger-child-increment',
    childDecrement: 'passenger-child-decrement',
    infantIncrement: 'passenger-infant-increment',
    infantDecrement: 'passenger-infant-decrement',
    doneButton: 'passenger-form-done-button',
  },

  // FlightResultLists Component
  flightResultLists: {
    container: 'flight-result-lists-container',
    flightRow: (index: number) => `flight-result-row-${index}`,
    loadingState: 'flight-result-lists-loading',
    emptyState: 'flight-result-lists-empty',
    errorState: 'flight-result-lists-error',
  },

  // FlightData Component
  flightData: {
    container: (index: number) => `flight-data-container-${index}`,
    departureTime: (index: number) => `flight-data-departure-time-${index}`,
    arrivalTime: (index: number) => `flight-data-arrival-time-${index}`,
    departureAirport: (index: number) => `flight-data-departure-airport-${index}`,
    arrivalAirport: (index: number) => `flight-data-arrival-airport-${index}`,
    departureDate: (index: number) => `flight-data-departure-date-${index}`,
    arrivalDate: (index: number) => `flight-data-arrival-date-${index}`,
    duration: (index: number) => `flight-data-duration-${index}`,
    airline: (index: number) => `flight-data-airline-${index}`,
    flightNumber: (index: number) => `flight-data-flight-number-${index}`,
  },

  // FlightStops Component
  flightStops: {
    container: (index: number) => `flight-stops-container-${index}`,
    stopCount: (index: number) => `flight-stops-count-${index}`,
    stopInfo: (flightIndex: number, stopIndex: number) => `flight-stops-info-${flightIndex}-${stopIndex}`,
    nonStopLabel: (index: number) => `flight-stops-nonstop-${index}`,
    layoverDuration: (flightIndex: number, stopIndex: number) => `flight-stops-layover-${flightIndex}-${stopIndex}`,
    detailsButton: (index: number) => `flight-stops-details-${index}`,
  },

  // FlightFarecard Component
  flightFarecard: {
    container: (flightIndex: number) => `flight-farecard-container-${flightIndex}`,
    header: (flightIndex: number) => `flight-farecard-header-${flightIndex}`,
    servicesTab: (flightIndex: number) => `flight-farecard-services-tab-${flightIndex}`,
    termsTab: (flightIndex: number) => `flight-farecard-terms-tab-${flightIndex}`,
    card: (flightIndex: number, cardIndex: number) => `flight-farecard-card-${flightIndex}-${cardIndex}`,
    radioButton: (flightIndex: number, cardIndex: number) => `flight-farecard-radio-${flightIndex}-${cardIndex}`,
    skuName: (flightIndex: number, cardIndex: number) => `flight-farecard-sku-name-${flightIndex}-${cardIndex}`,
    price: (flightIndex: number, cardIndex: number) => `flight-farecard-price-${flightIndex}-${cardIndex}`,
    originalPrice: (flightIndex: number, cardIndex: number) => `flight-farecard-original-price-${flightIndex}-${cardIndex}`,
    discountPrice: (flightIndex: number, cardIndex: number) => `flight-farecard-discount-price-${flightIndex}-${cardIndex}`,
    seatCount: (flightIndex: number, cardIndex: number) => `flight-farecard-seat-count-${flightIndex}-${cardIndex}`,
    continueButton: (flightIndex: number, cardIndex: number) => `flight-farecard-continue-${flightIndex}-${cardIndex}`,
    replaceButton: (flightIndex: number, cardIndex: number) => `flight-farecard-replace-${flightIndex}-${cardIndex}`,
    emptyState: (flightIndex: number) => `flight-farecard-empty-${flightIndex}`,
  },

  // FlightFarecardPopup Component
  flightFarecardPopup: {
    container: 'flight-farecard-popup-container',
    title: 'flight-farecard-popup-title',
    closeButton: 'flight-farecard-popup-close',
    content: 'flight-farecard-popup-content',
    overlay: 'flight-farecard-popup-overlay',
  },

  // FlightPriceData Component
  flightPriceData: {
    container: (flightIndex: number) => `flight-price-data-container-${flightIndex}`,
    priceColumn: (flightIndex: number, columnIndex: number) => `flight-price-column-${flightIndex}-${columnIndex}`,
    price: (flightIndex: number, columnIndex: number) => `flight-price-${flightIndex}-${columnIndex}`,
    lowestFareIndicator: (flightIndex: number, columnIndex: number) => `flight-price-lowest-${flightIndex}-${columnIndex}`,
    infoIcon: (flightIndex: number, columnIndex: number) => `flight-price-info-${flightIndex}-${columnIndex}`,
    popup: (flightIndex: number, columnIndex: number) => `flight-price-popup-${flightIndex}-${columnIndex}`,
    popupClose: (flightIndex: number, columnIndex: number) => `flight-price-popup-close-${flightIndex}-${columnIndex}`,
    passengerPrice: (flightIndex: number, columnIndex: number, passengerIndex: number) => 
      `flight-price-passenger-${flightIndex}-${columnIndex}-${passengerIndex}`,
  },

  // FlightTooltip Component
  flightTooltip: {
    container: (flightIndex: number) => `flight-tooltip-container-${flightIndex}`,
    trigger: (flightIndex: number) => `flight-tooltip-trigger-${flightIndex}`,
    content: (flightIndex: number) => `flight-tooltip-content-${flightIndex}`,
    closeButton: (flightIndex: number) => `flight-tooltip-close-${flightIndex}`,
    segmentInfo: (flightIndex: number, segmentIndex: number) => `flight-tooltip-segment-${flightIndex}-${segmentIndex}`,
    departureInfo: (flightIndex: number, segmentIndex: number) => `flight-tooltip-departure-${flightIndex}-${segmentIndex}`,
    arrivalInfo: (flightIndex: number, segmentIndex: number) => `flight-tooltip-arrival-${flightIndex}-${segmentIndex}`,
    aircraftInfo: (flightIndex: number, segmentIndex: number) => `flight-tooltip-aircraft-${flightIndex}-${segmentIndex}`,
    layoverInfo: (flightIndex: number, segmentIndex: number) => `flight-tooltip-layover-${flightIndex}-${segmentIndex}`,
  },

  // FlightResultFilter Component
  flightResultFilter: {
    container: 'flight-result-filter-container',
    cabinFilter: 'flight-result-filter-cabin',
    stopFilter: 'flight-result-filter-stop',
    priceFilter: 'flight-result-filter-price',
    timeWindowFilter: 'flight-result-filter-time-window',
    durationFilter: 'flight-result-filter-duration',
    fareTypeFilter: 'flight-result-filter-fare-type',
    airlineFilter: 'flight-result-filter-airline',
    resetButton: 'flight-result-filter-reset',
    applyButton: 'flight-result-filter-apply',
    filterOption: (filterName: string, optionIndex: number) => `flight-result-filter-${filterName}-option-${optionIndex}`,
  },

  // Sort Component
  sort: {
    container: 'flight-result-sort-container',
    dropdown: 'flight-result-sort-dropdown',
    priceAscOption: 'flight-result-sort-price-asc',
    priceDescOption: 'flight-result-sort-price-desc',
    durationAscOption: 'flight-result-sort-duration-asc',
    durationDescOption: 'flight-result-sort-duration-desc',
    departureAscOption: 'flight-result-sort-departure-asc',
    departureDescOption: 'flight-result-sort-departure-desc',
  },
} as const;

/**
 * Legacy compatibility - maps old test ID patterns to new structure
 * @deprecated Use FLIGHTS_TEST_IDS instead
 */
export const generateFlightTestIds = {
  flightSearchForm: () => FLIGHTS_TEST_IDS.flightSearchForm.container,
  departureInput: () => FLIGHTS_TEST_IDS.flightSearchForm.departureInput,
  arrivalInput: () => FLIGHTS_TEST_IDS.flightSearchForm.arrivalInput,
  searchButton: () => FLIGHTS_TEST_IDS.flightSearchForm.searchButton,
  farecard: (flightIndex: number, cardIndex: number) => FLIGHTS_TEST_IDS.flightFarecard.card(flightIndex, cardIndex),
  farecardPrice: (flightIndex: number, cardIndex: number) => FLIGHTS_TEST_IDS.flightFarecard.price(flightIndex, cardIndex),
  continueButton: (flightIndex: number, cardIndex: number) => FLIGHTS_TEST_IDS.flightFarecard.continueButton(flightIndex, cardIndex),
};
