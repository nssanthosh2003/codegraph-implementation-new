import {
  getContactUIKeyToFieldMaps,
  getFirstOptionAsArray,
  getMultiSelectValue,
  getPriorityCountryOptions,
  isValueEmpty,
  removeRequiredErrorsForOptionalPassenger,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/ContactDetails.utils'

describe('ContactDetails.utils', () => {
  describe('getFirstOptionAsArray', () => {
    it('returns empty array when allowedValues is undefined', () => {
      expect(getFirstOptionAsArray(undefined)).toEqual([])
    })

    it('returns empty array when allowedValues is empty', () => {
      expect(getFirstOptionAsArray([])).toEqual([])
    })

    it('returns first option value wrapped in array', () => {
      expect(
        getFirstOptionAsArray([
          { name: 'Email', value: 'EMAIL' },
          { name: 'SMS', value: 'SMS' },
        ])
      ).toEqual(['EMAIL'])
    })
  })

  describe('getMultiSelectValue', () => {
    it('returns existing multi-select values when non-empty', () => {
      expect(getMultiSelectValue(['A', 'B'], [{ name: 'A', value: 'A' }])).toEqual(['A', 'B'])
    })

    it('falls back to first option when current value is undefined', () => {
      expect(getMultiSelectValue(undefined, [{ name: 'A', value: 'A' }])).toEqual(['A'])
    })

    it('falls back to first option when current value is empty array', () => {
      expect(getMultiSelectValue([], [{ name: 'B', value: 'B' }])).toEqual(['B'])
    })

    it('returns empty array when both current value empty and no allowed values', () => {
      expect(getMultiSelectValue([], undefined)).toEqual([])
    })
  })

  describe('getContactUIKeyToFieldMaps', () => {
    it('returns expected mappings with proper multi-value flags', () => {
      expect(getContactUIKeyToFieldMaps()).toEqual([
        { UIKey: 'contactCategory', field: 'contactCategory', isMultiValued: true },
        { UIKey: 'contactPurpose', field: 'purpose', isMultiValued: true },
        { UIKey: 'contactDeviceType', field: 'contactType', isMultiValued: false },
      ])
    })
  })

  describe('isValueEmpty', () => {
    it('returns true for blank string', () => {
      expect(isValueEmpty('   ' as any)).toBe(true)
    })

    it('returns false for non-empty string', () => {
      expect(isValueEmpty('abc' as any)).toBe(false)
    })

    it('returns true for empty array', () => {
      expect(isValueEmpty([] as any)).toBe(true)
    })

    it('returns false for non-empty array', () => {
      expect(isValueEmpty(['x'] as any)).toBe(false)
    })

    it('returns true for email object with empty email', () => {
      expect(isValueEmpty({ tid: 'e1', email: '   ' } as any)).toBe(true)
    })

    it('returns false for email object with email value', () => {
      expect(isValueEmpty({ tid: 'e1', email: 'john@test.com' } as any)).toBe(false)
    })

    it('returns true for mobile object with empty number', () => {
      expect(isValueEmpty({ tid: 'm1', mobileNumber: '' } as any)).toBe(true)
    })

    it('returns false for mobile object with number value', () => {
      expect(isValueEmpty({ tid: 'm1', mobileNumber: '9999999999' } as any)).toBe(false)
    })
  })

  describe('removeRequiredErrorsForOptionalPassenger', () => {
    const scenarios = [
      { condition: true, message: 'Email is required' },
      { condition: true, message: 'Mobile is REQUIRED' },
      { condition: true, message: 'Invalid email format' },
    ]

    it('returns original scenarios when contact is mandatory', () => {
      expect(removeRequiredErrorsForOptionalPassenger(scenarios, true)).toEqual(scenarios)
    })

    it('removes required scenarios when contact is optional', () => {
      expect(removeRequiredErrorsForOptionalPassenger(scenarios, false)).toEqual([
        { condition: true, message: 'Invalid email format' },
      ])
    })
  })

  describe('getPriorityCountryOptions', () => {
    const options = [
      { name: 'India (+91)', value: 'IN' },
      { name: 'United Kingdom (+44)', value: 'UK' },
      { name: 'Australia (+61)', value: 'AU' },
      { name: 'United States (+1)', value: 'US' },
    ]

    const searchPanelData = {
      countries: [
        {
          countryname: 'United States',
          cities: [
            {
              citycode: 'NYC',
              airports: [{ airportcode: 'JFK' }],
            },
          ],
        },
        {
          countryname: 'United Kingdom',
          cities: [
            {
              citycode: 'LON',
              airports: [{ airportcode: 'LHR' }],
            },
          ],
        },
      ],
    }

    it('returns empty array when options are undefined', () => {
      expect(getPriorityCountryOptions(undefined, 'JFK', 'LHR', searchPanelData)).toEqual([])
    })

    it('sorts alphabetically when no departure/arrival countries are found', () => {
      expect(getPriorityCountryOptions(options, 'XXX', 'YYY', searchPanelData)).toEqual([
        { name: 'Australia (+61)', value: 'AU' },
        { name: 'India (+91)', value: 'IN' },
        { name: 'United Kingdom (+44)', value: 'UK' },
        { name: 'United States (+1)', value: 'US' },
      ])
    })

    it('prioritizes departure then arrival country using airport code match', () => {
      expect(getPriorityCountryOptions(options, 'JFK', 'LHR', searchPanelData)).toEqual([
        { name: 'United States (+1)', value: 'US' },
        { name: 'United Kingdom (+44)', value: 'UK' },
        { name: 'Australia (+61)', value: 'AU' },
        { name: 'India (+91)', value: 'IN' },
      ])
    })

    it('matches city code and handles whitespace/case-insensitive input', () => {
      expect(getPriorityCountryOptions(options, ' nyc ', ' lon ', searchPanelData)).toEqual([
        { name: 'United States (+1)', value: 'US' },
        { name: 'United Kingdom (+44)', value: 'UK' },
        { name: 'Australia (+61)', value: 'AU' },
        { name: 'India (+91)', value: 'IN' },
      ])
    })

    it('does not duplicate priority country when departure and arrival are same', () => {
      expect(getPriorityCountryOptions(options, 'JFK', 'NYC', searchPanelData)).toEqual([
        { name: 'United States (+1)', value: 'US' },
        { name: 'Australia (+61)', value: 'AU' },
        { name: 'India (+91)', value: 'IN' },
        { name: 'United Kingdom (+44)', value: 'UK' },
      ])
    })
  })
})
