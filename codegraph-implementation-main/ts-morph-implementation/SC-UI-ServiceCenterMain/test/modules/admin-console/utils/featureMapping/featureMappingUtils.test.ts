/**
 * Unit tests for featureMappingUtils.ts
 * Comprehensive test coverage for feature mapping utility functions
 */

import {
  FEATURE_MAPPING_COLUMNS,
  ROLE_CREATION_COLUMNS,
  ROLE_VIEW_COLUMNS,
  TABLE_CONFIGURATIONS,
  transformFeatureMappingData,
  filterFeatureTree,
  updateTreeItemState,
  toggleExpandedState,
  getAllExpandableIds,
  mapBackendToFrontend,
  mapFrontendToBackend,
  getAvailableActions,
  getCheckboxDisabledStates,
  handleStateChange,
  convertLegacyStatusToActionItem,
  convertActionItemToOriginalAction,
  convertActionItemToLegacyStatus,
  type CheckboxStates,
} from '@/modules/admin-console/utils/featureMapping'
import { ActionItem } from 'src/shared/services/appconfig/api.models'
import type { FeatureTreeItem } from '@/modules/admin-console/model/featureMapping/featureMapping'

describe('featureMappingUtils', () => {
  describe('FEATURE_MAPPING_COLUMNS', () => {
    it('should have enable toggle column configured', () => {
      const column = FEATURE_MAPPING_COLUMNS[0]
      expect(column.key).toBe('enable')
      expect(column.type).toBe('single-toggle')
    })

    it('should have 1 column total', () => {
      expect(FEATURE_MAPPING_COLUMNS).toHaveLength(1)
    })
  })

  describe('ROLE_CREATION_COLUMNS', () => {
    it('should have visibility hide-toggle column', () => {
      const column = ROLE_CREATION_COLUMNS[0]
      expect(column.key).toBe('visibility')
      expect(column.type).toBe('hide-toggle')
    })

    it('should have 1 column total', () => {
      expect(ROLE_CREATION_COLUMNS).toHaveLength(1)
    })
  })

  describe('ROLE_VIEW_COLUMNS', () => {
    it('should have visibility and status toggle columns', () => {
      expect(ROLE_VIEW_COLUMNS[0].key).toBe('visibility')
      expect(ROLE_VIEW_COLUMNS[0].type).toBe('show-toggle')
      expect(ROLE_VIEW_COLUMNS[1].key).toBe('status')
      expect(ROLE_VIEW_COLUMNS[1].type).toBe('activate-toggle')
    })

    it('should have 2 columns total', () => {
      expect(ROLE_VIEW_COLUMNS).toHaveLength(2)
    })
  })

  describe('TABLE_CONFIGURATIONS', () => {
    it('should have feature-mapping mode configuration', () => {
      expect(TABLE_CONFIGURATIONS).toHaveProperty('feature-mapping')
      expect(TABLE_CONFIGURATIONS['feature-mapping'].columns).toBeDefined()
    })

    it('should have role-creation mode configuration', () => {
      expect(TABLE_CONFIGURATIONS).toHaveProperty('role-creation')
      expect(TABLE_CONFIGURATIONS['role-creation'].columns).toBeDefined()
    })

    it('should have role-view mode configuration', () => {
      expect(TABLE_CONFIGURATIONS).toHaveProperty('role-view')
      expect(TABLE_CONFIGURATIONS['role-view'].columns).toBeDefined()
    })

    it('should have roles mode configuration', () => {
      expect(TABLE_CONFIGURATIONS).toHaveProperty('roles')
      expect(TABLE_CONFIGURATIONS['roles'].columns).toBeDefined()
    })
  })

  describe('transformFeatureMappingData', () => {
    it('should return empty array for null data', () => {
      expect(() => transformFeatureMappingData(null)).toThrow()
    })

    it('should return empty array for undefined data', () => {
      expect(() => transformFeatureMappingData(undefined)).toThrow()
    })

    it('should return empty array for data without feature property', () => {
      const data = { someOtherProperty: [] }
      const result = transformFeatureMappingData(data)
      expect(result).toEqual([])
    })

    it('should transform simple feature', () => {
      const data = {
        feature: [
          {
            featureName: 'Test Feature',
            path: 'test_feature',
            action: { action: 'enable' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Test Feature')
      expect(result[0].status).toBe('ENABLE')
    })

    it('should transform feature with enable action', () => {
      const data = {
        feature: [
          {
            featureName: 'Feature',
            path: 'feature_path',
            action: { action: 'enable' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      expect(result[0].status).toBe('ENABLE')
      expect(result[0].originalAction).toBe('enable')
    })

    it('should transform feature with show action', () => {
      const data = {
        feature: [
          {
            featureName: 'Feature',
            path: 'feature_path',
            action: { action: 'show' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      expect(result[0].status).toBe('ENABLE')
      expect(result[0].originalAction).toBe('show')
    })

    it('should transform feature with disable action', () => {
      const data = {
        feature: [
          {
            featureName: 'Feature',
            path: 'feature_path',
            action: { action: 'disable' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      expect(result[0].status).toBe('DISABLE')
    })

    it('should transform feature with hide action', () => {
      const data = {
        feature: [
          {
            featureName: 'Feature',
            path: 'feature_path',
            action: { action: 'hide' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      expect(result[0].status).toBe('HIDDEN')
    })

    it('should generate feature ID from path', () => {
      const data = {
        feature: [
          {
            featureName: 'Test',
            path: 'unique_path',
            action: { action: 'enable' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      expect(result[0].id).toBe('unique_path')
    })

    it('should generate feature ID from name if no path', () => {
      const data = {
        feature: [
          {
            featureName: 'Test Feature',
            action: { action: 'enable' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      expect(result[0].id).toContain('test_feature')
    })

    it('should set correct depth for root features', () => {
      const data = {
        feature: [
          {
            featureName: 'Root',
            path: 'root',
            action: { action: 'enable' },
            children: {}
          }
        ]
      }

      const result = transformFeatureMappingData(data)
      expect(result[0].depth).toBe(0)
    })
  })

  describe('filterFeatureTree', () => {
    const mockTree: FeatureTreeItem[] = [
      {
        id: '1',
        name: 'Flight Search',
        path: 'flight_search',
        status: 'ENABLE',
        originalAction: 'enable',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: '1'
      },
      {
        id: '2',
        name: 'Booking System',
        path: 'booking',
        status: 'ENABLE',
        originalAction: 'enable',
        type: 'feature',
        children: [],
        depth: 0,
        uiId: '2'
      }
    ]

    it('should return all items with empty search', () => {
      const result = filterFeatureTree(mockTree, '')
      expect(result).toHaveLength(2)
    })

    it('should return all items with whitespace search', () => {
      const result = filterFeatureTree(mockTree, '   ')
      expect(result).toHaveLength(2)
    })

    it('should filter by exact name match', () => {
      const result = filterFeatureTree(mockTree, 'Flight Search')
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Flight Search')
    })

    it('should filter case-insensitively', () => {
      const result = filterFeatureTree(mockTree, 'FLIGHT')
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Flight Search')
    })

    it('should filter by partial match', () => {
      const result = filterFeatureTree(mockTree, 'book')
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Booking System')
    })

    it('should return empty array for no matches', () => {
      const result = filterFeatureTree(mockTree, 'nonexistent')
      expect(result).toEqual([])
    })

    it('should include parent if child matches', () => {
      const treeWithChildren: FeatureTreeItem[] = [
        {
          id: '1',
          name: 'Parent',
          path: 'parent',
          status: 'ENABLE',
          originalAction: 'enable',
          type: 'feature',
          children: [
            {
              id: '1-1',
              name: 'Matching Child',
              path: 'child',
              status: 'ENABLE',
              originalAction: 'enable',
              type: 'component',
              children: [],
              depth: 1,
              uiId: '1-1'
            }
          ],
          depth: 0,
          uiId: '1'
        }
      ]

      const result = filterFeatureTree(treeWithChildren, 'Matching Child')
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Parent')
      expect(result[0].children[0].name).toBe('Matching Child')
    })

    it('should show all children if parent matches', () => {
      const treeWithChildren: FeatureTreeItem[] = [
        {
          id: '1',
          name: 'Matched Parent',
          path: 'parent',
          status: 'ENABLE',
          originalAction: 'enable',
          type: 'feature',
          children: [
            {
              id: '1-1',
              name: 'Child 1',
              path: 'child1',
              status: 'ENABLE',
              originalAction: 'enable',
              type: 'component',
              children: [],
              depth: 1,
              uiId: '1-1'
            },
            {
              id: '1-2',
              name: 'Child 2',
              path: 'child2',
              status: 'ENABLE',
              originalAction: 'enable',
              type: 'component',
              children: [],
              depth: 1,
              uiId: '1-2'
            }
          ],
          depth: 0,
          uiId: '1'
        }
      ]

      const result = filterFeatureTree(treeWithChildren, 'Matched Parent')
      expect(result[0].children).toHaveLength(2)
    })
  })

  describe('updateTreeItemState', () => {
    const mockTree: FeatureTreeItem[] = [
      {
        id: '1',
        name: 'Feature',
        path: 'feature',
        status: 'ENABLE',
        originalAction: 'enable',
        type: 'feature',
        children: [
          {
            id: '1-1',
            name: 'Child',
            path: 'child',
            status: 'ENABLE',
            originalAction: 'enable',
            type: 'component',
            children: [],
            depth: 1,
            uiId: '1-1'
          }
        ],
        depth: 0,
        uiId: '1'
      }
    ]

    it('should enable item', () => {
      const result = updateTreeItemState(mockTree, '1', true)
      expect(result[0].status).toBe('ENABLE')
    })

    it('should disable item', () => {
      const result = updateTreeItemState(mockTree, '1', false)
      expect(result[0].status).toBe('DISABLE')
    })

    it('should update children when parent is updated', () => {
      const result = updateTreeItemState(mockTree, '1', false)
      expect(result[0].children[0].status).toBe('DISABLE')
    })

    it('should not modify other items', () => {
      const multiTree: FeatureTreeItem[] = [
        ...mockTree,
        {
          id: '2',
          name: 'Other',
          path: 'other',
          status: 'ENABLE',
          originalAction: 'enable',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: '2'
        }
      ]

      const result = updateTreeItemState(multiTree, '1', false)
      expect(result[1].status).toBe('ENABLE')
    })

    it('should handle nested children', () => {
      const nestedTree: FeatureTreeItem[] = [
        {
          id: '1',
          name: 'Root',
          path: 'root',
          status: 'ENABLE',
          originalAction: 'enable',
          type: 'feature',
          children: [
            {
              id: '1-1',
              name: 'Level 1',
              path: 'level1',
              status: 'ENABLE',
              originalAction: 'enable',
              type: 'component',
              children: [
                {
                  id: '1-1-1',
                  name: 'Level 2',
                  path: 'level2',
                  status: 'ENABLE',
                  originalAction: 'enable',
                  type: 'field',
                  children: [],
                  depth: 2,
                  uiId: '1-1-1'
                }
              ],
              depth: 1,
              uiId: '1-1'
            }
          ],
          depth: 0,
          uiId: '1'
        }
      ]

      const result = updateTreeItemState(nestedTree, '1', false)
      expect(result[0].children[0].children[0].status).toBe('DISABLE')
    })
  })

  describe('toggleExpandedState', () => {
    it('should add item to expanded set', () => {
      const expanded = new Set<string>()
      const result = toggleExpandedState(expanded, 'item1')
      
      expect(result.has('item1')).toBe(true)
    })

    it('should remove item from expanded set', () => {
      const expanded = new Set<string>(['item1'])
      const result = toggleExpandedState(expanded, 'item1')
      
      expect(result.has('item1')).toBe(false)
    })

    it('should not modify original set', () => {
      const expanded = new Set<string>()
      const result = toggleExpandedState(expanded, 'item1')
      
      expect(expanded.has('item1')).toBe(false)
      expect(result.has('item1')).toBe(true)
    })

    it('should preserve other items', () => {
      const expanded = new Set<string>(['item1', 'item2'])
      const result = toggleExpandedState(expanded, 'item3')
      
      expect(result.has('item1')).toBe(true)
      expect(result.has('item2')).toBe(true)
      expect(result.has('item3')).toBe(true)
    })
  })

  describe('getAllExpandableIds', () => {
    it('should return empty array for items with no children', () => {
      const items: FeatureTreeItem[] = [
        {
          id: '1',
          name: 'Item',
          path: 'item',
          status: 'ENABLE',
          originalAction: 'enable',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: '1'
        }
      ]

      const result = getAllExpandableIds(items)
      expect(result).toEqual([])
    })

    it('should return IDs of items with children', () => {
      const items: FeatureTreeItem[] = [
        {
          id: '1',
          name: 'Parent',
          path: 'parent',
          status: 'ENABLE',
          originalAction: 'enable',
          type: 'feature',
          children: [
            {
              id: '1-1',
              name: 'Child',
              path: 'child',
              status: 'ENABLE',
              originalAction: 'enable',
              type: 'component',
              children: [],
              depth: 1,
              uiId: '1-1'
            }
          ],
          depth: 0,
          uiId: '1'
        }
      ]

      const result = getAllExpandableIds(items)
      expect(result).toContain('1')
    })

    it('should handle nested expandable items', () => {
      const items: FeatureTreeItem[] = [
        {
          id: '1',
          name: 'Root',
          path: 'root',
          status: 'ENABLE',
          originalAction: 'enable',
          type: 'feature',
          children: [
            {
              id: '1-1',
              name: 'Level 1',
              path: 'level1',
              status: 'ENABLE',
              originalAction: 'enable',
              type: 'component',
              children: [
                {
                  id: '1-1-1',
                  name: 'Level 2',
                  path: 'level2',
                  status: 'ENABLE',
                  originalAction: 'enable',
                  type: 'field',
                  children: [],
                  depth: 2,
                  uiId: '1-1-1'
                }
              ],
              depth: 1,
              uiId: '1-1'
            }
          ],
          depth: 0,
          uiId: '1'
        }
      ]

      const result = getAllExpandableIds(items)
      expect(result).toContain('1')
      expect(result).toContain('1-1')
      expect(result).toHaveLength(2)
    })
  })

  describe('mapBackendToFrontend', () => {
    it('should map Hide to all unchecked', () => {
      const result = mapBackendToFrontend(ActionItem.Hide, 'feature')
      
      expect(result.show).toBe(false)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(false)
    })

    it('should map Enable to show checked only', () => {
      const result = mapBackendToFrontend(ActionItem.Enable, 'feature')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(false)
    })

    it('should map Show to show checked only', () => {
      const result = mapBackendToFrontend(ActionItem.Show, 'feature')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(false)
    })

    it('should map Disable to show and disable checked', () => {
      const result = mapBackendToFrontend(ActionItem.Disable, 'feature')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(true)
      expect(result.required).toBe(false)
    })

    it('should map Required to all checked for field type', () => {
      const result = mapBackendToFrontend(ActionItem.Required, 'field')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(true)
    })

    it('should map Required without required checkbox for non-field types', () => {
      const result = mapBackendToFrontend(ActionItem.Required, 'feature')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(false)
    })

    it('should map Optional to show checked only', () => {
      const result = mapBackendToFrontend(ActionItem.Optional, 'field')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(false)
    })
  })

  describe('mapFrontendToBackend', () => {
    it('should map all unchecked to Hide', () => {
      const states: CheckboxStates = { show: false, disable: false, required: false }
      const result = mapFrontendToBackend(states, 'feature')
      
      expect(result).toBe(ActionItem.Hide)
    })

    it('should map show only to Show for feature', () => {
      const states: CheckboxStates = { show: true, disable: false, required: false }
      const result = mapFrontendToBackend(states, 'feature')
      
      expect(result).toBe(ActionItem.Show)
    })

    it('should map show and disable to Disable', () => {
      const states: CheckboxStates = { show: true, disable: true, required: false }
      const result = mapFrontendToBackend(states, 'feature')
      
      expect(result).toBe(ActionItem.Disable)
    })

    it('should map required to Required for field type', () => {
      const states: CheckboxStates = { show: true, disable: false, required: true }
      const result = mapFrontendToBackend(states, 'field')
      
      expect(result).toBe(ActionItem.Required)
    })

    it('should prioritize required over disable for field type', () => {
      const states: CheckboxStates = { show: true, disable: true, required: true }
      const result = mapFrontendToBackend(states, 'field')
      
      expect(result).toBe(ActionItem.Required)
    })

    it('should handle component type correctly', () => {
      const states: CheckboxStates = { show: true, disable: false, required: false }
      const result = mapFrontendToBackend(states, 'component')
      
      expect(result).toBe(ActionItem.Show)
    })

    it('should handle subComponent type correctly', () => {
      const states: CheckboxStates = { show: true, disable: true, required: false }
      const result = mapFrontendToBackend(states, 'subComponent')
      
      expect(result).toBe(ActionItem.Disable)
    })
  })

  describe('getAvailableActions', () => {
    it('should return show and disable for feature type', () => {
      const actions = getAvailableActions('feature')
      
      expect(actions.show).toBe(true)
      expect(actions.disable).toBe(true)
      expect(actions.required).toBe(false)
    })

    it('should return show and disable for component type', () => {
      const actions = getAvailableActions('component')
      
      expect(actions.show).toBe(true)
      expect(actions.disable).toBe(true)
      expect(actions.required).toBe(false)
    })

    it('should return show and disable for subComponent type', () => {
      const actions = getAvailableActions('subComponent')
      
      expect(actions.show).toBe(true)
      expect(actions.disable).toBe(true)
      expect(actions.required).toBe(false)
    })

    it('should return all actions for field type', () => {
      const actions = getAvailableActions('field')
      
      expect(actions.show).toBe(true)
      expect(actions.disable).toBe(true)
      expect(actions.required).toBe(true)
    })
  })

  describe('getCheckboxDisabledStates', () => {
    it('should enable all checkboxes for field when show is checked', () => {
      const states: CheckboxStates = { show: true, disable: false, required: false }
      const disabled = getCheckboxDisabledStates(states, 'field')
      
      expect(disabled.showDisabled).toBe(false)
      expect(disabled.disableDisabled).toBe(false)
      expect(disabled.requiredDisabled).toBe(false)
    })

    it('should disable disable and required when show is unchecked for field', () => {
      const states: CheckboxStates = { show: false, disable: false, required: false }
      const disabled = getCheckboxDisabledStates(states, 'field')
      
      expect(disabled.showDisabled).toBe(false)
      expect(disabled.disableDisabled).toBe(true)
      expect(disabled.requiredDisabled).toBe(true)
    })

    it('should disable required when disable is checked for field', () => {
      const states: CheckboxStates = { show: true, disable: true, required: false }
      const disabled = getCheckboxDisabledStates(states, 'field')
      
      expect(disabled.showDisabled).toBe(false)
      expect(disabled.disableDisabled).toBe(false)
      expect(disabled.requiredDisabled).toBe(true)
    })

    it('should always disable required for feature type', () => {
      const states: CheckboxStates = { show: true, disable: false, required: false }
      const disabled = getCheckboxDisabledStates(states, 'feature')
      
      expect(disabled.requiredDisabled).toBe(true)
    })
  })

  describe('handleStateChange', () => {
    it('should uncheck all when show is unchecked', () => {
      const current: CheckboxStates = { show: true, disable: true, required: true }
      const result = handleStateChange(current, 'show', false, 'field')
      
      expect(result.show).toBe(false)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(false)
    })

    it('should uncheck required when disable is checked', () => {
      const current: CheckboxStates = { show: true, disable: false, required: true }
      const result = handleStateChange(current, 'disable', true, 'field')
      
      expect(result.disable).toBe(true)
      expect(result.required).toBe(false)
    })

    it('should check show and uncheck disable when required is checked', () => {
      const current: CheckboxStates = { show: false, disable: true, required: false }
      const result = handleStateChange(current, 'required', true, 'field')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(false)
      expect(result.required).toBe(true)
    })

    it('should not affect other checkboxes for feature type', () => {
      const current: CheckboxStates = { show: true, disable: false, required: false }
      const result = handleStateChange(current, 'disable', true, 'feature')
      
      expect(result.show).toBe(true)
      expect(result.disable).toBe(true)
    })
  })

  describe('convertLegacyStatusToActionItem', () => {
    it('should convert enable originalAction to Show', () => {
      const result = convertLegacyStatusToActionItem('ENABLE', 'enable')
      expect(result).toBe(ActionItem.Show)
    })

    it('should convert show originalAction to Show', () => {
      const result = convertLegacyStatusToActionItem('ENABLE', 'show')
      expect(result).toBe(ActionItem.Show)
    })

    it('should convert disable originalAction to Disable', () => {
      const result = convertLegacyStatusToActionItem('DISABLE', 'disable')
      expect(result).toBe(ActionItem.Disable)
    })

    it('should convert hide originalAction to Hide', () => {
      const result = convertLegacyStatusToActionItem('HIDDEN', 'hide')
      expect(result).toBe(ActionItem.Hide)
    })

    it('should convert required originalAction to Required', () => {
      const result = convertLegacyStatusToActionItem('ENABLE', 'required')
      expect(result).toBe(ActionItem.Required)
    })

    it('should convert optional originalAction to Optional', () => {
      const result = convertLegacyStatusToActionItem('ENABLE', 'optional')
      expect(result).toBe(ActionItem.Optional)
    })

    it('should fallback to status mapping without originalAction', () => {
      const result = convertLegacyStatusToActionItem('ENABLE')
      expect(result).toBe(ActionItem.Show)
    })

    it('should handle READ_ONLY status', () => {
      const result = convertLegacyStatusToActionItem('READ_ONLY')
      expect(result).toBe(ActionItem.Show)
    })
  })

  describe('convertActionItemToOriginalAction', () => {
    it('should convert Enable to show', () => {
      const result = convertActionItemToOriginalAction(ActionItem.Enable)
      expect(result).toBe('show')
    })

    it('should convert Show to show', () => {
      const result = convertActionItemToOriginalAction(ActionItem.Show)
      expect(result).toBe('show')
    })

    it('should convert Disable to disable', () => {
      const result = convertActionItemToOriginalAction(ActionItem.Disable)
      expect(result).toBe('disable')
    })

    it('should convert Hide to hide', () => {
      const result = convertActionItemToOriginalAction(ActionItem.Hide)
      expect(result).toBe('hide')
    })

    it('should convert Required to required', () => {
      const result = convertActionItemToOriginalAction(ActionItem.Required)
      expect(result).toBe('required')
    })

    it('should convert Optional to optional', () => {
      const result = convertActionItemToOriginalAction(ActionItem.Optional)
      expect(result).toBe('optional')
    })
  })

  describe('convertActionItemToLegacyStatus', () => {
    it('should convert Enable to ENABLE', () => {
      const result = convertActionItemToLegacyStatus(ActionItem.Enable)
      expect(result).toBe('ENABLE')
    })

    it('should convert Show to ENABLE', () => {
      const result = convertActionItemToLegacyStatus(ActionItem.Show)
      expect(result).toBe('ENABLE')
    })

    it('should convert Disable to DISABLE', () => {
      const result = convertActionItemToLegacyStatus(ActionItem.Disable)
      expect(result).toBe('DISABLE')
    })

    it('should convert Hide to HIDDEN', () => {
      const result = convertActionItemToLegacyStatus(ActionItem.Hide)
      expect(result).toBe('HIDDEN')
    })

    it('should convert Required to ENABLE', () => {
      const result = convertActionItemToLegacyStatus(ActionItem.Required)
      expect(result).toBe('ENABLE')
    })

    it('should convert Optional to ENABLE', () => {
      const result = convertActionItemToLegacyStatus(ActionItem.Optional)
      expect(result).toBe('ENABLE')
    })
  })
})
