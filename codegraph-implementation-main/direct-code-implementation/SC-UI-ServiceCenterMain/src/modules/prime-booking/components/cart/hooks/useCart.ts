import { useGlobalStore } from '@/common/store/globalStore';
import { useI18n } from '@/common/contexts/i18n-context';
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils';
import { calculateSeatsTotal, calculateTotalPrice, calculateServicesTotal, getTotalCurrency, getPriceChangeMessage, calculateBundlesTotal } from '../utils/price-calculation-utils';
import { mapPassengersToUI, mapPassengersToCartDetails, getPassengerTypeCountText } from '../utils/passengerDetails';
import { mapToSeatsAndServicesCard } from '../utils/seatsServices';
import { PassengerTypes } from '@/shared/services/searchPanel/api.models';
import { Service } from '../../ancillaries/models/service-catalogue.model';
import { Connection, FlightSegments } from '@/common/models/flights.models';
import { CartConnection } from '../models/BoundDetails/BoundDetails.model';
import { formatDayMonth } from '../utils/date-formatting-utils';
import { useResetPassenger } from '../../passengers-details/store/passenger.store';
import { useCommonPassengerData } from '@/common/hooks/passenger.hooks'
import { set } from 'date-fns';
import { useGlobalStore as newGlobalStore, usePassengers, useFlightData, useConnectionsData, useConnections, useUiLocked, BookingStep, useCartServiceData, useSelectedServices, useAirOffersTotal, useConfirmedSeats, useCartBundleData } from '@/common/store/store/globalStore';
import { useAncillaryStore } from '../../ancillaries/store/ancillary.store';
export function useCart() {
  const {
    // clearCart,
    removeFromCart,
    removeBound,
    changeCartItem,
    changeBound,
    cartItemBeingChanged,
    setCollapsibleSections,
    setSearchFormCollapsed,
    bookingStep,
    searchPanelData,
    isRoundTripSearch,
    setBookingStep,
    outboundFlightResults,
    setFlightResults,
    collapsibleSections,
    locale,
    setPassengerFormDisabled,
    setActiveConnectionIndex,
  } = useGlobalStore();
  const { resetServiceCatalogue } = useAncillaryStore();

  const { getHomeLabel } = useI18n();
  const currentFeatureUIID = useCurrentFeatureUIID();
  
  // Use proper selectors to ensure re-renders on state changes
  const ConfirmedSeats = useConfirmedSeats();
  const selectedServices = useSelectedServices();
  const cartServiceData = useCartServiceData();
  const cartBundleData = useCartBundleData();
  const airOffersTotal = useAirOffersTotal();
  const activeStep = newGlobalStore((state) => state.activeStep);
  const retrieveOrderDetails = newGlobalStore((state) => state.retrieveOrderDetails);
  const isPaymentActive = activeStep === BookingStep.Payment || bookingStep === 'payment';
  
  // Get actions from store (these don't cause re-renders)
  const {
    clearCart,
    clearServices,
    clearPendingAdditions,
    setFlightUpdate,
    editBound,
    deleteBound,
    setPassengers, clearConfirmedSeat,
    setActiveStep,passengerWarning, setPassengerWarning,
  } = newGlobalStore.getState();
    // const { ConfirmedSeats, selectedServices, clearCart, setFlightUpdate, editBound, deleteBound, cartServiceData, setPassengers, airOffersTotal, passengerWarning, setPassengerWarning } = newGlobalStore();

  
  const passengerTypes = (searchPanelData?.passengertypes || []).filter(Boolean) as PassengerTypes[];
  const connections = useConnections();
  // console.log('useCart connections:', connections);
  const passengers = usePassengers();
  const confirmedServices: Service[] = Array.isArray(selectedServices) ? selectedServices : [];
  const flights = useFlightData()?.flatMap(flights => flights.flightSegments) || [];
  const uiLocked = useUiLocked();

  // Safe checking for ConfirmedSeats to avoid null reference errors
  const hasValidConfirmedSeats =
    ConfirmedSeats &&
    ConfirmedSeats.Seat &&
    Array.isArray(ConfirmedSeats.Seat) &&
    ConfirmedSeats.Seat.some((seat) => seat.seat.length > 0);
  const confirmedSeatsCount = hasValidConfirmedSeats
    ? ConfirmedSeats.Seat.length
    : 0;

  const isCartEmpty =
    (!connections || connections.length == 0) &&
    (!passengers || passengers.length == 0) &&
    confirmedSeatsCount == 0 &&
    (!cartServiceData || Object.entries(cartServiceData).length == 0) &&
    (!cartBundleData || Object.entries(cartBundleData).length == 0);

  const airPrice = calculateTotalPrice(connections);
  const servicesTotal = calculateServicesTotal(cartServiceData);
  const bundlesTotal = calculateBundlesTotal(cartBundleData)
  const totalPrice = (airOffersTotal ?? airPrice) + servicesTotal + bundlesTotal + calculateSeatsTotal(hasValidConfirmedSeats ? ConfirmedSeats.Seat : []);
  const currency = getTotalCurrency(connections);

  const seatsAndServicesData = mapToSeatsAndServicesCard({
    flights,
    confirmedSeats: hasValidConfirmedSeats ? ConfirmedSeats : null,
    confirmedServices,
    services: cartServiceData,
    bundles: cartBundleData,
    passengers,
    locale,
    actionVisible: true,
    currency,
  });

  // Determine if seats and services section should be shown
  const hasConfirmedSeats =
    hasValidConfirmedSeats && ConfirmedSeats.Seat.flat().length > 0;
  const hasConfirmedServices =
    confirmedServices && confirmedServices.length > 0;
  const shouldShowSeatsAndServices = hasConfirmedSeats || hasConfirmedServices;

  const { setPassengerComposerDisabled, resetPassengers, setSalesforceAutoFillPassengerId } = useCommonPassengerData();

  const handleClearCart = () => {
    if (uiLocked) {
      return;
    }

    const isManageOrderFlow =
      activeStep === BookingStep.ManageOrder || !!retrieveOrderDetails;

    // In manage-order, clear only local cart additions (seats/services) and keep user on current flow.
    if (isManageOrderFlow) {
      clearPendingAdditions();
      clearConfirmedSeat();
      clearServices();
      return;
    }

    clearCart();
    resetPassengers();
    // setCollapsibleSections({
    //   flights: true, guestDetails: false, seat: false,
    //   services: false, payment: false, orderConfirmation: false,
    // });
    setActiveStep(BookingStep.Flights);
  };

  const handlePassengerEdit = () => {
    if (uiLocked) {
      return;
    }

    setBookingStep('guest-details');
    setPassengerComposerDisabled(false);
    setCollapsibleSections({ ...collapsibleSections, guestDetails: true, flights: false });
    setActiveStep(BookingStep.Passengers);
  };
  const clearSeatsAndServices=()=>{
    resetServiceCatalogue();
    clearConfirmedSeat();
  }
  const handlePassengerDelete = () => {
    if (uiLocked) {
      return;
    }

    resetPassengers();
    clearSeatsAndServices();
    setPassengers([]);
    setSalesforceAutoFillPassengerId(null);
    setBookingStep('guest-details');
    setCollapsibleSections({ ...collapsibleSections, guestDetails: true, flights: false });
    setPassengerFormDisabled(false);
    setActiveStep(BookingStep.Passengers);
  };

  const handleServicesEdit = (service: Service) => {
    if (uiLocked) {
      return;
    }

    // TODO: Fix type mismatch between CombinedPassengerData and Passenger
    setBookingStep('seat');
    clearSeatsAndServices();
    setCollapsibleSections({ ...collapsibleSections, seat: true, guestDetails: false, flights: false });
  }

  const handleServicesDelete = (service: Service) => {
    if (uiLocked) {
      return;
    }

    // TODO: Implement service deletion from cart
    console.warn('handleServicesDelete not fully implemented');
    setBookingStep('seat');
    setCollapsibleSections({ ...collapsibleSections, seat: true, guestDetails: false, flights: false,  });
  }

  const groupedPassengers = mapPassengersToUI(passengers, passengerTypes);
  const passengerTypeSummary = getPassengerTypeCountText(passengers);
  const passengerDetails = mapPassengersToCartDetails(
    groupedPassengers,
    passengerTypeSummary,
    handlePassengerEdit,
    handlePassengerDelete,
  );

  const getBoundCard = (bound: Connection, index: number): CartConnection => {
    const actionVisible = true;
    const isBeingEdited = cartItemBeingChanged === index;

    const onEdit = () => {
      if (uiLocked) {
        return;
      }


      if (connections && connections.length > 0 && index < connections.length) {
        // Call editBound to truncate connections in new global store
        editBound(index);

        // Directly open flights page using old globalStore function
        // setBookingStep('flights');
        // setCollapsibleSections({
        //   flights: true,
        //   guestDetails: false,
        //   seat: false,
        //   services: false,
        //   payment: false,
        //   orderConfirmation: false
        // });
        // setSearchFormCollapsed(true);
        setActiveStep(BookingStep.Flights);

        // Set active connection index
        setActiveConnectionIndex(index);
      }
    };

    const onDelete = () => {
      if (uiLocked) {
        return;
      }

      deleteBound(index);
      // Always reset the active connection index to the deleted bound's index so the
      // user lands on the correct bound when they come back to re-select. Without this,
      // the flightUpdate subscriber in BookingSteps skips the reset when bookingStep is
      // "seat" or "passenger-details", leaving activeConnectionIndex pointing at the
      // wrong (higher) bound — causing the re-selected flight to be treated as the last
      // bound and triggering a premature one-shot-cart → Passengers navigation.
      setActiveConnectionIndex(index);
      setActiveStep(BookingStep.Flights);
    };

    // Generate price change message
    const priceChangeMessage = getPriceChangeMessage(
      bound.farecard?.priceDifference ?? 0,
      bound.farecard?.curCode || currency
    );

    return {
      connectionIndex: index,
      actionVisible,
      isBeingEdited,
      priceChangeMessage,
      onEdit,
      onDelete,
      ...bound,
      arrivalFormatedDay: bound.arrivalFormatedDay.slice(0, 3),
      depatureFormatedDay: bound.depatureFormatedDay.slice(0, 3),
    };
  };

  return {
    connections,
    bookingStep,
    currentFeatureUIID,
    getHomeLabel,
    passengerDetails,
    totalPrice,
    currency,
    seatsAndServicesData,
    shouldShowSeatsAndServices,
    handleClearCart,
    getBoundCard,
    isCartEmpty,
    isPaymentActive,
    handleServicesEdit,
    handleServicesDelete,
    passengerWarning,
    setPassengerWarning
  };
}

