import { useState, useEffect } from 'react';
import { useI18n } from '@/common/contexts/i18n-context';
import { useCartStore } from '../../../stores/cartStore';
import { useGlobalStore } from '@/common/store/globalStore';
import { confirmCheckoutAndOpenPayeeDetails } from '@/shared/services/payment/paymentFlowService';
import { checkoutConfirmService } from '@/shared/services/order-confirmation/checkoutConfirmService';
import { processPaymentConfirmation } from '@/shared/services/payment/paymentProcessingService';
import { canProceed, getButtonText } from '../../../utils/cartValidationUtils';
import { retrieveCartService } from '@/shared/services/retrieveCart/retrieveCartService';
import { mapRetrieveCartResponseToPassengerPriceBreakdown, mapRetrieveCartResponseToTotal } from '../../../utils/cartPassengerPriceBreakdownDto';
import { PassengerPriceBreakdown, TotalPriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown.model';
import { RawBound } from '@/shared/services/flightSearch/types';
import { useCommonPassengerData } from '@/common/hooks/passenger.hooks';
import { useGlobalStore as useNewGlobalStore, usePassengers, useUiLocked, useSetUiLocked,BookingStep } from '@/common/store/store/globalStore';
import { BookingRecordsService } from '@/shared/services/bookingRecords/bookingRecordsService';
import { addPostOrderService } from '@/shared/services/postOrderService/postOrderService.add.service';
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store';
import { PostOrderSeatService } from '@/shared/services/postOrderAddSeat';
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore';
import { orderRetrieveService } from '@/shared/services/order-retrieve';
import { mapOrderRetrieveFarePerPassengerToPriceBreakdown, mapOrderRetrieveToTotalPriceBreakdown } from '@/modules/prime-booking/components/order-confirmation/models/priceBreakdown/mapper';

export function useFareSummary(onTabChange?: (tab: string) => void) {
  const { getHomeLabel } = useI18n();
  const [showPriceBreakdown, setShowPriceBreakdown] = useState(false);
  const [apiCartData, setApiCartData] = useState<PassengerPriceBreakdown[] | null>(null);
  const [total, setTotal] = useState<TotalPriceBreakdown | undefined>(undefined)
  const [isLoadingCartData, setIsLoadingCartData] = useState(false);
  const [cartDataError, setCartDataError] = useState<string | undefined>();
  const [showToaster, setShowToaster] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const uiLocked = useUiLocked();
  const setUiLocked = useSetUiLocked();

  const { isProcessing, setIsProcessing } = useCartStore();
  const {
    checkoutData,
    setOrderId,
    isPaymentDetailsConfirmed,
    isPaymentFormValid,
    setPaymentDetailsConfirmed,
    setOrderDetails,
    setRetrieveOrderDetails,
    setCartOpen,
    clearCart,
    setLastSearchPassengers,
    setEditingPassengerKey,
    setCartItemBeingChanged,
    setBoundBeingEdited,
    orderDetails,
    locale,
    setBoundsOrderConfig,
    setCollapsibleSections,
  } = useGlobalStore();

  const { latestPassengerResponseStatus } = useCommonPassengerData();
  const { activeStep, setActiveStep } = useNewGlobalStore();

  useEffect(() => {
    if (checkoutError) setShowToaster(true);
  }, [checkoutError]);

  const handleToasterClose = () => {
    setShowToaster(false);
    setCheckoutError(null);
  };

  const handlePriceBreakdown = async () => {
    if (uiLocked) {
      return;
    }

    setShowPriceBreakdown(true);
    const { checkoutId, passengers } = useNewGlobalStore.getState();
    const { orderId, passengerFormData } = useGlobalStore.getState();
    if(orderId) {
      setIsLoadingCartData(true);
      setCartDataError(undefined);
      try {
        const orderResponse = await orderRetrieveService.initiateRequest(orderId, passengers[0].personalDetails.lastName);
        const input = (orderResponse as any).response
        setApiCartData(mapOrderRetrieveFarePerPassengerToPriceBreakdown(input, "", input.price.totalPrices[0].total));
        setTotal(mapOrderRetrieveToTotalPriceBreakdown((orderResponse as any).response));
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : 'Failed to load cart data';
        setCartDataError(errMsg);
      } finally {
        setIsLoadingCartData(false);
      }
    }
    else if (checkoutId) {
      setIsLoadingCartData(true);
      setCartDataError(undefined);
      try {
        const cartResponse = await retrieveCartService.fetchCartInformation(checkoutId);
        setApiCartData(mapRetrieveCartResponseToPassengerPriceBreakdown(cartResponse.response, cartResponse.dataList));
        setTotal(mapRetrieveCartResponseToTotal(cartResponse.response));
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : 'Failed to load cart data';
        setCartDataError(errMsg);
      } finally {
        setIsLoadingCartData(false);
      }
    } else {
      setCartDataError('Price breakdown is not available. Checkout ID is missing. Please restart your booking process.');
      setIsLoadingCartData(false);
    }
  };

  const handleProceed = async () => {
    if (uiLocked) {
      return;
    }

    try {
      setIsProcessing(true);
      setUiLocked(true);
      setCheckoutError(null);

      // Check if we're in OrderConfirmation/manage-order context
      const { orderConfirmationSeatSelection, retrieveOrderDetails, setIsPaymentFromCart, pendingAdditionServices, pendingAdditionSeats, clearPendingAdditions } = useNewGlobalStore.getState();
      // Extract record locator from retrieveOrderDetails (same pattern used across the codebase)
      const orderId = retrieveOrderDetails?.response?.id || retrieveOrderDetails?.id || null;
      const lastName = retrieveOrderDetails?.response?.passengers?.[0]?.identityDetails?.lastName;
      const isManageOrderFlow = !!(orderConfirmationSeatSelection || retrieveOrderDetails);
      

      if (isManageOrderFlow && onTabChange) {
        // ✅ MANAGE ORDER FLOW: Handle pending additions before navigating to Payment tab
        try {
          // Sequential post-order additions: services first, then seats
          if (pendingAdditionServices.length > 0 || pendingAdditionSeats.length > 0) {
            if (!orderId) {
              throw new Error('Order ID not found. Please try again.');
            }
            if (!lastName) {
              throw new Error('Last name not found. Please try again.');
            }

            // Step 1: Add services once, then add any selected seats
            if (pendingAdditionServices.length > 0) {
              const clientFactToken = useAncillaryStore.getState().serviceCatalogue?.clientFactToken;

              const serviceMap = new Map<string, { id: string; quantity: number }[]>();
              pendingAdditionServices.forEach(service => {
                if (!serviceMap.has(service.passengerId)) {
                  serviceMap.set(service.passengerId, []);
                }
                serviceMap.get(service.passengerId)!.push({
                  id: service.id,
                  quantity: service.quantity,
                });
              });

              const postOrderInput = {
                orderId,
                clientFactToken,
                traveller: Array.from(serviceMap.entries()).map(([id, services]) => ({ id, services })),
                lastName,
              };

              await addPostOrderService(postOrderInput);
            }

            // Step 2: Add seats (after services complete)
            if (pendingAdditionSeats.length > 0) {
              const { SelectedSeats } = UseSeatMappingStore.getState();
              const pendingFlightIds = new Set(pendingAdditionSeats.map((s: any) => s.flightID));

              let postOrderTraveller = Object.entries(SelectedSeats).flatMap(([passengerId, passengerData]: [string, any]) =>
                (passengerData.SelectionDetails ?? [])
                  .filter((flightSelection: any) => pendingFlightIds.has(flightSelection.FlightId))
                  .flatMap((flightSelection: any) =>
                    (flightSelection.seatData ?? []).map((seatInfo: any) => ({
                      id: passengerId,
                      seat: {
                        flightId: flightSelection.FlightId,
                        seat: seatInfo.seatnumber,
                        associatedOfferItem: {
                          href: seatInfo.traveler?.[0]?.associatedOfferItem?.href || '',
                          id: seatInfo.traveler?.[0]?.associatedOfferItem?.id || '',
                          type: seatInfo.traveler?.[0]?.associatedOfferItem?.type || '',
                        },
                      },
                    }))
                  )
              );

              if (postOrderTraveller.length === 0) {
                postOrderTraveller = pendingAdditionSeats.flatMap((seatGroup: any) =>
                  (seatGroup.seat ?? []).map((seat: any) => ({
                    id: seat.travelerId,
                    seat: {
                      flightId: seatGroup.flightID,
                      seat: seat.seatNumber,
                      associatedOfferItem: {
                        href: '',
                        id: seat.bundleId || '',
                        type: '',
                      },
                    },
                  }))
                );
              }

              if (postOrderTraveller.length > 0) {
                await PostOrderSeatService.addSeat({ orderId, traveller: postOrderTraveller, lastName });
              }
            }
            // ✅ Clear pending additions after successful API calls
            clearPendingAdditions();
          }

          // ✅ Set flag to indicate user came from "Proceed to Pay" button and navigate to Payment tab
          setIsPaymentFromCart(true);
          onTabChange('Payment');
        } catch (batchError) {
          const errorMsg = batchError instanceof Error ? batchError.message : 'Failed to add pending items';
          setCheckoutError(errorMsg);
          throw batchError;
        } finally {
          setIsProcessing(false);
          setUiLocked(false);
        }
        return;
      }

      // ✅ Create-Order Flow: Standard checkout process
      await confirmCheckoutAndOpenPayeeDetails(
        setOrderId,
        setOrderDetails,
        setCollapsibleSections
      );
      const { collapsibleSections } = useGlobalStore.getState();
      setCollapsibleSections({
        ...collapsibleSections,
        seat: false,
        payeeDetails: true,
        payment: true,
      });
      // Navigate to Payment step after successful order confirmation
      setActiveStep(BookingStep.Payment);
      // setBookingStep('payment');

      const createdOrderId = useGlobalStore.getState().orderId;
      const token = useNewGlobalStore.getState().salesforceData?.parameters?.token;
      if (token && createdOrderId) {
        BookingRecordsService.updateBookingRecordLocator({ token, recordLocator: createdOrderId })
          .then((res) => console.log('bookingRecordResponse', res))
          .catch((err) => console.error('BookingRecords update failed', err));
      }
    } catch (error) {
      let errorMessage = 'An error occurred during checkout. Please try again.';
      if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('504')) {
          errorMessage = 'Request timed out. Please try again in a moment.';
        } else if (error.message.includes('503') || error.message.includes('connect')) {
          errorMessage = 'Unable to connect to payment service. Please check your connection and try again.';
        } else if (error.message.includes('401') || error.message.includes('Authentication')) {
          errorMessage = 'Authentication failed. Please refresh the page and try again.';
        } else if (error.message.includes('payment')) {
          errorMessage = 'Payment processing failed. Please check your payment details and try again.';
        } else if (error.message.includes('Failed to add')) {
          errorMessage = error.message; // Use the specific error from batch APIs
        } else {
          errorMessage = error.message || errorMessage;
        }
      }
      setCheckoutError(errorMessage);
    } finally {
      setIsProcessing(false);
      setUiLocked(false);
    }
  };

  const passengers = usePassengers();

  // Check if there are services or seats for ManageOrder flow
  const { cartServiceData, ConfirmedSeats } = useNewGlobalStore.getState();
  const hasServices = cartServiceData && Object.values(cartServiceData).some(
    serviceType => serviceType.some(
      bound => bound.services?.length > 0 || bound.segments?.some(seg => seg.services?.length > 0)
    )
  );
  const hasSeats = ConfirmedSeats?.Seat?.some((seat) => seat.seat.length > 0) || false;

  const isProceedEnabled = canProceed(
    activeStep, 
    isProcessing, 
    isPaymentFormValid, 
    isPaymentDetailsConfirmed, 
    latestPassengerResponseStatus, 
    passengers,
    hasServices,
    hasSeats
  );
  
  const buttonText = getButtonText(activeStep, (key: string, fallback: string) => getHomeLabel(key as keyof typeof getHomeLabel, fallback));
  const isButtonHidden = [BookingStep.OrderConfirmation, BookingStep.None].includes(activeStep);

  return {
    showPriceBreakdown,
    setShowPriceBreakdown,
    apiCartData,
    total,
    isLoadingCartData,
    cartDataError,
    showToaster,
    checkoutError,
    isProcessing,
    uiLocked,
    locale,
    isProceedEnabled,
    buttonText,
    isButtonHidden,
    handleToasterClose,
    handlePriceBreakdown,
    handleProceed,
  };
}
