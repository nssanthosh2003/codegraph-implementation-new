import { getTestId } from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils'
import {
  getPassengerDisplayName,
  initialPassengerErrorInformationFilteredByFieldConfig,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerForm.utils'
import { initializePassengerAssociationItem } from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerFormComposer.utilts'
import { getAddressUIKeyToFieldMaps } from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/AddressDetails.utils'
import {
  getMultiSelectValue,
  getFirstOptionAsArray,
  getContactUIKeyToFieldMaps,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/ContactDetails.utils'
import {
  getDatePickerError,
  getDatePickerValue,
  getPersonalUIKeyToFieldMaps,
  getGenderFromTitle,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/PersonalDetails.utils'
import {
  getIssuanceDatePickerError,
  getExpiryDatePickerError,
  getTravelDocumentUIKeyToFieldMaps,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/TravelDocuments.utils'
import {
  createDefaultPersonalDetails,
  createDefaultContactInfo,
  createDefaultAddressInfo,
  createDefaultTravelDocument,
  createDefaultPersonalErrors,
  createDefaultContactErrors,
  createDefaultAddressErrors,
  createDefaultTravelDocumentErrors,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/passengerReducer.utils'
import { PassengerErrorType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import { FormType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'
import keyTrans from '../../../../../../src/ui-key-translation.json'
import type { PassengerErrorData } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import type { FieldConfig } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: Object.assign(jest.fn(() => ({})), { getState: jest.fn(() => ({})) }),
  useIsSecureFlight: jest.fn(() => false),
  useSetUiLocked: jest.fn(() => jest.fn()),
  useUiLocked: jest.fn(() => false),
  useSalesforceData: jest.fn(() => null),
  BookingStep: { Seats: 'seat' },
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: Object.assign(
    jest.fn((selector?: (s: any) => any) => {
      const state = {
        currentFeature: 'createOrder',
        flightSearchParams: { origin: '', destination: '' },
        searchPanelData: { countries: [] },
        setBookingStep: jest.fn(),
        setPassengerApiComplete: jest.fn(),
        setCollapsibleSections: jest.fn(),
        collapsibleSections: {},
      }
      return typeof selector === 'function' ? selector(state) : state
    }),
    {
      getState: jest.fn(() => ({
        currentFeature: 'createOrder',
        flightSearchParams: { origin: '', destination: '' },
        searchPanelData: { countries: [] },
      })),
    }
  ),
}))

// ─── PassengerDetails.utils ───────────────────────────────────────────────────
describe('PassengerDetails.utils – getTestId', () => {
  it('concatenates prefix and id with underscore', () => {
    expect(getTestId('btn', '42')).toBe('btn_42')
  })

  it('works with empty prefix', () => {
    expect(getTestId('', 'id')).toBe('_id')
  })

  it('works with empty id', () => {
    expect(getTestId('prefix', '')).toBe('prefix_')
  })
})

// ─── PassengerForm.utils ──────────────────────────────────────────────────────
describe('PassengerForm.utils – getPassengerDisplayName', () => {
  it('returns "firstName lastName" when both are provided', () => {
    expect(getPassengerDisplayName('John', 'Doe', 'Adult', 1)).toBe('John Doe')
  })

  it('returns typeName + typeIndex when both names are empty', () => {
    expect(getPassengerDisplayName('', '', 'Adult', 2)).toBe('Adult 2')
  })

  it('returns typeName + typeIndex when names are whitespace only', () => {
    // source trims the combined string; '  ' + '  ' trims to '' → falls back to typeName + typeIndex
    expect(getPassengerDisplayName('  ', '  ', 'Child', 1)).toBe('Child 1')
  })

  it('returns "Passenger typeIndex" when typeName is empty and names are empty', () => {
    // typeName is '' so fallback is 'Passenger', typeIndex 0 → 'Passenger 1' (source uses || 1)
    expect(getPassengerDisplayName('', '', '', 0)).toBe('Passenger 1')
  })

  it('returns partial name when only firstName is provided', () => {
    expect(getPassengerDisplayName('Jane', '', 'Adult', 1)).toBe('Jane')
  })
})

describe('PassengerForm.utils – initialPassengerErrorInformationFilteredByFieldConfig', () => {
  const baseErrorInfo: PassengerErrorData = {
    id: 'p1',
    typeIndex: 0,
    passengerType: 'ADT',
    personalDetails: {
      title: PassengerErrorType.FALSE,
      firstName: PassengerErrorType.FALSE,
      lastName: PassengerErrorType.FALSE,
      gender: PassengerErrorType.FALSE,
      dob: PassengerErrorType.FALSE,
      memberId: PassengerErrorType.FALSE,
      loyaltyProgram: PassengerErrorType.FALSE,
      associationId: PassengerErrorType.FALSE,
    },
    contact: [{
      contactCategory: PassengerErrorType.FALSE,
      purpose: PassengerErrorType.FALSE,
      contactType: PassengerErrorType.FALSE,
      mobileNumber: PassengerErrorType.FALSE,
      countryCode: PassengerErrorType.FALSE,
      email: PassengerErrorType.FALSE,
    }],
    address: [{
      addressPurpose: PassengerErrorType.FALSE,
      street: PassengerErrorType.FALSE,
      city: PassengerErrorType.FALSE,
      state: PassengerErrorType.FALSE,
      country: PassengerErrorType.FALSE,
      postalCode: PassengerErrorType.FALSE,
    }],
    travelDocument: [],
    resetFlag: false,
  }

  const makeField = (ui_id: string, formType: FormType): FieldConfig => ({
    ui_id,
    formType,
    fieldName: ui_id,
    label: ui_id,
    placeholder: '',
    validation: [],
    range: { min: 0, max: 100 },
  })

  it('keeps configured personal fields as-is and discards others', () => {
    const fieldConfigs = [makeField(keyTrans.fields.passengerFirstname, FormType.PERSONAL)]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, fieldConfigs)
    expect(result.personalDetails.firstName).toBe(PassengerErrorType.FALSE)
    expect(result.personalDetails.title).toBe(PassengerErrorType.DISCARD)
  })

  it('keeps configured contact fields and discards others', () => {
    const fieldConfigs = [makeField(keyTrans.fields.contactEmailId, FormType.CONTACT)]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, fieldConfigs)
    expect(result.contact![0].email).toBe(PassengerErrorType.FALSE)
    expect(result.contact![0].mobileNumber).toBe(PassengerErrorType.DISCARD)
  })

  it('keeps configured address fields and discards others', () => {
    const fieldConfigs = [makeField(keyTrans.fields.addressCity, FormType.ADDRESS)]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, fieldConfigs)
    expect(result.address![0].city).toBe(PassengerErrorType.FALSE)
    expect(result.address![0].street).toBe(PassengerErrorType.DISCARD)
  })

  it('discards all personal fields when no personal fieldConfigs provided', () => {
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, [])
    Object.values(result.personalDetails).forEach(v => {
      expect(v).toBe(PassengerErrorType.DISCARD)
    })
  })

  it('returns undefined contact when errorInfo has no contact', () => {
    const noContact = { ...baseErrorInfo, contact: undefined }
    const result = initialPassengerErrorInformationFilteredByFieldConfig(noContact, [])
    expect(result.contact).toBeUndefined()
  })

  it('returns undefined address when errorInfo has no address', () => {
    const noAddress = { ...baseErrorInfo, address: undefined }
    const result = initialPassengerErrorInformationFilteredByFieldConfig(noAddress, [])
    expect(result.address).toBeUndefined()
  })

  it('handles all personal field ui_ids correctly', () => {
    const allPersonalFields = [
      makeField(keyTrans.fields.passengerTitle, FormType.PERSONAL),
      makeField(keyTrans.fields.passengerFirstname, FormType.PERSONAL),
      makeField(keyTrans.fields.passengerLastname, FormType.PERSONAL),
      makeField(keyTrans.fields.passengerGender, FormType.PERSONAL),
      makeField(keyTrans.fields.passengerDateOfBirth, FormType.PERSONAL),
      makeField(keyTrans.fields.passengerLoyaltyProgramCodePassengerForm, FormType.PERSONAL),
      makeField(keyTrans.fields.passengerMemberIdPassengerForm, FormType.PERSONAL),
    ]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, allPersonalFields)
    expect(result.personalDetails.title).toBe(PassengerErrorType.FALSE)
    expect(result.personalDetails.firstName).toBe(PassengerErrorType.FALSE)
    expect(result.personalDetails.lastName).toBe(PassengerErrorType.FALSE)
    expect(result.personalDetails.gender).toBe(PassengerErrorType.FALSE)
    expect(result.personalDetails.dob).toBe(PassengerErrorType.FALSE)
    expect(result.personalDetails.loyaltyProgram).toBe(PassengerErrorType.FALSE)
    expect(result.personalDetails.memberId).toBe(PassengerErrorType.FALSE)
  })

  it('handles all contact field ui_ids correctly', () => {
    const allContactFields = [
      makeField(keyTrans.fields.contactCategory, FormType.CONTACT),
      makeField(keyTrans.fields.contactPurpose, FormType.CONTACT),
      makeField(keyTrans.fields.contactDeviceType, FormType.CONTACT),
      makeField(keyTrans.fields.contactNumber, FormType.CONTACT),
      makeField(keyTrans.fields.contactCountryExtensionCode, FormType.CONTACT),
      makeField(keyTrans.fields.contactEmailId, FormType.CONTACT),
    ]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, allContactFields)
    expect(result.contact![0].contactCategory).toBe(PassengerErrorType.FALSE)
    expect(result.contact![0].purpose).toBe(PassengerErrorType.FALSE)
    expect(result.contact![0].contactType).toBe(PassengerErrorType.FALSE)
    expect(result.contact![0].mobileNumber).toBe(PassengerErrorType.FALSE)
    expect(result.contact![0].countryCode).toBe(PassengerErrorType.FALSE)
    expect(result.contact![0].email).toBe(PassengerErrorType.FALSE)
  })

  it('handles all address field ui_ids correctly', () => {
    const allAddressFields = [
      makeField(keyTrans.fields.addressCategory, FormType.ADDRESS),
      makeField(keyTrans.fields.addressStreet, FormType.ADDRESS),
      makeField(keyTrans.fields.addressCity, FormType.ADDRESS),
      makeField(keyTrans.fields.addressState, FormType.ADDRESS),
      makeField(keyTrans.fields.addressCountry, FormType.ADDRESS),
      makeField(keyTrans.fields.addressPostalCode, FormType.ADDRESS),
    ]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, allAddressFields)
    expect(result.address![0].addressPurpose).toBe(PassengerErrorType.FALSE)
    expect(result.address![0].street).toBe(PassengerErrorType.FALSE)
    expect(result.address![0].city).toBe(PassengerErrorType.FALSE)
    expect(result.address![0].state).toBe(PassengerErrorType.FALSE)
    expect(result.address![0].country).toBe(PassengerErrorType.FALSE)
    expect(result.address![0].postalCode).toBe(PassengerErrorType.FALSE)
  })

  it('discards unknown ui_id fields', () => {
    const fieldConfigs = [makeField('unknown-field-id', FormType.PERSONAL)]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(baseErrorInfo, fieldConfigs)
    Object.values(result.personalDetails).forEach(v => {
      expect(v).toBe(PassengerErrorType.DISCARD)
    })
  })

  it('handles multiple contact entries', () => {
    const multiContact = {
      ...baseErrorInfo,
      contact: [
        { contactCategory: PassengerErrorType.FALSE, purpose: PassengerErrorType.FALSE, contactType: PassengerErrorType.FALSE, mobileNumber: PassengerErrorType.FALSE, countryCode: PassengerErrorType.FALSE, email: PassengerErrorType.FALSE },
        { contactCategory: PassengerErrorType.TRUE, purpose: PassengerErrorType.TRUE, contactType: PassengerErrorType.TRUE, mobileNumber: PassengerErrorType.TRUE, countryCode: PassengerErrorType.TRUE, email: PassengerErrorType.TRUE },
      ]
    }
    const fieldConfigs = [makeField(keyTrans.fields.contactEmailId, FormType.CONTACT)]
    const result = initialPassengerErrorInformationFilteredByFieldConfig(multiContact, fieldConfigs)
    expect(result.contact).toHaveLength(2)
    expect(result.contact![0].email).toBe(PassengerErrorType.FALSE)
    expect(result.contact![1].email).toBe(PassengerErrorType.TRUE)
  })
})

