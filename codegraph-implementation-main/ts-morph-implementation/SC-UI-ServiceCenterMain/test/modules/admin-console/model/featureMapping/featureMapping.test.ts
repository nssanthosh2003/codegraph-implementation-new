/**
 * Unit tests for featureMapping.ts model
 * Tests type definitions, interfaces, and data structures
 * Part 1: Action, Field, Component, and Feature interfaces
 */

import type {
  FeatureMappingAction,
  FeatureMappingField,
  FeatureMappingComponent,
  FeatureMappingFeature,
  FeatureMappingData,
  FeatureTreeItem,
  FeatureItemProps,
  FeatureGroupProps,
  FeatureMappingState,
  FeatureMappingActions,
  FeatureMappingStore,
} from '@/modules/admin-console/model/featureMapping/featureMapping'

describe('FeatureMapping Model - featureMapping.ts', () => {
  describe('FeatureMappingAction Interface', () => {
    it('should define a valid FeatureMappingAction with ENABLE status', () => {
      const action: FeatureMappingAction = {
        __typename: 'FeatureMappingAction',
        id: 1,
        status: 'ENABLE',
        description: 'Enable this feature',
      }

      expect(action.__typename).toBe('FeatureMappingAction')
      expect(action.id).toBe(1)
      expect(action.status).toBe('ENABLE')
      expect(action.description).toBe('Enable this feature')
    })

    it('should support all valid status values', () => {
      const statuses: Array<'ENABLE' | 'DISABLE' | 'READ_ONLY' | 'HIDDEN'> = [
        'ENABLE',
        'DISABLE',
        'READ_ONLY',
        'HIDDEN',
      ]

      statuses.forEach((status, index) => {
        const action: FeatureMappingAction = {
          __typename: 'FeatureMappingAction',
          id: index + 1,
          status,
        }

        expect(action.status).toBe(status)
      })
    })

    it('should allow optional description field', () => {
      const actionWithDescription: FeatureMappingAction = {
        __typename: 'FeatureMappingAction',
        id: 1,
        status: 'ENABLE',
        description: 'Action with description',
      }

      const actionWithoutDescription: FeatureMappingAction = {
        __typename: 'FeatureMappingAction',
        id: 2,
        status: 'DISABLE',
      }

      expect(actionWithDescription.description).toBeDefined()
      expect(actionWithoutDescription.description).toBeUndefined()
    })

    it('should handle numeric IDs', () => {
      const actions: FeatureMappingAction[] = [
        { __typename: 'FeatureMappingAction', id: 1, status: 'ENABLE' },
        { __typename: 'FeatureMappingAction', id: 999, status: 'DISABLE' },
        { __typename: 'FeatureMappingAction', id: 0, status: 'HIDDEN' },
      ]

      expect(actions[0].id).toBe(1)
      expect(actions[1].id).toBe(999)
      expect(actions[2].id).toBe(0)
    })
  })

  describe('FeatureMappingField Interface', () => {
    it('should define a valid FeatureMappingField', () => {
      const field: FeatureMappingField = {
        __typename: 'FeatureMappingField',
        fieldName: 'originInput',
        uiId: 'ui-field-origin',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
      }

      expect(field.__typename).toBe('FeatureMappingField')
      expect(field.fieldName).toBe('originInput')
      expect(field.uiId).toBe('ui-field-origin')
      expect(field.action.status).toBe('ENABLE')
    })

    it('should allow optional fieldConfig', () => {
      const fieldWithConfig: FeatureMappingField = {
        __typename: 'FeatureMappingField',
        fieldName: 'configField',
        uiId: 'ui-field-config',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
        fieldConfig: {
          maxLength: 100,
          required: true,
          validation: 'email',
        },
      }

      expect(fieldWithConfig.fieldConfig).toBeDefined()
      expect(fieldWithConfig.fieldConfig?.maxLength).toBe(100)
      expect(fieldWithConfig.fieldConfig?.required).toBe(true)
    })

    it('should handle various field names and UI IDs', () => {
      const fields: FeatureMappingField[] = [
        {
          __typename: 'FeatureMappingField',
          fieldName: 'firstName',
          uiId: 'ui-first-name',
          action: { __typename: 'FeatureMappingAction', id: 1, status: 'ENABLE' },
        },
        {
          __typename: 'FeatureMappingField',
          fieldName: 'lastName',
          uiId: 'ui-last-name',
          action: { __typename: 'FeatureMappingAction', id: 2, status: 'ENABLE' },
        },
        {
          __typename: 'FeatureMappingField',
          fieldName: 'email',
          uiId: 'ui-email',
          action: { __typename: 'FeatureMappingAction', id: 3, status: 'READ_ONLY' },
        },
      ]

      expect(fields).toHaveLength(3)
      expect(fields[0].fieldName).toBe('firstName')
      expect(fields[2].action.status).toBe('READ_ONLY')
    })
  })

  describe('FeatureMappingComponent Interface', () => {
    it('should define a valid FeatureMappingComponent', () => {
      const component: FeatureMappingComponent = {
        __typename: 'FeatureMappingComponent',
        componentName: 'SearchForm',
        uiId: 'ui-search-form',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
      }

      expect(component.__typename).toBe('FeatureMappingComponent')
      expect(component.componentName).toBe('SearchForm')
      expect(component.uiId).toBe('ui-search-form')
      expect(component.action.status).toBe('ENABLE')
    })

    it('should support fields as Record', () => {
      const component: FeatureMappingComponent = {
        __typename: 'FeatureMappingComponent',
        componentName: 'UserForm',
        uiId: 'ui-user-form',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
        fields: {
          firstName: {
            __typename: 'FeatureMappingField',
            fieldName: 'firstName',
            uiId: 'ui-first-name',
            action: { __typename: 'FeatureMappingAction', id: 1, status: 'ENABLE' },
          },
          lastName: {
            __typename: 'FeatureMappingField',
            fieldName: 'lastName',
            uiId: 'ui-last-name',
            action: { __typename: 'FeatureMappingAction', id: 2, status: 'ENABLE' },
          },
        },
      }

      expect(component.fields).toBeDefined()
      expect(Object.keys(component.fields!)).toHaveLength(2)
      expect(component.fields!.firstName.fieldName).toBe('firstName')
    })

    it('should support fields as Array (fieldList)', () => {
      const component: FeatureMappingComponent = {
        __typename: 'FeatureMappingComponent',
        componentName: 'UserForm',
        uiId: 'ui-user-form',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
        fieldList: [
          {
            __typename: 'FeatureMappingField',
            fieldName: 'email',
            uiId: 'ui-email',
            action: { __typename: 'FeatureMappingAction', id: 3, status: 'ENABLE' },
          },
          {
            __typename: 'FeatureMappingField',
            fieldName: 'phone',
            uiId: 'ui-phone',
            action: { __typename: 'FeatureMappingAction', id: 4, status: 'DISABLE' },
          },
        ],
      }

      expect(component.fieldList).toBeDefined()
      expect(component.fieldList).toHaveLength(2)
      expect(component.fieldList![0].fieldName).toBe('email')
    })
  })

  describe('FeatureMappingFeature Interface', () => {
    it('should define a valid FeatureMappingFeature', () => {
      const feature: FeatureMappingFeature = {
        __typename: 'FeatureMappingFeature',
        featureName: 'FlightSearch',
        uiId: 'ui-flight-search',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
      }

      expect(feature.__typename).toBe('FeatureMappingFeature')
      expect(feature.featureName).toBe('FlightSearch')
      expect(feature.uiId).toBe('ui-flight-search')
      expect(feature.action.status).toBe('ENABLE')
    })

    it('should support components as Record', () => {
      const feature: FeatureMappingFeature = {
        __typename: 'FeatureMappingFeature',
        featureName: 'FlightSearch',
        uiId: 'ui-flight-search',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
        components: {
          searchForm: {
            __typename: 'FeatureMappingComponent',
            componentName: 'SearchForm',
            uiId: 'ui-search-form',
            action: { __typename: 'FeatureMappingAction', id: 2, status: 'ENABLE' },
          },
          resultsList: {
            __typename: 'FeatureMappingComponent',
            componentName: 'ResultsList',
            uiId: 'ui-results-list',
            action: { __typename: 'FeatureMappingAction', id: 3, status: 'ENABLE' },
          },
        },
      }

      expect(feature.components).toBeDefined()
      expect(Object.keys(feature.components!)).toHaveLength(2)
      expect(feature.components!.searchForm.componentName).toBe('SearchForm')
    })

    it('should support components as Array (componentList)', () => {
      const feature: FeatureMappingFeature = {
        __typename: 'FeatureMappingFeature',
        featureName: 'FlightSearch',
        uiId: 'ui-flight-search',
        action: {
          __typename: 'FeatureMappingAction',
          id: 1,
          status: 'ENABLE',
        },
        componentList: [
          {
            __typename: 'FeatureMappingComponent',
            componentName: 'SearchForm',
            uiId: 'ui-search-form',
            action: { __typename: 'FeatureMappingAction', id: 2, status: 'ENABLE' },
          },
          {
            __typename: 'FeatureMappingComponent',
            componentName: 'ResultsList',
            uiId: 'ui-results-list',
            action: { __typename: 'FeatureMappingAction', id: 3, status: 'DISABLE' },
          },
        ],
      }

      expect(feature.componentList).toBeDefined()
      expect(feature.componentList).toHaveLength(2)
      expect(feature.componentList![1].componentName).toBe('ResultsList')
    })
  })

  describe('FeatureMappingData Interface', () => {
    it('should define a valid FeatureMappingData', () => {
      const data: FeatureMappingData = {
        __typename: 'FeatureMappingData',
        role: 'admin',
      }

      expect(data.__typename).toBe('FeatureMappingData')
      expect(data.role).toBe('admin')
    })

    it('should support features as Record', () => {
      const data: FeatureMappingData = {
        __typename: 'FeatureMappingData',
        role: 'admin',
        features: {
          flightSearch: {
            __typename: 'FeatureMappingFeature',
            featureName: 'FlightSearch',
            uiId: 'ui-flight-search',
            action: { __typename: 'FeatureMappingAction', id: 1, status: 'ENABLE' },
          },
          booking: {
            __typename: 'FeatureMappingFeature',
            featureName: 'Booking',
            uiId: 'ui-booking',
            action: { __typename: 'FeatureMappingAction', id: 2, status: 'DISABLE' },
          },
        },
      }

      expect(data.features).toBeDefined()
      expect(Object.keys(data.features!)).toHaveLength(2)
    })

    it('should support features as Array (featureList)', () => {
      const data: FeatureMappingData = {
        __typename: 'FeatureMappingData',
        featureList: [
          {
            __typename: 'FeatureMappingFeature',
            featureName: 'FlightSearch',
            uiId: 'ui-flight-search',
            action: { __typename: 'FeatureMappingAction', id: 1, status: 'ENABLE' },
          },
          {
            __typename: 'FeatureMappingFeature',
            featureName: 'Booking',
            uiId: 'ui-booking',
            action: { __typename: 'FeatureMappingAction', id: 2, status: 'DISABLE' },
          },
        ],
      }

      expect(data.featureList).toBeDefined()
      expect(data.featureList).toHaveLength(2)
    })

    it('should allow optional role field', () => {
      const withRole: FeatureMappingData = {
        __typename: 'FeatureMappingData',
        role: 'manager',
      }

      const withoutRole: FeatureMappingData = {
        __typename: 'FeatureMappingData',
      }

      expect(withRole.role).toBe('manager')
      expect(withoutRole.role).toBeUndefined()
    })
  })

  describe('FeatureTreeItem Interface', () => {
    it('should define a valid FeatureTreeItem', () => {
      const item: FeatureTreeItem = {
        id: 'feature-1',
        name: 'Flight Search',
        path: '/flight-search',
        status: 'ENABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-feature-1',
      }

      expect(item.id).toBe('feature-1')
      expect(item.name).toBe('Flight Search')
      expect(item.path).toBe('/flight-search')
      expect(item.status).toBe('ENABLE')
      expect(item.type).toBe('feature')
      expect(item.children).toHaveLength(0)
      expect(item.depth).toBe(0)
      expect(item.uiId).toBe('ui-feature-1')
    })

    it('should support all status types', () => {
      const statuses: Array<'ENABLE' | 'DISABLE' | 'READ_ONLY' | 'HIDDEN'> = [
        'ENABLE',
        'DISABLE',
        'READ_ONLY',
        'HIDDEN',
      ]

      statuses.forEach((status) => {
        const item: FeatureTreeItem = {
          id: `feature-${status}`,
          name: `Feature ${status}`,
          path: `/feature-${status}`,
          status,
          type: 'feature',
          children: [],
          depth: 0,
          uiId: `ui-${status}`,
        }

        expect(item.status).toBe(status)
      })
    })

    it('should support all item types', () => {
      const types: Array<'feature' | 'component' | 'subComponent' | 'field'> = [
        'feature',
        'component',
        'subComponent',
        'field',
      ]

      types.forEach((type, index) => {
        const item: FeatureTreeItem = {
          id: `item-${type}`,
          name: `Item ${type}`,
          path: `/item-${type}`,
          status: 'ENABLE',
          type,
          children: [],
          depth: index,
          uiId: `ui-${type}`,
        }

        expect(item.type).toBe(type)
        expect(item.depth).toBe(index)
      })
    })

    it('should support nested children', () => {
      const item: FeatureTreeItem = {
        id: 'parent',
        name: 'Parent Feature',
        path: '/parent',
        status: 'ENABLE',
        type: 'feature',
        depth: 0,
        uiId: 'ui-parent',
        children: [
          {
            id: 'child-1',
            name: 'Child Component 1',
            path: '/parent/child-1',
            status: 'ENABLE',
            type: 'component',
            depth: 1,
            uiId: 'ui-child-1',
            children: [
              {
                id: 'grandchild-1',
                name: 'Grandchild Field 1',
                path: '/parent/child-1/grandchild-1',
                status: 'ENABLE',
                type: 'field',
                depth: 2,
                uiId: 'ui-grandchild-1',
                children: [],
              },
            ],
          },
          {
            id: 'child-2',
            name: 'Child Component 2',
            path: '/parent/child-2',
            status: 'DISABLE',
            type: 'component',
            depth: 1,
            uiId: 'ui-child-2',
            children: [],
          },
        ],
      }

      expect(item.children).toHaveLength(2)
      expect(item.children[0].children).toHaveLength(1)
      expect(item.children[0].children[0].type).toBe('field')
    })

    it('should allow optional originalAction field', () => {
      const itemWithOriginalAction: FeatureTreeItem = {
        id: 'feature-1',
        name: 'Feature',
        path: '/feature',
        status: 'ENABLE',
        originalAction: 'required',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-feature',
      }

      const itemWithoutOriginalAction: FeatureTreeItem = {
        id: 'feature-2',
        name: 'Feature 2',
        path: '/feature-2',
        status: 'DISABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-feature-2',
      }

      expect(itemWithOriginalAction.originalAction).toBe('required')
      expect(itemWithoutOriginalAction.originalAction).toBeUndefined()
    })

    it('should allow optional config field', () => {
      const itemWithConfig: FeatureTreeItem = {
        id: 'feature-config',
        name: 'Configurable Feature',
        path: '/config-feature',
        status: 'ENABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-config',
        config: {
          maxResults: 100,
          enableCaching: true,
          timeout: 5000,
        },
      }

      expect(itemWithConfig.config).toBeDefined()
      expect(itemWithConfig.config?.maxResults).toBe(100)
      expect(itemWithConfig.config?.enableCaching).toBe(true)
    })

    it('should allow optional description field', () => {
      const itemWithDescription: FeatureTreeItem = {
        id: 'feature-desc',
        name: 'Feature',
        path: '/feature',
        status: 'ENABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-feature',
        description: 'This feature enables flight search functionality',
      }

      expect(itemWithDescription.description).toBe(
        'This feature enables flight search functionality'
      )
    })
  })

  describe('FeatureItemProps Interface', () => {
    it('should define valid FeatureItemProps', () => {
      const mockItem: FeatureTreeItem = {
        id: 'item-1',
        name: 'Test Item',
        path: '/test',
        status: 'ENABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-test',
      }

      const mockOnStatusChange = jest.fn()
      const mockOnExpandToggle = jest.fn()
      const mockExpandedItems = new Set<string>(['item-1'])

      const props: FeatureItemProps = {
        item: mockItem,
        onStatusChange: mockOnStatusChange,
        expandedItems: mockExpandedItems,
        onExpandToggle: mockOnExpandToggle,
      }

      expect(props.item).toBe(mockItem)
      expect(props.onStatusChange).toBe(mockOnStatusChange)
      expect(props.expandedItems).toBe(mockExpandedItems)
      expect(props.onExpandToggle).toBe(mockOnExpandToggle)
    })

    it('should support optional readonly and role fields', () => {
      const mockItem: FeatureTreeItem = {
        id: 'item-1',
        name: 'Test',
        path: '/test',
        status: 'ENABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-test',
      }

      const propsWithOptional: FeatureItemProps = {
        item: mockItem,
        onStatusChange: jest.fn(),
        expandedItems: new Set(),
        onExpandToggle: jest.fn(),
        readonly: true,
        role: 'admin',
      }

      expect(propsWithOptional.readonly).toBe(true)
      expect(propsWithOptional.role).toBe('admin')
    })
  })

  describe('FeatureGroupProps Interface', () => {
    it('should define valid FeatureGroupProps', () => {
      const mockFeature: FeatureTreeItem = {
        id: 'group-1',
        name: 'Feature Group',
        path: '/group',
        status: 'ENABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-group',
      }

      const props: FeatureGroupProps = {
        feature: mockFeature,
        onStatusChange: jest.fn(),
        expandedItems: new Set(),
        onExpandToggle: jest.fn(),
      }

      expect(props.feature).toBe(mockFeature)
      expect(typeof props.onStatusChange).toBe('function')
    })

    it('should support optional fields', () => {
      const mockFeature: FeatureTreeItem = {
        id: 'group-1',
        name: 'Feature Group',
        path: '/group',
        status: 'ENABLE',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: 'ui-group',
      }

      const propsWithOptional: FeatureGroupProps = {
        feature: mockFeature,
        onStatusChange: jest.fn(),
        expandedItems: new Set(['group-1']),
        onExpandToggle: jest.fn(),
        readonly: false,
        role: 'manager',
      }

      expect(propsWithOptional.readonly).toBe(false)
      expect(propsWithOptional.role).toBe('manager')
    })
  })

  describe('FeatureMappingState Interface', () => {
    it('should define a valid FeatureMappingState', () => {
      const state: FeatureMappingState = {
        defaultMapping: null,
        roleMapping: null,
        allRoleMappings: [],
        loading: false,
        error: null,
        treeData: [],
        expandedItems: new Set(),
      }

      expect(state.defaultMapping).toBeNull()
      expect(state.roleMapping).toBeNull()
      expect(state.allRoleMappings).toHaveLength(0)
      expect(state.loading).toBe(false)
      expect(state.error).toBeNull()
      expect(state.treeData).toHaveLength(0)
      expect(state.expandedItems.size).toBe(0)
    })

    it('should support optional fields', () => {
      const state: FeatureMappingState = {
        defaultMapping: null,
        roleMapping: null,
        allRoleMappings: [],
        currentRole: 'admin',
        loading: true,
        error: 'Failed to load',
        treeData: [],
        expandedItems: new Set(['item-1']),
        selectedItem: {
          id: 'selected',
          name: 'Selected',
          path: '/selected',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-selected',
        },
      }

      expect(state.currentRole).toBe('admin')
      expect(state.loading).toBe(true)
      expect(state.error).toBe('Failed to load')
      expect(state.selectedItem).toBeDefined()
    })
  })

  describe('FeatureMappingActions Interface', () => {
    it('should define valid action functions', () => {
      const actions: FeatureMappingActions = {
        fetchDefaultMapping: jest.fn(),
        fetchRoleMapping: jest.fn(),
        fetchAllRoleMappings: jest.fn(),
        updateFeatureStatus: jest.fn(),
        updateComponentStatus: jest.fn(),
        updateFieldStatus: jest.fn(),
        setExpandedItems: jest.fn(),
        setSelectedItem: jest.fn(),
        resetState: jest.fn(),
      }

      expect(typeof actions.fetchDefaultMapping).toBe('function')
      expect(typeof actions.fetchRoleMapping).toBe('function')
      expect(typeof actions.updateFeatureStatus).toBe('function')
      expect(typeof actions.setExpandedItems).toBe('function')
      expect(typeof actions.resetState).toBe('function')
    })

    it('should support async action functions', async () => {
      const mockFetchDefault = jest.fn().mockResolvedValue(undefined)
      const mockFetchRole = jest.fn().mockResolvedValue(undefined)

      const actions: FeatureMappingActions = {
        fetchDefaultMapping: mockFetchDefault,
        fetchRoleMapping: mockFetchRole,
        fetchAllRoleMappings: jest.fn(),
        updateFeatureStatus: jest.fn(),
        updateComponentStatus: jest.fn(),
        updateFieldStatus: jest.fn(),
        setExpandedItems: jest.fn(),
        setSelectedItem: jest.fn(),
        resetState: jest.fn(),
      }

      await actions.fetchDefaultMapping()
      await actions.fetchRoleMapping('admin')

      expect(mockFetchDefault).toHaveBeenCalled()
      expect(mockFetchRole).toHaveBeenCalledWith('admin')
    })
  })

  describe('FeatureMappingStore Interface', () => {
    it('should combine state and actions', () => {
      const store: FeatureMappingStore = {
        // State
        defaultMapping: null,
        roleMapping: null,
        allRoleMappings: [],
        loading: false,
        error: null,
        treeData: [],
        expandedItems: new Set(),
        // Actions
        fetchDefaultMapping: jest.fn(),
        fetchRoleMapping: jest.fn(),
        fetchAllRoleMappings: jest.fn(),
        updateFeatureStatus: jest.fn(),
        updateComponentStatus: jest.fn(),
        updateFieldStatus: jest.fn(),
        setExpandedItems: jest.fn(),
        setSelectedItem: jest.fn(),
        resetState: jest.fn(),
      }

      expect(store.loading).toBe(false)
      expect(typeof store.fetchDefaultMapping).toBe('function')
    })
  })

  describe('Complex nested structures', () => {
    it('should handle deeply nested feature hierarchy', () => {
      const data: FeatureMappingData = {
        __typename: 'FeatureMappingData',
        role: 'admin',
        features: {
          flightSearch: {
            __typename: 'FeatureMappingFeature',
            featureName: 'FlightSearch',
            uiId: 'ui-flight-search',
            action: { __typename: 'FeatureMappingAction', id: 1, status: 'ENABLE' },
            components: {
              searchForm: {
                __typename: 'FeatureMappingComponent',
                componentName: 'SearchForm',
                uiId: 'ui-search-form',
                action: { __typename: 'FeatureMappingAction', id: 2, status: 'ENABLE' },
                fields: {
                  origin: {
                    __typename: 'FeatureMappingField',
                    fieldName: 'origin',
                    uiId: 'ui-origin',
                    action: { __typename: 'FeatureMappingAction', id: 3, status: 'ENABLE' },
                    fieldConfig: {
                      required: true,
                      autocomplete: true,
                    },
                  },
                  destination: {
                    __typename: 'FeatureMappingField',
                    fieldName: 'destination',
                    uiId: 'ui-destination',
                    action: { __typename: 'FeatureMappingAction', id: 4, status: 'ENABLE' },
                    fieldConfig: {
                      required: true,
                      autocomplete: true,
                    },
                  },
                },
              },
            },
          },
        },
      }

      expect(data.features?.flightSearch).toBeDefined()
      expect(data.features?.flightSearch.components?.searchForm).toBeDefined()
      expect(data.features?.flightSearch.components?.searchForm.fields?.origin).toBeDefined()
      expect(
        data.features?.flightSearch.components?.searchForm.fields?.origin.fieldConfig?.required
      ).toBe(true)
    })
  })
})
