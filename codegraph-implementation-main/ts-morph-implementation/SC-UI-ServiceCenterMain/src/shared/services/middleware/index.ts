/**
 * Feature Mapping Middleware - Main exports
 */

// Main interface and class
export { 
  type IFeatureMiddleware, 
  FeatureMiddleware, 
  featureMiddleware 
} from './feature-mapping.middleware'

// Utility functions
export { FeatureMappingUtils } from './feature-mapping.middleware'

// Convenience functions
export { 
  withFeature, 
  withComponent, 
  withField 
} from './feature-mapping.middleware'

// Types from API models
export type { 
  FeatureMapping, 
  Feature, 
  Component as FeatureComponent, 
  Field 
} from '../services/appconfig/api.models'

export {
    fieldMiddleWare
} from "./feature-mapping/field.middleware";