/**
 * Test fixtures for Roles and Access module
 * Contains mock data for roles, permissions, and feature mappings
 */

import type { Role } from '@/modules/admin-console/model/RolesAndAccess/role'

export const mockRole: Role = {
  id: 'role-1',
  name: 'Admin',
  title: 'Administrator',
  desc: 'Full system access',
  isDefaultRole: true,
}

export const mockCustomRole: Role = {
  id: 'role-2',
  name: 'Manager',
  title: 'Manager Role',
  desc: 'Limited management access',
  more: 'Can manage users and bookings',
  isDefaultRole: false,
}

export const mockRoles: Role[] = [
  mockRole,
  mockCustomRole,
  {
    id: 'role-3',
    name: 'Agent',
    title: 'Booking Agent',
    desc: 'Basic booking access',
    isDefaultRole: false,
  },
  {
    id: 'role-4',
    name: 'Viewer',
    title: 'View Only',
    desc: 'Read-only access',
    isDefaultRole: true,
  },
]

export const mockRoleFeatureMapping = {
  __typename: 'FeatureMappingV2',
  id: 'role-1',
  name: 'Admin',
  description: 'Administrator role with full access',
  features: [
    {
      __typename: 'Feature',
      id: 'feature-1',
      name: 'Flight Search',
      status: 'ENABLE',
      children: [],
    },
    {
      __typename: 'Feature',
      id: 'feature-2',
      name: 'Booking Management',
      status: 'ENABLE',
      children: [],
    },
  ],
}

export const mockEmptyRole: Role = {
  id: '',
  name: '',
  title: '',
  desc: '',
  isDefaultRole: false,
}
