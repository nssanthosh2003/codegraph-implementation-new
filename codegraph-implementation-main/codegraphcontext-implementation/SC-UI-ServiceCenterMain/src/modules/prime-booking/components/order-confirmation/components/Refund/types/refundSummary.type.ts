export interface RefundSummary {
  totalAmountPaid: number;
  totalAmountUsed: number;
  totalPenalty: number;
  totalNonRefundable: number;
  totalRefund: number;
  currencyCode: string;
  decimalPlaces?: number;
}
