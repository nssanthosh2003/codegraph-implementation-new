export interface RefundSummary {
  totalAmountPaid: number;
  totalAmountUsed: number;
  totalPenalty: number;
  totalRefund: number;
  currencyCode: string;
  decimalPlaces?: number;
}
