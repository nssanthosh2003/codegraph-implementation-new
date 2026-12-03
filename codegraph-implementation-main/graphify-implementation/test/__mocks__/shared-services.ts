/**
 * Mock for shared services - GraphQL hooks and types
 */

// Mock GraphQL response types
export interface MockGraphQLResponse<T> {
  data?: T
  loading: boolean
  error?: Error | null
  refetch: jest.Mock
}

// Mock useGetRoleFeatureMapping
export const useGetRoleFeatureMapping = jest.fn()

// Mock useGetDefaultFeatureMapping
export const useGetDefaultFeatureMapping = jest.fn()

// Mock useUpdateFeatureMappingAction
export const useUpdateFeatureMappingAction = jest.fn()

// Mock useCreateRole
export const useCreateRole = jest.fn()

// Mock useUpdateRole  
export const useUpdateRole = jest.fn()

// Mock Location hooks
export const useCountries = jest.fn()
export const useCities = jest.fn()
export const useAirports = jest.fn()
export const useCreateCountry = jest.fn()
export const useUpdateCountry = jest.fn()
export const useDeleteCountry = jest.fn()
export const useCreateCity = jest.fn()
export const useUpdateCity = jest.fn()
export const useDeleteCity = jest.fn()
export const useCreateAirport = jest.fn()
export const useUpdateAirport = jest.fn()
export const useDeleteAirport = jest.fn()
export const useCascadeDeleteCountry = jest.fn()
export const useCascadeDeleteCity = jest.fn()
export const useBulkCreateLocation = jest.fn()

// Mock Country hooks
export const useCreateCountry as useCreateCountryService = jest.fn()

// Mock Cities hooks
export const useCreateCity as useCreateCityService = jest.fn()

// Mock SKU Mapping hooks
export const useGetServiceMapping = jest.fn()
export const useCreateSku = jest.fn()
export const useUpdateSku = jest.fn()
export const useDeleteSku = jest.fn()
export const useServicesDropdown = jest.fn()

// Mock SKU Type hooks
export const useGetSkuTypes = jest.fn()
export const useCreateSkuType = jest.fn()

// Mock SKU Category hooks
export const useGetSkuCategories = jest.fn()
export const useCreateSkuCategory = jest.fn()

// ActionItem enum
export enum ActionItem {
  Show = 'show',
  Hide = 'hide',
  Disable = 'disable'
}
