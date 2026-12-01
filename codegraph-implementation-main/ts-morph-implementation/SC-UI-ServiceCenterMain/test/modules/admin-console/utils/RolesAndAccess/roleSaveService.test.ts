/**
 * Unit tests for roleSaveService.ts
 * Comprehensive test coverage for role save service functions
 */

import {
  collectAllFeatureStates,
  executeRoleSave,
} from '@/modules/admin-console/utils/RolesAndAccess/roleSaveService'
import type { FeatureTreeItem } from '@/modules/admin-console/model/featureMapping/featureMapping'
import { ActionItem, type ActionUpdateEntryInput } from 'src/shared/services/appconfig/api.models'

// Mock the featureMappingUtils
jest.mock('@/modules/admin-console/utils/featureMapping/featureMappingUtils', () => ({
  convertLegacyStatusToActionItem: jest.fn((status: string, originalAction?: string) => {
    if (status === 'ENABLE') return ActionItem.Enable
    if (status === 'DISABLE') return ActionItem.Disable
    if (status === 'READ_ONLY') return ActionItem.ReadOnly
    if (status === 'HIDDEN') return ActionItem.Hide
    return ActionItem.Hide
  }),
}))

describe('roleSaveService', () => {
  describe('collectAllFeatureStates', () => {
    it('should collect all feature states from flat structure', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'feature-1',
          name: 'Feature 1',
          path: '/feature-1',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-feature-1',
        },
        {
          id: 'feature-2',
          name: 'Feature 2',
          path: '/feature-2',
          status: 'DISABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-feature-2',
        },
      ]

      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result).toHaveLength(2)
      expect(result[0].path).toBe('/feature-1')
      expect(result[1].path).toBe('/feature-2')
    })

    it('should collect nested feature states', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'parent',
          name: 'Parent Feature',
          path: '/parent',
          status: 'ENABLE',
          type: 'feature',
          depth: 0,
          uiId: 'ui-parent',
          children: [
            {
              id: 'child',
              name: 'Child Component',
              path: '/parent/child',
              status: 'ENABLE',
              type: 'component',
              depth: 1,
              uiId: 'ui-child',
              children: [],
            },
          ],
        },
      ]

      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result).toHaveLength(2)
      expect(result[0].path).toBe('/parent')
      expect(result[1].path).toBe('/parent/child')
    })

    it('should use manual changes when provided', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'feature-1',
          name: 'Feature 1',
          path: '/feature-1',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-feature-1',
        },
      ]

      const featureChanges = new Map<string, ActionItem>([
        ['feature-1', ActionItem.Disable],
      ])

      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result[0].action).toBe(ActionItem.Disable)
    })

    it('should use path when available, fallback to id', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'feature-with-path',
          name: 'Feature',
          path: '/custom-path',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-feature',
        },
        {
          id: 'feature-no-path',
          name: 'Feature 2',
          path: '',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-feature-2',
        },
      ]

      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result[0].path).toBe('/custom-path')
      expect(result[1].path).toBe('feature-no-path')
    })

    it('should handle deep nesting', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'level-1',
          name: 'Level 1',
          path: '/level-1',
          status: 'ENABLE',
          type: 'feature',
          depth: 0,
          uiId: 'ui-1',
          children: [
            {
              id: 'level-2',
              name: 'Level 2',
              path: '/level-1/level-2',
              status: 'ENABLE',
              type: 'component',
              depth: 1,
              uiId: 'ui-2',
              children: [
                {
                  id: 'level-3',
                  name: 'Level 3',
                  path: '/level-1/level-2/level-3',
                  status: 'ENABLE',
                  type: 'field',
                  depth: 2,
                  uiId: 'ui-3',
                  children: [],
                },
              ],
            },
          ],
        },
      ]

      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result).toHaveLength(3)
      expect(result[0].path).toBe('/level-1')
      expect(result[1].path).toBe('/level-1/level-2')
      expect(result[2].path).toBe('/level-1/level-2/level-3')
    })

    it('should handle empty features array', () => {
      const features: FeatureTreeItem[] = []
      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result).toHaveLength(0)
    })

    it('should set all to HIDDEN when no role selected', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'feature-1',
          name: 'Feature 1',
          path: '/feature-1',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-feature-1',
        },
      ]

      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, null)

      expect(result[0].action).toBe(ActionItem.Hide)
    })

    it('should handle multiple manual changes', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'feature-1',
          name: 'Feature 1',
          path: '/feature-1',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-1',
        },
        {
          id: 'feature-2',
          name: 'Feature 2',
          path: '/feature-2',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-2',
        },
        {
          id: 'feature-3',
          name: 'Feature 3',
          path: '/feature-3',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-3',
        },
      ]

      const featureChanges = new Map<string, ActionItem>([
        ['feature-1', ActionItem.Enable],
        ['feature-2', ActionItem.Disable],
        ['feature-3', ActionItem.ReadOnly],
      ])

      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result[0].action).toBe(ActionItem.Enable)
      expect(result[1].action).toBe(ActionItem.Disable)
      expect(result[2].action).toBe(ActionItem.ReadOnly)
    })

    it('should preserve order of features', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'feature-a',
          name: 'Feature A',
          path: '/feature-a',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-a',
        },
        {
          id: 'feature-b',
          name: 'Feature B',
          path: '/feature-b',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-b',
        },
        {
          id: 'feature-c',
          name: 'Feature C',
          path: '/feature-c',
          status: 'ENABLE',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-c',
        },
      ]

      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result[0].path).toBe('/feature-a')
      expect(result[1].path).toBe('/feature-b')
      expect(result[2].path).toBe('/feature-c')
    })

    it('should handle features with originalAction', () => {
      const features: FeatureTreeItem[] = [
        {
          id: 'feature-1',
          name: 'Feature 1',
          path: '/feature-1',
          status: 'ENABLE',
          originalAction: 'required',
          type: 'feature',
          children: [],
          depth: 0,
          uiId: 'ui-1',
        },
      ]

      const featureChanges = new Map<string, ActionItem>()
      const result = collectAllFeatureStates(features, featureChanges, 'admin')

      expect(result).toHaveLength(1)
      expect(result[0].path).toBe('/feature-1')
    })
  })

  describe('executeRoleSave', () => {
    it('should successfully save a new role', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const params = {
        roleName: 'New Role',
        roleDescription: 'New role description',
        copyFromRole: 'admin',
      }

      const actionEntries: ActionUpdateEntryInput[] = [
        { path: '/feature-1', action: ActionItem.Enable },
      ]

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(mockMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: 'admin',
            newRole: 'New Role',
            newRoleDetails: 'New role description',
            actionEntries,
          },
        },
      })
    })

    it('should handle empty copyFromRole', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const params = {
        roleName: 'New Role',
        roleDescription: 'Description',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
      expect(mockMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: '',
            newRole: 'New Role',
            newRoleDetails: 'Description',
            actionEntries: [],
          },
        },
      })
    })

    it('should handle mutation errors', async () => {
      const mockError = new Error('Mutation failed')
      const mockMutation = jest.fn().mockRejectedValue(mockError)

      const params = {
        roleName: 'New Role',
        roleDescription: 'Description',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(false)
      expect(result.error).toBe(mockError)
    })

    it('should handle undefined copyFromRole', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const params = {
        roleName: 'New Role',
        roleDescription: 'Description',
        copyFromRole: undefined,
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
      expect(mockMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: '',
            newRole: 'New Role',
            newRoleDetails: 'Description',
            actionEntries: [],
          },
        },
      })
    })

    it('should pass multiple action entries', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const params = {
        roleName: 'New Role',
        roleDescription: 'Description',
      }

      const actionEntries: ActionUpdateEntryInput[] = [
        { path: '/feature-1', action: ActionItem.Enable },
        { path: '/feature-2', action: ActionItem.Disable },
        { path: '/feature-3', action: ActionItem.ReadOnly },
      ]

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
      expect(mockMutation).toHaveBeenCalledWith({
        variables: {
          input: expect.objectContaining({
            actionEntries: expect.arrayContaining([
              { path: '/feature-1', action: ActionItem.Enable },
              { path: '/feature-2', action: ActionItem.Disable },
              { path: '/feature-3', action: ActionItem.ReadOnly },
            ]),
          }),
        },
      })
    })

    it('should handle network errors', async () => {
      const mockMutation = jest.fn().mockRejectedValue(new Error('Network error'))

      const params = {
        roleName: 'New Role',
        roleDescription: 'Description',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(false)
      expect(result.error).toBeInstanceOf(Error)
      expect(result.error.message).toBe('Network error')
    })

    it('should handle empty role name', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const params = {
        roleName: '',
        roleDescription: 'Description',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
      expect(mockMutation).toHaveBeenCalledWith({
        variables: {
          input: expect.objectContaining({
            newRole: '',
          }),
        },
      })
    })

    it('should handle empty role description', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const params = {
        roleName: 'New Role',
        roleDescription: '',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
      expect(mockMutation).toHaveBeenCalledWith({
        variables: {
          input: expect.objectContaining({
            newRoleDetails: '',
          }),
        },
      })
    })

    it('should handle very long role names', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const longName = 'A'.repeat(100)
      const params = {
        roleName: longName,
        roleDescription: 'Description',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
      expect(mockMutation).toHaveBeenCalledWith({
        variables: {
          input: expect.objectContaining({
            newRole: longName,
          }),
        },
      })
    })

    it('should handle special characters in role name', async () => {
      const mockMutation = jest.fn().mockResolvedValue({
        data: { addNewRole: { id: 'new-role-id' } },
      })

      const params = {
        roleName: 'Admin & Manager @2024',
        roleDescription: 'Description with special chars!',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(true)
    })

    it('should return error data when mutation throws', async () => {
      const customError = { message: 'Custom error', code: 'CUSTOM_ERROR' }
      const mockMutation = jest.fn().mockRejectedValue(customError)

      const params = {
        roleName: 'New Role',
        roleDescription: 'Description',
      }

      const actionEntries: ActionUpdateEntryInput[] = []

      const result = await executeRoleSave(params, actionEntries, mockMutation)

      expect(result.success).toBe(false)
      expect(result.error).toEqual(customError)
    })
  })
})
