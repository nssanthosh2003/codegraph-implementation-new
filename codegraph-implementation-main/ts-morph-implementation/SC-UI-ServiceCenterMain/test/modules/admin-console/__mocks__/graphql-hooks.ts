/**
 * Centralized GraphQL hooks mocks for admin-console testing
 * Mock all GraphQL query and mutation hooks used across the module
 */

export const mockGraphQLQueryResult = {
  data: null,
  loading: false,
  error: null,
  refetch: jest.fn(),
  networkStatus: 7,
  called: true,
}

export const mockGraphQLMutationResult = [
  jest.fn().mockResolvedValue({ data: {} }),
  {
    loading: false,
    error: null,
    data: null,
    called: false,
  },
]

// Roles and Access mocks
export const createMockUseGetRoleFeatureMapping = (overrides = {}) => ({
  data: null,
  loading: false,
  error: null,
  refetch: jest.fn(),
  ...overrides,
})

export const createMockUseCreateRole = () => [
  jest.fn().mockResolvedValue({ data: { createRole: { id: 'new-role' } } }),
  { loading: false, error: null },
]

export const createMockUseUpdateRole = () => [
  jest.fn().mockResolvedValue({ data: { updateRole: { id: 'role-1' } } }),
  { loading: false, error: null },
]

export const createMockUseDeleteRole = () => [
  jest.fn().mockResolvedValue({ data: { deleteRole: true } }),
  { loading: false, error: null },
]

// Fare Family mocks
export const createMockUseFareFamilies = (overrides = {}) => ({
  data: null,
  loading: false,
  error: null,
  refetch: jest.fn(),
  ...overrides,
})

export const createMockUseCreateFareFamily = () => [
  jest.fn().mockResolvedValue({ data: { createFareFamily: { code: 'NEW_FF' } } }),
  { loading: false, error: null },
]

export const createMockUseUpdateFareFamily = () => [
  jest.fn().mockResolvedValue({ data: { updateFareFamily: { code: 'ECONOMY' } } }),
  { loading: false, error: null },
]

export const createMockUseDeleteFareFamily = () => [
  jest.fn().mockResolvedValue({ data: { deleteFareFamily: true } }),
  { loading: false, error: null },
]

// Cabin Types mocks
export const createMockUseCabinTypes = (overrides = {}) => ({
  data: null,
  loading: false,
  error: null,
  refetch: jest.fn(),
  ...overrides,
})

// Location Table mocks
export const createMockUseAirports = (overrides = {}) => ({
  data: null,
  loading: false,
  error: null,
  refetch: jest.fn(),
  ...overrides,
})

export const createMockUseCountries = (overrides = {}) => ({
  data: null,
  loading: false,
  error: null,
  refetch: jest.fn(),
  ...overrides,
})

// Generic mock creator for any GraphQL query
export const createMockQueryHook = (data: any = null, overrides = {}) => ({
  data,
  loading: false,
  error: null,
  refetch: jest.fn(),
  networkStatus: 7,
  called: true,
  ...overrides,
})

// Generic mock creator for any GraphQL mutation
export const createMockMutationHook = (
  mutationFn = jest.fn().mockResolvedValue({ data: {} })
) => [
  mutationFn,
  {
    loading: false,
    error: null,
    data: null,
    called: false,
  },
]
