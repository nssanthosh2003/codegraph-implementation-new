export interface PromoStateInput {
  totalPrice?: {
    discount?: string | {
      discountCode?: string | null
      reasonCode?: string | null
    } | null
    discountReasonCode?: string | null
  } | null
  promoCode?: string | null
  discountCatalog?: Record<string, { reasonCode?: string | null } | undefined> | null
}

export interface PromoState {
  promoApplied: boolean
  promoName: string | null
  discountCode: string | null
  reasonCode: string | null
}