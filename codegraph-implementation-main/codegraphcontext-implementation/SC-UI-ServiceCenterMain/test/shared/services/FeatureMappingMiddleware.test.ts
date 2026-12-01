import { isFeatureMappingEnabled } from '@/shared/services/middleware/feature-mapping/utils/feature-mapping.utils'
import { componentMiddleWare } from '@/shared/services/middleware/feature-mapping/component.middleware'
import { fieldMiddleWare } from '@/shared/services/middleware/feature-mapping/field.middleware'

const featureMapping = {
  features: {
    'feature-1': {
      components: {
        'comp-1': {
          action: { status: 'enable' },
          fields: {
            'field-1': { action: { status: 'required' } },
            'field-2': { action: { status: 'disable' } },
            'field-3': { action: { status: 'hide' } },
            'field-4': { action: { status: 'enable' } },
          },
        },
        'comp-hidden': {
          action: { status: 'hide' },
          fields: {
            'field-1': { action: { status: 'enable' } },
          },
        },
        'comp-disabled': {
          action: { status: 'disable' },
          fields: {
            'field-1': { action: { status: 'enable' } },
          },
        },
      },
    },
  },
}

// ─── isFeatureMappingEnabled ──────────────────────────────────────────────────
describe('isFeatureMappingEnabled', () => {
  it('returns false when env var is undefined', () => {
    delete process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG
    expect(isFeatureMappingEnabled()).toBe(false)
  })

  it('returns true when env var is "true"', () => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'true'
    expect(isFeatureMappingEnabled()).toBe(true)
  })

  it('returns false when env var is "false"', () => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'false'
    expect(isFeatureMappingEnabled()).toBe(false)
  })
})

// ─── componentMiddleWare ──────────────────────────────────────────────────────
describe('componentMiddleWare', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'true'
    componentMiddleWare.setFeatureMappingData(featureMapping as any)
  })

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG
  })

  describe('isEnabled', () => {
    it('returns true for "enable" status', () => {
      expect(componentMiddleWare.isEnabled('feature-1', 'comp-1', false)).toBe(true)
    })

    it('returns false for "hide" status', () => {
      expect(componentMiddleWare.isEnabled('feature-1', 'comp-hidden', true)).toBe(false)
    })

    it('returns false for "disable" status', () => {
      expect(componentMiddleWare.isEnabled('feature-1', 'comp-disabled', true)).toBe(false)
    })

    it('returns defaultValue when component not found', () => {
      expect(componentMiddleWare.isEnabled('feature-1', 'comp-unknown', true)).toBe(true)
      expect(componentMiddleWare.isEnabled('feature-1', 'comp-unknown', false)).toBe(false)
    })

    it('returns defaultValue when feature mapping is disabled', () => {
      process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'false'
      expect(componentMiddleWare.isEnabled('feature-1', 'comp-1', false)).toBe(false)
    })
  })

  describe('isVisible', () => {
    it('returns true for "enable" status', () => {
      expect(componentMiddleWare.isVisible('feature-1', 'comp-1', false)).toBe(true)
    })

    it('returns true for "disable" status (visible but disabled)', () => {
      expect(componentMiddleWare.isVisible('feature-1', 'comp-disabled', false)).toBe(true)
    })

    it('returns false for "hide" status', () => {
      expect(componentMiddleWare.isVisible('feature-1', 'comp-hidden', true)).toBe(false)
    })

    it('returns defaultValue when component not found', () => {
      expect(componentMiddleWare.isVisible('feature-1', 'comp-unknown', true)).toBe(true)
    })

    it('returns defaultValue when feature mapping is disabled', () => {
      process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'false'
      expect(componentMiddleWare.isVisible('feature-1', 'comp-1', false)).toBe(false)
    })
  })

  describe('setFeatureMappingData / getFeatureMappingData', () => {
    it('stores and retrieves feature mapping data', () => {
      componentMiddleWare.setFeatureMappingData(featureMapping as any)
      expect(componentMiddleWare.getFeatureMappingData()).toEqual(featureMapping)
    })
  })
})

