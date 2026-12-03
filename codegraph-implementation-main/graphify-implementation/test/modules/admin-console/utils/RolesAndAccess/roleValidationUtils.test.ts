/**
 * Unit tests for roleValidationUtils.ts
 * Comprehensive test coverage for role validation functions
 */

import {
  validateRoleName,
  validateRoleDescription,
  generateRoleId,
  hasPermission,
  countActivePermissions,
  capitalizeRoleName,
  needsReadMore,
  toggleDescriptionInSet,
  isSaveButtonEnabled,
} from '@/modules/admin-console/utils/RolesAndAccess/roleValidationUtils'
import type { CustomRole } from '@/modules/admin-console/model/RolesAndAccess/role'

describe('roleValidationUtils', () => {
  describe('validateRoleName', () => {
    it('should validate role names with 3-50 characters', () => {
      expect(validateRoleName('Admin')).toBe(true)
      expect(validateRoleName('Manager')).toBe(true)
      expect(validateRoleName('Booking Agent')).toBe(true)
    })

    it('should reject names shorter than 3 characters', () => {
      expect(validateRoleName('AB')).toBe(false)
      expect(validateRoleName('A')).toBe(false)
      expect(validateRoleName('')).toBe(false)
    })

    it('should reject names longer than 50 characters', () => {
      const longName = 'A'.repeat(51)
      expect(validateRoleName(longName)).toBe(false)
    })

    it('should accept exactly 3 characters', () => {
      expect(validateRoleName('ABC')).toBe(true)
    })

    it('should accept exactly 50 characters', () => {
      const name50 = 'A'.repeat(50)
      expect(validateRoleName(name50)).toBe(true)
    })

    it('should trim whitespace before validation', () => {
      expect(validateRoleName('  Admin  ')).toBe(true)
      expect(validateRoleName('  AB  ')).toBe(false)
    })

    it('should reject only whitespace', () => {
      expect(validateRoleName('     ')).toBe(false)
    })

    it('should handle role names with numbers', () => {
      expect(validateRoleName('Admin123')).toBe(true)
      expect(validateRoleName('Level 2 Manager')).toBe(true)
    })

    it('should handle role names with special characters', () => {
      expect(validateRoleName('Admin & Manager')).toBe(true)
      expect(validateRoleName('User-Admin')).toBe(true)
    })

    it('should handle role names with unicode characters', () => {
      expect(validateRoleName('Administrador')).toBe(true)
      expect(validateRoleName('管理员角色')).toBe(true)
    })
  })

  describe('validateRoleDescription', () => {
    it('should validate descriptions with 10-500 characters', () => {
      expect(validateRoleDescription('This is a valid description')).toBe(true)
      expect(validateRoleDescription('A description with enough characters.')).toBe(true)
    })

    it('should reject descriptions shorter than 10 characters', () => {
      expect(validateRoleDescription('Short')).toBe(false)
      expect(validateRoleDescription('12345')).toBe(false)
      expect(validateRoleDescription('')).toBe(false)
    })

    it('should reject descriptions longer than 500 characters', () => {
      const longDesc = 'A'.repeat(501)
      expect(validateRoleDescription(longDesc)).toBe(false)
    })

    it('should accept exactly 10 characters', () => {
      expect(validateRoleDescription('1234567890')).toBe(true)
    })

    it('should accept exactly 500 characters', () => {
      const desc500 = 'A'.repeat(500)
      expect(validateRoleDescription(desc500)).toBe(true)
    })

    it('should trim whitespace before validation', () => {
      expect(validateRoleDescription('  This is valid description  ')).toBe(true)
      expect(validateRoleDescription('  Short  ')).toBe(false)
    })

    it('should reject only whitespace', () => {
      expect(validateRoleDescription('          ')).toBe(false)
    })

    it('should handle descriptions with newlines', () => {
      expect(validateRoleDescription('Line 1\nLine 2\nLine 3 text')).toBe(true)
    })

    it('should handle descriptions with special characters', () => {
      expect(validateRoleDescription('Role with: admin, user & manager access!')).toBe(
        true
      )
    })

    it('should handle descriptions with punctuation', () => {
      expect(
        validateRoleDescription('This is a description. It has multiple sentences!')
      ).toBe(true)
    })

    it('should handle descriptions with quotes', () => {
      expect(validateRoleDescription('Description with "quotes" and \'apostrophes\''))
        .toBe(true)
    })
  })

  describe('generateRoleId', () => {
    it('should convert role name to lowercase kebab-case', () => {
      expect(generateRoleId('Admin Role')).toBe('admin-role')
      expect(generateRoleId('Manager')).toBe('manager')
      expect(generateRoleId('Booking Agent')).toBe('booking-agent')
    })

    it('should convert all text to lowercase', () => {
      expect(generateRoleId('ADMIN')).toBe('admin')
      expect(generateRoleId('AdMiN RoLe')).toBe('admin-role')
    })

    it('should remove special characters', () => {
      expect(generateRoleId('Admin & Manager')).toBe('admin-manager')
      expect(generateRoleId('User@Role!')).toBe('userrole')
      expect(generateRoleId('Role#123')).toBe('role123')
    })

    it('should replace multiple spaces with single dash', () => {
      expect(generateRoleId('Admin    Manager')).toBe('admin-manager')
      expect(generateRoleId('Multi   Space   Name')).toBe('multi-space-name')
    })

    it('should truncate to 30 characters', () => {
      const longName = 'This is a very long role name that definitely exceeds thirty characters'
      const result = generateRoleId(longName)

      expect(result.length).toBe(30)
      expect(result).toBe('this-is-a-very-long-role-name-')
    })

    it('should handle empty string', () => {
      expect(generateRoleId('')).toBe('')
    })

    it('should handle only special characters', () => {
      expect(generateRoleId('!@#$%^&*()')).toBe('')
    })

    it('should handle only spaces', () => {
      expect(generateRoleId('     ')).toBe('-')
    })

    it('should preserve underscores', () => {
      expect(generateRoleId('Admin_Role')).toBe('admin_role')
    })

    it('should handle mixed alphanumeric', () => {
      expect(generateRoleId('Admin123')).toBe('admin123')
      expect(generateRoleId('Role2024')).toBe('role2024')
    })

    it('should handle leading/trailing spaces', () => {
      expect(generateRoleId('  Admin Role  ')).toBe('-admin-role-')
    })

    it('should handle names with hyphens', () => {
      expect(generateRoleId('Super-Admin')).toBe('superadmin')
    })

    it('should handle unicode characters', () => {
      const result = generateRoleId('Administrador')
      expect(result).toBe('administrador')
    })
  })

  describe('hasPermission', () => {
    const mockRole: CustomRole = {
      id: 'test-role',
      name: 'Test Role',
      description: 'Test description',
      permissions: [
        {
          id: 'perm-1',
          name: 'view',
          description: 'View permission',
          enabled: true,
        },
        {
          id: 'perm-2',
          name: 'edit',
          description: 'Edit permission',
          enabled: true,
        },
        {
          id: 'perm-3',
          name: 'delete',
          description: 'Delete permission',
          enabled: false,
        },
        {
          id: 'perm-4',
          name: 'admin',
          description: 'Admin permission',
          enabled: false,
        },
      ],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    it('should return true for enabled permissions', () => {
      expect(hasPermission(mockRole, 'perm-1')).toBe(true)
      expect(hasPermission(mockRole, 'perm-2')).toBe(true)
    })

    it('should return false for disabled permissions', () => {
      expect(hasPermission(mockRole, 'perm-3')).toBe(false)
      expect(hasPermission(mockRole, 'perm-4')).toBe(false)
    })

    it('should return false for non-existent permissions', () => {
      expect(hasPermission(mockRole, 'perm-999')).toBe(false)
      expect(hasPermission(mockRole, 'nonexistent')).toBe(false)
    })

    it('should handle role with empty permissions array', () => {
      const emptyRole: CustomRole = {
        ...mockRole,
        permissions: [],
      }

      expect(hasPermission(emptyRole, 'perm-1')).toBe(false)
    })

    it('should handle role with only disabled permissions', () => {
      const disabledRole: CustomRole = {
        ...mockRole,
        permissions: [
          {
            id: 'perm-1',
            name: 'perm1',
            description: 'Permission 1',
            enabled: false,
          },
          {
            id: 'perm-2',
            name: 'perm2',
            description: 'Permission 2',
            enabled: false,
          },
        ],
      }

      expect(hasPermission(disabledRole, 'perm-1')).toBe(false)
      expect(hasPermission(disabledRole, 'perm-2')).toBe(false)
    })

    it('should handle role with many permissions', () => {
      const manyPermsRole: CustomRole = {
        ...mockRole,
        permissions: Array.from({ length: 100 }, (_, i) => ({
          id: `perm-${i}`,
          name: `permission-${i}`,
          description: `Description ${i}`,
          enabled: i % 2 === 0,
        })),
      }

      expect(hasPermission(manyPermsRole, 'perm-0')).toBe(true)
      expect(hasPermission(manyPermsRole, 'perm-1')).toBe(false)
      expect(hasPermission(manyPermsRole, 'perm-50')).toBe(true)
    })

    it('should handle permission ID with special characters', () => {
      const specialRole: CustomRole = {
        ...mockRole,
        permissions: [
          {
            id: 'perm@special',
            name: 'special',
            description: 'Special permission',
            enabled: true,
          },
        ],
      }

      expect(hasPermission(specialRole, 'perm@special')).toBe(true)
    })
  })

  describe('countActivePermissions', () => {
    it('should count enabled permissions correctly', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test Role',
        description: 'Test description',
        permissions: [
          {
            id: 'perm-1',
            name: 'perm1',
            description: 'Permission 1',
            enabled: true,
          },
          {
            id: 'perm-2',
            name: 'perm2',
            description: 'Permission 2',
            enabled: true,
          },
          {
            id: 'perm-3',
            name: 'perm3',
            description: 'Permission 3',
            enabled: false,
          },
          {
            id: 'perm-4',
            name: 'perm4',
            description: 'Permission 4',
            enabled: true,
          },
        ],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(3)
    })

    it('should return 0 for empty permissions array', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test Role',
        description: 'Test description',
        permissions: [],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(0)
    })

    it('should return 0 when all permissions are disabled', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test Role',
        description: 'Test description',
        permissions: [
          {
            id: 'perm-1',
            name: 'perm1',
            description: 'Permission 1',
            enabled: false,
          },
          {
            id: 'perm-2',
            name: 'perm2',
            description: 'Permission 2',
            enabled: false,
          },
        ],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(0)
    })

    it('should count all permissions when all are enabled', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test Role',
        description: 'Test description',
        permissions: [
          {
            id: 'perm-1',
            name: 'perm1',
            description: 'Permission 1',
            enabled: true,
          },
          {
            id: 'perm-2',
            name: 'perm2',
            description: 'Permission 2',
            enabled: true,
          },
          {
            id: 'perm-3',
            name: 'perm3',
            description: 'Permission 3',
            enabled: true,
          },
        ],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(3)
    })

    it('should handle large number of permissions', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test Role',
        description: 'Test description',
        permissions: Array.from({ length: 100 }, (_, i) => ({
          id: `perm-${i}`,
          name: `permission-${i}`,
          description: `Description ${i}`,
          enabled: i % 2 === 0,
        })),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(50)
    })

    it('should handle single permission', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test Role',
        description: 'Test description',
        permissions: [
          {
            id: 'perm-1',
            name: 'perm1',
            description: 'Permission 1',
            enabled: true,
          },
        ],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(1)
    })
  })

  describe('capitalizeRoleName', () => {
    it('should capitalize first letter of each word', () => {
      expect(capitalizeRoleName('admin')).toBe('Admin')
      expect(capitalizeRoleName('admin manager')).toBe('Admin Manager')
      expect(capitalizeRoleName('booking agent role')).toBe('Booking Agent Role')
    })

    it('should convert rest of letters to lowercase', () => {
      expect(capitalizeRoleName('ADMIN')).toBe('Admin')
      expect(capitalizeRoleName('ADMIN MANAGER')).toBe('Admin Manager')
      expect(capitalizeRoleName('aDmIn')).toBe('Admin')
    })

    it('should handle empty string', () => {
      expect(capitalizeRoleName('')).toBe('')
    })

    it('should handle single letter', () => {
      expect(capitalizeRoleName('a')).toBe('A')
    })

    it('should handle multiple spaces', () => {
      expect(capitalizeRoleName('admin    manager')).toBe('Admin    Manager')
    })

    it('should handle leading/trailing spaces', () => {
      expect(capitalizeRoleName('  admin  ')).toBe('  Admin  ')
    })

    it('should handle mixed case correctly', () => {
      expect(capitalizeRoleName('aDmIn MaNaGeR')).toBe('Admin Manager')
    })

    it('should handle names with numbers', () => {
      expect(capitalizeRoleName('admin 2')).toBe('Admin 2')
      expect(capitalizeRoleName('level 2 admin')).toBe('Level 2 Admin')
    })

    it('should handle names with special characters', () => {
      expect(capitalizeRoleName('admin-manager')).toBe('Admin-manager')
      expect(capitalizeRoleName('admin_role')).toBe('Admin_role')
    })

    it('should handle single word', () => {
      expect(capitalizeRoleName('administrator')).toBe('Administrator')
    })

    it('should handle all caps words', () => {
      expect(capitalizeRoleName('CEO MANAGER')).toBe('Ceo Manager')
    })
  })

  describe('needsReadMore', () => {
    it('should return true for descriptions longer than 60 characters', () => {
      const longDesc = 'A'.repeat(61)
      expect(needsReadMore(longDesc)).toBe(true)
    })

    it('should return false for descriptions 60 characters or shorter', () => {
      const desc60 = 'A'.repeat(60)
      expect(needsReadMore(desc60)).toBe(false)
      expect(needsReadMore('Short description')).toBe(false)
    })

    it('should return false for empty string', () => {
      expect(needsReadMore('')).toBe(false)
    })

    it('should return true for exactly 61 characters', () => {
      const desc61 = 'A'.repeat(61)
      expect(needsReadMore(desc61)).toBe(true)
    })

    it('should return false for exactly 60 characters', () => {
      const desc60 = 'A'.repeat(60)
      expect(needsReadMore(desc60)).toBe(false)
    })

    it('should handle descriptions with spaces', () => {
      const desc = 'This is a description that is longer than sixty characters total'
      expect(needsReadMore(desc)).toBe(true)
    })

    it('should handle single character', () => {
      expect(needsReadMore('A')).toBe(false)
    })

    it('should handle very long descriptions', () => {
      const veryLong = 'A'.repeat(500)
      expect(needsReadMore(veryLong)).toBe(true)
    })

    it('should handle descriptions with newlines', () => {
      const withNewlines = 'A'.repeat(30) + '\n' + 'A'.repeat(30)
      expect(needsReadMore(withNewlines)).toBe(true)
    })
  })

  describe('toggleDescriptionInSet', () => {
    it('should add roleId to set when not present', () => {
      const currentSet = new Set<string>(['role-1', 'role-2'])
      const newSet = toggleDescriptionInSet(currentSet, 'role-3')

      expect(newSet.has('role-3')).toBe(true)
      expect(newSet.size).toBe(3)
    })

    it('should remove roleId from set when present', () => {
      const currentSet = new Set<string>(['role-1', 'role-2', 'role-3'])
      const newSet = toggleDescriptionInSet(currentSet, 'role-2')

      expect(newSet.has('role-2')).toBe(false)
      expect(newSet.size).toBe(2)
    })

    it('should not modify original set', () => {
      const currentSet = new Set<string>(['role-1'])
      const newSet = toggleDescriptionInSet(currentSet, 'role-2')

      expect(currentSet.size).toBe(1)
      expect(newSet.size).toBe(2)
    })

    it('should handle empty set', () => {
      const currentSet = new Set<string>()
      const newSet = toggleDescriptionInSet(currentSet, 'role-1')

      expect(newSet.has('role-1')).toBe(true)
      expect(newSet.size).toBe(1)
    })

    it('should handle adding to empty set', () => {
      const currentSet = new Set<string>()
      const newSet = toggleDescriptionInSet(currentSet, 'first-role')

      expect(newSet.has('first-role')).toBe(true)
    })

    it('should handle removing last item from set', () => {
      const currentSet = new Set<string>(['role-1'])
      const newSet = toggleDescriptionInSet(currentSet, 'role-1')

      expect(newSet.size).toBe(0)
    })

    it('should toggle multiple times correctly', () => {
      let set = new Set<string>()
      set = toggleDescriptionInSet(set, 'role-1')
      expect(set.has('role-1')).toBe(true)

      set = toggleDescriptionInSet(set, 'role-1')
      expect(set.has('role-1')).toBe(false)

      set = toggleDescriptionInSet(set, 'role-1')
      expect(set.has('role-1')).toBe(true)
    })

    it('should handle role IDs with special characters', () => {
      const currentSet = new Set<string>()
      const newSet = toggleDescriptionInSet(currentSet, 'role-@#$')

      expect(newSet.has('role-@#$')).toBe(true)
    })

    it('should preserve other items in set when toggling', () => {
      const currentSet = new Set<string>(['role-1', 'role-2', 'role-3'])
      const newSet = toggleDescriptionInSet(currentSet, 'role-2')

      expect(newSet.has('role-1')).toBe(true)
      expect(newSet.has('role-3')).toBe(true)
      expect(newSet.has('role-2')).toBe(false)
    })
  })

  describe('isSaveButtonEnabled', () => {
    it('should return true when all conditions met', () => {
      expect(isSaveButtonEnabled('Admin', 'Admin description', false)).toBe(true)
    })

    it('should return false when roleName is empty', () => {
      expect(isSaveButtonEnabled('', 'Description', false)).toBe(false)
    })

    it('should return false when roleDescription is empty', () => {
      expect(isSaveButtonEnabled('Admin', '', false)).toBe(false)
    })

    it('should return false when isLoading is true', () => {
      expect(isSaveButtonEnabled('Admin', 'Description', true)).toBe(false)
    })

    it('should return false when roleName is only whitespace', () => {
      expect(isSaveButtonEnabled('   ', 'Description', false)).toBe(false)
    })

    it('should return false when roleDescription is only whitespace', () => {
      expect(isSaveButtonEnabled('Admin', '   ', false)).toBe(false)
    })

    it('should return false when both fields empty', () => {
      expect(isSaveButtonEnabled('', '', false)).toBe(false)
    })

    it('should return false when both fields empty and loading', () => {
      expect(isSaveButtonEnabled('', '', true)).toBe(false)
    })

    it('should trim whitespace when checking fields', () => {
      expect(isSaveButtonEnabled('  Admin  ', '  Description  ', false)).toBe(true)
    })

    it('should return false when has content but is loading', () => {
      expect(isSaveButtonEnabled('Admin', 'Description', true)).toBe(false)
    })

    it('should handle long role names and descriptions', () => {
      const longName = 'A'.repeat(100)
      const longDesc = 'B'.repeat(500)
      expect(isSaveButtonEnabled(longName, longDesc, false)).toBe(true)
    })

    it('should handle single character inputs', () => {
      expect(isSaveButtonEnabled('A', 'B', false)).toBe(true)
    })

    it('should handle special characters in inputs', () => {
      expect(isSaveButtonEnabled('Admin@123', 'Desc!@#', false)).toBe(true)
    })
  })
})
