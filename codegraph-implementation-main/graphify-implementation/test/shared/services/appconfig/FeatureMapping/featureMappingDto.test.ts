import { print } from 'graphql'
import type { DefaultFeatureMappingV2Response } from '@/shared/services/appconfig/api.models'
import { transformApiResponseToDto } from '@/shared/services/appconfig/FeatureMapping/featureMappingDto'
import {
  ADD_NEW_ROLE,
  GET_DEFAULT_FEATURE_MAPPING,
  GET_ROLE_FEATURE_MAPPING,
} from '@/shared/services/appconfig/FeatureMapping/graphql'

describe('transformApiResponseToDto', () => {
  it('preserves the feature permission in the normalized mapping', () => {
    const response: DefaultFeatureMappingV2Response = {
      featureMapping: {
        feature: [
          {
            featureName: 'Admin Console',
            path: 'admin_console',
            permission: 'manage_admin_console',
          },
        ],
      },
    }

    const dto = transformApiResponseToDto(response)

    expect(dto?.features.admin_console?.permission).toBe('manage_admin_console')
  })

  it('preserves a null feature permission', () => {
    const response: DefaultFeatureMappingV2Response = {
      featureMapping: {
        feature: [
          {
            featureName: 'Admin Console',
            path: 'admin_console',
            permission: null,
          },
        ],
      },
    }

    const dto = transformApiResponseToDto(response)

    expect(dto?.features.admin_console?.permission).toBeNull()
  })
})

describe('feature mapping GraphQL operations', () => {
  it.each([
    ['default mapping', GET_DEFAULT_FEATURE_MAPPING],
    ['role mapping', GET_ROLE_FEATURE_MAPPING],
    ['new role response', ADD_NEW_ROLE],
  ])('requests permission in the %s feature selection', (_name, operation) => {
    expect(print(operation)).toMatch(/feature\s*\{\s*featureName\s+path\s+permission/)
  })
})