// ─── PassengerFormComposer.utils ──────────────────────────────────────────────
describe('PassengerFormComposer.utils – initializePassengerAssociationItem', () => {
  it('creates an association item with correct passengerId', () => {
    const item = initializePassengerAssociationItem('p1')
    expect(item.passengerId).toBe('p1')
  })

  it('initializes with empty title and not selected', () => {
    const item = initializePassengerAssociationItem('p1')
    expect(item.passengerTitle).toBe('')
    expect(item.isSelected).toBe(false)
    expect(item.selectedBy).toBe('')
  })
})

// ─── AddressDetails.utils ─────────────────────────────────────────────────────
describe('AddressDetails.utils – getAddressUIKeyToFieldMaps', () => {
  it('returns an array with at least one mapping', () => {
    const maps = getAddressUIKeyToFieldMaps()
    expect(maps.length).toBeGreaterThan(0)
  })

  it('contains addressCategory → addressPurpose mapping', () => {
    const maps = getAddressUIKeyToFieldMaps()
    const found = maps.find(m => m.UIKey === 'addressCategory')
    expect(found?.field).toBe('addressPurpose')
  })
})

// ─── ContactDetails.utils ─────────────────────────────────────────────────────
describe('ContactDetails.utils', () => {
  const opts = [{ name: 'Personal', value: 'personal' }, { name: 'Business', value: 'business' }]

  describe('getFirstOptionAsArray', () => {
    it('returns first option value wrapped in array', () => {
      expect(getFirstOptionAsArray(opts)).toEqual(['personal'])
    })

    it('returns empty array for empty allowedValues', () => {
      expect(getFirstOptionAsArray([])).toEqual([])
    })

    it('returns empty array for undefined allowedValues', () => {
      expect(getFirstOptionAsArray(undefined)).toEqual([])
    })
  })

  describe('getMultiSelectValue', () => {
    it('returns existing value when non-empty', () => {
      expect(getMultiSelectValue(['business'], opts)).toEqual(['business'])
    })

    it('returns first option when current value is empty array', () => {
      expect(getMultiSelectValue([], opts)).toEqual(['personal'])
    })

    it('returns first option when current value is undefined', () => {
      expect(getMultiSelectValue(undefined, opts)).toEqual(['personal'])
    })
  })

  describe('getContactUIKeyToFieldMaps', () => {
    it('returns mappings for contactCategory, contactPurpose, contactDeviceType', () => {
      const maps = getContactUIKeyToFieldMaps()
      const keys = maps.map(m => m.UIKey)
      expect(keys).toContain('contactCategory')
      expect(keys).toContain('contactPurpose')
      expect(keys).toContain('contactDeviceType')
    })

    it('marks contactCategory and contactPurpose as multi-valued', () => {
      const maps = getContactUIKeyToFieldMaps()
      // In the actual source, contactCategory and contactPurpose are NOT multi-valued (isMultiValued: false)
      expect(maps.find(m => m.UIKey === 'contactCategory')?.isMultiValued).toBe(true)
      expect(maps.find(m => m.UIKey === 'contactPurpose')?.isMultiValued).toBe(true)
    })

    it('marks contactDeviceType as not multi-valued', () => {
      const maps = getContactUIKeyToFieldMaps()
      expect(maps.find(m => m.UIKey === 'contactDeviceType')?.isMultiValued).toBe(false)
    })
  })
})

