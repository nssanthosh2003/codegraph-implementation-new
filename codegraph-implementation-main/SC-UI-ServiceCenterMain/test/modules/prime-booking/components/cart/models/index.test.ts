import * as cartModels from '@/modules/prime-booking/components/cart/models'

describe('cart models barrel (index.ts)', () => {
  it('imports without throwing', () => {
    expect(cartModels).toBeDefined()
  })

  it('re-exports the runtime PASSENGER_DISPLAY_ORDER constant from fare-summery.models', () => {
    expect(cartModels.PASSENGER_DISPLAY_ORDER).toEqual({
      ADT: 1,
      CHD: 2,
      INF: 3,
      INS: 4,
      C15: 5,
    })
  })

  it('exposes an object (no unexpected default export)', () => {
    expect(typeof cartModels).toBe('object')
    expect((cartModels as any).default).toBeUndefined()
  })
})
