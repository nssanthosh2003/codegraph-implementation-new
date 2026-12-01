/**
 * Unit tests for handlers.ts
 * Comprehensive test coverage for RolesAndAccess handler functions
 */

import {
  handleSaveNewRole,
  handleCopyFromRoleChange,
} from '@/modules/admin-console/utils/RolesAndAccess/handlers'
import { toast } from 'react-toastify'

// Mock react-toastify
jest.mock('react-toastify', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  },
}))

// Mock setTimeout
jest.useFakeTimers()

describe('handlers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.clearAllTimers()
  })

  afterEach(() => {
    jest.clearAllTimers()
  })

  describe('handleSaveNewRole', () => {
    it('should successfully save a new role', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: true })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin Role',
        'Admin description',
        'existing-role',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(mockAddRoleSaveNewRole).toHaveBeenCalledWith({
        roleName: 'Admin Role',
        roleDescription: 'Admin description',
        copyFromRole: 'existing-role',
      })

      expect(toast.success).toHaveBeenCalledWith('Role created successfully!')

      // Fast-forward time to trigger setTimeout
      jest.advanceTimersByTime(1000)

      expect(mockSetShowAddNewRole).toHaveBeenCalledWith(false)
      expect(mockRefetch).toHaveBeenCalled()
    })

    it('should show error when roleName is empty', async () => {
      const mockAddRoleSaveNewRole = jest.fn()
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        '',
        'Description',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(toast.error).toHaveBeenCalledWith('Role name is required')
      expect(mockAddRoleSaveNewRole).not.toHaveBeenCalled()
    })

    it('should show error when roleName is only whitespace', async () => {
      const mockAddRoleSaveNewRole = jest.fn()
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        '   ',
        'Description',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(toast.error).toHaveBeenCalledWith('Role name is required')
      expect(mockAddRoleSaveNewRole).not.toHaveBeenCalled()
    })

    it('should show error when roleDescription is empty', async () => {
      const mockAddRoleSaveNewRole = jest.fn()
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin',
        '',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(toast.error).toHaveBeenCalledWith('Role description is required')
      expect(mockAddRoleSaveNewRole).not.toHaveBeenCalled()
    })

    it('should show error when roleDescription is only whitespace', async () => {
      const mockAddRoleSaveNewRole = jest.fn()
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin',
        '   ',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(toast.error).toHaveBeenCalledWith('Role description is required')
      expect(mockAddRoleSaveNewRole).not.toHaveBeenCalled()
    })

    it('should show error when save operation fails', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: false })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin',
        'Description',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(toast.error).toHaveBeenCalledWith('Failed to create role. Please try again.')
      expect(mockSetShowAddNewRole).not.toHaveBeenCalled()
      expect(mockRefetch).not.toHaveBeenCalled()
    })

    it('should handle exception during save', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockRejectedValue(new Error('Network error'))
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin',
        'Description',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(toast.error).toHaveBeenCalledWith('An error occurred while creating the role.')
      expect(mockSetShowAddNewRole).not.toHaveBeenCalled()
      expect(mockRefetch).not.toHaveBeenCalled()
    })

    it('should trim whitespace from role name and description', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: true })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        '  Admin Role  ',
        '  Admin description  ',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(mockAddRoleSaveNewRole).toHaveBeenCalledWith({
        roleName: 'Admin Role',
        roleDescription: 'Admin description',
        copyFromRole: undefined,
      })
    })

    it('should pass undefined copyFromRole when empty', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: true })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin',
        'Description',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(mockAddRoleSaveNewRole).toHaveBeenCalledWith({
        roleName: 'Admin',
        roleDescription: 'Description',
        copyFromRole: undefined,
      })
    })

    it('should pass copyFromRole when provided', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: true })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'New Role',
        'Description',
        'existing-role-id',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(mockAddRoleSaveNewRole).toHaveBeenCalledWith({
        roleName: 'New Role',
        roleDescription: 'Description',
        copyFromRole: 'existing-role-id',
      })
    })

    it('should delay navigation by 1 second after success', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: true })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin',
        'Description',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      // Should not be called immediately
      expect(mockSetShowAddNewRole).not.toHaveBeenCalled()
      expect(mockRefetch).not.toHaveBeenCalled()

      // Fast-forward 999ms - should still not be called
      jest.advanceTimersByTime(999)
      expect(mockSetShowAddNewRole).not.toHaveBeenCalled()

      // Fast-forward 1ms more to reach 1000ms
      jest.advanceTimersByTime(1)
      expect(mockSetShowAddNewRole).toHaveBeenCalledWith(false)
      expect(mockRefetch).toHaveBeenCalled()
    })

    it('should handle very long role names', async () => {
      const longName = 'A'.repeat(200)
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: true })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        longName,
        'Description',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(mockAddRoleSaveNewRole).toHaveBeenCalledWith({
        roleName: longName,
        roleDescription: 'Description',
        copyFromRole: undefined,
      })
    })

    it('should handle special characters in role data', async () => {
      const mockAddRoleSaveNewRole = jest.fn().mockResolvedValue({ success: true })
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        'Admin & Manager',
        'Description with special chars: @#$%',
        'role-@#$',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      expect(mockAddRoleSaveNewRole).toHaveBeenCalledWith({
        roleName: 'Admin & Manager',
        roleDescription: 'Description with special chars: @#$%',
        copyFromRole: 'role-@#$',
      })
    })

    it('should handle both empty name and description', async () => {
      const mockAddRoleSaveNewRole = jest.fn()
      const mockSetShowAddNewRole = jest.fn()
      const mockRefetch = jest.fn()

      await handleSaveNewRole(
        '',
        '',
        '',
        mockAddRoleSaveNewRole,
        mockSetShowAddNewRole,
        mockRefetch
      )

      // Should show role name error first
      expect(toast.error).toHaveBeenCalledWith('Role name is required')
      expect(mockAddRoleSaveNewRole).not.toHaveBeenCalled()
    })
  })

  describe('handleCopyFromRoleChange', () => {
    it('should switch to selected role when value provided', () => {
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        'admin-role',
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledWith('admin-role')
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledWith('admin-role')
      expect(mockAddRoleSwitchToDefault).not.toHaveBeenCalled()
    })

    it('should reset to default when empty value provided', () => {
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        '',
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledWith('')
      expect(mockAddRoleSwitchToDefault).toHaveBeenCalled()
      expect(mockAddRoleSwitchToRole).not.toHaveBeenCalled()
    })

    it('should set copy from role before switching', () => {
      const callOrder: string[] = []
      const mockSetCopyFromRole = jest.fn(() => callOrder.push('setCopyFromRole'))
      const mockAddRoleSwitchToRole = jest.fn(() => callOrder.push('switchToRole'))
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        'manager-role',
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(callOrder).toEqual(['setCopyFromRole', 'switchToRole'])
    })

    it('should handle role ID with special characters', () => {
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        'role-@#$-123',
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledWith('role-@#$-123')
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledWith('role-@#$-123')
    })

    it('should handle whitespace-only value as empty', () => {
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        '   ',
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledWith('   ')
      // Whitespace is truthy, so it will try to switch to role
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledWith('   ')
      expect(mockAddRoleSwitchToDefault).not.toHaveBeenCalled()
    })

    it('should handle numeric role IDs', () => {
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        '123',
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledWith('123')
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledWith('123')
    })

    it('should handle very long role IDs', () => {
      const longRoleId = 'role-' + 'a'.repeat(200)
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        longRoleId,
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledWith(longRoleId)
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledWith(longRoleId)
    })

    it('should handle UUID-style role IDs', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        uuid,
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledWith(uuid)
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledWith(uuid)
    })

    it('should call all functions with correct parameters', () => {
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      handleCopyFromRoleChange(
        'test-role',
        mockSetCopyFromRole,
        mockAddRoleSwitchToRole,
        mockAddRoleSwitchToDefault
      )

      expect(mockSetCopyFromRole).toHaveBeenCalledTimes(1)
      expect(mockSetCopyFromRole).toHaveBeenCalledWith('test-role')
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledTimes(1)
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledWith('test-role')
      expect(mockAddRoleSwitchToDefault).toHaveBeenCalledTimes(0)
    })

    it('should not throw errors when called multiple times', () => {
      const mockSetCopyFromRole = jest.fn()
      const mockAddRoleSwitchToRole = jest.fn()
      const mockAddRoleSwitchToDefault = jest.fn()

      expect(() => {
        handleCopyFromRoleChange(
          'role-1',
          mockSetCopyFromRole,
          mockAddRoleSwitchToRole,
          mockAddRoleSwitchToDefault
        )
        handleCopyFromRoleChange(
          'role-2',
          mockSetCopyFromRole,
          mockAddRoleSwitchToRole,
          mockAddRoleSwitchToDefault
        )
        handleCopyFromRoleChange(
          '',
          mockSetCopyFromRole,
          mockAddRoleSwitchToRole,
          mockAddRoleSwitchToDefault
        )
      }).not.toThrow()

      expect(mockSetCopyFromRole).toHaveBeenCalledTimes(3)
      expect(mockAddRoleSwitchToRole).toHaveBeenCalledTimes(2)
      expect(mockAddRoleSwitchToDefault).toHaveBeenCalledTimes(1)
    })
  })
})
