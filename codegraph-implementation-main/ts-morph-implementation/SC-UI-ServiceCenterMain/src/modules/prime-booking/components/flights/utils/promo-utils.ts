import { PromoState, PromoStateInput } from '../models/FlightResultLists/promo.models';

export const resolvePromoState = ({ totalPrice, promoCode, discountCatalog }: PromoStateInput): PromoState => {
  const discount = totalPrice?.discount
  const discountCode = typeof discount === 'string'
    ? discount
    : discount?.discountCode ?? null

  const reasonCode = totalPrice?.discountReasonCode
    ?? (discountCode ? discountCatalog?.[discountCode]?.reasonCode ?? (typeof discount === 'string' ? null : discount?.reasonCode ?? null) : null)

  const normalizedPromoCode = typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : ''
  const normalizedReasonCode = typeof reasonCode === 'string' ? reasonCode.trim().toUpperCase() : ''
  const promoApplied = Boolean(normalizedPromoCode && normalizedReasonCode && normalizedReasonCode === normalizedPromoCode)

  return {
    promoApplied,
    promoName: promoApplied ? discountCode : null,
    discountCode,
    reasonCode,
  }
}