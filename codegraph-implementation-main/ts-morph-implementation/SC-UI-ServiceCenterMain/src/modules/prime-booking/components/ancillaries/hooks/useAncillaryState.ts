import { useReducer } from "react";
import { AncillaryState, Passenger, Service } from "../models/service-catalogue.model";
import { Action } from "../Ancillary.types";
import { useAncillaryStore } from "../store/ancillary.store";

function ancillaryReducer(state: AncillaryState, action: Action) {
  switch (action.type) {
    case "INIT_REDUCER":
      return action.payload;
    case "SET_SELECTED_SERVICES": {
      return {
        ...state,
        selectedServices: action.payload,
      } as AncillaryState;
    }
    case "UPDATE_FILTERS":
      {
        if (action.payload.serviceType) {
          const validatedPassengers = validatePassengersEligibility(action.payload.serviceType, state.filters.passengers, action.payload.passengers)
          return {
            ...state,
            filters: {
              ...state.filters,
              ...action.payload,
              passengers: validatedPassengers
            },
          } as AncillaryState;
        }
        return {
          ...state,
          filters: {
            ...state.filters,
            ...action.payload
          },
        } as AncillaryState;
      }

    case "ADD_SERVICES": {
      const updatedServices = action.payload.reduce((acc, incomingService) => {
        const existingIndex = acc.findIndex((s) => s.id === incomingService.id);

        if (existingIndex !== -1) {
          // Service exists — replace it with the incoming payload (same as ADD_SERVICE)
          const updated = [...acc];
          updated[existingIndex] = incomingService;
          return updated;
        }

        // Service does not exist — add with quantity 1
        return [...acc, { ...incomingService, quantity: 1 }];
      }, state.selectedServices);

      return {
        ...state,
        selectedServices: [...updatedServices.map(
          service => service.quantity == 0 ?
            { ...service, quantity: 1 } : service)],
      } as AncillaryState;
    }

    case "ADD_SERVICE": {

      const existingService = state.selectedServices.find(
        (service) => service.id === action.payload.id,
      );

      if (existingService) {
        // const updatedService = { ...existingService, quantity: existingService.quantity + 1 };
        const newSelectedServices = state.selectedServices.map((service) =>
          service.id === action.payload.id
            ? action.payload
            : ({ ...service, quantity: 1 } as Service),
        );

        return {
          ...state,
          selectedServices: newSelectedServices,
        };
        // return {...state,{...existingService}}; // Service already exists, no need to add
      }

      const copy = { ...action.payload };
      copy.quantity = 1;

      return {
        ...state,
        selectedServices: [...state.selectedServices, copy],
      } as AncillaryState;
    }

    case "REMOVE_SERVICES": {
      const updatedServices = action.payload.reduce((acc, incomingService) => {
        const existingService = acc.find((s) => s.id === incomingService.id);

        // Service not in selectedServices — nothing to remove
        if (existingService === undefined) {
          return acc;
        }

        const updatedQuantity = existingService.quantity - 1;

        // Quantity reaches 0 — remove the service entirely
        if (updatedQuantity <= 0) {
          return acc.filter((s) => s.id !== existingService.id);
        }

        // Quantity still > 0 — decrement it
        return acc.map((s) =>
          s.id === existingService.id
            ? { ...existingService, quantity: updatedQuantity }
            : s,
        );
      }, state.selectedServices);

      return {
        ...state,
        selectedServices: updatedServices,
      } as AncillaryState;
    }

    case "UPDATE_SERVICE_LEVEL": {
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload.filters,
        },
        serviceLevel: action.payload.serviceLevel,
      } as AncillaryState;
    }
    default:
      return state;
  }
}

export function useAncillaryState(initialState: AncillaryState) {
  return useReducer(ancillaryReducer, initialState);
}


function validatePassengersEligibility(serviceType: string, filterPax: Passenger[], payloadPax?: Passenger[]): Passenger[] {
  const { passengers, serviceCatalogue } = useAncillaryStore.getState();
  const servicePerPaxAvailability =
    serviceCatalogue.serviceTypePassengerAvailabilityMap;

  const eligiblePaxIds = new Set(
    servicePerPaxAvailability?.[serviceType] ?? [],
  );

  const preferredPassengers = payloadPax ?? filterPax;
  const eligiblePreferredPassengers = preferredPassengers.filter((pax) =>
    eligiblePaxIds.has(pax.id),
  );
  if (eligiblePreferredPassengers.length > 0) {
    return eligiblePreferredPassengers;
  }

  const eligibleFilterPassengers = filterPax.filter((pax) =>
    eligiblePaxIds.has(pax.id),
  );
  if (eligibleFilterPassengers.length > 0) {
    return eligibleFilterPassengers;
  }

  const firstEligiblePassenger = passengers.find((pax) =>
    eligiblePaxIds.has(pax.id),
  );
  return firstEligiblePassenger ? [firstEligiblePassenger] : [];
}