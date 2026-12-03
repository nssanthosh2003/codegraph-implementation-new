export const TAB_CONFIG = [
  { key: 'Overview',       label: 'Overview' },
  { key: 'Passengers',     label: 'Passengers' },
  { key: 'SeatsServices',  label: 'Seats & Services' },
  { key: 'Payment',        label: 'Payment' },
  { key: 'Refund',         label: 'Refund' },
  { key: 'Communications', label: 'Communications' },
] as const;

export type OrderTab = typeof TAB_CONFIG[number]['key'];


export type TabOption = OrderTab;
// Backward-compatible list of keys — prefer TAB_CONFIG for label-aware rendering
export const TAB_OPTIONS = TAB_CONFIG.map(t => t.key);

export const EMPTY_STATE_MESSAGES = {
  NO_FLIGHT_DETAILS: 'No Flight Details',
  NO_FLIGHT_DETAILS_DESCRIPTION: 'No flight details available',
  NO_ACTIVE_ITINERARY: 'No active itinerary in the order'
} as const;

export const DEFAULT_EXPANDED_CONNECTION = { 0: true };

export enum PaymentType {
  PaymentCard = 'PaymentCard',
  CustomPayment = 'CustomPayment',
}

export type PaymentDisplay = {
  iconVariant: 'creditcard' | 'Cash';
  displayText: string;
  amountLabel: string;
};

export const getPaymentDisplay = (
  paymentType: string | null | undefined,
  cardNumber?: string | null,
): PaymentDisplay => {
  const normalizedPaymentType = paymentType?.trim().toLowerCase();

  if (normalizedPaymentType === PaymentType.PaymentCard.toLowerCase()) {
    return {
      iconVariant: 'creditcard',
      displayText: `Card ending in ${cardNumber?.slice(-4) || '—'}`,
      amountLabel: 'Amount Paid With Card',
    };
  }

  return {
    iconVariant: 'Cash',
    displayText: 'Cash',
    amountLabel: 'Amount Paid With Cash',
  };
};

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  REFUNDED = 'refunded',
  PAID_TICKET_NOT_ISSUED = 'paid_ticket_not_issued',
  EXPIRED = 'expired',
  PAID_EMD_NOT_ISSUED = 'paid_emd_not_issued',
  UNKNOWN = 'unknown',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.PENDING]: 'Pending',
  [PaymentStatus.PAID]: 'Paid',
  [PaymentStatus.REFUNDED]: 'Refunded',
  [PaymentStatus.PAID_TICKET_NOT_ISSUED]: 'Paid, Ticket Not Issued',
  [PaymentStatus.EXPIRED]: 'Expired',
  [PaymentStatus.PAID_EMD_NOT_ISSUED]: 'Paid, EMD Not Issued',
  [PaymentStatus.UNKNOWN]: 'Unknown',
};

export const ITINERARY_STATUS: Record<PaymentStatus, 'Positive' | 'Negative'> = {
  [PaymentStatus.PENDING]: 'Negative',
  [PaymentStatus.PAID]: 'Positive',
  [PaymentStatus.REFUNDED]: 'Negative',
  [PaymentStatus.PAID_TICKET_NOT_ISSUED]: 'Positive',
  [PaymentStatus.EXPIRED]: 'Negative',
  [PaymentStatus.PAID_EMD_NOT_ISSUED]: 'Positive',
  [PaymentStatus.UNKNOWN]: 'Negative',
};

export const paymentStatusResponseValue = (status?: string | null): PaymentStatus | null => {
  const normalized = status?.trim().toLowerCase();

  if (!normalized) {
    return null;
  }

  const match = Object.values(PaymentStatus).find((value) => value === normalized);

  return (match as PaymentStatus | undefined) ?? null;
};

export const getPaymentStatusDisplay = (status?: string | PaymentStatus | null): string => {
  const normalizedStatus = typeof status === 'string'
    ? paymentStatusResponseValue(status)
    : status;

  if (!normalizedStatus) {
    return 'Pending';
  }

  return PAYMENT_STATUS_LABELS[normalizedStatus];
};

export const isPositivePaymentStatus = (status?: string | PaymentStatus | null): boolean => {
  const normalizedStatus = typeof status === 'string'
    ? paymentStatusResponseValue(status)
    : status;

  return normalizedStatus !== null && ITINERARY_STATUS[normalizedStatus] === 'Positive';
};



