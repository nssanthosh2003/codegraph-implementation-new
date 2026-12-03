import { addTraceIdToHeaders } from "@/common/utils/traceUtils";
import { useGlobalStore as useNewGlobalStore, BookingStep } from "@/common/store/store/globalStore";

export async function processPaymentConfirmation(
  checkoutData: any,
  orderDetails: any,
  bounds: any[],
  setRetrieveOrderDetails: (data: any) => void,
  setCartOpen: (open: boolean) => void,
  clearCart: () => void,
  setLastSearchPassengers: (passengers: PassengerData[]) => void,
  setEditingPassengerKey: (key: string | null) => void,
  setCartItemBeingChanged: (item: CartItem | null) => void,
  setBoundBeingEdited: (bound: Bound | null) => void,
  setBoundsOrderConfig: (bounds: Bound[]) => void
): Promise<void> {
  if (!checkoutData?.checkoutId) {
    throw new Error("No checkout ID available for payment confirmation");
  }

  // fetch('/api/order-retrieve') — retrieves final order details after payment
  const response = await fetch('/api/order-retrieve', {
    method: 'POST',
    headers: addTraceIdToHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ orderID: orderDetails.id })
  });

  if (!response.ok) {
    throw new Error(`Order retrieve API Error: ${response.status} ${response.statusText}`);
  }

  const result = await response.json();
  const retrieveData = result?.data?.retrieveOrder;

  setRetrieveOrderDetails(retrieveData);
  useNewGlobalStore.getState().setActiveStep(BookingStep.OrderConfirmation);
  setCartOpen(false);
  setBoundsOrderConfig(bounds);
  clearCart();
  setLastSearchPassengers([]);
  setEditingPassengerKey(null);
  setCartItemBeingChanged(null);
  setBoundBeingEdited(null);
}
