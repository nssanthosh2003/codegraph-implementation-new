/**
 * Order Confirmation Domain Hook
 *
 * This hook manages the data flow for order confirmation components.
 * It handles both prop-based data and fallback to global store for backward compatibility.
 */

import { useStore } from "@/store";
import { useOrderConfirmationStore } from "../stores/orderConfirmationStore";
import { orderConfirmationUtils } from "../utils/orderConfirmationUtils";
import type { OrderConfirmation } from "../models/orderConfirmation-model";

export interface UseOrderConfirmationProps {
  retrieveOrderDetails?: any;
  orderConfirmation?: OrderConfirmation | null;
}

export interface UseOrderConfirmationReturn {
  retrieveOrderDetails: any;
  orderConfirmation: OrderConfirmation | null;
}

export function useOrderConfirmation(
  props: UseOrderConfirmationProps | null = {}
): UseOrderConfirmationReturn {
  const store = useStore();
  const orderConfirmationStore = useOrderConfirmationStore();

  // Handle null props gracefully
  const safeProps = props || {};

  // Use props if provided, otherwise fall back to store for backward compatibility

  const retrieveOrderDetails =
    safeProps.retrieveOrderDetails ?? store.retrieveOrderDetails;

  // Use the orderConfirmation passed from parent component (PrimeBooking)
  const orderConfirmation = safeProps.orderConfirmation || null;

  return {
    retrieveOrderDetails,
    orderConfirmation,
  };
}
