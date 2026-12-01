// Role transformation utilities
export {
  transformApiRoleToRole,
  getRoleDescription,
  filterRoles,
  formatRoleDate
} from './roleTransformUtils'

// Role validation utilities
export {
  validateRoleName,
  validateRoleDescription,
  generateRoleId,
  hasPermission,
  countActivePermissions,
  capitalizeRoleName,
  needsReadMore,
  toggleDescriptionInSet,
  isSaveButtonEnabled
} from './roleValidationUtils'

// Feature transformation utilities
export {
  type RoleFeature,
  transformFeaturesToRoleFeatures,
  filterFeaturesBySearch
} from './featureTransformUtils'

// Service utilities
export {
  collectAllFeatureStates,
  executeRoleSave
} from './roleSaveService'

// Handler utilities
export * from './handlers'