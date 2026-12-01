import { passengerConfig } from '../../../../../../src/modules/prime-booking/components/passengers-details/config/Passenger.config.impl'
import { FormType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'

jest.mock('../../../../../../src/ui-key-translation.json', () => ({
  fields: {
    contactCountryExtensionCode: 'create_order.passenger_details.contact_details_form.contact_country_extension_code',
    addressCountry: 'address-country',
    travelDocumentNationality: 'travel-document-nationality',
    travelDocumentIssuanceCountry: 'travel-document-issuance-country',
    passengerLoyaltyProgramCodePassengerForm: 'passenger-loyalty-program',
    passengerMemberIdPassengerForm: 'passenger-member-id',
  },
  components: {},
}))

const makeField = (fieldName: string, ui_id: string, formtype: string, ranking: number, regex: any[], dropdown?: any[]) => ({
  field_name: fieldName,
  field: {
    ui_id,
    formtype,
    ranking,
    field_config: {
      config: {
        regex,
        ...(dropdown ? { dropdown } : {}),
      },
    },
  },
})

const adultPassengerType = {
  code: 'ADT',
  name: 'Adult',
  age_lower_bound: 12,
  age_upper_bound: 100,
  fields: [
    makeField('First Name', 'passenger-firstname', 'personal', 2, [
      { pattern: '^[A-Za-z]+$', errorMessage: 'Invalid first name' },
    ]),
    makeField('Title', 'passenger-title', 'personal', 1, [
      { pattern: '^[a-zA-Z]+$', errorMessage: 'Invalid title' },
    ], [{ name: 'Mr', value: 'mr' }]),
    makeField('Country Code', 'create_order.passenger_details.contact_details_form.contact_country_extension_code', 'contact', 3, [
      { pattern: '^\\+?[0-9]+$', errorMessage: 'Invalid country code' },
    ]),
  ],
}

const countryData = [
  { extension: '+1', countryname: 'United States', countrycode: 'US' },
  { extension: '+44', countryname: 'United Kingdom', countrycode: 'GB' },
]

const frequentFlyerPrograms = [
  { companycode: 'BA', name: 'British Airways' },
  { companycode: 'AA', name: 'American Airlines' },
]

describe('PassengerConfig (Passenger.config.impl)', () => {
  beforeEach(() => {
    passengerConfig.setFieldConfig([adultPassengerType], countryData)
  })

  describe('setFieldConfig', () => {
    it('stores config for each passenger type code', () => {
      expect(passengerConfig.getFieldConfig('ADT')).toBeDefined()
    })

    it('sets typeCode and typeName correctly', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.typeCode).toBe('ADT')
      expect(adt.typeName).toBe('Adult')
    })

    it('converts fields to FieldConfig with correct ui_id', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const uiIds = adt.fieldConfigs.map(f => f.ui_id)
      expect(uiIds).toContain('passenger-firstname')
      expect(uiIds).toContain('passenger-title')
    })

    it('sets formType correctly', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const titleField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-title')
      expect(titleField?.formType).toBe(FormType.PERSONAL)
    })

    it('sets fieldName from field_name wrapper', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.fieldName).toBe('First Name')
    })

    it('sets label equal to field_name', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.label).toBe('First Name')
    })

    it('sets placeholder as "Enter <fieldname lowercase>"', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.placeholder).toBe('Enter first name')
    })

    it('sets range from age bounds', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].range.min).toBe(12)
      expect(adt.fieldConfigs[0].range.max).toBe(100)
    })

    it('sets allowedValues from dropdown config', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const titleField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-title')
      expect(titleField?.allowedValues).toEqual([{ name: 'Mr', value: 'mr' }])
    })

    it('injects country options for contactCountryExtensionCode field', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const countryField = adt.fieldConfigs.find(f => f.ui_id === 'create_order.passenger_details.contact_details_form.contact_country_extension_code')
      expect(countryField?.allowedValues).toEqual([
        { value: '+44', name: 'United Kingdom (+44)', countryCode: 'GB' },
        { value: '+1', name: 'United States (+1)', countryCode: 'US' },
      ])
    })

    it('deduplicates extension options by country code', () => {
      passengerConfig.setFieldConfig([adultPassengerType], [
        { extension: '+1', countryname: 'United States', countrycode: 'US' },
        { extension: '+01', countryname: 'United States Duplicate', countrycode: 'US' },
      ] as any)

      const adt = passengerConfig.getFieldConfig('ADT')
      const countryField = adt.fieldConfigs.find(f => f.ui_id === 'create_order.passenger_details.contact_details_form.contact_country_extension_code')
      expect(countryField?.allowedValues).toHaveLength(1)
    })

    it('injects country name options for address and travel document country fields', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        fields: [
          makeField('Address Country', 'address-country', 'address', 1, []),
          makeField('Nationality', 'travel-document-nationality', 'travelDocument', 2, []),
          makeField('Issuance Country', 'travel-document-issuance-country', 'travelDocument', 3, []),
        ],
      } as any], countryData)

      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].allowedValues).toEqual([
        { value: 'GB', name: 'United Kingdom' },
        { value: 'US', name: 'United States' },
      ])
      expect(adt.fieldConfigs[1].allowedValues).toEqual([
        { value: 'GB', name: 'United Kingdom' },
        { value: 'US', name: 'United States' },
      ])
      expect(adt.fieldConfigs[2].allowedValues).toEqual([
        { value: 'GB', name: 'United Kingdom' },
        { value: 'US', name: 'United States' },
      ])
    })

    it('injects sorted loyalty program options', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        fields: [makeField('Loyalty Program', 'passenger-loyalty-program', 'personal', 1, [])],
      } as any], countryData, frequentFlyerPrograms as any)

      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].allowedValues).toEqual([
        { value: 'AA', name: 'American Airlines' },
        { value: 'BA', name: 'British Airways' },
      ])
    })

    it('sets loyalty field required flag from passenger type config', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        is_loyalty_required: true,
        fields: [
          makeField('Loyalty Program', 'passenger-loyalty-program', 'personal', 1, []),
          makeField('Member Id', 'passenger-member-id', 'personal', 2, []),
        ],
      } as any], countryData, frequentFlyerPrograms as any)

      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].isRequiredByType).toBe(true)
      expect(adt.fieldConfigs[1].isRequiredByType).toBe(true)
    })

    it('leaves non-loyalty field isRequiredByType undefined', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')
      expect(firstNameField?.isRequiredByType).toBeUndefined()
    })

    it('uses empty array for country options when no countryData provided', () => {
      passengerConfig.setFieldConfig([adultPassengerType])
      const adt = passengerConfig.getFieldConfig('ADT')
      const countryField = adt.fieldConfigs.find(f => f.ui_id === 'create_order.passenger_details.contact_details_form.contact_country_extension_code')
      expect(countryField?.allowedValues).toEqual([])
    })

    it('creates validation functions from regex', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')!
      expect(firstNameField.validation).toHaveLength(1)
      expect(typeof firstNameField.validation[0]).toBe('function')
    })

    it('sets empty validation array when no regex config', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        fields: [{
          field_name: 'Test',
          field: { ui_id: 'test', formtype: 'personal', ranking: 1, field_config: { config: {} } },
        }],
      }])
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].validation).toEqual([])
    })

    it('handles missing fields array gracefully', () => {
      passengerConfig.setFieldConfig([{ ...adultPassengerType, fields: undefined as any }])
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs).toHaveLength(0)
    })

    it('skips field entries with no field object', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        fields: [{ field_name: 'Bad', field: null as any }],
      }])
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs).toHaveLength(0)
    })

    it('sorts fields by ranking', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const rankings = adt.fieldConfigs.map(f => {
        const orig = adultPassengerType.fields.find(af => af.field.ui_id === f.ui_id)
        return orig?.field.ranking ?? 0
      })
      for (let i = 1; i < rankings.length; i++) {
        expect(rankings[i]).toBeGreaterThanOrEqual(rankings[i - 1])
      }
    })

    it('overwrites previous config on re-call', () => {
      passengerConfig.setFieldConfig([{ code: 'CHD', name: 'Child', age_lower_bound: 2, age_upper_bound: 12, fields: [] }])
      expect(passengerConfig.getFieldConfig('ADT')).toBeUndefined()
      expect(passengerConfig.getFieldConfig('CHD')).toBeDefined()
    })

    it('defaults range when age bounds are missing', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        age_lower_bound: undefined,
        age_upper_bound: undefined,
      } as any], countryData)

      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].range.min).toBe(0)
      expect(adt.fieldConfigs[0].range.max).toBe(100)
    })

    it('falls back formType to PERSONAL when formtype is missing', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        fields: [makeField('Fallback', 'fallback-field', undefined as any, 1, [])],
      } as any], countryData)

      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].formType).toBe(FormType.PERSONAL)
    })
  })

  describe('getFieldConfig', () => {
    it('returns undefined for unknown type', () => {
      expect(passengerConfig.getFieldConfig('UNKNOWN')).toBeUndefined()
    })

    it('returns correct config for known type', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.typeCode).toBe('ADT')
    })
  })

  describe('regex validator', () => {
    it('returns [true] for matching value', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')!
      expect(firstNameField.validation[0]('John')).toEqual([true])
    })

    it('returns [false, errorMessage] for non-matching value', () => {
      const adt = passengerConfig.getFieldConfig('ADT')
      const firstNameField = adt.fieldConfigs.find(f => f.ui_id === 'passenger-firstname')!
      const [isValid, msg] = firstNameField.validation[0]('John123')
      expect(isValid).toBe(false)
      expect(msg).toBe('Invalid first name')
    })

    it('returns [true] for invalid regex pattern (graceful fallback)', () => {
      passengerConfig.setFieldConfig([{
        ...adultPassengerType,
        fields: [{
          field_name: 'Bad',
          field: {
            ui_id: 'bad-field',
            formtype: 'personal',
            ranking: 1,
            field_config: { config: { regex: [{ pattern: '[invalid(', errorMessage: 'err' }] } },
          },
        }],
      }])
      const adt = passengerConfig.getFieldConfig('ADT')
      expect(adt.fieldConfigs[0].validation[0]('anything')).toEqual([true])
    })
  })
})