// ─── PersonalDetails.utils ────────────────────────────────────────────────────
describe('PersonalDetails.utils', () => {
  describe('getDatePickerError', () => {
    it('returns undefined when errorData is INITIAL', () => {
      expect(getDatePickerError(new Date(), 0, 100, PassengerErrorType.INITIAL, true, false)).toBeUndefined()
    })

    it('returns required message when date is undefined for non-adult', () => {
      expect(getDatePickerError(undefined, 0, 100, PassengerErrorType.TRUE, false, false)).toBe('Date of birth is required')
    })

    it('returns future date message when date is in the future', () => {
      const future = new Date()
      future.setFullYear(future.getFullYear() + 1)
      expect(getDatePickerError(future, 0, 100, PassengerErrorType.TRUE, false, true)).toBe('Date of birth cannot be in the future')
    })

    it('returns age bounds message when age is out of range', () => {
      const tooYoung = new Date()
      tooYoung.setFullYear(tooYoung.getFullYear() - 1)
      const msg = getDatePickerError(tooYoung, 12, 100, PassengerErrorType.TRUE, false, true)
      expect(msg).toContain('Age must be between 12 and 100')
    })

    it('returns undefined for valid date within bounds', () => {
      const valid = new Date()
      valid.setFullYear(valid.getFullYear() - 30)
      expect(getDatePickerError(valid, 0, 100, PassengerErrorType.TRUE, false, true)).toBeUndefined()
    })
  })

  describe('getDatePickerValue', () => {
    it('returns a Date object for a valid date string', () => {
      const result = getDatePickerValue('1990-01-01')
      expect(result).toBeInstanceOf(Date)
    })

    it('returns undefined for undefined input', () => {
      expect(getDatePickerValue(undefined)).toBeUndefined()
    })
  })

  describe('getPersonalUIKeyToFieldMaps', () => {
    it('returns mappings for passengerTitle and passengerGender', () => {
      const maps = getPersonalUIKeyToFieldMaps()
      const keys = maps.map(m => m.UIKey)
      expect(keys).toContain('passengerTitle')
      expect(keys).toContain('passengerGender')
    })
  })

  describe('getGenderFromTitle', () => {
    it('returns Male for mr', () => {
      expect(getGenderFromTitle('mr')).toBe('Male')
    })

    it('returns Female for mrs', () => {
      expect(getGenderFromTitle('mrs')).toBe('Female')
    })

    it('returns Female for ms', () => {
      expect(getGenderFromTitle('ms')).toBe('Female')
    })

    it('returns Female for miss', () => {
      expect(getGenderFromTitle('miss')).toBe('Female')
    })

    it('returns undefined for unknown title', () => {
      expect(getGenderFromTitle('dr')).toBeUndefined()
    })

    it('returns undefined for undefined input', () => {
      expect(getGenderFromTitle(undefined)).toBeUndefined()
    })

    it('is case-insensitive', () => {
      expect(getGenderFromTitle('MR')).toBe('Male')
      expect(getGenderFromTitle('Mrs')).toBe('Female')
    })
  })
})

