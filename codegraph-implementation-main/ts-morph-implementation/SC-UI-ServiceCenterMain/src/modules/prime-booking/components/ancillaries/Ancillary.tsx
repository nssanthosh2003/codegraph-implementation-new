"use client";
import { useEffect, useMemo, useRef } from "react";
import AncillaryHeaders from "./components/AncillaryHeaders/AncillaryHeaders";
import { useCallback } from "react";
import { useState } from "react";
import * as styles from "./Ancillary.css";
import {
  GetServicesFieldProps,
  getScopedCategoriesForFilters,
} from "./utils/ancillaryHeaders.utils";
import AncillaryLeftPanel from "./components/AncillaryLeftPanel/AncillaryLeftPanel";
import AncillaryList from "./components/AncillaryList/AncillaryList";
import { useAncillaryState } from "./hooks/useAncillaryState";
import { useAncillaryStore } from "./store/ancillary.store";
import {
  getFilteredServiceList,
  groupServicesByCode,
  getServicesToBeAdded,
  prepareServices,
} from "./utils/ancillary.utils"
import { SeatMaps } from "./components/AncillarySeats/components/AncillarySeats";
import { useActiveStep, useGlobalStore, BookingStep } from "@/common/store/store/globalStore";
import { ServicesLoading } from "./components/LoadingScreen/ServicesLoading";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import { Button } from "@nevioservicecenter/design-system";
import { useSyncGlobalState } from "./hooks/useSyncGlobalState";
import ServiceSummary from "./components/ServiceSummary/Components/ServiceSummary";
import { useDependentStateUpdates } from "./hooks/useDependentStateUpdates";
import { useEditServices } from "./hooks/useEditServices";
import { useIsManageOrderFlow } from "./hooks/useManageOrderFlow";
import {
  getManageOrderSeedFilters,
  useManageOrderAncillary,
  useManageOrderAutoSelectCategory,
} from "./manage-order/useManageOrderAncillary";
import { manageOrderUiIds } from "./manage-order/manageOrderUiIds";
import ManageOrderArdScreen from "./manage-order/ManageOrderArdScreen";
import type { AncillaryFilters, BoundSegment, Bundle, BundleDisplayOption, Passenger, Service, ServiceRegistryItem } from "./models/service-catalogue.model";
import ServiceBundleList from "./components/ServiceBundleList/ServiceBundleList";
import { getFilteredBundles, groupBundlesByCode } from "./utils/ancillaryBundles.utils";
import { ServiceBundleMain } from "./components/ServiceBundleMain/ServiceBundleMain";
import { addServiceToRegistry, getConflictsFromServices } from "./utils/serviceRegistry.utils";
import ErrorMessage from "@/common/components/Error-Component/Error.Message";
import { ApiCallType } from "@/common/constants/global.constants";
import { getConflictsFromServiceOptions } from "./utils/serviceRegistry.utils";
import ComboConflictPopup from "./components/ComboConflictPopup/ComboConflictPopup";
import { UseSeatMappingStore } from "./components/AncillarySeats/store/SeatmappingStore";

interface AncillaryProps {
  renderImmediately?: boolean;
  initialFilters?: Partial<AncillaryFilters>;
  initialPassengerOptions?: Passenger[];
  initialFlightOptions?: BoundSegment[];
  initialSelectedPassengerId?: string | null;
  paymentStatus?: string | null;
}

