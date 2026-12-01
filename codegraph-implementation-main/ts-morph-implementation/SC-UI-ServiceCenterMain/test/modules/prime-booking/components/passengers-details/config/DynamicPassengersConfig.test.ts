import { dynamicPassengerConfig } from '../../../../../../src/modules/prime-booking/components/passengers-details/config/DynamicPassengers.config.impl'
import { FormType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'

jest.mock('../../../../../../src/ui-key-translation.json', () => ({
  fields: {
    contactCountryExtensionCode: 'create-order.passenger-details.contact-details-form.contact-country-extension-code',
    addressCountry: 'create-order.passenger-details.address-details-form.address-country',
    travelDocumentNationality: 'create-order.passenger-details.travel-document-details-form.travel-document-nationality',
    travelDocumentIssuanceCountry: 'create-order.passenger-details.travel-document-details-form.travel-document-issuance-country',
    passengerLoyaltyProgramCodePassengerForm: 'create-order.passenger-details.personal-details-form.passenger-loyalty-program-code-passenger-form',
  },
}))

describe('DynamicPassengerConfig', () => {
  const countryData = [
    { extension: '+44', countryname: 'United Kingdom', countrycode: 'GB' },
    { extension: '+1', countryname: 'United States', countrycode: 'US' },
    { extension: '+01', countryname: 'United States Duplicate', countrycode: 'US' },
  ] as any

  const frequentFlyerPrograms = [
    { companycode: 'BA', name: 'British Airways' },
    { companycode: 'AA', name: 'American Airlines' },
  ] as any

  const makePassengerTypeConfig = () => ([
    {
      passengerTypeCode: 'ADT',
      passengerTypeName: 'Adult',
      fieldGroup: [
        {
          groupName: 'create_order.passenger_details.personal_details_form',
          configuredFields: [
            {
              path: 'create-order.passenger-details.personal-details-form.passenger-title',
              fieldName: 'Title',
              fieldAlias: 'Title Label',
              ranking: 2,
              config: {
                dropdown: [
                  { name: 'Mr', value: 'Mr' },
                  { name: 'Ms', code: 'Ms' },
                ],
                regex: [{ pattern: '^[A-Za-z]+$', errorMessage: 'Invalid title' }],
              },
              range: { min: 1, max: 2 },
              required: true,
            },
            {
              path: 'create_order.passenger_details.personal_details_form.passenger_loyalty_program_code_passenger_form',
              fieldName: 'Loyalty Program',
              ranking: 1,
              config: {},
              required: false,
            },
          ],
        },
        {
          groupName: 'create_order.passenger_details.contact_details_form',
          configuredFields: [
            {
              path: 'create_order.passenger_details.contact_details_form.contact_country_extension_code',
              fieldName: 'Country Code',
              ranking: 1,
              config: {},
              required: true,
            },
          ],
        },
        {
          groupName: 'create_order.passenger_details.address_details_form',
          configuredFields: [
            {
              path: 'create_order.passenger_details.address_details_form.address_country',
              fieldName: 'Address Country',
              ranking: 1,
              config: {},
              required: true,
            },
          ],
        },
        {
          groupName: 'create_order.passenger_details.travel_document_details_form',
          configuredFields: [
            {
              path: 'create_order.passenger_details.travel_document_details_form.travel_document_nationality',
              fieldName: 'Nationality',
              ranking: 1,
              config: {},
              required: true,
            },
            {
              path: 'create_order.passenger_details.travel_document_details_form.travel_document_issuance_country',
              fieldName: 'Issuance Country',
              ranking: 2,
              config: {},
              required: true,
            },
          ],
        },
      ],
    },
  ])

  it('returns undefined before config is set for a type', () => {
    expect(dynamicPassengerConfig.getFieldConfig('UNKNOWN')).toBeUndefined()
  })

  it('maps field groups to expected form types and sorts by ranking', () => {
    dynamicPassengerConfig.setFieldConfig(makePassengerTypeConfig() as any, countryData, frequentFlyerPrograms)

    const config = dynamicPassengerConfig.getFieldConfig('ADT')
    expect(config.typeCode).toBe('ADT')
    expect(config.typeName).toBe('Adult')

    const personalFields = config.fieldConfigs.filter(field => field.formType === FormType.PERSONAL)
    expect(personalFields[0].fieldName).toBe('Loyalty Program')
    expect(personalFields[1].fieldName).toBe('Title')

    expect(config.fieldConfigs.some(field => field.formType === FormType.CONTACT)).toBe(true)
    expect(config.fieldConfigs.some(field => field.formType === FormType.ADDRESS)).toBe(true)
    expect(config.fieldConfigs.some(field => field.formType === FormType.TRAVEL_DOCUMENT)).toBe(true)

    const titleField = config.fieldConfigs.find(field => field.ui_id.endsWith('passenger-title'))
    expect(titleField?.validation[0]('123')).toEqual([false, 'Invalid title'])
  })

  it('injects and sorts contact country extension values with dedupe by country code', () => {
    dynamicPassengerConfig.setFieldConfig(makePassengerTypeConfig() as any, countryData, frequentFlyerPrograms)

    const config = dynamicPassengerConfig.getFieldConfig('ADT')
    const contactCountry = config.fieldConfigs.find(field =>
      field.ui_id.endsWith('contact_country_extension_code')
    )

    expect(contactCountry?.allowedValues).toEqual([
      { value: '+1', name: 'United States (+1)', countryCode: 'US' },
      { value: '+44', name: 'United Kingdom (+44)', countryCode: 'GB' },
    ])
  })

  it('injects alphabetical country name options for address and travel document country fields', () => {
    dynamicPassengerConfig.setFieldConfig(makePassengerTypeConfig() as any, countryData, frequentFlyerPrograms)

    const config = dynamicPassengerConfig.getFieldConfig('ADT')
    const addressCountry = config.fieldConfigs.find(field => field.ui_id.endsWith('address_country'))
    const nationality = config.fieldConfigs.find(field => field.ui_id.endsWith('travel_document_nationality'))
    const issuanceCountry = config.fieldConfigs.find(field => field.ui_id.endsWith('travel_document_issuance_country'))

    const expected = [
      { value: 'GB', name: 'United Kingdom' },
      { value: 'US', name: 'United States' },
    ]

    expect(addressCountry?.allowedValues).toEqual(expected)
    expect(nationality?.allowedValues).toEqual(expected)
    expect(issuanceCountry?.allowedValues).toEqual(expected)
  })

  it('injects sorted loyalty program options when loyalty programs are provided', () => {
    dynamicPassengerConfig.setFieldConfig(makePassengerTypeConfig() as any, countryData, frequentFlyerPrograms)

    const config = dynamicPassengerConfig.getFieldConfig('ADT')
    const loyalty = config.fieldConfigs.find(field =>
      field.ui_id.endsWith('passenger_loyalty_program_code_passenger_form')
    )

    expect(loyalty?.allowedValues).toEqual([
      { value: 'AA', name: 'American Airlines' },
      { value: 'BA', name: 'British Airways' },
    ])
  })

  it('falls back safely when regex pattern is invalid', () => {
    const invalidRegexConfig = makePassengerTypeConfig()
    ;(invalidRegexConfig[0].fieldGroup[0].configuredFields[0] as any).config = {
      regex: [{ pattern: '[invalid(', errorMessage: 'bad regex' }],
    }

    dynamicPassengerConfig.setFieldConfig(invalidRegexConfig as any)

    const config = dynamicPassengerConfig.getFieldConfig('ADT')
    const titleField = config.fieldConfigs.find(field =>
      field.ui_id.endsWith('passenger-title')
    )

    expect(titleField?.validation[0]('anything')).toEqual([true])
  })

  it('defaults range to {min: 0, max: 0} when range is absent', () => {
    const noRangeConfig = makePassengerTypeConfig()
    delete (noRangeConfig[0].fieldGroup[0].configuredFields[0] as any).range

    dynamicPassengerConfig.setFieldConfig(noRangeConfig as any)

    const config = dynamicPassengerConfig.getFieldConfig('ADT')
    const titleField = config.fieldConfigs.find(field =>
      field.ui_id.endsWith('passenger-title')
    )

    expect(titleField?.range).toEqual({ min: 0, max: 0 })
  })

  it('handles empty optional datasets and still returns config', () => {
    dynamicPassengerConfig.setFieldConfig(makePassengerTypeConfig() as any)

    const config = dynamicPassengerConfig.getFieldConfig('ADT')
    const loyalty = config.fieldConfigs.find(field =>
      field.ui_id.endsWith('passenger_loyalty_program_code_passenger_form')
    )
    const contactCountry = config.fieldConfigs.find(field =>
      field.ui_id.endsWith('contact_country_extension_code')
    )

    expect(config).toBeDefined()
    expect(loyalty?.allowedValues).toBeUndefined()
    expect(contactCountry?.allowedValues).toEqual([])
  })
})
