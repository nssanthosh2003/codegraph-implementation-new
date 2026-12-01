/**
 * Test fixtures for Feature Mapping module
 * Contains mock data for features, actions, and tree structures
 */

import type {
  FeatureMappingAction,
  FeatureTreeItem,
} from '@/modules/admin-console/model/featureMapping/featureMapping'

export const mockFeatureAction: FeatureMappingAction = {
  __typename: 'FeatureMappingAction',
  id: 1,
  status: 'ENABLE',
  description: 'View flight search results',
}

export const mockFeatureActions: FeatureMappingAction[] = [
  {
    __typename: 'FeatureMappingAction',
    id: 1,
    status: 'ENABLE',
    description: 'View feature',
  },
  {
    __typename: 'FeatureMappingAction',
    id: 2,
    status: 'DISABLE',
    description: 'Edit feature',
  },
  {
    __typename: 'FeatureMappingAction',
    id: 3,
    status: 'READ_ONLY',
    description: 'Read only access',
  },
  {
    __typename: 'FeatureMappingAction',
    id: 4,
    status: 'HIDDEN',
    description: 'Hidden feature',
  },
]

export const mockFeatureTreeItem: FeatureTreeItem = {
  id: 'feature-1',
  name: 'Flight Search',
  path: '/flight-search',
  status: 'ENABLE',
  type: 'feature',
  children: [],
  depth: 0,
  uiId: 'ui-feature-1',
}

export const mockFeatureTree: FeatureTreeItem[] = [
  {
    id: 'feature-1',
    name: 'Flight Search',
    path: '/flight-search',
    status: 'ENABLE',
    type: 'feature',
    depth: 0,
    uiId: 'ui-feature-1',
    children: [
      {
        id: 'component-1',
        name: 'Search Form',
        path: '/flight-search/search-form',
        status: 'ENABLE',
        type: 'component',
        depth: 1,
        uiId: 'ui-component-1',
        children: [
          {
            id: 'field-1',
            name: 'Origin Field',
            path: '/flight-search/search-form/origin',
            status: 'ENABLE',
            type: 'field',
            depth: 2,
            uiId: 'ui-field-1',
            children: [],
          },
        ],
      },
    ],
  },
  {
    id: 'feature-2',
    name: 'Booking Management',
    path: '/booking',
    status: 'DISABLE',
    type: 'feature',
    depth: 0,
    uiId: 'ui-feature-2',
    children: [],
  },
]

export const mockFeatureTreeWithConfig: FeatureTreeItem = {
  id: 'feature-config',
  name: 'Configurable Feature',
  path: '/configurable',
  status: 'ENABLE',
  type: 'feature',
  depth: 0,
  uiId: 'ui-feature-config',
  children: [],
  config: {
    maxResults: 100,
    enableCache: true,
  },
  description: 'Feature with custom configuration',
}
