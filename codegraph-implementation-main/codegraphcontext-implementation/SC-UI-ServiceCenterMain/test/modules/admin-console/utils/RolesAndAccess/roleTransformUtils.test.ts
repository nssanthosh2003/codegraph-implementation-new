/**
 * Unit tests for roleTransformUtils.ts
 * Comprehensive test coverage for role transformation functions
 */

import {
  transformApiRoleToRole,
  getRoleDescription,
  filterRoles,
  formatRoleDate,
} from '@/modules/admin-console/utils/RolesAndAccess/roleTransformUtils'
import type { Role } from '@/modules/admin-console/model/RolesAndAccess/role'
import type { FeatureMappingV2 } from 'src/shared/services/appconfig/api.models'

describe('roleTransformUtils', () => {
  describe('transformApiRoleToRole', () => {
    it('should transform complete API role to UI Role', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Administrator',
        description: 'Full system administrator access',
        isDefaultRole: true,
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result).toEqual({
        id: 'administrator',
        name: 'Administrator',
        title: 'Administrator',
        desc: 'Full system administrator access',
        more: 'Read More',
        isDefaultRole: true,
      })
    })

    it('should handle API role without description', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Manager',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.desc).toBe('')
      expect(result.more).toBe('')
      expect(result.isDefaultRole).toBe(false)
    })

    it('should handle missing role name with default', () => {
      const apiRole: FeatureMappingV2 = {} as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('Unknown Role')
      expect(result.title).toBe('Unknown Role')
      expect(result.id).toBe('unknown-role')
    })

    it('should convert role name to lowercase kebab-case ID', () => {
      const testCases = [
        { input: 'Admin Role', expected: 'admin-role' },
        { input: 'Super Admin', expected: 'super-admin' },
        { input: 'Booking Agent', expected: 'booking-agent' },
        { input: 'MANAGER', expected: 'manager' },
      ]

      testCases.forEach(({ input, expected }) => {
        const apiRole: FeatureMappingV2 = { role: input } as any
        const result = transformApiRoleToRole(apiRole)
        expect(result.id).toBe(expected)
      })
    })

    it('should handle empty role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: '',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('Unknown Role')
      expect(result.id).toBe('unknown-role')
    })

    it('should handle whitespace in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: '  Admin  Manager  ',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('  Admin  Manager  ')
      expect(result.id).toBe('admin-manager')
    })

    it('should set more field to "Read More" when description exists', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
        description: 'Admin access',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.more).toBe('Read More')
    })

    it('should set more field to empty when description missing', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.more).toBe('')
    })

    it('should handle isDefaultRole as false by default', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Custom Role',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.isDefaultRole).toBe(false)
    })

    it('should preserve isDefaultRole when true', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
        isDefaultRole: true,
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.isDefaultRole).toBe(true)
    })

    it('should handle special characters in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin & Manager',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('Admin & Manager')
      expect(result.id).toBe('admin-&-manager')
    })

    it('should handle numeric characters in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin Level 2',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('Admin Level 2')
      expect(result.id).toBe('admin-level-2')
    })

    it('should handle very long role names', () => {
      const longName = 'A'.repeat(100)
      const apiRole: FeatureMappingV2 = {
        role: longName,
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe(longName)
      expect(result.id.length).toBe(100)
    })

    it('should handle very long descriptions', () => {
      const longDesc = 'B'.repeat(500)
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
        description: longDesc,
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.desc).toBe(longDesc)
    })

    it('should handle unicode characters in role name', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Administrador',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.name).toBe('Administrador')
    })

    it('should handle description with newlines', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
        description: 'Line 1\nLine 2\nLine 3',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.desc).toBe('Line 1\nLine 2\nLine 3')
    })

    it('should handle description with HTML tags', () => {
      const apiRole: FeatureMappingV2 = {
        role: 'Admin',
        description: '<b>Bold</b> text',
      } as any

      const result = transformApiRoleToRole(apiRole)

      expect(result.desc).toBe('<b>Bold</b> text')
    })
  })

  describe('getRoleDescription', () => {
    it('should return API description when provided', () => {
      expect(getRoleDescription('Full access to system')).toBe('Full access to system')
    })

    it('should return empty string when undefined', () => {
      expect(getRoleDescription(undefined)).toBe('')
    })

    it('should return empty string when empty string', () => {
      expect(getRoleDescription('')).toBe('')
    })

    it('should handle long descriptions', () => {
      const longDesc = 'A'.repeat(1000)
      expect(getRoleDescription(longDesc)).toBe(longDesc)
    })

    it('should handle descriptions with special characters', () => {
      const desc = 'Access: admin, user & manager'
      expect(getRoleDescription(desc)).toBe(desc)
    })

    it('should handle descriptions with newlines', () => {
      const desc = 'Line 1\nLine 2'
      expect(getRoleDescription(desc)).toBe(desc)
    })

    it('should handle descriptions with tabs', () => {
      const desc = 'Item\tValue'
      expect(getRoleDescription(desc)).toBe(desc)
    })

    it('should handle descriptions with quotes', () => {
      const desc = 'Description with "quotes"'
      expect(getRoleDescription(desc)).toBe(desc)
    })

    it('should handle whitespace-only string', () => {
      expect(getRoleDescription('   ')).toBe('   ')
    })

    it('should handle single character', () => {
      expect(getRoleDescription('A')).toBe('A')
    })

    it('should handle numeric strings', () => {
      expect(getRoleDescription('123')).toBe('123')
    })

    it('should handle descriptions with unicode', () => {
      expect(getRoleDescription('管理员描述')).toBe('管理员描述')
    })
  })

  describe('filterRoles', () => {
    const mockRoles: Role[] = [
      {
        id: 'admin',
        name: 'Admin',
        title: 'Administrator',
        desc: 'Full system access and control',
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
        title: 'View Only Access',
        desc: 'Read-only system access',
        isDefaultRole: true,
      },
      {
        id: 'support',
        name: 'Support',
        title: 'Customer Support',
        desc: 'Handle customer inquiries',
        isDefaultRole: false,
      },
    ]

    it('should return all roles when query is empty', () => {
      const result = filterRoles(mockRoles, '')
      expect(result).toHaveLength(5)
      expect(result).toEqual(mockRoles)
    })

    it('should return all roles when query is whitespace', () => {
      const result = filterRoles(mockRoles, '   ')
      expect(result).toHaveLength(5)
    })

    it('should filter by title (case insensitive)', () => {
      const result = filterRoles(mockRoles, 'admin')
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('admin')
    })

    it('should filter by description', () => {
      const result = filterRoles(mockRoles, 'bookings')
      expect(result).toHaveLength(2)
      expect(result.map((r) => r.id)).toContain('manager')
      expect(result.map((r) => r.id)).toContain('agent')
    })

    it('should handle case insensitive search', () => {
      const result = filterRoles(mockRoles, 'MANAGER')
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('manager')
    })

    it('should handle partial matches', () => {
      const result = filterRoles(mockRoles, 'view')
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('viewer')
    })

    it('should match across both title and description', () => {
      const result = filterRoles(mockRoles, 'access')
      expect(result).toHaveLength(2)
      const ids = result.map((r) => r.id)
      expect(ids).toContain('admin')
      expect(ids).toContain('viewer')
    })

    it('should return empty array when no matches', () => {
      const result = filterRoles(mockRoles, 'nonexistent')
      expect(result).toHaveLength(0)
    })

    it('should handle special characters in search', () => {
      const result = filterRoles(mockRoles, 'read-only')
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('viewer')
    })

    it('should handle numeric search', () => {
      const rolesWithNumbers: Role[] = [
        {
          id: 'admin-2',
          name: 'Admin 2',
          title: 'Admin Level 2',
          desc: 'Level 2 administrator',
          isDefaultRole: false,
        },
      ]
      const result = filterRoles(rolesWithNumbers, '2')
      expect(result).toHaveLength(1)
    })

    it('should handle empty roles array', () => {
      const result = filterRoles([], 'admin')
      expect(result).toHaveLength(0)
    })

    it('should trim search query', () => {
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

    it('should handle multiple word search', () => {
      const result = filterRoles(mockRoles, 'system access')
      expect(result.length).toBeGreaterThan(0)
    })

    it('should match substring in middle of words', () => {
      const result = filterRoles(mockRoles, 'age')
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('manager')
    })

    it('should handle search with punctuation', () => {
      const rolesWithPunctuation: Role[] = [
        {
          id: 'test',
          name: 'Test',
          title: 'Test Role',
          desc: 'Role with punctuation: admin, user.',
          isDefaultRole: false,
        },
      ]
      const result = filterRoles(rolesWithPunctuation, 'admin')
      expect(result).toHaveLength(1)
    })
  })

  describe('formatRoleDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2024-01-15T14:30:00Z')
      const result = formatRoleDate(date)

      expect(result).toContain('Jan')
      expect(result).toContain('15')
      expect(result).toContain('2024')
    })

    it('should include time in formatted output', () => {
      const date = new Date('2024-01-15T14:30:00Z')
      const result = formatRoleDate(date)

      expect(result).toMatch(/\d{1,2}:\d{2}/)
    })

    it('should handle different months', () => {
      const months = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ]

      months.forEach((month, index) => {
        const date = new Date(2024, index, 15)
        const result = formatRoleDate(date)
        expect(result).toContain(month)
      })
    })

    it('should handle different years', () => {
      const years = [2020, 2021, 2022, 2023, 2024]

      years.forEach((year) => {
        const date = new Date(year, 0, 1)
        const result = formatRoleDate(date)
        expect(result).toContain(String(year))
      })
    })

    it('should handle different days', () => {
      const date1 = new Date('2024-01-01T12:00:00Z')
      const date2 = new Date('2024-01-31T12:00:00Z')

      const result1 = formatRoleDate(date1)
      const result2 = formatRoleDate(date2)

      expect(result1).toContain('1')
      expect(result2).toContain('31')
    })

    it('should handle midnight times', () => {
      const date = new Date('2024-01-15T00:00:00Z')
      const result = formatRoleDate(date)

      expect(result).toBeTruthy()
    })

    it('should handle noon times', () => {
      const date = new Date('2024-01-15T12:00:00Z')
      const result = formatRoleDate(date)

      expect(result).toBeTruthy()
    })

    it('should handle end of day times', () => {
      const date = new Date('2024-01-15T23:59:59Z')
      const result = formatRoleDate(date)

      expect(result).toBeTruthy()
    })

    it('should be consistent for same date', () => {
      const date = new Date('2024-01-15T14:30:00Z')
      const result1 = formatRoleDate(date)
      const result2 = formatRoleDate(date)

      expect(result1).toBe(result2)
    })

    it('should format different dates differently', () => {
      const date1 = new Date('2024-01-15T14:30:00Z')
      const date2 = new Date('2024-02-20T10:15:00Z')

      const result1 = formatRoleDate(date1)
      const result2 = formatRoleDate(date2)

      expect(result1).not.toBe(result2)
    })

    it('should handle leap year dates', () => {
      const date = new Date('2024-02-29T12:00:00Z')
      const result = formatRoleDate(date)

      expect(result).toContain('Feb')
      expect(result).toContain('29')
      expect(result).toContain('2024')
    })

    it('should handle century boundary dates', () => {
      const date = new Date('2000-01-01T00:00:00Z')
      const result = formatRoleDate(date)

      expect(result).toContain('2000')
    })

    it('should handle far future dates', () => {
      const date = new Date('2099-12-31T23:59:59Z')
      const result = formatRoleDate(date)

      expect(result).toContain('2099')
    })

    it('should handle Date objects created with different constructors', () => {
      const date1 = new Date(2024, 0, 15, 14, 30)
      const date2 = new Date('2024-01-15T14:30:00')
      
      const result1 = formatRoleDate(date1)
      const result2 = formatRoleDate(date2)

      // Both should contain the same date components
      expect(result1).toContain('Jan')
      expect(result2).toContain('Jan')
      expect(result1).toContain('15')
      expect(result2).toContain('15')
    })
  })
})
