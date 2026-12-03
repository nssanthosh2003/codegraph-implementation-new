// Reasons to send the agent to ARD Web instead of the Nevio services screen in manage order.

export function hasSeatSelections(retrieveOrderResponse: any): boolean {
  const seats = retrieveOrderResponse?.seats;
  if (!Array.isArray(seats) || seats.length === 0) return false;
  return seats.some(
    (seat: any) => Array.isArray(seat?.seatSelections) && seat.seatSelections.length > 0,
  );
}

const isPss = (system?: string | null) => String(system || "").toUpperCase() === "PSS";

export function isManageOrderArdRequired({
  renderImmediately,
  paymentStatus,
  retrieveOrderResponse,
  catalogueSystem,
  seatMapSystem,
}: {
  renderImmediately: boolean;
  paymentStatus?: string | null;
  retrieveOrderResponse: any;
  catalogueSystem?: string | null;
  seatMapSystem?: string | null;
}): boolean {
  if (!renderImmediately) return false;

  const normalizedPaymentStatus = String(
    retrieveOrderResponse?.paymentStatus || paymentStatus || "",
  )
    .trim()
    .toLowerCase();

  // Unpaid order with no payment info yet.
  if (normalizedPaymentStatus === "pending" && retrieveOrderResponse?.paymentInfo == null) {
    return true;
  }

  if (normalizedPaymentStatus === "unknown") return true;

  return (
    isPss(catalogueSystem) || isPss(seatMapSystem) || hasSeatSelections(retrieveOrderResponse)
  );
}
