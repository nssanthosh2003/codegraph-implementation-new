import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import { useI18n } from "@/common/contexts/i18n-context";
import { useGlobalStore } from "@/common/store/globalStore";
import {
  useGlobalStore as useNewGlobalStore,
  BookingStep,
  useUiLocked,
} from "@/common/store/store/globalStore";
import { FlightSearchService } from "@/shared/services/flightSearch";
import CollapsibleCard from "@/common/components/collapsible-card/collapsible-card";
import { FlightResultLists } from "@/modules/prime-booking/components/flights/components/FlightResultLists/FlightResultLists";
import { FlightResultFilter } from "@/modules/prime-booking/components/flights/components/FlightResultFilter/FlightResultFilter";
import { PassengerFormComposer } from "@/modules/prime-booking/components/passengers-details";
import { useCommonPassengerData } from "@/common/hooks/passenger.hooks";
import OrderConfirmationNew from "@/modules/prime-booking/components/order-confirmation/components/OrderConfirmation/order-confirmation";
import { PayeeDetails } from "@/common/components/PayeeDetails";
import type { PayeeFormData } from "@/common/components/PayeeDetails/types";
import { usePaymentStore } from "@/modules/prime-booking/components/payment-link/stores/paymentStore";
import { processPayeeConfirmation } from "@/shared/services/payment/paymentFlowService";
import { useRefundStore } from "@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore";
import Ancillary from "@/modules/prime-booking/components/ancillaries/Ancillary";
import { isManageOrderFlowFromState } from "@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow";
import { useAncillaryStore } from "@/modules/prime-booking/components/ancillaries/store/ancillary.store";
import { useCart } from "@/modules/prime-booking/components/cart/hooks/useCart";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { Toaster } from '@nevioservicecenter/design-system';
import * as styles from "./BookingSteps.css";
import {
  JourneyBar,
  JourneyStep,
} from "@/modules/prime-booking/components/journey-bar";
import { SortState } from "@/modules/prime-booking/components/flights/utils/sortUtils";

interface BookingStepConfig {
  key: string;
  titleKey: string;
  completed: boolean;
  locked: boolean;
  isOrderConfirmation?: boolean;
}

interface BookingStepsProps {
  steps: BookingStepConfig[];
  locale: string;
  // Global store props
  cartItems: any[];
  passengers: any[];
  flightResults: any;
  isSearchFormCollapsed: boolean;
  orderDetails: any;
  checkoutData: any;
  retrieveOrderDetails: any;
  startNewSearch: any;
  // Additional props
  guestDetailsProps: any;
  primaryContact: {
    phone: string;
    email: string;
    address: string;
  };
  seatandservicesProps?: any;
}