// ─── fieldMiddleWare ──────────────────────────────────────────────────────────
describe('fieldMiddleWare', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'true'
    componentMiddleWare.setFeatureMappingData(featureMapping as any)
    fieldMiddleWare.setFeatureMappingData(featureMapping as any)
  })

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG
  })

  describe('isRequired', () => {
    it('returns true for "required" status', () => {
      expect(fieldMiddleWare.isRequired('feature-1', 'comp-1', 'field-1', false)).toBe(true)
    })

    it('returns false for "disable" status', () => {
      expect(fieldMiddleWare.isRequired('feature-1', 'comp-1', 'field-2', true)).toBe(false)
    })

    it('returns defaultValue when field not found', () => {
      expect(fieldMiddleWare.isRequired('feature-1', 'comp-1', 'field-unknown', true)).toBe(true)
    })

    it('returns defaultValue when feature mapping is disabled', () => {
      process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'false'
      expect(fieldMiddleWare.isRequired('feature-1', 'comp-1', 'field-1', false)).toBe(false)
    })

    it('uses GetPermissions data when permissions are loaded', () => {
      fieldMiddleWare.setPermissionsData({
        'create_order.payment.payment_email_address': {
          permissionName: 'DEFAULT',
          granted: 'required',
          restricted: 'optional',
        },
      }, [], [], true)

      expect(fieldMiddleWare.isRequired(
        'feature-1',
        'comp-1',
        'create_order.payment.payment_email_address',
        false,
      )).toBe(true)
    })

    it('uses requiredFields when the permission map has no field entry', () => {
      fieldMiddleWare.setPermissionsData({}, ['create_order.payment.payment_country'], [], true)

      expect(fieldMiddleWare.isRequired(
        'feature-1',
        'comp-1',
        'create_order.payment.payment_country',
        false,
      )).toBe(true)
    })

    afterEach(() => {
      fieldMiddleWare.setPermissionsData(null, [], [], false)
    })
  })

  describe('isEnabled', () => {
    it('returns true when both field and parent component are enabled', () => {
      expect(fieldMiddleWare.isEnabled('feature-1', 'comp-1', 'field-4', false)).toBe(true)
    })

    it('returns false when field is disabled', () => {
      expect(fieldMiddleWare.isEnabled('feature-1', 'comp-1', 'field-2', true)).toBe(false)
    })

    it('returns false when parent component is hidden (field is enabled but parent hides it)', () => {
      expect(fieldMiddleWare.isEnabled('feature-1', 'comp-hidden', 'field-1', true)).toBe(false)
    })

    it('returns defaultValue when field not found', () => {
      expect(fieldMiddleWare.isEnabled('feature-1', 'comp-1', 'field-unknown', true)).toBe(true)
    })

    it('returns defaultValue when feature mapping is disabled', () => {
      process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'false'
      expect(fieldMiddleWare.isEnabled('feature-1', 'comp-1', 'field-4', false)).toBe(false)
    })
  })

  describe('isVisible', () => {
    it('returns true for "required" field with enabled parent', () => {
      expect(fieldMiddleWare.isVisible('feature-1', 'comp-1', 'field-1', false)).toBe(true)
    })

    it('returns true for "disable" field with enabled parent (visible but disabled)', () => {
      expect(fieldMiddleWare.isVisible('feature-1', 'comp-1', 'field-2', false)).toBe(true)
    })

    it('returns false for "hide" field', () => {
      expect(fieldMiddleWare.isVisible('feature-1', 'comp-1', 'field-3', true)).toBe(false)
    })

    it('returns false when parent component is hidden', () => {
      expect(fieldMiddleWare.isVisible('feature-1', 'comp-hidden', 'field-1', true)).toBe(false)
    })

    it('returns defaultValue when field not found', () => {
      expect(fieldMiddleWare.isVisible('feature-1', 'comp-1', 'field-unknown', true)).toBe(true)
    })

    it('returns defaultValue when feature mapping is disabled', () => {
      process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'false'
      expect(fieldMiddleWare.isVisible('feature-1', 'comp-1', 'field-1', false)).toBe(false)
    })
  })

  describe('setFeatureMappingData / getFeatureMappingData', () => {
    it('stores and retrieves feature mapping data', () => {
      fieldMiddleWare.setFeatureMappingData(featureMapping as any)
      expect(fieldMiddleWare.getFeatureMappingData()).toEqual(featureMapping)
    })
  })
})
