import { useEffect } from "react";
import { useAncillaryStore } from "../store/ancillary.store";
import { useGlobalStore } from "@/common/store/store/globalStore";
import { UseSeatMappingStore } from "../components/AncillarySeats/store/SeatmappingStore";
import { getScopedCategoriesForFilters } from "../utils/ancillaryHeaders.utils";
import type {
  AncillaryFilters,
  AncillaryState,
  BoundSegment,
  Passenger,
  Service,
} from "../models/service-catalogue.model";
import type { Action } from "../Ancillary.types";
import { useManageOrderServiceSync } from "./useManageOrderServiceSync";
import { planAddPending, planCancelPending } from "./manageOrderPendingServices";
import { isManageOrderArdRequired } from "./manageOrderPss";

type ScopeCheck = (service: Service) => boolean;

// Default to Seats unless a serviceType is passed, so Add Meal/Baggage/Extras skip the seat map.
export function getManageOrderSeedFilters(
  renderImmediately: boolean,
  initialFilters?: Partial<AncillaryFilters>,
): Partial<AncillaryFilters> {
  return renderImmediately && !initialFilters?.serviceType ? { serviceType: "Seats" } : {};
}

interface UseManageOrderAncillaryProps {
  renderImmediately: boolean;
  isManageOrderFlow: boolean;
  orderId?: string | null;
  paymentStatus?: string | null;
  initialPassengerOptions?: Passenger[];
  initialFlightOptions?: BoundSegment[];
  inEditMode: boolean;
  setInEditMode: (value: boolean) => void;
  ancillaryInitialState: { filters: any };
  state: AncillaryState;
  dispatch: React.Dispatch<Action>;
  serviceCatalogue: any;
  storedServices: Service[];
}

// Everything the Ancillary screen does differently in manage order. Idle in create order.
export function useManageOrderAncillary({
  renderImmediately,
  isManageOrderFlow,
  orderId,
  paymentStatus,
  initialPassengerOptions,
  initialFlightOptions,
  inEditMode,
  setInEditMode,
  ancillaryInitialState,
  state,
  dispatch,
  serviceCatalogue,
  storedServices,
}: UseManageOrderAncillaryProps) {
  const setSuppressAutoInitialization = useAncillaryStore(
    (s) => s.setSuppressAutoInitialization,
  );
  const { SeatMappingData } = UseSeatMappingStore();
  const retrieveOrderDetails = useGlobalStore((s) => s.retrieveOrderDetails);
  const retrieveOrderResponse = (retrieveOrderDetails as any)?.response ?? retrieveOrderDetails;
  const pendingAdditionServices = useGlobalStore((s) => s.pendingAdditionServices);

  // useSyncGlobalState is disabled in manage order, so stored services are copied here.
  // Must be declared BEFORE the service sync so its merge of stored + pending services
  // runs last and is not overwritten by this effect.
  useEffect(() => {
    if (!isManageOrderFlow || !renderImmediately) return;
    if (storedServices.length > 0) {
      dispatch({ type: "SET_SELECTED_SERVICES", payload: storedServices });
    }
  }, [isManageOrderFlow, renderImmediately, storedServices, dispatch]);

  const { previousPendingServiceKeysRef } = useManageOrderServiceSync({
    renderImmediately,
    inEditMode,
    ancillaryInitialState,
    state,
    dispatch,
    setInEditMode,
    serviceCatalogue,
    storedServices,
    pendingAdditionServices,
  });

  // The catalogue is loaded on demand in manage order, not from the checkout subscription.
  useEffect(() => {
    setSuppressAutoInitialization(renderImmediately);

    return () => {
      setSuppressAutoInitialization(false);
    };
  }, [renderImmediately, setSuppressAutoInitialization]);

  const addPending = (servicesToBeAdded: Service[], isInScope: ScopeCheck) => {
    const { scopedPending, preservedPending, newlyAdded } = planAddPending({
      servicesToBeAdded,
      pendingAdditionServices,
      storedServices,
      isInScope,
    });
    const {
      clearPendingServices,
      addPendingService,
      removePendingServicesFromCartData,
      appendServicesToCartData,
    } = useGlobalStore.getState();

    clearPendingServices();
    preservedPending.forEach((service) => addPendingService(service));
    newlyAdded.forEach((service) => addPendingService(service));

    if (scopedPending.length > 0) {
      removePendingServicesFromCartData(scopedPending);
    }

    // Cart shows the pending items immediately.
    appendServicesToCartData(newlyAdded, serviceCatalogue);

    dispatch({ type: "SET_SELECTED_SERVICES", payload: [] });
    setInEditMode(false);
  };

  const cancelPending = (isInScope: ScopeCheck) => {
    const { scopedPending, preservedPending, preservedSelections, nextPendingKeys } =
      planCancelPending({
        pendingAdditionServices,
        storedServices,
        selectedServices: state.selectedServices,
        isInScope,
      });
    const { clearPendingServices, addPendingService, removePendingServicesFromCartData } =
      useGlobalStore.getState();

    clearPendingServices();
    preservedPending.forEach((service) => addPendingService(service));

    if (scopedPending.length > 0) {
      removePendingServicesFromCartData(scopedPending);
    }

    dispatch({ type: "SET_SELECTED_SERVICES", payload: preservedSelections });
    previousPendingServiceKeysRef.current = nextPendingKeys;
  };

  return {
    isActive: renderImmediately,
    canStorePending: renderImmediately && !!orderId,
    // null means "use the create-order source"; the caller supplies the fallback.
    passengerOptions:
      renderImmediately && initialPassengerOptions?.length ? initialPassengerOptions : null,
    flightOptions:
      renderImmediately && initialFlightOptions?.length ? initialFlightOptions : null,
    isArdRequired: isManageOrderArdRequired({
      renderImmediately,
      paymentStatus,
      retrieveOrderResponse,
      catalogueSystem: serviceCatalogue?.system,
      seatMapSystem: (SeatMappingData as any)?.system,
    }),
    addPending,
    cancelPending,
  };
}

// Without a selected category AncillaryList renders nothing until the user clicks one,
// so pick the first when arriving from Add Meal/Baggage/Extras.
// Kept separate because Ancillary.tsx must call it after useSyncGlobalState.
export function useManageOrderAutoSelectCategory({
  renderImmediately,
  state,
  dispatch,
  serviceCatalogue,
}: {
  renderImmediately: boolean;
  state: AncillaryState;
  dispatch: React.Dispatch<Action>;
  serviceCatalogue: any;
}) {
  useEffect(() => {
    if (!renderImmediately) return;
    if (
      state.filters.serviceType === "Seats" ||
      state.filters.serviceType === "Service Combo" ||
      !state.filters.serviceType
    )
      return;
    if (state.filters.serviceCategory) return;
    const categories = getScopedCategoriesForFilters(
      serviceCatalogue.serviceTypeCategoryMap,
      state.filters,
      state.serviceLevel,
    );
    if (categories && categories.length > 0) {
      dispatch({ type: "UPDATE_FILTERS", payload: { serviceCategory: categories[0] } });
    }
  }, [
    renderImmediately,
    state.filters,
    state.serviceLevel,
    serviceCatalogue?.serviceTypeCategoryMap,
    dispatch,
  ]);
}