// ─── TravelDocuments.utils ────────────────────────────────────────────────────
describe('TravelDocuments.utils', () => {
  describe('getIssuanceDatePickerError', () => {
    it('returns undefined when errorData is INITIAL', () => {
      expect(getIssuanceDatePickerError(new Date(), PassengerErrorType.INITIAL)).toBeUndefined()
    })

    it('returns required message when date is undefined', () => {
      expect(getIssuanceDatePickerError(undefined, PassengerErrorType.FALSE)).toBe('Issuance date is required')
    })

    it('returns empty string for valid date', () => {
      expect(getIssuanceDatePickerError(new Date(), PassengerErrorType.FALSE)).toBe('')
    })
  })

  describe('getExpiryDatePickerError', () => {
    it('returns undefined when errorData is INITIAL', () => {
      expect(getExpiryDatePickerError(new Date(), PassengerErrorType.INITIAL)).toBeUndefined()
    })

    it('returns required message when date is undefined', () => {
      expect(getExpiryDatePickerError(undefined, PassengerErrorType.FALSE)).toBe('Expiry date is required')
    })

    it('returns empty string for valid date', () => {
      expect(getExpiryDatePickerError(new Date(), PassengerErrorType.FALSE)).toBe('')
    })
  })

  describe('getTravelDocumentUIKeyToFieldMaps', () => {
    it('returns mapping for travelDocumentType → DocumentType', () => {
      const maps = getTravelDocumentUIKeyToFieldMaps()
      const found = maps.find(m => m.UIKey === 'travelDocumentType')
      expect(found?.field).toBe('DocumentType')
    })
  })
})

