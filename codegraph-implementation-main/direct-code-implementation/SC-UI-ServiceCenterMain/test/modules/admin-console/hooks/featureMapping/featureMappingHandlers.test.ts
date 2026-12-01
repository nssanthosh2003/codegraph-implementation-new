/**
 * Unit tests for featureMappingHandlers.ts (extracted from useFeatureMapping)
 */

import { ActionItem } from 'src/shared/services/appconfig/api.models'
import {
  applyLocalChangesToFeatures,
  applyLocalChangesToFeature,
  overrideFeaturesToDisabled,
  overrideFeatureToDisabled,
  type LocalChange,
} from '@/modules/admin-console/hooks/featureMapping/featureMappingHandlers'

const makeFeature = (overrides: any = {}): any => ({
  id: 'feat1',
  name: 'Feature 1',
  path: 'feature_1',
  status: 'ENABLE',
  originalAction: 'show',
  type: 'feature',
  children: [],
  depth: 0,
  uiId: 'feat1',
  ...overrides,
})

describe('applyLocalChangesToFeature', () => {
  it('returns feature unchanged when no local change for its path', () => {
    const feature = makeFeature()
    const result = applyLocalChangesToFeature(feature, {})
    expect(result.status).toBe('ENABLE')
  })

  it('applies local change status to matching feature', () => {
    const feature = makeFeature({ path: 'feature_1' })
    const localChanges: Record<string, LocalChange> = {
      feature_1: {
        actionItem: ActionItem.Disable,
        legacyStatus: 'DISABLE',
        originalAction: 'disable',
        path: 'feature_1',
      },
    }
    const result = applyLocalChangesToFeature(feature, localChanges)
    expect(result.status).toBe('DISABLE')
    expect(result.originalAction).toBe('disable')
  })

  it('applies changes recursively to children', () => {
    const child = makeFeature({ id: 'child1', path: 'child_path', status: 'ENABLE' })
    const feature = makeFeature({ children: [child] })
    const localChanges: Record<string, LocalChange> = {
      child_path: {
        actionItem: ActionItem.Hide,
        legacyStatus: 'HIDDEN',
        originalAction: 'hide',
        path: 'child_path',
      },
    }
    const result = applyLocalChangesToFeature(feature, localChanges)
    expect(result.children[0].status).toBe('HIDDEN')
  })

  it('does not mutate original feature', () => {
    const feature = makeFeature()
    const original = { ...feature }
    applyLocalChangesToFeature(feature, {})
    expect(feature.status).toBe(original.status)
  })
})

describe('applyLocalChangesToFeatures', () => {
  it('applies changes to all features in list', () => {
    const features = [
      makeFeature({ path: 'feat_a', status: 'ENABLE' }),
      makeFeature({ id: 'feat2', path: 'feat_b', status: 'ENABLE' }),
    ]
    const localChanges: Record<string, LocalChange> = {
      feat_a: { actionItem: ActionItem.Disable, legacyStatus: 'DISABLE', originalAction: 'disable', path: 'feat_a' },
    }
    const result = applyLocalChangesToFeatures(features, localChanges)
    expect(result[0].status).toBe('DISABLE')
    expect(result[1].status).toBe('ENABLE')
  })

  it('returns empty array for empty input', () => {
    expect(applyLocalChangesToFeatures([], {})).toEqual([])
  })
})

describe('overrideFeatureToDisabled', () => {
  it('sets feature status to DISABLE', () => {
    const feature = makeFeature({ status: 'ENABLE' })
    const result = overrideFeatureToDisabled(feature)
    expect(result.status).toBe('DISABLE')
  })

  it('recursively disables children', () => {
    const child = makeFeature({ id: 'c1', status: 'ENABLE' })
    const feature = makeFeature({ children: [child] })
    const result = overrideFeatureToDisabled(feature)
    expect(result.children[0].status).toBe('DISABLE')
  })

  it('handles deeply nested children', () => {
    const grandchild = makeFeature({ id: 'gc1', status: 'ENABLE' })
    const child = makeFeature({ id: 'c1', status: 'ENABLE', children: [grandchild] })
    const feature = makeFeature({ children: [child] })
    const result = overrideFeatureToDisabled(feature)
    expect(result.children[0].children[0].status).toBe('DISABLE')
  })

  it('does not mutate original feature', () => {
    const feature = makeFeature()
    overrideFeatureToDisabled(feature)
    expect(feature.status).toBe('ENABLE')
  })
})

describe('overrideFeaturesToDisabled', () => {
  it('disables all features in list', () => {
    const features = [makeFeature({ status: 'ENABLE' }), makeFeature({ id: 'f2', status: 'ENABLE' })]
    const result = overrideFeaturesToDisabled(features)
    expect(result.every((f) => f.status === 'DISABLE')).toBe(true)
  })

  it('returns empty array for empty input', () => {
    expect(overrideFeaturesToDisabled([])).toEqual([])
  })
})
