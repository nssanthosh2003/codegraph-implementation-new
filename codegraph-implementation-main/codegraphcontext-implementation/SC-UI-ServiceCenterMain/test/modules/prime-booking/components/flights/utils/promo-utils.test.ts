import { resolvePromoState } from '@/modules/prime-booking/components/flights/utils/promo-utils'

describe('promo-utils', () => {
  describe('resolvePromoState', () => {
    it('returns an inactive state when total price is missing', () => {
      expect(resolvePromoState({})).toEqual({
        promoApplied: false,
        promoName: null,
        discountCode: null,
        reasonCode: null,
      })
    })

    it('returns an inactive state for null total price and promo code', () => {
      expect(resolvePromoState({ totalPrice: null, promoCode: null })).toEqual({
        promoApplied: false,
        promoName: null,
        discountCode: null,
        reasonCode: null,
      })
    })

    it('does not infer a reason code from a string discount without catalog data', () => {
      expect(resolvePromoState({
        totalPrice: { discount: ' summer20 ' },
        promoCode: 'SUMMER20',
      })).toEqual({
        promoApplied: false,
        promoName: null,
        discountCode: ' summer20 ',
        reasonCode: null,
      })
    })

    it('normalizes promo and catalog reason codes before comparison', () => {
      expect(resolvePromoState({
        totalPrice: { discount: 'SAVE10' },
        promoCode: ' save10 ',
        discountCatalog: { SAVE10: { reasonCode: ' save10 ' } },
      })).toEqual({
        promoApplied: true,
        promoName: 'SAVE10',
        discountCode: 'SAVE10',
        reasonCode: ' save10 ',
      })
    })

    it('uses discountReasonCode before a catalog or object reason', () => {
      expect(resolvePromoState({
        totalPrice: {
          discount: { discountCode: 'VIP50', reasonCode: 'VIP_OTHER' },
          discountReasonCode: 'vip50',
        },
        promoCode: 'VIP50',
        discountCatalog: { VIP50: { reasonCode: 'CATALOG_OTHER' } },
      })).toEqual({
        promoApplied: true,
        promoName: 'VIP50',
        discountCode: 'VIP50',
        reasonCode: 'vip50',
      })
    })

    it('uses the catalog reason code for an object discount', () => {
      expect(resolvePromoState({
        totalPrice: { discount: { discountCode: 'FAMILY', reasonCode: 'OTHER' } },
        promoCode: 'FAMILY',
        discountCatalog: { FAMILY: { reasonCode: 'family' } },
      })).toEqual({
        promoApplied: true,
        promoName: 'FAMILY',
        discountCode: 'FAMILY',
        reasonCode: 'family',
      })
    })

    it('uses the object reason code when catalog entry and promotion code differ', () => {
      expect(resolvePromoState({
        totalPrice: { discount: { discountCode: 'EARLY', reasonCode: 'early' } },
        promoCode: 'EARLY',
      })).toEqual({
        promoApplied: true,
        promoName: 'EARLY',
        discountCode: 'EARLY',
        reasonCode: 'early',
      })
    })

    it('falls back to the discount object reason for a string discount with no catalog entry', () => {
      expect(resolvePromoState({
        totalPrice: { discount: { discountCode: null, reasonCode: 'LOOSE' } },
        promoCode: 'LOOSE',
      })).toEqual({
        promoApplied: false,
        promoName: null,
        discountCode: null,
        reasonCode: null,
      })
    })

    it('does not apply promotion when promo and reason codes differ', () => {
      expect(resolvePromoState({
        totalPrice: { discount: 'SAVE20', discountReasonCode: 'SAVE10' },
        promoCode: 'SAVE20',
      })).toEqual({
        promoApplied: false,
        promoName: null,
        discountCode: 'SAVE20',
        reasonCode: 'SAVE10',
      })
    })

    it('trims and uppercases input before matching', () => {
      expect(resolvePromoState({
        totalPrice: { discountReasonCode: '  member  ' },
        promoCode: ' member ',
      })).toEqual({
        promoApplied: true,
        promoName: null,
        discountCode: null,
        reasonCode: '  member  ',
      })
    })

    it('handles non-string promo codes safely', () => {
      expect(resolvePromoState({
        totalPrice: { discount: 'SAVE10', discountReasonCode: 'SAVE10' },
        promoCode: 123 as any,
      })).toEqual({
        promoApplied: false,
        promoName: null,
        discountCode: 'SAVE10',
        reasonCode: 'SAVE10',
      })
    })

    it('handles whitespace-only promo codes safely', () => {
      expect(resolvePromoState({
        totalPrice: { discount: 'SAVE10', discountReasonCode: 'SAVE10' },
        promoCode: '   ',
      }).promoApplied).toBe(false)
    })

    it('handles null discount and missing catalog safely', () => {
      expect(resolvePromoState({
        totalPrice: { discount: null },
        promoCode: 'NONE',
        discountCatalog: null,
      })).toEqual({
        promoApplied: false,
        promoName: null,
        discountCode: null,
        reasonCode: null,
      })
    })

    it('does not apply when discount code is object but promo code is missing', () => {
      expect(resolvePromoState({
        totalPrice: { discount: { discountCode: 'FAMILY', reasonCode: 'FAMILY' } },
      }).promoApplied).toBe(false)
    })
  })
})
