import { FlightSearchService } from "@/shared/services/flightSearch";
import { getAvailablePassengerTypes, getSearchedPassengers } from "./flight-search-data-utils";
import { AdditionalPassengerData,  FlightSearchFormData } from "../models/flight-search.model";
import { SearchedPassengers } from "@/common/store/globalStore";
import { useGlobalStore as useGlobalStoreStatic } from "@/common/store/globalStore";
import { useGlobalStore as useNewGlobalStore } from "@/common/store/store/globalStore";
// Import flights domain utilities for shop-offer API integration
import { processFlightSearchData } from "@/modules/prime-booking/components/flights/utils/flightData";
import { Passenger } from "@/modules/prime-booking/components/flights/models/services/flights.models";
import { buildLoyaltyByPassengerTypeFromSearch } from "@/modules/prime-booking/components/flights/utils/loyalty-prefill.utils";

type SecondBoundSearchData = {
  from: string
  to: string
  departureDate: string
}

const normalizeFareTypeName = (fareType: string): string => {
  return fareType.replace(/\s*\([^)]+\)\s*$/, '').trim()
}

export const handleSearch = async (
  flightSearch: FlightSearchFormData,
  additionalPassengers: AdditionalPassengerData[],
    secondBoundSearchData: SecondBoundSearchData | null,
  searchPanelData: any,
  setHasTriedToSubmit: (value: boolean) => void,
  isFormValid: () => boolean,
  setSearchError: (error: string | null) => void,
  setSearching: (value: boolean) => void,
  getHomeLabel: (key: string, fallback: string) => string,
  updateFlightSearchParams: (key: string, value: any) => Promise<void>,
  setIsRoundTripSearch: (value: boolean) => void,
  setCurrentTripPhase: (phase: string) => void,
  setFlightResultOriginalSearchParams: (params: any) => void,
  setLastSearchPassengers: (passengers: any[]) => void,
  setFlightResults: (results: any) => void,
  setFlightSearch: (searchData: any) => void,
  setSearchFormCollapsed: (value: boolean) => void,
  setLocale: (locale: string) => void,
  setSearchedPassengers: (passengers: SearchedPassengers) => void,
  useGlobalStore: any,
) => {
  setHasTriedToSubmit(true);

  if (!isFormValid()) {
    setSearchError(
      getHomeLabel(
        "please_fill_required_fields",
        "Please fill in all required fields",
      ),
    );
    return;
  }

  setSearching(true);
  setSearchError(null);
  setFlightResults(null);

  try {
    const isTwoBoundSearch = flightSearch.isRoundTrip || flightSearch.isMulticity;
    const fareTypeNames = (flightSearch.classTypes || []).map(normalizeFareTypeName);

    // Build passengers array in flights domain format
    const passengers: Passenger[] = [];

    const buildPassengers = (
      count: number,
      typeCode: string,
      discountCode: string,
      loyaltyProgram?: string,
      memberId?: string,
    ): Passenger[] => {
      const frequentFlyer = loyaltyProgram && memberId
        ? { code: loyaltyProgram, number: memberId }
        : null;
      return [
        { passengerTypeCode: typeCode, frequentFlyer, discountCode },
        ...Array(count - 1).fill({ passengerTypeCode: typeCode, frequentFlyer: null, discountCode }),
      ];
    };

    const primaryTypeCode = getAvailablePassengerTypes(searchPanelData).find(
      (type: any) => type.name === flightSearch.guestType,
    ).code;
    passengers.push(...buildPassengers(
      flightSearch.count,
      primaryTypeCode,
      flightSearch.discountCode || "null",
      flightSearch.loyaltyProgram,
      flightSearch.memberId,
    ));

    additionalPassengers.forEach((passenger: any) => {
      const typeCode = getAvailablePassengerTypes(searchPanelData).find(
        (type: any) => type.name === passenger.guestType,
      ).code;
      passengers.push(...buildPassengers(
        passenger.count,
        typeCode,
        passenger.discountCode || "null",
        passenger.loyaltyProgram,
        passenger.memberId,
      ));
    });

    const searchedPassengers = getSearchedPassengers(
      searchPanelData,
      flightSearch,
      additionalPassengers,
    );

     const effectiveReturnDateTime =
      isTwoBoundSearch && secondBoundSearchData?.departureDate
        ? secondBoundSearchData.departureDate
        : isTwoBoundSearch
          ? flightSearch.returnDate
          : undefined

    await Promise.all([
      updateFlightSearchParams(
        "tripType",
        isTwoBoundSearch ? ("RT" as const) : ("OW" as const),
      ),
      updateFlightSearchParams("origin", flightSearch.from),
      updateFlightSearchParams("destination", flightSearch.to),
      updateFlightSearchParams(
        "secondBoundOrigin",
        isTwoBoundSearch
          ? secondBoundSearchData?.from?.trim() || undefined
          : undefined,
      ),
      updateFlightSearchParams(
        "secondBoundDestination",
        isTwoBoundSearch
          ? secondBoundSearchData?.to?.trim() || undefined
          : undefined,
      ),
      updateFlightSearchParams("departureDateTime", flightSearch.departureDate),
      updateFlightSearchParams(
        "returnDateTime",
        effectiveReturnDateTime
      ),
      updateFlightSearchParams("fareTypes", fareTypeNames),
      updateFlightSearchParams("passengers", passengers),
      updateFlightSearchParams("promoCode", flightSearch.promoCode),
    ]);

    // Set round trip flags in global store
    setIsRoundTripSearch(isTwoBoundSearch);
    setCurrentTripPhase("outbound");
    setSearchedPassengers(searchedPassengers);

    // Save loyalty data keyed by passengerTypeCode into global store
    const loyaltyByType = buildLoyaltyByPassengerTypeFromSearch();
    useNewGlobalStore.getState().setLoyaltyByPassengerType(loyaltyByType);

    const { flightSearchParams: updatedParams } = useGlobalStore.getState();

    // Explicitly merge secondBound open-jaw airports from the search form into originalSearchParams.
    // The globalStore flightSearchParams may not reliably reflect these optional fields by the time
    // getState() is called, so we override them directly from secondBoundSearchData to ensure
    // the return-flight API call (searchReturnFlights) uses the correct leg instead
    // of falling back to the reversed first-bound airports.
    const originalParamsForReturn = {
      ...updatedParams,
      secondBoundOrigin: isTwoBoundSearch
        ? secondBoundSearchData?.from?.trim() || undefined
        : undefined,
      secondBoundDestination: isTwoBoundSearch
        ? secondBoundSearchData?.to?.trim() || undefined
        : undefined,
    };

    // Store original search params in FlightResult store for round trip functionality
    setFlightResultOriginalSearchParams(originalParamsForReturn);

    // Store search data for guest details (without API call)
    setLastSearchPassengers(passengers);

    const searchDataForGuestDetails = {
      ...flightSearch,
      passengers: passengers,
      additionalPassengers: additionalPassengers,
      departureDate: flightSearch.departureDate,
      offerRequest: {
        passengers: passengers,
      },
    };

    setFlightSearch(searchDataForGuestDetails);

    // **NEW: Use flights domain utilities to handle shop-offer API calls**
    // Call flights domain processFlightSearchData function
    const offersData = await processFlightSearchData(
       flightSearch.from,
      flightSearch.to,
      flightSearch.departureDate,
      effectiveReturnDateTime ?? null,
      isTwoBoundSearch,
      fareTypeNames,
      flightSearch.promoCode,
      passengers,
      secondBoundSearchData,
    );

    // Store the flight results in global state
    setFlightResults(offersData);
    // Collapse search form and open flights section with results
    // setSearchFormCollapsed(true);
    // Set new global store collapsed state to true on API success
    useNewGlobalStore.getState().setIsSearchFormCollapsed(true);
    const { setCollapsibleSections, collapsibleSections } = useGlobalStore.getState();
    setCollapsibleSections({
      ...collapsibleSections,
      flights: true,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "No Flights Found!";
    setSearchError(errorMessage);
    setSearchFormCollapsed(true);

    // Still open flights section to show error state
    const { toggleSection, collapsibleSections } = useGlobalStore.getState();
    if (!collapsibleSections.flights) {
      toggleSection("flights");
    }
  } finally {
    // Always stop the searching state
    setSearching(false);
  }
};

export const handleClear = (
  resetForm: () => void,
  clearAdditionalPassengers: () => void,
  clearSearch: () => void,
  setSearchMode: (mode: string) => void,
  setHasTriedToSubmit: (value: boolean) => void,
  setValidationErrors: (errors: any[]) => void,
) => {
  useNewGlobalStore.getState().clearLoyaltyByPassengerType();
  resetForm();
  clearAdditionalPassengers();
  clearSearch();
  setSearchMode("new");
  setHasTriedToSubmit(false);
  setValidationErrors([]);
};

export const handleCollapse = (
  setSearchFormCollapsed: (value: boolean) => void,
) => {
  setSearchFormCollapsed(true);
};
