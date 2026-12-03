import { transformFeatureMappingData } from '@/modules/admin-console/utils/featureMapping/featureMappingTransformUtils'

interface TestChild {
  id: string
  name: string
  path?: string
  alias?: string | null
  action: { action: string }
  type: { typeName: string }
  childrenIds: string[]
  permission?: string
  canMakeAction?: boolean
}

interface TestFeature {
  featureName: string
  path?: string
  alias?: string | null
  action: { action: string }
  children?: Record<string, TestChild>
  permission?: string
  canMakeAction?: boolean
}

const makeChild = (overrides: Partial<TestChild> = {}): TestChild => ({
  id: 'child-1',
  name: 'Child 1',
  path: 'child_1',
  action: { action: 'show' },
  type: { typeName: 'component' },
  childrenIds: [],
  ...overrides,
})

const makeFeature = (overrides: Partial<TestFeature> = {}): TestFeature => ({
  featureName: 'Search',
  path: 'search',
  action: { action: 'show' },
  children: {},
  ...overrides,
})

const makeFeatureData = (features: TestFeature[] = [makeFeature()]) => ({
  feature: features,
})

describe('transformFeatureMappingData', () => {
  it('returns an empty array when the response has no feature mapping', () => {
    expect(transformFeatureMappingData({})).toEqual([])
  })

  it('returns an empty array when the feature value is not an array', () => {
    expect(transformFeatureMappingData({ feature: null })).toEqual([])
  })

  it('returns an empty array when the feature array is empty', () => {
    expect(transformFeatureMappingData(makeFeatureData([]))).toEqual([])
  })

  it('transforms a feature into a root tree item', () => {
    const [feature] = transformFeatureMappingData(makeFeatureData())

    expect(feature).toMatchObject({
      id: 'search',
      name: 'Search',
      path: 'search',
      type: 'feature',
      depth: 0,
      uiId: 'search',
      children: [],
    })
  })

  it('uses the feature path as its id when provided', () => {
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ path: 'custom-search' })]),
    )

    expect(feature.id).toBe('custom-search')
  })

  it('generates a feature id from its name when path is absent', () => {
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ path: undefined })]),
    )

    expect(feature.id).toBe('feature_search')
  })

  it('uses a feature alias as its display name', () => {
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ alias: 'Search Alias' })]),
    )

    expect(feature.name).toBe('Search Alias')
  })

  it.each([null, undefined, ''])(
    'falls back to the feature name when its alias is %s',
    (alias) => {
      const [feature] = transformFeatureMappingData(
        makeFeatureData([makeFeature({ alias })]),
      )

      expect(feature.name).toBe('Search')
    },
  )

  it.each([
    ['show', 'ENABLE'],
    ['enable', 'ENABLE'],
    ['disable', 'DISABLE'],
    ['hide', 'HIDDEN'],
    ['required', 'ENABLE'],
    ['optional', 'ENABLE'],
    ['unexpected-action', 'ENABLE'],
    ['SHOW', 'ENABLE'],
  ] as const)('maps feature action "%s" to status "%s"', (action, status) => {
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ action: { action } })]),
    )

    expect(feature.status).toBe(status)
    expect(feature.originalAction).toBe(action)
  })

  it('transforms every feature in the response', () => {
    const result = transformFeatureMappingData(
      makeFeatureData([
        makeFeature({ featureName: 'Search', path: 'search' }),
        makeFeature({ featureName: 'Booking', path: 'booking', action: { action: 'disable' } }),
      ]),
    )

    expect(result).toHaveLength(2)
    expect(result.map(({ name }) => name)).toEqual(['Search', 'Booking'])
    expect(result[1].status).toBe('DISABLE')
  })

  it('accepts a featureMapping object wrapper', () => {
    const result = transformFeatureMappingData({ featureMapping: makeFeatureData() })

    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Search')
  })

  it('accepts the first entry of a featureMapping array wrapper', () => {
    const result = transformFeatureMappingData({
      featureMapping: [makeFeatureData(), makeFeatureData([makeFeature({ featureName: 'Other' })])],
    })

    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Search')
  })

  it('returns an empty array when the featureMapping wrapper is empty', () => {
    expect(transformFeatureMappingData({ featureMapping: [] })).toEqual([])
  })

  it('transforms top-level children and assigns their depth', () => {
    const children = {
      'child-1': makeChild(),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.children).toHaveLength(1)
    expect(feature.children[0]).toMatchObject({
      id: 'child_1',
      name: 'Child 1',
      path: 'child_1',
      type: 'component',
      depth: 1,
      uiId: 'child-1',
    })
  })

  it('uses a child alias as its display name', () => {
    const children = {
      'child-1': makeChild({ alias: 'Child Alias' }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.children[0].name).toBe('Child Alias')
  })

  it.each([null, undefined, ''])(
    'falls back to the child name when its alias is %s',
    (alias) => {
      const children = {
        'child-1': makeChild({ alias }),
      }
      const [feature] = transformFeatureMappingData(
        makeFeatureData([makeFeature({ children })]),
      )

      expect(feature.children[0].name).toBe('Child 1')
    },
  )

  it('uses the child id when its path is absent', () => {
    const children = {
      'child-1': makeChild({ path: undefined }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.children[0].id).toBe('child-1')
  })

  it.each([
    ['component', 'component'],
    ['subComponent', 'subComponent'],
    ['field', 'field'],
    ['unrecognized-type', 'field'],
  ] as const)('maps child type "%s" to "%s"', (typeName, expectedType) => {
    const children = {
      'child-1': makeChild({ type: { typeName } }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.children[0].type).toBe(expectedType)
  })

  it('only places top-level child nodes directly under the feature', () => {
    const children = {
      root: makeChild({ id: 'root', name: 'Root', childrenIds: ['nested'] }),
      nested: makeChild({ id: 'nested', name: 'Nested' }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.children.map(({ name }) => name)).toEqual(['Root'])
    expect(feature.children[0].children.map(({ name }) => name)).toEqual(['Nested'])
    expect(feature.children[0].children[0].depth).toBe(2)
  })

  it('skips child ids that are not present in the children map', () => {
    const children = {
      root: makeChild({ id: 'root', childrenIds: ['missing-child'] }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.children).toHaveLength(1)
    expect(feature.children[0].children).toEqual([])
  })

  it('copies each feature and child permission from its own API item', () => {
    const children = {
      'child-1': makeChild({ permission: 'CHILD_PERMISSION' }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([
        makeFeature({ permission: 'FEATURE_PERMISSION', children }),
      ]),
    )

    expect(feature.permission).toBe('FEATURE_PERMISSION')
    expect(feature.children[0].permission).toBe('CHILD_PERMISSION')
  })

  it('does not infer a feature permission from its children', () => {
    const children = {
      'child-1': makeChild({ permission: 'SHARED_PERMISSION' }),
      'child-2': makeChild({ id: 'child-2', path: 'child_2', permission: 'SHARED_PERMISSION' }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.permission).toBeUndefined()
  })

  it('leaves feature and child permissions undefined when absent from the API', () => {
    const children = {
      'child-1': makeChild(),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.permission).toBeUndefined()
    expect(feature.children[0].permission).toBeUndefined()
  })

  it('preserves canMakeAction when the feature API value is true or false', () => {
    const result = transformFeatureMappingData(
      makeFeatureData([
        makeFeature({ featureName: 'Allowed', canMakeAction: true }),
        makeFeature({ featureName: 'Locked', canMakeAction: false }),
      ]),
    )

    expect(result.map(({ canMakeAction }) => canMakeAction)).toEqual([true, false])
  })

  it('defaults feature canMakeAction to true when the API value is absent', () => {
    const [feature] = transformFeatureMappingData(makeFeatureData())

    expect(feature.canMakeAction).toBe(true)
  })

  it('preserves child canMakeAction values and defaults missing values to true', () => {
    const children = {
      allowed: makeChild({ id: 'allowed', canMakeAction: true }),
      locked: makeChild({ id: 'locked', path: 'locked', canMakeAction: false }),
      defaulted: makeChild({ id: 'defaulted', path: 'defaulted' }),
    }
    const [feature] = transformFeatureMappingData(
      makeFeatureData([makeFeature({ children })]),
    )

    expect(feature.children.map(({ canMakeAction }) => canMakeAction)).toEqual([
      true,
      false,
      true,
    ])
  })
})