export function BookingSteps({
  steps,
  locale,
  cartItems,
  passengers,
  flightResults,
  isSearchFormCollapsed,
  orderDetails,
  checkoutData,
  retrieveOrderDetails,
  startNewSearch,
  guestDetailsProps,
  primaryContact,
  seatandservicesProps,
}: BookingStepsProps) {
  const { getHomeLabel } = useI18n();
  const { orderId } = usePaymentStore();
  const currentFeatureUIID = useCurrentFeatureUIID();
  const { totalPrice, currency: cartCurrency } = useCart();
  const scrollableRef = useRef<HTMLDivElement>(null);
  const {
    isSearching,
    setSearching,
    flightSearchParams,
    setFlightResults,
    flightResults: flight,
    setLocale,
    setSearchError,
    getConnections,
    activeConnectionIndex,
    flightUpdateIndex,
    setActiveConnectionIndex,
    searchError,
    isPassengerApiComplete,
    setRetrieveOrderDetails,
    setCartOpen,
    clearCart,
    setLastSearchPassengers,
    setEditingPassengerKey,
    setCartItemBeingChanged,
    setBoundBeingEdited,
    setBoundsOrderConfig,
    setCollapsibleSections,
  } = useGlobalStore();

  const { passengers: initializedPassengers, latestPassengerResponseStatus } =
    useCommonPassengerData();

  // Local state to persist connections across section collapse/expand
  const [persistedConnections, setPersistedConnections] = useState<any[]>([]);

  // Track if connections have been initialized from flightResults
  const [connectionsInitialized, setConnectionsInitialized] = useState(false);

  // Filter-related state for FlightResultFilter
  const [selectedFilters, setSelectedFilters] = useState<{ stop?: string }>({});
  const [cabinHighlightInfo, setCabinHighlightInfo] = useState<any[]>([]);
  const [stopFilterInfo, setStopFilterInfo] = useState<any[]>([]);
  const [selectedTimeWindow, setSelectedTimeWindow] = useState<string[]>([]);
  const [selectedArrivalTime, setSelectedArrivalTime] = useState<string[]>([]);
  const [selectedDuration, setSelectedDuration] = useState("");
  const [selectedFareType, setSelectedFareType] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState("");
  const [sortState, setSortState] = useState<SortState>({
    field: "bestmatch",
    direction: "asc",
  });

  const scrollableContentRef = useRef<HTMLDivElement>(null);

  // Get flightUpdate and activeStep from new global store using explicit selectors
  const uiLocked = useUiLocked();
  const activeStep = useNewGlobalStore((state) => state.activeStep);
  const setActiveStep = useNewGlobalStore((state) => state.setActiveStep);
  const checkoutId = useNewGlobalStore((state) => state.checkoutId);
  const flightUpdate = useNewGlobalStore((state) => state.flightUpdate);

  // Reset scroll position to top whenever the active step changes.
  // useLayoutEffect runs before the browser paints, preventing the user
  // from ever seeing the previous scroll position on the new step.
  useLayoutEffect(() => {
    if (scrollableContentRef.current) {
      scrollableContentRef.current.scrollTop = 0;
    }
    window.scrollTo(0, 0);
  }, [activeStep]);

  // Watch for flightUpdate changes from new global store
  useEffect(() => {
    const unsubscribe = useNewGlobalStore.subscribe(
      (state) => state.flightUpdate,
      (flightUpdate: number) => {
        if (flightUpdate >= 0) {
          // Do not reset navigation if we just completed a booking (going to passenger/seat)
          const currentStep = useGlobalStore.getState().bookingStep;
          if (currentStep === "passenger-details" || currentStep === "seat") {
            useNewGlobalStore.getState().setFlightUpdate(-1);
            return;
          }

          // Open flights section
          setActiveStep(BookingStep.Flights);

          // Set active connection index directly from flightUpdate
          setActiveConnectionIndex(flightUpdate);

          // Reset flightUpdate after handling to prevent re-triggering
          setTimeout(() => {
            useNewGlobalStore.getState().setFlightUpdate(-1);
          }, 100);
        }
      },
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [setActiveConnectionIndex]);

  // Clear refund store when navigating away from ManageOrder
  useEffect(() => {
    if (!isManageOrderFlowFromState(activeStep)) {
      useRefundStore.getState().clearEligibilitiesData();
    }
  }, [activeStep]);

  // Initialize persisted connections ONLY from initial flightResults (not on every update)
  useEffect(() => {
    if (
      flightResults?.connections &&
      flightResults.connections.length > 0 &&
      !connectionsInitialized
    ) {
      setPersistedConnections(flightResults.connections);
      setConnectionsInitialized(true);
      // Always reset to first connection when new results arrive
      setActiveConnectionIndex(0);
    }
  }, [flightResults, connectionsInitialized]);

  // Clear persisted connections when flightResults is cleared (modify search)
  useEffect(() => {
    if (!flightResults) {
      setPersistedConnections([]);
      setConnectionsInitialized(false);
    }
  }, [flightResults]);

  // Derive activeStepKey early so it can be used in the API call effect below
  const activeStepKey: BookingStep = !isSearchFormCollapsed
    ? BookingStep.None
    : activeStep !== BookingStep.None
      ? activeStep
      : BookingStep.Flights;

  // Callback to update persisted connections from FlightResultLists
  const handleConnectionsUpdate = (updatedConnections: any[]) => {
    setPersistedConnections([...updatedConnections]);

    // Update global store connections
    const { updateConnection } = useGlobalStore.getState();
    updatedConnections.forEach((conn, idx) => {
      updateConnection(idx, conn);
    });
  };

  // Filter handler functions
  const handleConnectionChange = (index: number) => {
    // Reset filters when switching connections
    setSelectedDuration("");
    setSelectedTimeWindow([]);
    setSelectedArrivalTime([]);
    setSelectedPriceRange("");
    setActiveConnectionIndex(index);
  };

  const handleFilterChange = (filters: any) => {
    setSelectedFilters(filters);
  };

  const handleCabinHighlight = (highlightInfo: any[]) => {
    setCabinHighlightInfo(highlightInfo);
  };

  const handleStopFilter = (filterInfo: any[]) => {
    setStopFilterInfo(filterInfo);
  };

  const handleTimeWindowFilter = (timeWindow: string[]) => {
    setSelectedTimeWindow(timeWindow);
  };

  const handleArrivalTimeFilter = (arrivalTime: string[]) => {
    setSelectedArrivalTime(arrivalTime);
  };

  const handleDurationFilter = (duration: string) => {
    setSelectedDuration(duration);
  };

  const handleFareTypeFliter = (fareType: string[]) => {
    setSelectedFareType(fareType);
  };

  const handlePriceRangeFilter = (priceRange: string) => {
    setSelectedPriceRange(priceRange);
  };

  // API call effect - trigger when flights section is opened with loading state
  useEffect(() => {
    const shouldCallAPI =
      isSearching &&
      activeStepKey === BookingStep.Flights &&
      flightSearchParams &&
      !flightResults;

    if (shouldCallAPI) {
      // Clear local persisted connections for new search
      setPersistedConnections([]);
      // Reset initialization flag for new search
      setConnectionsInitialized(false);
      // Reset active connection index to 0 for new search
      setActiveConnectionIndex(0);

      const callFlightAPI = async () => {
        try {
          const results =
            await FlightSearchService.searchFlights(flightSearchParams);

          setFlightResults(results);

          // CRITICAL: Store connections in global store immediately after API call
          const { addConnection, clearConnections } = useGlobalStore.getState();
          clearConnections(); // Clear old connections first
          if (results?.connections) {
            results.connections.forEach((conn: any) => {
              addConnection(conn);
            });
          }

          // Set locale based on departure location
          const departureLocation =
            results.connections[0].departureLocationCode;
          const countryCode =
            results.dataLists.location[departureLocation].countryCode;
          setLocale(`en-${countryCode}`);
        } catch (error) {
          const errorMessage = "No Flights Found!";
          setSearchError(errorMessage);
        } finally {
          setSearching(false);
        }
      };

      callFlightAPI();
    } else {
    }
  }, [
    isSearching,
    activeStepKey,
    flightSearchParams,
    flightResults,
    setFlightResults,
    setLocale,
    setSearchError,
    setSearching,
  ]);
  // Reset scroll position when switching between booking steps.
  // Walk up ALL scrollable ancestors (catches both BookingSteps.scrollableContent
  // and FlightBooking.scrollContainer which can both hold scroll state).
  // requestAnimationFrame runs a second pass after child effects finish.
  useLayoutEffect(() => {
    const resetScrollChain = () => {
      let el: HTMLElement | null = scrollableRef.current;
      while (el && el !== document.body) {
        if (el.scrollTop > 0) {
          el.scrollTop = 0;
        }
        el = el.parentElement as HTMLElement | null;
      }
    };

    resetScrollChain();
    const raf = requestAnimationFrame(resetScrollChain);
    return () => cancelAnimationFrame(raf);
  }, [activeStep]);
  // 🔍 DEBUG: Check cart state in BookingSteps
  const { bounds, cartItems: globalCartItems, isCartOpen } = useGlobalStore();

  // Get connections from globalStore for collapsed content display
  const globalConnections = getConnections();

  // Remove auto-selection logic - let flightUpdate control the active connection

  // // // Generate collapsed content from globalStore connections
  // const generateCollapsedContent = () => {
  //   if (!globalConnections || globalConnections.length === 0) {
  //     return cartItems.length > 0 && !collapsibleSections.flights ? (
  //       <span style={{ color: '#1A1A1A', fontFamily: themeVars.font.body, fontSize: themeVars.fontSize.medium }}>
  //         {cartItems.map((item: any, index: number) => {
  //           if (!item.segments || !Array.isArray(item.segments) || !item.flights) return null

  //           // Group all flights in this bound
  //           const flightNumbers = item.segments.map((seg: any) => {
  //             const flightDetails = item.flights[seg.flightId]
  //             return flightDetails ? `${flightDetails.marketingAirlineCode}${flightDetails.marketingFlightNumber}` : null
  //           }).filter(Boolean)

  //           if (flightNumbers.length === 0) return null

  //           return (
  //             <span key={index} className="mr-1">
  //               <span
  //                 className="inline-block mr-1"
  //                 style={{
  //                   width: '4px',
  //                   height: '4px',
  //                   backgroundColor: '#DADADA',
  //                   borderRadius: '8px',
  //                   opacity: 1,
  //                   verticalAlign: 'middle'
  //                 }}
  //               ></span>
  //               Bound {index + 1} {flightNumbers.join(',')}
  //             </span>
  //           )
  //         }).filter(Boolean)}
  //       </span>
  //     ) : undefined;
  //   }

  //   // Display from globalStore connections
  //   return (
  //     <span style={{ color: '#1A1A1A', fontFamily: themeVars.font.body, fontSize: themeVars.fontSize.medium }}>
  //       {globalConnections.map((conn, index) => {
  //         const flightNumbers = conn.flightNumbers?.map(fn =>
  //           `${fn.flightoperatorcode}${fn.operatorNumbers}`
  //         ).filter(Boolean) || [];

  //         if (flightNumbers.length === 0) return null;

  //         return (
  //           <span key={index} className="mr-1">
  //             <span
  //               className="inline-block mr-1"
  //               style={{
  //                 width: '4px',
  //                 height: '4px',
  //                 backgroundColor: '#DADADA',
  //                 borderRadius: '8px',
  //                 opacity: 1,
  //                 verticalAlign: 'middle'
  //               }}
  //             ></span>
  //             {conn.origin} → {conn.destination} {flightNumbers.join(',')}
  //           </span>
  //         );
  //       }).filter(Boolean)}
  //     </span>
  //   );
  // };

  // Journey bar: determine which step is currently active
  // (activeStepKey is already defined above, reused here)
  const isPaymentActive = activeStepKey === BookingStep.Payment;

  // Track when user navigates back from Payment to edit flights
  const [editingFromPayment, setEditingFromPayment] = useState(false);
  const prevStepRef = useRef<BookingStep>(activeStepKey);

  useEffect(() => {
    const prev = prevStepRef.current;
    if (prev === BookingStep.Payment && activeStepKey === BookingStep.Flights) {
      setEditingFromPayment(true);
  
      // NOTE: Passenger/service clearing is now handled in processPayeeConfirmation
      // after Payment API call succeeds, not when navigating away from Payment
    } else if (activeStepKey === BookingStep.Payment) {
      setEditingFromPayment(false);
    }
    prevStepRef.current = activeStepKey;
  }, [activeStepKey]);

  const journeySteps: JourneyStep[] = [
    {
      key: BookingStep.Flights,
      label: getHomeLabel("flights", "Flights"),
      enabled:
        !uiLocked &&
        isSearchFormCollapsed &&
        (!!flightResults || isSearching || !!searchError),
      completed:
        checkoutId !== null &&
        activeStepKey !== BookingStep.Flights &&
        activeStepKey !== BookingStep.None,
    },
    {
      key: BookingStep.Passengers,
      label: getHomeLabel("passenger_details", "Passengers"),
      enabled: !uiLocked && !isPaymentActive && !editingFromPayment && checkoutId !== null,
      completed:
        latestPassengerResponseStatus === true &&
        activeStepKey !== BookingStep.Passengers,
    },
    {
      key: BookingStep.Seats,
      label: getHomeLabel("seat_selection", "Seats & Services"),
      enabled:
        !uiLocked && !isPaymentActive && !editingFromPayment && latestPassengerResponseStatus === true,
      completed: [BookingStep.Payment, BookingStep.OrderConfirmation].includes(
        activeStepKey as BookingStep,
      ),
    },
    {
      key: BookingStep.Payment,
      label: getHomeLabel("payment", "Payment"),
      enabled: !uiLocked && !editingFromPayment && latestPassengerResponseStatus === true,
      completed: activeStepKey === BookingStep.OrderConfirmation,
    },
  ];

  const handleJourneyStepClick = (key: string) => {
    if (scrollableContentRef.current) {
      scrollableContentRef.current.scrollTop = 0;
    }
    setActiveStep(key as BookingStep);
  };

  // Payment loading state
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [showToaster, setShowToaster] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string>('');
  const setUiLocked = useNewGlobalStore((state) => state.setUiLocked);

  // Handle toaster close
  const handleToasterClose = () => {
    setShowToaster(false);
    setApiError('');
  };

  // Payment handlers
  const handlePayeeConfirm = async (payeeData: PayeeFormData) => {
    setIsPaymentLoading(true);
    setUiLocked(true);
    try {
      if (!orderId || !orderDetails?.creationDateTime) {
        console.error("Missing orderId or order creation time");
        setIsPaymentLoading(false);
        return;
      }

      // Get clearing functions from global store
      const { clearPassengers, clearServices, clearConfirmedSeat } = useNewGlobalStore.getState();
      const resetServiceCatalogue = () => useAncillaryStore.getState().resetServiceCatalogue();

      await processPayeeConfirmation(
        payeeData,
        orderId,
        orderDetails.creationDateTime,
        setRetrieveOrderDetails,
        (step: string) => {
          // Navigate immediately when callback is invoked from processPayeeConfirmation
          if (step === BookingStep.OrderConfirmation) {
            setActiveStep(BookingStep.OrderConfirmation);
          }
        },
        setCollapsibleSections,
        setCartOpen,
        clearCart,
        setLastSearchPassengers,
        setEditingPassengerKey,
        setCartItemBeingChanged,
        setBoundBeingEdited,
        setBoundsOrderConfig,
        // Pass clearing callbacks to be called after Payment API succeeds
        clearPassengers,
        clearServices,
        clearConfirmedSeat,
        resetServiceCatalogue
      );
    } catch (error) {
      console.error("❌ Payment confirmation error:", error);
      const apiErr = error instanceof Error ? error : null;
      const errorMessage = apiErr?.message ?? 'Server error';
      setApiError(errorMessage);
      setShowToaster(true);
    } finally {
      setIsPaymentLoading(false);
      setUiLocked(false);
    }
  };

  const handlePayeeClose = () => {
    // Optional: Navigate back to previous step or show confirmation
    setActiveStep(BookingStep.Seats);
  };

  // Calculate payment expiry time
  const paymentExpiresIn = orderDetails?.paymentTimeLimit;

  // Get total payable from cart or fallback to checkout/order details
  const totalPayable =
    totalPrice > 0
      ? totalPrice.toFixed(2)
      : orderDetails?.totalPrice?.amount || checkoutData?.totalPrice || "0.00";
  const currency =
    cartCurrency ||
    orderDetails?.totalPrice?.currency ||
    checkoutData?.currency ||
    "USD";

  // After search: render journey bar + active step content
  return (
    <div className={isSearchFormCollapsed ? styles.mainContainer : styles.expandedMainContainer}>
      {/* Toaster for error notifications */}
      <Toaster
        variant="error"
        content={apiError || ''}
        position="top-right"
        timer={5000}
        showToaster={showToaster}
        onClose={handleToasterClose}
      />

      {/* When form is collapsed, journey bar sits above content */}
      {isSearchFormCollapsed && (
        <div className={styles.journeyBarContainer}>
          <JourneyBar
            steps={journeySteps}
            activeStep={activeStepKey}
            onStepClick={handleJourneyStepClick}
          />
        </div>
      )}

      {/* Scrollable content container */}
      <div className={styles.scrollableContent} ref={scrollableContentRef}>
        {/* Flights content */}
        {isSearchFormCollapsed && activeStepKey === BookingStep.Flights && (
          <div>
            {persistedConnections.length > 0 && (
              <FlightResultFilter
                connections={persistedConnections}
                activeConnectionIndex={activeConnectionIndex}
                flightUpdate={flightUpdate}
                onConnectionChange={handleConnectionChange}
                onFilterChange={handleFilterChange}
                onCabinHighlight={handleCabinHighlight}
                onStopFilter={handleStopFilter}
                onTimeWindowFilter={handleTimeWindowFilter}
                onArrivalTimeFilter={handleArrivalTimeFilter}
                onDurationFilter={handleDurationFilter}
                onFareTypeFliter={handleFareTypeFliter}
                onPriceRangeFilter={handlePriceRangeFilter}
              />
            )}
            {isSearching ? (
              <div>Loading flight results...</div>
            ) : (
              <FlightResultLists
                connection={
                  persistedConnections[0] || {
                    refresh: false,
                    origin: "",
                    destination: "",
                    request: {},
                    selectedFlightId: null,
                    response: [],
                    next: () => {},
                  }
                }
                connections={persistedConnections}
                onConnectionsUpdate={handleConnectionsUpdate}
                selectedFilters={selectedFilters}
                cabinHighlightInfo={cabinHighlightInfo}
                stopFilterInfo={stopFilterInfo}
                selectedTimeWindow={selectedTimeWindow}
                selectedArrivalTime={selectedArrivalTime}
                selectedDuration={selectedDuration}
                selectedFareType={selectedFareType}
                selectedPriceRange={selectedPriceRange}
                sortState={sortState}
                onSortChange={setSortState}
              />
            )}
          </div>
        )}

        {/* Passenger Details content */}
        {isSearchFormCollapsed && activeStep === BookingStep.Passengers && (
          <PassengerFormComposer />
        )}

        {/* Seats & Services content */}
        {isSearchFormCollapsed && activeStep === BookingStep.Seats && (
          <div className={styles.contentSection}>
            <Ancillary seatandservicesProps={seatandservicesProps} />
          </div>
        )}

        {/* Payment content */}
        {isSearchFormCollapsed &&
          activeStep === BookingStep.Payment &&
          latestPassengerResponseStatus &&
          orderId && (
            <div className={styles.contentSection}>
              <ComponentVisibilityWrapper
                type="component"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["payment"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <PayeeDetails
                  isOpen={true}
                  orderId={orderId}
                  totalPayable={totalPayable}
                  currency={currency}
                  expiresIn={paymentExpiresIn}
                  loading={isPaymentLoading}
                  onConfirm={handlePayeeConfirm}
                  onClose={handlePayeeClose}
                />
              </ComponentVisibilityWrapper>
            </div>
          )}

        {/* Order Confirmation (outside journey bar) */}
        {isSearchFormCollapsed &&
          activeStep === BookingStep.OrderConfirmation && (
            <OrderConfirmationNew
              phone={primaryContact.phone}
              email={primaryContact.email}
              address={primaryContact.address}
              passengerName={primaryContact.passengerName}
              passengerId={primaryContact.passengerId}
              orderDetails={orderDetails}
              checkoutData={checkoutData}
              retrieveOrderDetails={retrieveOrderDetails}
              startNewSearch={startNewSearch}
            />
          )}

        {/* Close scrollable content container */}
      </div>

      {/* When form is open, journey bar sits at the bottom of the form area */}
      {!isSearchFormCollapsed && (
        <div className={styles.journeybar}>
          <JourneyBar
            steps={journeySteps}
            activeStep={activeStepKey}
            onStepClick={handleJourneyStepClick}
          />
        </div>
      )}
    </div>
  );
}