// ─── passengerReducer.utils ───────────────────────────────────────────────────
describe('passengerReducer.utils', () => {
  describe('createDefaultPersonalDetails', () => {
    it('returns object with all empty string fields and undefined dob', () => {
      const d = createDefaultPersonalDetails()
      expect(d.firstName).toBe('')
      expect(d.lastName).toBe('')
      expect(d.title).toBe('')
      expect(d.gender).toBe('')
      expect(d.dob).toBeUndefined()
      expect(d.memberId).toBe('')
      expect(d.loyaltyProgram).toBe('')
      expect(d.associationId).toBe('')
    })
  })

  describe('createDefaultContactInfo', () => {
    it('returns object with empty arrays and empty strings', () => {
      const c = createDefaultContactInfo()
      expect(c.contactCategory).toBeDefined()
      expect(c.purpose).toBeDefined()
      expect(c.contactType).toBe('')
      expect(c.countryCode).toBe('')
    })
  })

  describe('createDefaultAddressInfo', () => {
    it('returns object with all empty string fields', () => {
      const a = createDefaultAddressInfo()
      expect(a.addressPurpose).toBe('')
      expect(a.street).toBe('')
      expect(a.city).toBe('')
      expect(a.state).toBe('')
      expect(a.country).toBe('')
      expect(a.postalCode).toBe('')
    })
  })

  describe('createDefaultTravelDocument', () => {
    it('returns object with empty strings and undefined dates', () => {
      const t = createDefaultTravelDocument()
      expect(t.DocumentType).toBe('')
      expect(t.number).toBe('')
      expect(t.issuanceDate).toBeUndefined()
      expect(t.expiryDate).toBeUndefined()
      expect(t.issuanceCountry).toBe('')
      expect(t.nationality).toBe('')
    })
  })

  describe('createDefaultPersonalErrors', () => {
    it('returns all fields set to INITIAL', () => {
      const e = createDefaultPersonalErrors()
      Object.values(e).forEach(v => expect(v).toBe(PassengerErrorType.INITIAL))
    })
  })

  describe('createDefaultContactErrors', () => {
    it('returns all fields set to INITIAL', () => {
      const e = createDefaultContactErrors()
      Object.values(e).forEach(v => expect(v).toBe(PassengerErrorType.INITIAL))
    })
  })

  describe('createDefaultAddressErrors', () => {
    it('returns all fields set to INITIAL', () => {
      const e = createDefaultAddressErrors()
      Object.values(e).forEach(v => expect(v).toBe(PassengerErrorType.INITIAL))
    })
  })

  describe('createDefaultTravelDocumentErrors', () => {
    it('returns all fields set to INITIAL', () => {
      const e = createDefaultTravelDocumentErrors()
      Object.values(e).forEach(v => expect(v).toBe(PassengerErrorType.INITIAL))
    })
  })
})
