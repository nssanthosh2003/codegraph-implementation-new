export function isPaymentRefunded(paymentStatus?: string | null): boolean {
  return paymentStatus?.trim().toLowerCase() === 'refunded';
}