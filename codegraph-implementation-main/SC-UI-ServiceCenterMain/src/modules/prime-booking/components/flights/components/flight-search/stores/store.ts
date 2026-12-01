import { create } from "zustand";
import { produce } from "immer";
import {
  FlightSearchStore,
  AdditionalPassengerData,
} from "../models/flight-search.model";
import {
  getAvailablePassengerTypes,
  getFilteredPassengerTypes,
} from "../utils";

// Helper function to get dynamic default guest type
const getDynamicDefaultGuestType = (
  searchPanelData: any,
  flightSearch: any,
  additionalPassengers: any[] = [],
) => {
  const filteredTypes = getFilteredPassengerTypes(
    searchPanelData,
    flightSearch,
    additionalPassengers,
  );
  if (filteredTypes.length > 0) {
    return filteredTypes[0].name;
  }
  return "Adult (ADT)"; // fallback default
};

export const useFlightSearchStore = create<FlightSearchStore>((set, get) => ({
  // Search panel data for dynamic passenger type filtering
  searchPanelData: null,

  // Flight search form data
  flightSearch: {
    from: "",
    to: "",
    departureDate: "",
    returnDate: "",
    classTypes: ["Economy"],
    promoCode: "",
    guestType: "Adult (ADT)", // Will be updated dynamically
    count: 1,
    loyaltyProgram: "",
    memberId: "",
    discountCode: "",
    isMulticity: false,
    isRoundTrip: true,
  },

  // Additional passengers
  additionalPassengers: [],

  // Validation state
  validationErrors: [],
  hasTriedToSubmit: false,

  // Search state
  isSearching: false,
  searchError: null,
  isSearchFormCollapsed: false,

  // Actions
  updateFlightSearch: (field, value) =>
    set(
      produce((state) => {
        state.flightSearch[field] = value;

        // Auto-adjust infant counts when adult counts are reduced or type changes
        if (field === "count" || field === "guestType") {
          // Calculate new total adults (considering the current change)
          let newMainAdults = 0;
          if (field === "guestType") {
            newMainAdults = value === "Adult (ADT)" ? state.flightSearch.count : 0;
          } else if (field === "count") {
            newMainAdults =
              state.flightSearch.guestType === "Adult (ADT)" ? value : 0;
          } else {
            newMainAdults =
              state.flightSearch.guestType === "Adult (ADT)"
                ? state.flightSearch.count
                : 0;
          }

          const additionalAdults = state.additionalPassengers
            .filter((p: AdditionalPassengerData) => p.guestType === "Adult (ADT)")
            .reduce(
              (sum: number, p: AdditionalPassengerData) => sum + p.count,
              0,
            );
          const totalAdults = newMainAdults + additionalAdults;

          // Calculate current total infants
          const mainInfants =
            state.flightSearch.guestType === "Infant (INF)"
              ? state.flightSearch.count
              : 0;
          const additionalInfants = state.additionalPassengers
            .filter((p: AdditionalPassengerData) => p.guestType === "Infant (INF)")
            .reduce(
              (sum: number, p: AdditionalPassengerData) => sum + p.count,
              0,
            );
          const totalInfants = mainInfants + additionalInfants;

          // If infants exceed adults, adjust them
          if (totalInfants > totalAdults) {
            const excessInfants = totalInfants - totalAdults;
            let remaining = excessInfants;

            // First, reduce additional infant passengers
            for (
              let i = state.additionalPassengers.length - 1;
              i >= 0 && remaining > 0;
              i--
            ) {
              const passenger = state.additionalPassengers[i];
              if (passenger.guestType === "Infant (INF)") {
                const reduction = Math.min(remaining, passenger.count);
                passenger.count -= reduction;
                remaining -= reduction;

                // Remove passenger if count becomes 0
                if (passenger.count === 0) {
                  state.additionalPassengers.splice(i, 1);
                }
              }
            }

            // If still have excess, reduce main passenger count (if main is infant)
            if (remaining > 0 && state.flightSearch.guestType === "Infant (INF)") {
              state.flightSearch.count = Math.max(
                0,
                state.flightSearch.count - remaining,
              );
            }
          }
        }
      }),
    ),

  // Set search panel data and update defaults
  setSearchPanelData: (searchPanelData: any) =>
    set(
      produce((state) => {
        state.searchPanelData = searchPanelData;

        // Update default guestType to first available filtered option
        const defaultGuestType = getDynamicDefaultGuestType(
          searchPanelData,
          state.flightSearch,
          state.additionalPassengers,
        );

        // Only update if current guestType is still the default "Adult"
        // to avoid overriding user selections
        if (
          state.flightSearch.guestType === "Adult (ADT)" &&
          defaultGuestType !== "Adult (ADT)"
        ) {
          state.flightSearch.guestType = defaultGuestType;
        }
      }),
    ),

  addAdditionalPassenger: () =>
    set(
      produce((state) => {
        const defaultGuestType = getDynamicDefaultGuestType(
          state.searchPanelData,
          state.flightSearch,
          state.additionalPassengers,
        );
        state.additionalPassengers.push({
          guestType: defaultGuestType,
          count: 1,
          discountCode: "",
          loyaltyProgram: "",
          memberId: "",
        });
      }),
    ),

  updateAdditionalPassenger: (index, field, value) =>
    set(
      produce((state) => {
        if (state.additionalPassengers[index]) {
          state.additionalPassengers[index][field] = value;

          // Auto-adjust infant counts when adult counts are reduced or type changes
          if (field === "count" || field === "guestType") {
            // Calculate new total adults
            const mainAdults =
              state.flightSearch.guestType === "Adult (ADT)"
                ? state.flightSearch.count
                : 0;
            const additionalAdults = state.additionalPassengers
              .filter((p: AdditionalPassengerData) => p.guestType === "Adult (ADT)")
              .reduce(
                (sum: number, p: AdditionalPassengerData) => sum + p.count,
                0,
              );
            const totalAdults = mainAdults + additionalAdults;

            // Calculate current total infants
            const mainInfants =
              state.flightSearch.guestType === "Infant (INF)"
                ? state.flightSearch.count
                : 0;
            const additionalInfants = state.additionalPassengers
              .filter((p: AdditionalPassengerData) => p.guestType === "Infant (INF)")
              .reduce(
                (sum: number, p: AdditionalPassengerData) => sum + p.count,
                0,
              );
            const totalInfants = mainInfants + additionalInfants;

            // If infants exceed adults, adjust them
            if (totalInfants > totalAdults) {
              const excessInfants = totalInfants - totalAdults;
              let remaining = excessInfants;

              // Reduce additional infant passengers (starting from the end)
              for (
                let i = state.additionalPassengers.length - 1;
                i >= 0 && remaining > 0;
                i--
              ) {
                const passenger = state.additionalPassengers[i];
                if (passenger.guestType === "Infant (INF)") {
                  const reduction = Math.min(remaining, passenger.count);
                  passenger.count -= reduction;
                  remaining -= reduction;

                  // Remove passenger if count becomes 0
                  if (passenger.count === 0) {
                    state.additionalPassengers.splice(i, 1);
                  }
                }
              }

              // If still have excess, reduce main passenger count (if main is infant)
              if (remaining > 0 && state.flightSearch.guestType === "Infant (INF)") {
                state.flightSearch.count = Math.max(
                  0,
                  state.flightSearch.count - remaining,
                );
              }
            }
          }
        }
      }),
    ),

  removeAdditionalPassenger: (index) =>
    set(
      produce((state) => {
        state.additionalPassengers.splice(index, 1);
      }),
    ),

  clearAdditionalPassengers: () => set({ additionalPassengers: [] }),

  swapLocations: () =>
    set(
      produce((state) => {
        const temp = state.flightSearch.from;
        state.flightSearch.from = state.flightSearch.to;
        state.flightSearch.to = temp;
      }),
    ),

  setValidationErrors: (errors) => set({ validationErrors: errors }),
  setHasTriedToSubmit: (value) => set({ hasTriedToSubmit: value }),
  setSearching: (value) => set({ isSearching: value }),
  setSearchError: (error) => set({ searchError: error }),

  startNewSearch: () =>
    set({
      searchError: null,
    }),

  clearSearch: () =>
    set({
      searchError: null,
    }),

  // Reset form
  resetForm: () =>
    set(
      produce((state) => {
        state.flightSearch = {
          from: "",
          to: "",
          departureDate: "",
          returnDate: "",
          classTypes: ["Economy"],
          promoCode: "",
          guestType: "Adult (ADT)",
          count: 1,
          loyaltyProgram: "",
          memberId: "",
          discountCode: "",
          isMulticity: false,
          isRoundTrip: true,
        };
        state.additionalPassengers = [];
        state.validationErrors = [];
        state.hasTriedToSubmit = false;
        state.searchError = null;
      }),
    ),

  // Helper method to get current filtered passenger types
  getFilteredPassengerTypes: (index?: number) => {
    const state = get();
    return getFilteredPassengerTypes(
      state.searchPanelData,
      state.flightSearch,
      state.additionalPassengers,
      index,
    );
  },
}));
