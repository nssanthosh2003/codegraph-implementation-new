/**
 * Mock data generator helpers for admin-console testing
 * Functions to create mock data with customizable properties
 */

import type { Role } from '@/modules/admin-console/model/RolesAndAccess/role'
import type { FeatureTreeItem } from '@/modules/admin-console/model/featureMapping/featureMapping'

/**
 * Create a mock role with optional overrides
 */
export function createMockRole(overrides: Partial<Role> = {}): Role {
  return {
    id: `role-${Math.random().toString(36).substr(2, 9)}`,
    name: 'Test Role',
    title: 'Test Role Title',
    desc: 'Test role description',
    isDefaultRole: false,
    ...overrides,
  }
}

/**
 * Create multiple mock roles
 */
export function createMockRoles(count: number): Role[] {
  return Array.from({ length: count }, (_, i) =>
    createMockRole({
      id: `role-${i + 1}`,
      name: `Role ${i + 1}`,
      title: `Role ${i + 1} Title`,
    })
  )
}

/**
 * Create a mock feature tree item with optional overrides
 */
export function createMockFeatureTreeItem(
  overrides: Partial<FeatureTreeItem> = {}
): FeatureTreeItem {
  return {
    id: `feature-${Math.random().toString(36).substr(2, 9)}`,
    name: 'Test Feature',
    path: '/test-feature',
    status: 'ENABLE',
    type: 'feature',
    children: [],
    depth: 0,
    uiId: `ui-${Math.random().toString(36).substr(2, 9)}`,
    ...overrides,
  }
}

/**
 * Create a nested feature tree structure
 */
export function createMockFeatureTree(depth: number = 3): FeatureTreeItem[] {
  const createChildren = (currentDepth: number, parentPath: string): FeatureTreeItem[] => {
    if (currentDepth >= depth) return []

    return Array.from({ length: 2 }, (_, i) => ({
      id: `feature-${currentDepth}-${i}`,
      name: `Feature ${currentDepth}-${i}`,
      path: `${parentPath}/feature-${i}`,
      status: 'ENABLE' as const,
      type: 'component' as const,
      depth: currentDepth,
      uiId: `ui-${currentDepth}-${i}`,
      children: createChildren(currentDepth + 1, `${parentPath}/feature-${i}`),
    }))
  }

  return [
    {
      id: 'root-feature',
      name: 'Root Feature',
      path: '/root',
      status: 'ENABLE',
      type: 'feature',
      depth: 0,
      uiId: 'ui-root',
      children: createChildren(1, '/root'),
    },
  ]
}

/**
 * Create mock GraphQL response
 */
export function createMockGraphQLResponse<T>(data: T, hasError: boolean = false) {
  return {
    data: hasError ? null : data,
    loading: false,
    error: hasError ? new Error('GraphQL Error') : null,
    refetch: jest.fn(),
    networkStatus: 7,
    called: true,
  }
}

/**
 * Create mock mutation function
 */
export function createMockMutation<T = any>(returnData: T) {
  return jest.fn().mockResolvedValue({ data: returnData })
}

/**
 * Wait for async operations (useful in tests)
 */
export async function waitForAsync() {
  await new Promise((resolve) => setTimeout(resolve, 0))
}
