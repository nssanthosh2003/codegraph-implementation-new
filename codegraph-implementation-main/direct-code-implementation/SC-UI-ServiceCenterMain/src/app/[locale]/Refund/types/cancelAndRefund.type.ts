// Root structure for cancelAndRefund.json
export interface CancelAndRefund {
  data: Data;
  dictionaries: Dictionaries;
}

// Data structure
export interface Data {
  orderId: string;
  cancelAndRefund: CancelAndRefundDetails;
}

export interface CancelAndRefundDetails {
  refundStatus: string;
  refundOptions: RefundOption[];
  refundProposalReferences: RefundProposalReference[];
}

export interface RefundOption {
  travelDocumentId: string;
  documentType: string;
  travelerIds: string[];
  status: string;
  refundAmounts: RefundAmounts;
  paidAmount: PaidAmount;
  usedAmount: UsedAmount;
  penalty: Penalty;
  refundMethodOptions: RefundMethodOption[];
}

export interface RefundAmounts {
  base: Amount;
  taxes?: Tax[];
  totalTaxes?: Amount;
  total: Amount;
}

export interface PaidAmount {
  base: Amount;
  taxes?: Tax[];
}

export interface UsedAmount {
  base: Amount;
}

export interface Penalty {
  value: number;
  currencyCode: string;
}

export interface RefundMethodOption {
  id: string;
  paymentDetails: PaymentDetail[];
}

export interface PaymentDetail {
  paymentMethod: PaymentMethod;
  amount: Amount;
}

export interface PaymentMethod {
  paymentType: string;
  vendorCode: string;
  cardNumber: string;
  expiryDate: string;
}

export interface Amount {
  value: number;
  currencyCode: string;
}

export interface Tax {
  value: number;
  currencyCode: string;
  code: string;
  category: string;
}

export interface RefundProposalReference {
  refundProposalId: string;
}

// Dictionaries structure
export interface Dictionaries {
  currency: Record<string, Currency>;
}

export interface Currency {
  name: string;
  decimalPlaces: number;
}