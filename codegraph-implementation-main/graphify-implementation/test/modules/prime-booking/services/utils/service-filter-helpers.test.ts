import {
  extractServicesFromResponse,
  getServiceType,
  getServiceId,
  isServiceTypeMatch,
} from '@/modules/prime-booking/components/services/utils/service-filter-helpers'

describe('service-filter-helpers', () => {
  describe('extractServicesFromResponse', () => {
    it('returns empty array for null response', () => {
      expect(extractServicesFromResponse(null)).toEqual([])
    })

    it('extracts from apiResponse.data.services', () => {
      const payload = { data: { services: [{ id: '1' }] } }
      expect(extractServicesFromResponse(payload)).toEqual([{ id: '1' }])
    })

    it('extracts from apiResponse.services', () => {
      const payload = { services: [{ id: '2' }] }
      expect(extractServicesFromResponse(payload)).toEqual([{ id: '2' }])
    })

    it('extracts from apiResponse.data when it is an array', () => {
      const payload = { data: [{ id: '3' }] }
      expect(extractServicesFromResponse(payload)).toEqual([{ id: '3' }])
    })

    it('extracts when apiResponse itself is an array', () => {
      const payload = [{ id: '4' }]
      expect(extractServicesFromResponse(payload)).toEqual([{ id: '4' }])
    })

    it('returns empty array when no supported structure found', () => {
      const payload = { data: { bad: true } }
      expect(extractServicesFromResponse(payload)).toEqual([])
    })
  })

  describe('getServiceType', () => {
    it('returns unknown for null service', () => {
      expect(getServiceType(null)).toBe('unknown')
    })

    it('uses direct type fields in priority order', () => {
      expect(getServiceType({ type: 'WiFi' })).toBe('wifi')
      expect(getServiceType({ serviceType: 'Meal' })).toBe('meal')
      expect(getServiceType({ unitType: 'Bundle' })).toBe('bundle')
      expect(getServiceType({ category: 'Other' })).toBe('other')
    })

    it('infers wifi from name or description', () => {
      expect(getServiceType({ name: 'In-flight internet package' })).toBe('wifi')
      expect(getServiceType({ description: 'premium WIFI plan' })).toBe('wifi')
    })

    it('infers meals from name or description', () => {
      expect(getServiceType({ name: 'Hot meal option' })).toBe('meals')
      expect(getServiceType({ description: 'Food combo' })).toBe('meals')
    })

    it('falls back from empty name to description', () => {
      expect(getServiceType({ name: '', description: 'internet pass' })).toBe('wifi')
    })

    it('returns unknown when no type indicators exist', () => {
      expect(getServiceType({ name: 'Lounge access' })).toBe('unknown')
    })
  })

  describe('getServiceId', () => {
    it('returns null for null service', () => {
      expect(getServiceId(null)).toBeNull()
    })

    it('reads id fields in fallback order', () => {
      expect(getServiceId({ id: 123 })).toBe('123')
      expect(getServiceId({ serviceId: 's-1' })).toBe('s-1')
      expect(getServiceId({ skuId: 'sku-1' })).toBe('sku-1')
      expect(getServiceId({ itemId: 'item-1' })).toBe('item-1')
    })

    it('returns null when no id fields are present', () => {
      expect(getServiceId({ name: 'No ID' })).toBeNull()
    })
  })

  describe('isServiceTypeMatch', () => {
    it('matches exact type with case and spaces normalized', () => {
      expect(isServiceTypeMatch(' WiFi ', ['wifi'])).toBe(true)
    })

    it('matches by includes in either direction', () => {
      expect(isServiceTypeMatch('wifi-premium', ['wifi'])).toBe(true)
      expect(isServiceTypeMatch('meal', ['special-meal'])).toBe(true)
    })

    it('returns false when no target types match', () => {
      expect(isServiceTypeMatch('baggage', ['wifi', 'meal'])).toBe(false)
    })
  })
})
