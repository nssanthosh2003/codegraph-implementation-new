import { passengerConfig } from '../../../../../../src/modules/prime-booking/components/passengers-details/config/DemoPassenger.config.impl'
import { FormType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'

const adultTypeConfig = {
  code: 'ADT',
  name: 'Adult',
  count: 2,
  age_lower_bound: 12,
  age_upper_bound: 100,
  is_seated: true,
  can_travel_alone: true,
  is_loyalty_required: true,
  fields: [
    {
      field: {
        fieldName: 'First Name',
        ui_id: 'passenger-firstname',
        ranking: 2,
        formType: 'personal',
        config: {
          regex: [{ pattern: '^[A-Za-z]+$', errorMessage: 'Invalid first name' }],
        },
      },
    },
    {
      field: {
        fieldName: 'Title',
        ui_id: 'passenger-title',
        ranking: 1,
        formType: 'personal',
        config: {
          regex: [{ pattern: '^[a-zA-Z]+$', errorMessage: 'Invalid title' }],
          dropdown: [{ name: 'Mr', value: 'mr' }, { name: 'Ms', value: 'ms' }],
        },
      },
    },
    {
      field: {
        fieldName: 'Email',
        ui_id: 'contact-email-id',
        ranking: 3,
        formType: 'contact',
        config: {
          regex: [{ pattern: '^[^@]+@[^@]+$', errorMessage: 'Invalid email' }],
        },
      },
    },
  ],
}

const childTypeConfig = {
  code: 'CHD',
  name: 'Child',
  count: 1,
  age_lower_bound: 2,
  age_upper_bound: 12,
  is_seated: true,
  can_travel_alone: false,
  is_loyalty_required: false,
  fields: [
    {
      field: {
        fieldName: 'Last Name',
        ui_id: 'passenger-lastname',
        ranking: 1,
        formType: 'personal',
        config: { regex: [{ pattern: '^[A-Za-z]+$', errorMessage: 'Invalid last name' }] },
      },
    },
  ],
}

describe('DemoPassengerConfig', () => {
  beforeEach(() => {
    passengerConfig.setFieldConfig([adultTypeConfig, childTypeConfig])
  })

  describe('setFieldConfig', () => {
    it('stores field configs for each passenger type code', () => {
      expect(passengerConfig.getFieldConfig('ADT')).toBeDefined()
      expect(passengerConfig.getFieldConfig('CHD')).toBeDefined()
    })

    it('sets typeCode and typeName correctly', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.typeCode).toBe('ADT')
      expect(adt.typeName).toBe('Adult')
    })

    it('converts fields to FieldConfig format with correct ui_id', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const uiIds = adt.fieldConfigs.map(f => f.ui_id)
      expect(uiIds).toContain('passenger-firstname')
      expect(uiIds).toContain('passenger-title')
      expect(uiIds).toContain('contact-email-id')
    })

    it('sets formType correctly on each field', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const emailField = adt.fieldConfigs.find(f => f.ui_id === 'contact-email-id')
      expect(emailField?.formType).toBe(FormType.CONTACT)

      const titleField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-title')
      expect(titleField?.formType).toBe(FormType.PERSONAL)
    })

    it('sets placeholder as "Enter <fieldname lowercase>"', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.placeholder).toBe('Enter first name')
    })

    it('sets label equal to fieldName', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.label).toBe('First Name')
    })

    it('sets range from age bounds of the type', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].range.min).toBe(12)
      expect(adt.fieldConfigs[0].range.max).toBe(100)
    })

    it('sets allowedValues from dropdown config', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const titleField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-title')
      expect(titleField?.allowedValues).toEqual([{ name: 'Mr', value: 'mr' }, { name: 'Ms', value: 'ms' }])
    })

    it('sets allowedValues to undefined when no dropdown config', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.allowedValues).toBeUndefined()
    })

    it('sorts fields by ranking in ascending order', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const rankings = adt.fieldConfigs.map(f => {
        const original = adultTypeConfig.fields.find(af => af.field.ui_id === f.ui_id)
        return original?.field.ranking ?? 0
      })
      for (let i = 1; i < rankings.length; i++) {
        expect(rankings[i]).toBeGreaterThanOrEqual(rankings[i - 1])
      }
    })

    it('creates validation functions from regex patterns', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.validation).toHaveLength(1)
      expect(typeof firstNameField?.validation[0]).toBe('function')
    })

    it('overwrites previous config when called again', () => {
      passengerConfig.setFieldConfig([childTypeConfig])
      expect(passengerConfig.getFieldConfig('ADT')).toBeUndefined()
      expect(passengerConfig.getFieldConfig('CHD')).toBeDefined()
    })

    it('handles empty fields array gracefully', () => {
      passengerConfig.setFieldConfig([{ ...adultTypeConfig, fields: [] }])
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs).toHaveLength(0)
    })

    it('handles multiple passenger types in one call', () => {
      const result = passengerConfig.getFieldConfig('CHD')
      expect(result.typeCode).toBe('CHD')
      expect(result.typeName).toBe('Child')
      expect(result.fieldConfigs).toHaveLength(1)
    })
  })

  describe('getFieldConfig', () => {
    it('returns undefined for unknown passenger type', () => {
      expect(passengerConfig.getFieldConfig('UNKNOWN')).toBeUndefined()
    })

    it('returns the correct wrapper for a known type', () => {
      const chd = passengerConfig.getFieldConfig('CHD')
      expect(chd.typeCode).toBe('CHD')
      expect(chd.fieldConfigs[0].ui_id).toBe('passenger-lastname')
    })
  })

  describe('regex validator (via validation functions)', () => {
    it('returns [true] for a value matching the pattern', () => {
      passengerConfig.setFieldConfig([adultTypeConfig])
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')!
      const [isValid] = firstNameField.validation[0]('John')
      expect(isValid).toBe(true)
    })

    it('returns [false, errorMessage] for a value not matching the pattern', () => {
      passengerConfig.setFieldConfig([adultTypeConfig])
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')!
      const [isValid, errorMsg] = firstNameField.validation[0]('John123')
      expect(isValid).toBe(false)
      expect(errorMsg).toBe('Invalid first name')
    })

    it('returns [true] for invalid regex pattern (graceful fallback)', () => {
      passengerConfig.setFieldConfig([{
        ...adultTypeConfig,
        fields: [{
          field: {
            fieldName: 'Test',
            ui_id: 'test-field',
            ranking: 1,
            formType: 'personal',
            config: { regex: [{ pattern: '[invalid(regex', errorMessage: 'error' }] },
          },
        }],
      }])
      const adt = passengerConfig.getFieldConfig('ADT')
      const [isValid] = adt.fieldConfigs[0].validation[0]('anything')
      expect(isValid).toBe(true)
    })
  })
})
