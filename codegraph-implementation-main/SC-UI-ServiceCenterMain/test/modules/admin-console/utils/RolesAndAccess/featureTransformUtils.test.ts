/**
 * Unit tests for featureTransformUtils.ts
 * Comprehensive test coverage for feature transformation functions
 */

import {
  transformFeaturesToRoleFeatures,
  filterFeaturesBySearch,
  type RoleFeature,
} from '@/modules/admin-console/utils/RolesAndAccess/featureTransformUtils'

describe('featureTransformUtils', () => {
  describe('transformFeaturesToRoleFeatures', () => {
    it('should transform basic feature array', () => {
      const featureData = [
        {
          featureName: 'Flight Search',
          path: '/flight-search',
          children: {},
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Flight Search')
      expect(result[0].id).toBe('/flight-search')
      expect(result[0].state).toEqual({ show: false, disable: false })
    })

    it('should handle empty array', () => {
      const result = transformFeaturesToRoleFeatures([])

      expect(result).toHaveLength(0)
    })

    it('should handle null input', () => {
      const result = transformFeaturesToRoleFeatures(null as any)

      expect(result).toHaveLength(0)
    })

    it('should handle undefined input', () => {
      const result = transformFeaturesToRoleFeatures(undefined as any)

      expect(result).toHaveLength(0)
    })

    it('should apply local changes to feature states', () => {
      const featureData = [
        {
          featureName: 'Feature 1',
          path: '/feature-1',
          children: {},
        },
      ]

      const localChanges = {
        '/feature-1': { show: true, disable: true },
      }

      const result = transformFeaturesToRoleFeatures(featureData, localChanges)

      expect(result[0].state).toEqual({ show: true, disable: true })
    })

    it('should handle features with children object', () => {
      const featureData = [
        {
          featureName: 'Parent Feature',
          path: '/parent',
          children: {
            child1: {
              name: 'Child 1',
              path: '/parent/child1',
            },
            child2: {
              name: 'Child 2',
              path: '/parent/child2',
            },
          },
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].children).toHaveLength(2)
      expect(result[0].children[0].name).toBe('Child 1')
      expect(result[0].children[1].name).toBe('Child 2')
    })

    it('should set correct depth for nested features', () => {
      const featureData = [
        {
          featureName: 'Parent',
          path: '/parent',
          children: {
            child: {
              name: 'Child',
              path: '/parent/child',
            },
          },
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData, {}, 0)

      expect(result[0].depth).toBe(0)
      expect(result[0].children[0].depth).toBe(1)
    })

    it('should handle features without path', () => {
      const featureData = [
        {
          featureName: 'Feature Without Path',
          children: {},
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].id).toBe(undefined)
      expect(result[0].path).toBe('')
    })

    it('should use featureName as fallback for id', () => {
      const featureData = [
        {
          featureName: 'Feature Name',
          children: {},
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].name).toBe('Feature Name')
    })

    it('should handle empty children object', () => {
      const featureData = [
        {
          featureName: 'Feature',
          path: '/feature',
          children: {},
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].children).toHaveLength(0)
    })

    it('should handle null children', () => {
      const featureData = [
        {
          featureName: 'Feature',
          path: '/feature',
          children: null,
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].children).toHaveLength(0)
    })

    it('should filter out invalid children', () => {
      const featureData = [
        {
          featureName: 'Feature',
          path: '/feature',
          children: {
            valid: { name: 'Valid Child', path: '/valid' },
            invalid: null,
            anotherInvalid: undefined,
          },
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].children).toHaveLength(1)
      expect(result[0].children[0].name).toBe('Valid Child')
    })

    it('should apply local changes to children', () => {
      const featureData = [
        {
          featureName: 'Parent',
          path: '/parent',
          children: {
            child: {
              name: 'Child',
              path: '/parent/child',
            },
          },
        },
      ]

      const localChanges = {
        '/parent/child': { show: true, disable: false },
      }

      const result = transformFeaturesToRoleFeatures(featureData, localChanges)

      expect(result[0].children[0].state).toEqual({ show: true, disable: false })
    })

    it('should handle multiple features at same level', () => {
      const featureData = [
        {
          featureName: 'Feature 1',
          path: '/feature-1',
          children: {},
        },
        {
          featureName: 'Feature 2',
          path: '/feature-2',
          children: {},
        },
        {
          featureName: 'Feature 3',
          path: '/feature-3',
          children: {},
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result).toHaveLength(3)
      expect(result.map((f) => f.name)).toEqual(['Feature 1', 'Feature 2', 'Feature 3'])
    })

    it('should handle custom depth parameter', () => {
      const featureData = [
        {
          featureName: 'Feature',
          path: '/feature',
          children: {},
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData, {}, 5)

      expect(result[0].depth).toBe(5)
    })

    it('should handle children with alternative name properties', () => {
      const featureData = [
        {
          featureName: 'Parent',
          path: '/parent',
          children: {
            child1: {
              featureName: 'Child via featureName',
              path: '/child1',
            },
            child2: {
              name: 'Child via name',
              path: '/child2',
            },
            child3: {
              id: 'child3-id',
              path: '/child3',
            },
          },
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].children).toHaveLength(3)
      expect(result[0].children[0].name).toBe('Child via featureName')
      expect(result[0].children[1].name).toBe('Child via name')
      expect(result[0].children[2].name).toBeUndefined()
    })

    it('should preserve path for children', () => {
      const featureData = [
        {
          featureName: 'Parent',
          path: '/parent',
          children: {
            child: {
              name: 'Child',
              path: '/parent/child',
            },
          },
        },
      ]

      const result = transformFeaturesToRoleFeatures(featureData)

      expect(result[0].children[0].path).toBe('/parent/child')
    })
  })

  describe('filterFeaturesBySearch', () => {
    const mockFeatures: RoleFeature[] = [
      {
        id: 'flight-search',
        name: 'Flight Search',
        path: '/flight-search',
        depth: 0,
        state: { show: false, disable: false },
        children: [
          {
            id: 'search-form',
            name: 'Search Form',
            path: '/flight-search/search-form',
            depth: 1,
            state: { show: false, disable: false },
            children: [],
          },
        ],
      },
      {
        id: 'booking',
        name: 'Booking Management',
        path: '/booking',
        depth: 0,
        state: { show: false, disable: false },
        children: [],
      },
      {
        id: 'payments',
        name: 'Payment Processing',
        path: '/payments',
        depth: 0,
        state: { show: false, disable: false },
        children: [],
      },
    ]

    it('should return all features when query is empty', () => {
      const result = filterFeaturesBySearch(mockFeatures, '')

      expect(result).toHaveLength(3)
      expect(result).toEqual(mockFeatures)
    })

    it('should return all features when query is whitespace', () => {
      const result = filterFeaturesBySearch(mockFeatures, '   ')

      expect(result).toHaveLength(3)
    })

    it('should filter features by name (case insensitive)', () => {
      const result = filterFeaturesBySearch(mockFeatures, 'flight')

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Flight Search')
    })

    it('should filter features case insensitively', () => {
      const result = filterFeaturesBySearch(mockFeatures, 'BOOKING')

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Booking Management')
    })

    it('should include parent if child matches', () => {
      const result = filterFeaturesBySearch(mockFeatures, 'form')

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Flight Search')
      expect(result[0].children).toHaveLength(1)
    })

    it('should include parent if any child matches', () => {
      const result = filterFeaturesBySearch(mockFeatures, 'search')

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Flight Search')
    })

    it('should return empty array when no matches', () => {
      const result = filterFeaturesBySearch(mockFeatures, 'nonexistent')

      expect(result).toHaveLength(0)
    })

    it('should handle partial matches', () => {
      const result = filterFeaturesBySearch(mockFeatures, 'pay')

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Payment Processing')
    })

    it('should handle special characters in search', () => {
      const featuresWithSpecialChars: RoleFeature[] = [
        {
          id: 'feature-1',
          name: 'Admin & Manager',
          path: '/admin',
          depth: 0,
          state: { show: false, disable: false },
          children: [],
        },
      ]

      const result = filterFeaturesBySearch(featuresWithSpecialChars, '&')

      expect(result).toHaveLength(1)
    })

    it('should handle empty features array', () => {
      const result = filterFeaturesBySearch([], 'search')

      expect(result).toHaveLength(0)
    })

    it('should filter deep nested structures', () => {
      const deepFeatures: RoleFeature[] = [
        {
          id: 'parent',
          name: 'Parent',
          path: '/parent',
          depth: 0,
          state: { show: false, disable: false },
          children: [
            {
              id: 'child',
              name: 'Child',
              path: '/parent/child',
              depth: 1,
              state: { show: false, disable: false },
              children: [
                {
                  id: 'grandchild',
                  name: 'Grandchild Target',
                  path: '/parent/child/grandchild',
                  depth: 2,
                  state: { show: false, disable: false },
                  children: [],
                },
              ],
            },
          ],
        },
      ]

      const result = filterFeaturesBySearch(deepFeatures, 'target')

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Parent')
      expect(result[0].children).toHaveLength(1)
      expect(result[0].children[0].children).toHaveLength(1)
    })

    it('should handle multiple matches at different levels', () => {
      const features: RoleFeature[] = [
        {
          id: 'search-feature',
          name: 'Search Feature',
          path: '/search',
          depth: 0,
          state: { show: false, disable: false },
          children: [
            {
              id: 'search-child',
              name: 'Search Child',
              path: '/search/child',
              depth: 1,
              state: { show: false, disable: false },
              children: [],
            },
          ],
        },
      ]

      const result = filterFeaturesBySearch(features, 'search')

      expect(result).toHaveLength(1)
      expect(result[0].children).toHaveLength(1)
    })

    it('should exclude non-matching siblings', () => {
      const features: RoleFeature[] = [
        {
          id: 'parent',
          name: 'Parent',
          path: '/parent',
          depth: 0,
          state: { show: false, disable: false },
          children: [
            {
              id: 'match',
              name: 'Matching Child',
              path: '/parent/match',
              depth: 1,
              state: { show: false, disable: false },
              children: [],
            },
            {
              id: 'nomatch',
              name: 'Not Matching',
              path: '/parent/nomatch',
              depth: 1,
              state: { show: false, disable: false },
              children: [],
            },
          ],
        },
      ]

      const result = filterFeaturesBySearch(features, 'matching')

      expect(result).toHaveLength(1)
      expect(result[0].children).toHaveLength(1)
      expect(result[0].children[0].name).toBe('Matching Child')
    })

    it('should trim search query', () => {
      const result = filterFeaturesBySearch(mockFeatures, '  flight  ')

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Flight Search')
    })

    it('should handle features with no children', () => {
      const simpleFeatures: RoleFeature[] = [
        {
          id: 'feature-1',
          name: 'Feature 1',
          path: '/feature-1',
          depth: 0,
          state: { show: false, disable: false },
          children: [],
        },
      ]

      const result = filterFeaturesBySearch(simpleFeatures, 'feature')

      expect(result).toHaveLength(1)
    })

    it('should handle numeric search queries', () => {
      const featuresWithNumbers: RoleFeature[] = [
        {
          id: 'feature-1',
          name: 'Feature Level 2',
          path: '/feature-1',
          depth: 0,
          state: { show: false, disable: false },
          children: [],
        },
      ]

      const result = filterFeaturesBySearch(featuresWithNumbers, '2')

      expect(result).toHaveLength(1)
    })

    it('should handle features with unicode names', () => {
      const unicodeFeatures: RoleFeature[] = [
        {
          id: 'feature-1',
          name: '航班搜索',
          path: '/flight-search',
          depth: 0,
          state: { show: false, disable: false },
          children: [],
        },
      ]

      const result = filterFeaturesBySearch(unicodeFeatures, '航班')

      expect(result).toHaveLength(1)
    })
  })

  // ── Alias support ────────────────────────────────────────────────────────────
  describe('alias display name (transformFeaturesToRoleFeatures)', () => {
    it('uses alias as display name for feature when alias is provided', () => {
      const featureData = [{ featureName: 'Flight Search', alias: 'Search Flights', path: '/search', children: {} }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].name).toBe('Search Flights')
    })

    it('falls back to featureName when feature alias is null', () => {
      const featureData = [{ featureName: 'Flight Search', alias: null, path: '/search', children: {} }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].name).toBe('Flight Search')
    })

    it('falls back to featureName when feature alias is undefined', () => {
      const featureData = [{ featureName: 'Flight Search', path: '/search', children: {} }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].name).toBe('Flight Search')
    })

    it('falls back to featureName when feature alias is empty string', () => {
      const featureData = [{ featureName: 'Flight Search', alias: '', path: '/search', children: {} }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].name).toBe('Flight Search')
    })

    it('uses alias as display name for child when alias is provided', () => {
      const featureData = [{
        featureName: 'Parent',
        path: '/parent',
        children: {
          child1: { name: 'Passenger Form', alias: 'Pax Form', path: '/parent/child1' },
        },
      }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].children[0].name).toBe('Pax Form')
    })

    it('falls back to child name when child alias is null', () => {
      const featureData = [{
        featureName: 'Parent',
        path: '/parent',
        children: {
          child1: { name: 'Passenger Form', alias: null, path: '/parent/child1' },
        },
      }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].children[0].name).toBe('Passenger Form')
    })

    it('falls back to child name when child alias is undefined', () => {
      const featureData = [{
        featureName: 'Parent',
        path: '/parent',
        children: {
          child1: { name: 'Passenger Form', path: '/parent/child1' },
        },
      }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].children[0].name).toBe('Passenger Form')
    })

    it('falls back to child featureName when both alias and name are absent', () => {
      const featureData = [{
        featureName: 'Parent',
        path: '/parent',
        children: {
          child1: { featureName: 'Via FeatureName', path: '/parent/child1' },
        },
      }]
      const result = transformFeaturesToRoleFeatures(featureData)
      expect(result[0].children[0].name).toBe('Via FeatureName')
    })
  })
})
