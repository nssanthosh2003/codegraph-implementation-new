import type { EligiblitiesResponse } from '@/shared/services/refundEligibilites/api.models';
import type { CancellationRefundResponse } from '@/shared/services/refund/api.models';
import type { RefundSummary } from '../types/refundSummary.type';

/**
 * Maps the refund eligibility response to a RefundSummary for the sidebar.
 * Extracts totalPaidAmount, totalUsedAmount, totalPenalty, and totalRefundAmounts
 * from the totalRefund section of the response.
 */
export function mapRefundSummary(eligibilitiesData: EligiblitiesResponse | null | undefined): RefundSummary {
  if (!eligibilitiesData?.totalRefund) {
    return {
      totalAmountPaid: 0,
      totalAmountUsed: 0,
      totalPenalty: 0,
      totalNonRefundable: 0,
      totalRefund: 0,
      currencyCode: 'EUR',
      decimalPlaces: 2,
    };
  }

  const totalRefund = eligibilitiesData.totalRefund;
  const currencyCode =
    totalRefund.totalRefundAmounts?.total?.currencyCode ??
    totalRefund.totalPaidAmount?.total?.currencyCode ??
    'EUR';

  const totalAmountPaid = totalRefund.totalPaidAmount?.total?.value ?? 0;
  const totalAmountUsed = totalRefund.totalUsedAmount?.total?.value ?? 0;
  const totalPenalty = totalRefund.totalPenalty?.total?.value ?? 0;
  const totalNonRefundable =
    (totalRefund.totalNonRefundableAmount?.totalTaxes?.value ?? 0) +
    (totalRefund.totalNonRefundableAmount?.totalFees?.value ?? 0);
  const totalRefundAmount = totalRefund.totalRefundAmounts?.total?.value ?? 0;
  const decimalPlaces = eligibilitiesData?.dictionaries?.currency?.decimalPlaces ?? 2;

  return {
    totalAmountPaid,
    totalAmountUsed,
    totalPenalty,
    totalNonRefundable,
    totalRefund: totalRefundAmount,
    currencyCode,
    decimalPlaces,
  };
}

export function mapRefundResponseSummary(
  refundResponse: CancellationRefundResponse | null | undefined
): RefundSummary {
  const totalRefund = refundResponse?.totalRefund;
  const currencyCode =
    totalRefund?.totalRefundAmounts?.total?.currencyCode ??
    totalRefund?.totalPaidAmount?.total?.currencyCode ?? "" ;

  return {
    totalAmountPaid: totalRefund?.totalPaidAmount?.total?.value ?? 0,
    totalAmountUsed: totalRefund?.totalUsedAmount?.total?.value ?? 0,
    totalPenalty: 0,
     totalNonRefundable:
      (totalRefund?.totalNonRefundableAmount?.totalTaxes?.value ?? 0) +
      (totalRefund?.totalNonRefundableAmount?.totalFees?.value ?? 0),
    totalRefund: totalRefund?.totalRefundAmounts?.total?.value ?? 0,
    currencyCode,
    decimalPlaces: refundResponse?.dictionaries?.currency?.decimalPlaces ?? 2,
  };
}
