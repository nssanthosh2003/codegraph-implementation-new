/**
 * Unit tests for rolesAndAccessUtils.ts
 * Comprehensive test coverage for role utility functions
 */

import {
  transformApiRoleToRole,
  getRoleDescription,
  filterRoles,
  validateRoleName,
  validateRoleDescription,
  generateRoleId,
  hasPermission,
  countActivePermissions,
  transformFeaturesToRoleFeatures,
} from '@/modules/admin-console/utils/RolesAndAccess/rolesAndAccessUtils'
import type { Role, CustomRole } from '@/modules/admin-console/model/RolesAndAccess/role'
import type { FeatureMappingV2 } from 'src/shared/services/appconfig/api.models'

describe('rolesAndAccessUtils', () => {
  describe('transformApiRoleToRole', () => {
    it('should transform API role with all fields', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
        description: 'Full system access',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result).toEqual({
        id: 'admin',
        name: 'Admin',
        title: 'Admin',
        desc: 'Full system access',
        more: 'Read More',
        isDefaultRole: false,
      })
    })

    it('should handle role without description', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Manager',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.desc).toBe('')
      expect(result.more).toBe('')
    })

    it('should handle missing role name', () => {
      const apiRole: FeatureMappingV2 = {} as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('Unknown Role')
      expect(result.id).toBe('unknown-role')
    })

    it('should convert role name to lowercase kebab-case ID', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Super Admin Manager',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.id).toBe('super-admin-manager')
    })

    it('should handle special characters in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin & Manager',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.id).toBe('admin-&-manager')
    })

    it('should handle isDefaultRole flag when true', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
        isDefaultRole: true,
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.isDefaultRole).toBe(true)
    })

    it('should default isDefaultRole to false when not provided', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Custom Role',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.isDefaultRole).toBe(false)
    })

    it('should handle empty string role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: '',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('Unknown Role')
    })

    it('should handle whitespace in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: '  Marketing Manager  ',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('  Marketing Manager  ')
      expect(result.id).toBe('marketing-manager')
    })

    it('should handle very long role names', () => {
      const longName = 'A'.repeat(100)
      const apiRole: FeatureMappingV2 = {
        role: longName,
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe(longName)
      expect(result.id).toBe(longName.toLowerCase())
    })

    it('should handle numeric characters in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin Level 2',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.id).toBe('admin-level-2')
    })

    it('should handle multiple spaces in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin    Manager',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.id).toBe('admin----manager')
    })
  })

  describe('getRoleDescription', () => {
    it('should return API description when provided', () => {
      const result = getRoleDescription('Full access to all features')

      expect(result).toBe('Full access to all features')
    })

    it('should return empty string when description is undefined', () => {
      const result = getRoleDescription(undefined)

      expect(result).toBe('')
    })

    it('should return empty string when description is empty', () => {
      const result = getRoleDescription('')

      expect(result).toBe('')
    })

    it('should handle long descriptions', () => {
      const longDesc = 'A'.repeat(1000)
      const result = getRoleDescription(longDesc)

      expect(result).toBe(longDesc)
      expect(result.length).toBe(1000)
    })

    it('should handle descriptions with special characters', () => {
      const desc = 'Access to: admin, user, & manager functions'
      const result = getRoleDescription(desc)

      expect(result).toBe(desc)
    })

    it('should handle descriptions with newlines', () => {
      const desc = 'Line 1\nLine 2\nLine 3'
      const result = getRoleDescription(desc)

      expect(result).toBe(desc)
    })

    it('should handle descriptions with HTML tags', () => {
      const desc = '<b>Admin</b> access'
      const result = getRoleDescription(desc)

      expect(result).toBe(desc)
    })
  })

  describe('filterRoles', () => {
    const mockRoles: Role[] = [
      {
        id: 'admin',
        name: 'Admin',
        title: 'Administrator',
        desc: 'Full system access',
        isDefaultRole: true,
      },
      {
        id: 'manager',
        name: 'Manager',
        title: 'Manager Role',
        desc: 'Manage users and bookings',
        isDefaultRole: false,
      },
      {
        id: 'agent',
        name: 'Agent',
        title: 'Booking Agent',
        desc: 'Create and modify bookings',
        isDefaultRole: false,
      },
      {
        id: 'viewer',
        name: 'Viewer',
        title: 'View Only',
        desc: 'Read-only access',
        isDefaultRole: true,
      },
    ]

    it('should return all roles when search query is empty', () => {
      const result = filterRoles(mockRoles, '')

      expect(result).toHaveLength(4)
      expect(result).toEqual(mockRoles)
    })

    it('should return all roles when search query is whitespace', () => {
      const result = filterRoles(mockRoles, '   ')

      expect(result).toHaveLength(4)
    })

    it('should filter roles by title (case insensitive)', () => {
      const result = filterRoles(mockRoles, 'admin')

      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Administrator')
    })

    it('should filter roles by description', () => {
      const result = filterRoles(mockRoles, 'bookings')

      expect(result).toHaveLength(2)
      expect(result.map((r) => r.id)).toEqual(['manager', 'agent'])
    })

    it('should handle case insensitive search', () => {
      const result = filterRoles(mockRoles, 'MANAGER')

      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('manager')
    })

    it('should return empty array when no matches', () => {
      const result = filterRoles(mockRoles, 'nonexistent')

      expect(result).toHaveLength(0)
    })

    it('should handle partial matches', () => {
      const result = filterRoles(mockRoles, 'view')

      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('viewer')
    })

    it('should match across title and description', () => {
      const result = filterRoles(mockRoles, 'access')

      expect(result).toHaveLength(2)
      expect(result.map((r) => r.id)).toContain('admin')
      expect(result.map((r) => r.id)).toContain('viewer')
    })

    it('should handle special characters in search', () => {
      const result = filterRoles(mockRoles, 'read-only')

      expect(result).toHaveLength(1)
    })

    it('should handle empty roles array', () => {
      const result = filterRoles([], 'admin')

      expect(result).toHaveLength(0)
    })

    it('should trim search query before filtering', () => {
      const result = filterRoles(mockRoles, '  manager  ')

      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('manager')
    })

    it('should handle roles with empty descriptions', () => {
      const rolesWithEmpty: Role[] = [
        {
          id: 'test',
          name: 'Test',
          title: 'Test Role',
          desc: '',
          isDefaultRole: false,
        },
      ]

      const result = filterRoles(rolesWithEmpty, 'test')

      expect(result).toHaveLength(1)
    })

    it('should handle numeric search queries', () => {
      const rolesWithNumbers: Role[] = [
        {
          id: 'admin-2',
          name: 'Admin 2',
          title: 'Admin Level 2',
          desc: 'Second level admin',
          isDefaultRole: false,
        },
      ]

      const result = filterRoles(rolesWithNumbers, '2')

      expect(result).toHaveLength(1)
    })
  })

  describe('validateRoleName', () => {
    it('should validate correct role name (3-50 characters)', () => {
      expect(validateRoleName('Admin')).toBe(true)
      expect(validateRoleName('Manager Role')).toBe(true)
      expect(validateRoleName('ABC')).toBe(true)
    })

    it('should reject role name shorter than 3 characters', () => {
      expect(validateRoleName('AB')).toBe(false)
      expect(validateRoleName('A')).toBe(false)
      expect(validateRoleName('')).toBe(false)
    })

    it('should reject role name longer than 50 characters', () => {
      const longName = 'A'.repeat(51)
      expect(validateRoleName(longName)).toBe(false)
    })

    it('should accept role name exactly 50 characters', () => {
      const name50 = 'A'.repeat(50)
      expect(validateRoleName(name50)).toBe(true)
    })

    it('should accept role name exactly 3 characters', () => {
      expect(validateRoleName('ABC')).toBe(true)
    })

    it('should trim whitespace before validation', () => {
      expect(validateRoleName('  Admin  ')).toBe(true)
      expect(validateRoleName('  AB  ')).toBe(false)
    })

    it('should reject only whitespace', () => {
      expect(validateRoleName('   ')).toBe(false)
    })

    it('should handle role names with special characters', () => {
      expect(validateRoleName('Admin & Manager')).toBe(true)
    })

    it('should handle role names with numbers', () => {
      expect(validateRoleName('Admin Level 2')).toBe(true)
    })
  })

  describe('validateRoleDescription', () => {
    it('should validate correct description (10-500 characters)', () => {
      expect(validateRoleDescription('This is a valid description')).toBe(true)
      expect(validateRoleDescription('1234567890')).toBe(true)
    })

    it('should reject description shorter than 10 characters', () => {
      expect(validateRoleDescription('Short')).toBe(false)
      expect(validateRoleDescription('123456789')).toBe(false)
      expect(validateRoleDescription('')).toBe(false)
    })

    it('should reject description longer than 500 characters', () => {
      const longDesc = 'A'.repeat(501)
      expect(validateRoleDescription(longDesc)).toBe(false)
    })

    it('should accept description exactly 500 characters', () => {
      const desc500 = 'A'.repeat(500)
      expect(validateRoleDescription(desc500)).toBe(true)
    })

    it('should accept description exactly 10 characters', () => {
      expect(validateRoleDescription('1234567890')).toBe(true)
    })

    it('should trim whitespace before validation', () => {
      expect(validateRoleDescription('  Valid description here  ')).toBe(true)
      expect(validateRoleDescription('  Short  ')).toBe(false)
    })

    it('should reject only whitespace', () => {
      expect(validateRoleDescription('          ')).toBe(false)
    })

    it('should handle descriptions with newlines', () => {
      expect(validateRoleDescription('Line 1\nLine 2\nLine 3 here')).toBe(true)
    })

    it('should handle descriptions with special characters', () => {
      expect(validateRoleDescription('Access: admin, user & manager roles!')).toBe(true)
    })
  })

  describe('generateRoleId', () => {
    it('should convert role name to kebab-case ID', () => {
      expect(generateRoleId('Admin Role')).toBe('admin-role')
      expect(generateRoleId('Manager')).toBe('manager')
    })

    it('should convert to lowercase', () => {
      expect(generateRoleId('ADMIN')).toBe('admin')
      expect(generateRoleId('AdMiN')).toBe('admin')
    })

    it('should remove special characters', () => {
      expect(generateRoleId('Admin & Manager')).toBe('admin-manager')
      expect(generateRoleId('User@Role!')).toBe('userrole')
    })

    it('should replace multiple spaces with single dash', () => {
      expect(generateRoleId('Admin    Manager')).toBe('admin-manager')
    })

    it('should truncate to 30 characters', () => {
      const longName = 'This is a very long role name that exceeds thirty characters'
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

    it('should handle mixed alphanumeric', () => {
      expect(generateRoleId('Admin123')).toBe('admin123')
    })

    it('should handle underscores', () => {
      expect(generateRoleId('Admin_Role')).toBe('admin_role')
    })

    it('should remove leading/trailing spaces', () => {
      expect(generateRoleId('  Admin Role  ')).toBe('admin-role')
    })
  })

  describe('hasPermission', () => {
    const mockRole: CustomRole = {
      id: 'role-1',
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
      ],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    it('should return true for enabled permission', () => {
      expect(hasPermission(mockRole, 'perm-1')).toBe(true)
      expect(hasPermission(mockRole, 'perm-2')).toBe(true)
    })

    it('should return false for disabled permission', () => {
      expect(hasPermission(mockRole, 'perm-3')).toBe(false)
    })

    it('should return false for non-existent permission', () => {
      expect(hasPermission(mockRole, 'perm-999')).toBe(false)
    })

    it('should handle role with no permissions', () => {
      const emptyRole: CustomRole = {
        ...mockRole,
        permissions: [],
      }

      expect(hasPermission(emptyRole, 'perm-1')).toBe(false)
    })

    it('should handle multiple permissions with same enabled state', () => {
      const allEnabledRole: CustomRole = {
        ...mockRole,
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
        ],
      }

      expect(hasPermission(allEnabledRole, 'perm-1')).toBe(true)
      expect(hasPermission(allEnabledRole, 'perm-2')).toBe(true)
    })
  })

  describe('countActivePermissions', () => {
    it('should count enabled permissions correctly', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test',
        description: 'Test',
        permissions: [
          {
            id: '1',
            name: 'p1',
            description: 'Permission 1',
            enabled: true,
          },
          {
            id: '2',
            name: 'p2',
            description: 'Permission 2',
            enabled: true,
          },
          {
            id: '3',
            name: 'p3',
            description: 'Permission 3',
            enabled: false,
          },
        ],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(2)
    })

    it('should return 0 for role with no permissions', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test',
        description: 'Test',
        permissions: [],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(0)
    })

    it('should return 0 when all permissions disabled', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test',
        description: 'Test',
        permissions: [
          {
            id: '1',
            name: 'p1',
            description: 'Permission 1',
            enabled: false,
          },
          {
            id: '2',
            name: 'p2',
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

    it('should count all permissions when all enabled', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test',
        description: 'Test',
        permissions: Array.from({ length: 10 }, (_, i) => ({
          id: `perm-${i}`,
          name: `Permission ${i}`,
          description: `Description ${i}`,
          enabled: true,
        })),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(10)
    })

    it('should handle large number of permissions', () => {
      const role: CustomRole = {
        id: 'role-1',
        name: 'Test',
        description: 'Test',
        permissions: Array.from({ length: 100 }, (_, i) => ({
          id: `perm-${i}`,
          name: `Permission ${i}`,
          description: `Description ${i}`,
          enabled: i % 2 === 0,
        })),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(countActivePermissions(role)).toBe(50)
    })
  })

  // ── Alias support (transformFeaturesToRoleFeatures) ──────────────────────────
  describe('transformFeaturesToRoleFeatures alias support', () => {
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