export default function Ancillary({
  renderImmediately = false,
  initialFilters,
  initialPassengerOptions,
  initialFlightOptions,
  initialSelectedPassengerId,
  paymentStatus,
}: AncillaryProps) {
  const {
    serviceCatalogue,
    hasInitialized,
    error: catalogueError,
    initializeServiceCatalogueOnCheckoutIdChange,
    needsCatalogueRefresh,
    refreshServiceCatalogue,
    checkoutId,
    orderId,
    storedServices,
    setStoredServices,
    ancillaryInitialState,
    showAncillaryComponent,
    createCartData,
    inEditMode,
    setInEditMode,
    passengers,
    serviceRegistry
  } = useAncillaryStore();
  const { editServices, loading: btnLoading } = useEditServices();
  const [resolving, setResolving] = useState(false);
  const [conflictsToBeResolved, setConflictsToBeResolved] = useState<Record<string, ServiceRegistryItem[]>>({});
  const currentFeatureUIID = useCurrentFeatureUIID();
  const isManageOrderFlow = useIsManageOrderFlow();
  const activeStep = useActiveStep();
  const isOrderConfirmationFlow = activeStep === BookingStep.OrderConfirmation && !isManageOrderFlow;
  const seatsComponentUIID = isManageOrderFlow
    ? manageOrderUiIds.seats
    : isOrderConfirmationFlow
      ? UI_KEY_Translation.components.orderConfirmationSeats
      : UI_KEY_Translation.components.seatsSeatsAndServices;
  const serviceSummaryComponentUIID = isManageOrderFlow
    ? manageOrderUiIds.serviceSummary
    : isOrderConfirmationFlow
      ? UI_KEY_Translation.components.orderConfirmationServiceSummary
      : UI_KEY_Translation.components.serviceSummarySeatsAndServices;

  // Ref for the ancillary container to enable scroll-to functionality
  const ancillaryContainerRef = useRef<HTMLDivElement>(null);

  // Callback to scroll up to the ancillary component
  const scrollToAncillary = useCallback(() => {
   
    if (ancillaryContainerRef.current) {
      
      // Use a small delay to ensure DOM has updated
      setTimeout(() => {
        ancillaryContainerRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start'
        });
      }, 100);
    }
  }, []);

  const seededInitialState = useMemo(
    () => ({
      ...ancillaryInitialState,
      filters: {
        ...ancillaryInitialState.filters,
        ...getManageOrderSeedFilters(renderImmediately, initialFilters),
        ...initialFilters,
      },
    }),
    [ancillaryInitialState, initialFilters, renderImmediately],
  );
  const retrieveOrderDetails = useGlobalStore((s) => s.retrieveOrderDetails);
  const retrieveOrderResponse = (retrieveOrderDetails as any)?.response ?? retrieveOrderDetails;
  const getIsPssSystem = (
        paymentStatus: string | null | undefined,
        system: string | undefined
      ): boolean => {
        // Priority 1: paymentStatus === pending (unpaid order) & paymentInfo is null → ALWAYS show ARD Web screen
        const normalizedPaymentStatus = String(retrieveOrderResponse?.paymentStatus || paymentStatus || '').trim().toLowerCase();
        if (renderImmediately && normalizedPaymentStatus === 'pending' && retrieveOrderResponse?.paymentInfo == null) {
          return true;
        }

        // If payment status is Unknow we will display the ARD screen
        if(normalizedPaymentStatus === 'unknown'){
          return true;
        }

        // Priority 2: system is PSS (from post order services) → show ARD Web screen
        const systemValue = String(system || '').toUpperCase();
        if (systemValue === 'PSS') {
          return true;
        }

        // Otherwise: NEVIO or unknown → show normal ancillary flow
        return false;
      };
  // Initialising reducer state
  const [state, dispatch] = useAncillaryState(seededInitialState);

  const {
    setSelectedServices,
    setCartServiceData,
  } =
    useGlobalStore();
  const pendingAdditionServices = useGlobalStore((s) => s.pendingAdditionServices);
  const setSuppressAutoInitialization = useAncillaryStore(
    (state) => state.setSuppressAutoInitialization,
  );

  // For manage order (renderImmediately=true), manually sync storedServices to reducer
  // since useSyncGlobalState is disabled to avoid overriding seeded initialFilters.
  // NOTE: must be declared BEFORE useManageOrderAncillary so that its merge of stored +
  // locally-added (pending) services runs last and is not overwritten by this effect.
  useEffect(() => {
    if (!isManageOrderFlow || !renderImmediately) return;
    if (storedServices.length > 0) {
      dispatch({ type: "SET_SELECTED_SERVICES", payload: storedServices });
    }
  }, [isManageOrderFlow, renderImmediately, storedServices, dispatch]);

  const manageOrder = useManageOrderAncillary({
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
  });

    // Loyalty edits change service pricing without changing the checkoutId, so the
  // catalogue must be re-fetched even though it is already initialized.
  useEffect(() => {
    if (renderImmediately || !needsCatalogueRefresh) return;
    const latestCheckoutId = useGlobalStore.getState().checkoutId;
    if (!latestCheckoutId) return;
    void refreshServiceCatalogue(latestCheckoutId).catch(() => {
      // Surfaced to the user through catalogueError.
    });
  }, [needsCatalogueRefresh, renderImmediately, refreshServiceCatalogue]);

  const noServicesSelected =
    state.selectedServices.length == 0 && storedServices.length == 0;

  // Prepare dropdown options using API response data stored in models
  // const passengerDropdownOptions = GetPassengersFieldProps(passengers || []);
  const serviceOptions = GetServicesFieldProps(
    serviceCatalogue.serviceTypes || [],
  );

  // Use custom hook for synchronization of local reducer state and ancillary state and global state
  useSyncGlobalState({
    dispatch,
    ancillaryInitialState,
    storedServices,
    enabled: !isManageOrderFlow,
  });

  useManageOrderAutoSelectCategory({
    renderImmediately,
    state,
    dispatch,
    serviceCatalogue,
  });

  let filteredBundles:Bundle[]=[];
  let groupedBundles:BundleDisplayOption[]=[];
  if(state.filters.serviceType=="Service Combo"){
    filteredBundles=getFilteredBundles(serviceCatalogue.bundles ?? [], state.filters);
    groupedBundles=groupBundlesByCode(filteredBundles);
  }
  // Enable for both create-order and manage-order flows.
  // In manage order, skipInitialRun preserves the specific segment
  // pre-selected via initialFilters.flightDetails; the hook fires normally once the user
  // actively changes the service-type dropdown (Meals→Baggage etc.).
  useDependentStateUpdates({
    serviceType: state.filters.serviceType,
    dispatch,
    enabled: true,
    skipInitialRun: manageOrder.isActive,
    bundles: groupedBundles,
    filters:state.filters,
    level: state.serviceLevel
  });

  const selectedPassengerIds = new Set(state.filters.passengers.map((p) => p.id));
  const selectedFlightKeys = new Set(
    state.filters.flightDetails.map((f) => `${f.flightId}__${f.boundIndex}`),
  );
  const selectedBoundIndices = new Set(
    state.filters.flightDetails.map((f) => f.boundIndex),
  );
  const currentServiceType = state.filters.serviceType;
  const currentServiceLevel = serviceCatalogue?.serviceTypeLevelMap?.[currentServiceType];

  const isInCurrentEditScope = (service: Service) => {
    if (service.type !== currentServiceType) return false;
    if (!selectedPassengerIds.has(service.passengerId)) return false;
    if (!currentServiceLevel) return false;

    if (currentServiceLevel === "Segment") {
      return selectedFlightKeys.has(`${service.flightId}__${service.boundIndex}`);
    }

    if (currentServiceLevel === "Bound") {
      return selectedBoundIndices.has(service.boundIndex);
    }

    return false;
  };

  const handleCancelServices = () => {
    if (manageOrder.canStorePending) {
      manageOrder.cancelPending(isInCurrentEditScope);
      return;
    }

    dispatch({ type: "SET_SELECTED_SERVICES", payload: [] });
  };

  const { filteredServices, panelItems } = useMemo<{
    filteredServices: Service[];
    panelItems: string[];
  }>(() => {
    const thisFilteredServices = getFilteredServiceList(
      serviceCatalogue.serviceInventory,
      state.filters,
    );

    return {
      filteredServices: thisFilteredServices,
      panelItems: getScopedCategoriesForFilters(
        serviceCatalogue.serviceTypeCategoryMap,
        state.filters,
        state.serviceLevel,
      ),
    };
  }, [
    serviceCatalogue.serviceInventory,
    serviceCatalogue.serviceTypeCategoryMap,
    state.filters,
    state.serviceLevel,
  ]);

  const hasFilteredServices = filteredServices.length > 0;

  const groupedDisplayOptions = useMemo(
    () =>
      groupServicesByCode(
        serviceCatalogue.serviceInventory,
        filteredServices,
        state.selectedServices,
      ),
    [
      serviceCatalogue.serviceInventory,
      filteredServices,
      state.selectedServices,
    ],
  );

  const serviceConflictMap:Record<string,ServiceRegistryItem[]>=useMemo(
    ()=>{
      return getConflictsFromServiceOptions(groupedDisplayOptions)},
    [groupedDisplayOptions,serviceRegistry])
    
  const servicesToBeAdded = useMemo(
    () => getServicesToBeAdded(storedServices, state.selectedServices),
    [state.selectedServices, storedServices],
  );

  const isDirty = useMemo(
    () =>
      servicesToBeAdded.length > 0 ||
      storedServices.length !== state.selectedServices.length,
    [servicesToBeAdded, state.selectedServices.length, storedServices.length],
  );

  useEffect(() => {
    setConflictsToBeResolved(getConflictsFromServices(servicesToBeAdded));
  }, [isDirty, serviceRegistry, servicesToBeAdded]);

  const serviceRegistryItems = useMemo(
    () => Object.values(conflictsToBeResolved).flat(),
    [conflictsToBeResolved],
  );

  const shouldResolve=Object.keys(conflictsToBeResolved).length !== 0;
  const hasUnconflictedServiceAvailable = servicesToBeAdded.length > Object.entries(conflictsToBeResolved).length;

  const handleEditServices = async () => {
    const { haveToDispatch, servicesToBeAdded } = prepareServices(
      groupedDisplayOptions,
      serviceCatalogue.serviceInventory,
      state.selectedServices,
    );

    if (haveToDispatch) {
      dispatch({ type: "ADD_SERVICES", payload: servicesToBeAdded });
    }

    if (manageOrder.canStorePending) {
      manageOrder.addPending(servicesToBeAdded, isInCurrentEditScope);
      return;
    }

    // ✅ CREATE ORDER FLOW - Call API immediately (existing behavior)
    const preserved = storedServices.filter((service) => !isInCurrentEditScope(service));
    const mergedServices = Array.from(
      new Map(
        [...preserved, ...servicesToBeAdded].map((service) => [
          `${service.id}__${service.passengerId}__${service.flightId}__${service.boundIndex}__${service.type}`,
          service,
        ]),
      ).values(),
    ).filter(s=>serviceConflictMap[s.id]==undefined);

    try {
      // Pass orderId and clientFactToken for manage order flow\

      const lastName = initialPassengerOptions ? initialPassengerOptions[0].lastName : passengers[0].lastName
      await editServices(
        checkoutId,
        storedServices,
        mergedServices,
        orderId,
        serviceCatalogue.clientFactToken,
        lastName
      );

      setStoredServices(mergedServices);
      setSelectedServices(mergedServices);
      addServiceToRegistry(servicesToBeAdded);

      // ── CREATE ORDER FLOW ────────────────────────────────────────
      // Use createCartData which reads from flightData
      const cartData = createCartData(mergedServices);
      setCartServiceData(cartData);

      setInEditMode(false);
    } catch (error) {
      console.error("Edit services failed", error);
    }
  };

  const { SeatMappingData } = UseSeatMappingStore();

  const hasSeatsInRetrieveResponse = useMemo(() => {
    const seats = retrieveOrderResponse?.seats;
    if (!Array.isArray(seats) || seats.length === 0) return false;
    return seats.some((seat: any) => Array.isArray(seat?.seatSelections) && seat.seatSelections.length > 0);
  }, [retrieveOrderResponse]);

  // Check if system is PSS — also check post-seatmap response system in manage-order flow
  // Priority logic:
  // 1. In manage order, show ARD Web when payment is pending and paymentInfo is null(i.e. unpaid order)
  // 2. If paymentStatus is pending/paid, check system type (PSS or NEVIO)
  // 3. For manage-order flow, also check SeatMappingData system and existing seats as fallbacks
  const isPssSystem = getIsPssSystem(
    paymentStatus,
    serviceCatalogue?.system
  ) || (renderImmediately && String((SeatMappingData as any)?.system || '').toUpperCase() === 'PSS')
    || (renderImmediately && hasSeatsInRetrieveResponse);

  return (
    <>
      {(renderImmediately || hasInitialized) && showAncillaryComponent ? (
        <div
          ref={ancillaryContainerRef}
          className={`${styles.ancillaryLayout} ${styles.ancillaryWrapper}`}
        >
          {manageOrder.isArdRequired ? (
            <ManageOrderArdScreen
              orderId={orderId}
              featureUIID={currentFeatureUIID}
              isManageOrderFlow={isManageOrderFlow}
            />
          ) : (
            // ✅ NEVIO SYSTEM: Show original Ancillary flow
            <div className={styles.ancillaryContainer}>
              <AncillaryHeaders
                dispatch={dispatch}
                serviceOptions={serviceOptions}
                filters={state.filters}
                serviceLevel={state.serviceLevel}
                passengerOptions={manageOrder.passengerOptions ?? passengers}
                flightOptions={manageOrder.flightOptions ?? state.filters.flightDetails}
              />
              {state.filters.serviceType != "Seats" ? (
                state.filters.serviceType === "Service Combo" ? (
                  <>
                    <ServiceBundleList
                      bundleGroups={groupedBundles}
                      dispatch={dispatch}
                      bundleSelected={state.filters.serviceBundle ?? groupedBundles.at(0)}
                    />
                    <ServiceBundleMain
                      groupedBundle={state.filters.serviceBundle}
                      filters={state.filters}
                    />
                  </>
                ) : (
                  <>
                    {hasFilteredServices && (
                      <AncillaryLeftPanel
                        selectedCategory={state.filters.serviceCategory}
                        panelItems={panelItems}
                        services={serviceCatalogue.serviceInventory ?? []}
                        currencyDetails={serviceCatalogue.currencyDetails}
                        dispatch={dispatch}
                        serviceType={state.filters.serviceType}
                        currentFlightDetails={state.filters.flightDetails[0]}
                      />
                    )}
                    <AncillaryList
                      className={`${styles.ancillaryListColumn} ${hasFilteredServices ? styles.ancillaryListWithResults : styles.ancillaryListFullSpan}`}
                      dispatch={dispatch}
                      serviceOptions={groupedDisplayOptions}
                      selectedServices={state.selectedServices}
                      serviceType={state.filters.serviceType}
                      serviceCategory={state.filters.serviceCategory}
                      serviceConflictMap={serviceConflictMap}
                    />
                    {resolving && (
                          <ComboConflictPopup serviceRegistryitems={serviceRegistryItems} onClose={()=>setResolving(false)} conflictSource={state.filters} popupSourceLabel={state.filters.serviceType}/>
                            )}
                  </>
                )
              ) : (
                <ComponentVisibilityWrapper
                  type="component"
                  featureUI_ID={currentFeatureUIID}
                  componentUI_ID={seatsComponentUIID}
                  defaultVisible={true}
                  defaultEnable={true}
                >
                  <SeatMaps
                    selectedFlight={state.filters.flightDetails[0] ?? null}
                    flight={state.filters.flightDetails}
                    passenger={state.filters.passengers}
                    completePassengers={manageOrder.passengerOptions ?? passengers}
                    initialSelectedPassengerId={initialSelectedPassengerId}
                    usePostSeatMap={manageOrder.isActive}
                  />
                </ComponentVisibilityWrapper>
              )}
              {state.filters.serviceType != "Seats" && state.filters.serviceType != "Service Combo" ? (
                <>
                  <div className={styles.footerContainer}>
                    <ComponentVisibilityWrapper
                      type="component"
                      featureUI_ID={currentFeatureUIID}
                      componentUI_ID={isManageOrderFlow
                        ? manageOrderUiIds.clearServices
                        : UI_KEY_Translation.components.clearServicesBtn}
                      defaultVisible={true}
                      defaultEnable={true}
                    >
                      <Button
                        size="medium"
                        variant="secondary"
                        onClick={handleCancelServices}
                        disabled={noServicesSelected}
                      >
                        Clear all
                      </Button>
                    </ComponentVisibilityWrapper>
                    {
                      shouldResolve && 
                          <Button
                            size="medium"
                            variant="primary"
                            onClick={() => setResolving(true)}
                          >
                            Resolve
                          </Button>
                    }
                    <ComponentVisibilityWrapper
                      type="component"
                      featureUI_ID={currentFeatureUIID}
                      componentUI_ID={isManageOrderFlow
                        ? manageOrderUiIds.addServices
                        : UI_KEY_Translation.components.addServicesBtn}
                      defaultVisible={true}
                      defaultEnable={true}
                    >
                      <Button
                        size="medium"
                        variant="primary"
                        onClick={handleEditServices}
                        loading={btnLoading}
                        disabled={
                          btnLoading ||
                          (noServicesSelected && !inEditMode) ||
                          !isDirty || !hasUnconflictedServiceAvailable
                        }
                      >
                        {inEditMode ? "Update Service" : "Add Service"}{shouldResolve && " where Applicable"}
                      </Button>
                    </ComponentVisibilityWrapper>
                  </div>
                </>
              ) : (
                <></>
              )}
            </div>
          )}
          {/* ✅ ServiceSummary exists in BOTH PSS and NEVIO flows */}
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={serviceSummaryComponentUIID}
            defaultVisible={true}
            defaultEnable={true}
          >
            <ServiceSummary onEditScroll={scrollToAncillary} />
          </ComponentVisibilityWrapper>
        </div>
      ) : !renderImmediately && catalogueError ? (
        <ErrorMessage
          apiCallType={ApiCallType.Services}
          onRetry={() => {
            const latestCheckoutId = useGlobalStore.getState().checkoutId!;
            const retry = needsCatalogueRefresh
              ? refreshServiceCatalogue(latestCheckoutId)
              : initializeServiceCatalogueOnCheckoutIdChange(latestCheckoutId);
            void retry.catch((retryError) => {
              console.error("Failed to retry services catalogue request:", retryError);
            });
          }}
        />
      ) : !renderImmediately && !hasInitialized ? (
        <div className={styles.ancillaryLayout}>
          <ServicesLoading />
        </div>
      ) : (
        <></>
      )}
    </>
  );
}
