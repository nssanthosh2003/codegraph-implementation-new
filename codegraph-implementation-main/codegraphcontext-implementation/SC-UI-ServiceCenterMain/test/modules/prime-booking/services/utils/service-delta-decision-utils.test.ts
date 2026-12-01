import {
  shouldExecuteDeltaFlow,
  compareServiceSelections,
} from '@/modules/prime-booking/components/services/utils/service-delta-decision-utils'

describe('service-delta-decision-utils', () => {
  describe('shouldExecuteDeltaFlow', () => {
    it('returns false when previous API response is missing', () => {
      const result = shouldExecuteDeltaFlow([{ id: 'A' }], null)
      expect(result).toBe(false)
    })

    it('returns false when previous response has no services', () => {
      const result = shouldExecuteDeltaFlow([{ id: 'A' }], { data: { services: [] } })
      expect(result).toBe(false)
    })

    it('returns false when current and previous IDs are the same', () => {
      const previous = { data: { services: [{ id: 'A' }, { id: 'B' }] } }
      const current = [{ id: 'A' }, { serviceId: 'B' }]
      const result = shouldExecuteDeltaFlow(current, previous)
      expect(result).toBe(false)
    })

    it('returns true when current selection differs from previous', () => {
      const previous = { data: { services: [{ id: 'A' }, { id: 'B' }] } }
      const current = [{ id: 'A' }, { id: 'C' }]
      const result = shouldExecuteDeltaFlow(current, previous)
      expect(result).toBe(true)
    })

    it('filters falsy current IDs before comparison', () => {
      const previous = { data: { services: [{ id: 'A' }] } }
      const current = [{ id: 'A' }, { id: '' }, { serviceId: null as any }]
      const result = shouldExecuteDeltaFlow(current, previous)
      expect(result).toBe(false)
    })
  })

  describe('compareServiceSelections', () => {
    it('returns false for equal sets with equal size', () => {
      expect(compareServiceSelections(['A', 'B'], ['B', 'A'])).toBe(false)
    })

    it('returns true for changed size when previous is non-empty', () => {
      expect(compareServiceSelections(['A', 'B'], ['A'])).toBe(true)
    })

    it('returns true when previous has id not in current', () => {
      expect(compareServiceSelections(['A', 'B'], ['A', 'C'])).toBe(true)
    })

    it('returns false when previous is empty even if current has items', () => {
      expect(compareServiceSelections([], ['A'])).toBe(false)
    })
  })
})
