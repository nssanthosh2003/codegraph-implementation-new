import {
  getTranslatedServicesForSKU,
  setTranslationCache,
  formatAmenityText,
} from '@/modules/prime-booking/components/flight-result/utils/service-utils'

// ── setTranslationCache + getTranslatedServicesForSKU ────────────────────────

const mockServicesObj = {
  MEAL: { serviceType: 'Meal', serviceCode: 'MEAL', serviceDescription: [] },
  WIFI: { serviceType: 'Wi-Fi', serviceCode: 'WIFI', serviceDescription: [] },
  BAG: {
    serviceType: 'Baggage',
    serviceCode: 'BAG',
    serviceDescription: [{ quantity: 1 }],
  },
  EMPTYBAG: {
    serviceType: 'Empty Bag',
    serviceCode: 'EMPTYBAG',
    serviceDescription: [{ quantity: 0 }],
  },
}

const makeSKU = (serviceCodes: string[]) => ({
  services: [{ services: serviceCodes }],
})

describe('getTranslatedServicesForSKU', () => {
  beforeEach(() => {
    setTranslationCache(null)
  })

  it('returns empty array for null sku', () => {
    expect(getTranslatedServicesForSKU(null, mockServicesObj)).toEqual([])
  })

  it('returns empty array when sku.services is not an array', () => {
    expect(getTranslatedServicesForSKU({ services: null }, mockServicesObj)).toEqual([])
  })

  it('returns empty array when servicesObj is null', () => {
    const sku = makeSKU(['MEAL'])
    expect(getTranslatedServicesForSKU(sku, null as any)).toEqual([])
  })

  it('returns service type for a known service code', () => {
    const sku = makeSKU(['MEAL'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result).toContain('Meal')
  })

  it('returns multiple services for multiple codes', () => {
    const sku = makeSKU(['MEAL', 'WIFI'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result).toContain('Meal')
    expect(result).toContain('Wi-Fi')
  })

  it('returns quantity-prefixed string for quantity-based service', () => {
    const sku = makeSKU(['BAG'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result[0]).toMatch(/1 x Baggage/)
  })

  it('excludes services with quantity 0', () => {
    const sku = makeSKU(['EMPTYBAG'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result).toHaveLength(0)
  })

  it('deduplicates service codes', () => {
    const sku = makeSKU(['MEAL', 'MEAL'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result.filter(s => s === 'Meal')).toHaveLength(1)
  })

  it('uses translation cache when set', () => {
    setTranslationCache({ MEAL: 'Repas' } as any)
    const sku = makeSKU(['MEAL'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result).toContain('Repas')
  })

  it('falls back to serviceType when translation not in cache', () => {
    setTranslationCache({} as any)
    const sku = makeSKU(['WIFI'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result).toContain('Wi-Fi')
  })

  it('returns empty array for unknown service code', () => {
    const sku = makeSKU(['UNKNOWN'])
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result).toHaveLength(0)
  })

  it('returns empty array for sku with empty services segments', () => {
    const sku = { services: [{ services: [] }] }
    const result = getTranslatedServicesForSKU(sku, mockServicesObj)
    expect(result).toEqual([])
  })
})

// ── formatAmenityText ────────────────────────────────────────────────────────

describe('formatAmenityText', () => {
  it('returns empty string for empty array', () => {
    expect(formatAmenityText([])).toBe('')
  })

  it('returns empty string for null', () => {
    expect(formatAmenityText(null as any)).toBe('')
  })

  it('returns combined text for array with one item', () => {
    const result = formatAmenityText(['Free Wi-Fi included'])
    expect(result).toBeTruthy()
    expect(typeof result).toBe('string')
  })

  it('combines multiple strings', () => {
    const result = formatAmenityText(['Meal included', 'Free Wi-Fi'])
    expect(result.length).toBeGreaterThan(0)
  })
})
