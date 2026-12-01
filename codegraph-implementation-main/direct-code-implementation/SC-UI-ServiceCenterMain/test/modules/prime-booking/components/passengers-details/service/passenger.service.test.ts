import {
  transformPassengers,
  transformSinglePassenger,
  transformIdentityDetails,
  transformContactDetails,
  transformTravelDocuments,
  getAssociatedPassengerId,
  mapGenderToEnum,
  formatDateForAPI,
  addPassengers,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/service/passenger.service'

jest.mock('@/shared/services/passengers', () => ({
  passengerService: {
    initiateRequest: jest.fn(() => Promise.resolve({ passengers: [] })),
  },
}))

import { passengerService } from '@/shared/services/passengers'
import { Gender, NameType, RegulatoryApisType } from '@/shared/services/passengers/api.models'
import type { CombinedPassengerData } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

const makePassenger = (overrides: Partial<CombinedPassengerData> = {}): CombinedPassengerData => ({
  id: 'p1',
  typeIndex: 0,
  passengerType: 'ADT',
  isSecureFlight: false,
  isDirty: false,
  isPrimaryContact: false,
  personalDetails: {
    title: 'Mr', firstName: 'John', lastName: 'Doe',
    gender: 'Male', dob: new Date('1990-06-15'),
    memberId: '', loyaltyProgram: '', associationId: '',
  },
  contact: [],
  address: [],
  travelDocument: [],
  errorInformation: {
    personalDetails: {} as any, contact: [], address: [], travelDocument: [], resetFlag: false,
  },
  _apiData: { passengerTypeCode: 'ADT', oldPassengerId: 'old-p1' },
  ...overrides,
})

// ─── mapGenderToEnum ──────────────────────────────────────────────────────────
describe('mapGenderToEnum', () => {
  it('returns Male for "male"', () => expect(mapGenderToEnum('male')).toBe(Gender.Male))
  it('returns Male for "Male"', () => expect(mapGenderToEnum('Male')).toBe(Gender.Male))
  it('returns Female for "female"', () => expect(mapGenderToEnum('female')).toBe(Gender.Female))
  it('returns Female for "Female"', () => expect(mapGenderToEnum('Female')).toBe(Gender.Female))
  it('returns Unspecified for empty string', () => expect(mapGenderToEnum('')).toBe(Gender.Unspecified))
  it('returns Unspecified for unknown value', () => expect(mapGenderToEnum('other')).toBe(Gender.Unspecified))
})

// ─── formatDateForAPI ─────────────────────────────────────────────────────────
describe('formatDateForAPI', () => {
  it('returns empty string for undefined', () => expect(formatDateForAPI(undefined)).toBe(''))
  it('formats a Date object to YYYY-MM-DD', () => {
    expect(formatDateForAPI(new Date('2000-03-15'))).toBe('2000-03-15')
  })
  it('formats a valid date string', () => {
    expect(formatDateForAPI('1990-06-15')).toBe('1990-06-15')
  })
  it('returns the original string for invalid date string', () => {
    expect(formatDateForAPI('not-a-date')).toBe('not-a-date')
  })
  it('returns empty string for empty string', () => expect(formatDateForAPI('')).toBe(''))
})

// ─── transformIdentityDetails ─────────────────────────────────────────────────
describe('transformIdentityDetails', () => {
  it('maps title, firstName, lastName correctly', () => {
    const result = transformIdentityDetails({ title: 'Mr', firstName: 'John', lastName: 'Doe', gender: 'Male', dob: new Date('1990-01-01'), memberId: '', loyaltyProgram: '', associationId: '' })
    expect(result.title).toBe('Mr')
    expect(result.firstName).toBe('John')
    expect(result.lastName).toBe('Doe')
  })

  it('maps gender to enum', () => {
    const result = transformIdentityDetails({ title: '', firstName: '', lastName: '', gender: 'Female', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' })
    expect(result.gender).toBe(Gender.Female)
  })

  it('formats dateOfBirth', () => {
    const result = transformIdentityDetails({ title: '', firstName: '', lastName: '', gender: '', dob: new Date('1990-06-15'), memberId: '', loyaltyProgram: '', associationId: '' })
    expect(result.dateOfBirth).toBe('1990-06-15')
  })

  it('sets nameType to Universal', () => {
    const result = transformIdentityDetails({ title: '', firstName: '', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' })
    expect(result.nameType).toBe(NameType.Universal)
  })

  it('handles empty fields gracefully', () => {
    const result = transformIdentityDetails({ title: '', firstName: '', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' })
    expect(result.title).toBe('')
    expect(result.dateOfBirth).toBe('')
  })
})

// ─── transformContactDetails ──────────────────────────────────────────────────
describe('transformContactDetails', () => {
  it('returns undefined when contacts and addresses are empty', () => {
    expect(transformContactDetails([], [], 'John Doe')).toBeUndefined()
  })

  it('returns undefined when contacts and addresses are undefined', () => {
    expect(transformContactDetails(undefined, undefined, 'John Doe')).toBeUndefined()
  })

  it('returns contact details object when contacts exist', () => {
    const contacts = [{ contactCategory: 'personal', purpose: 'standard', contactType: 'mobile', mobileNumber: { tid: '', mobileNumber: '1234567890' }, countryCode: '+1', email: { tid: '', email: 'test@test.com' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result).toBeDefined()
  })

  it('transforms mobile contacts correctly', () => {
    const contacts = [{ contactCategory: 'personal', purpose: 'standard', contactType: 'mobile', mobileNumber: { tid: '', mobileNumber: '1234567890' }, countryCode: '+1', email: { tid: '', email: '' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.mobile).toBeDefined()
    expect(result?.mobile![0].number).toBe('1234567890')
    expect(result?.mobile![0]).not.toHaveProperty('countryCode')
    expect(result?.mobile![0].isDefault).toBeUndefined()
  })

  it('transforms email contacts correctly', () => {
    const contacts = [{ contactCategory: 'personal', purpose: 'standard', contactType: 'email', mobileNumber: { tid: '', mobileNumber: '' }, countryCode: '', email: { tid: '', email: 'test@test.com' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.email).toBeDefined()
    expect(result?.email![0].emailAddress).toBe('test@test.com')
  })

  it('returns undefined mobile when no mobile contacts', () => {
    const contacts = [{ contactCategory: 'personal', purpose: 'standard', contactType: 'email', mobileNumber: { tid: '', mobileNumber: '' }, countryCode: '', email: { tid: '', email: 'test@test.com' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.mobile).toBeUndefined()
  })

  it('transforms address contacts correctly', () => {
    const addresses = [{ addressPurpose: 'home', street: '123 Main', city: 'NY', state: 'NY', country: 'US', postalCode: '10001' }]
    const result = transformContactDetails([], addresses, 'John Doe')
    expect(result?.address).toBeDefined()
    expect(result?.address![0].cityName).toBe('NY')
    expect(result?.address![0].zipCode).toBe('10001')
    expect(result?.address![0].isDefault).toBeUndefined()
  })

  it('transforms landline contacts', () => {
    const contacts = [{ contactCategory: 'personal', purpose: 'standard', contactType: 'landline', mobileNumber: { tid: '', mobileNumber: '5551234' }, countryCode: '+1', email: { tid: '', email: '' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.landline).toBeDefined()
  })

  it('transforms fax contacts', () => {
    const contacts = [{ contactCategory: 'personal', purpose: 'standard', contactType: 'fax', mobileNumber: { tid: '', mobileNumber: '5551234' }, countryCode: '+1', email: { tid: '', email: '' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.fax).toBeDefined()
  })

  it('returns undefined email when email is empty', () => {
    const contacts = [{ contactCategory: 'personal', purpose: 'standard', contactType: 'mobile', mobileNumber: { tid: '', mobileNumber: '123' }, countryCode: '+1', email: { tid: '', email: '' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.email).toBeUndefined()
  })

  it('handles multiple categories per contact', () => {
    const contacts = [
      { contactCategory: 'personal', purpose: 'standard', contactType: 'mobile', mobileNumber: { tid: '', mobileNumber: '123' }, countryCode: '+1', email: { tid: '', email: '' } },
      { contactCategory: 'business', purpose: 'standard', contactType: 'mobile', mobileNumber: { tid: '', mobileNumber: '456' }, countryCode: '+1', email: { tid: '', email: '' } },
    ]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.mobile).toHaveLength(2)
  })

  it('returns undefined when contact and address buckets are present but all values are empty', () => {
    const contacts = [{ contactType: 'mobile', mobileNumber: { tid: 'm1', mobileNumber: '' }, countryCode: '', email: { tid: 'e1', email: '' } }]
    const addresses = [{ addressPurpose: 'billing', street: '', city: '', state: '', country: '', postalCode: '' }]
    expect(transformContactDetails(contacts as any, addresses as any, 'John Doe')).toBeUndefined()
  })

  it('uses TID as id fallback for mobile and email when requested', () => {
    const contacts = [{
      contactType: 'mobile',
      mobileNumber: { id: '', tid: 'm-tid-1', mobileNumber: '1234567890' },
      countryCode: 'United States (+1)',
      email: { id: '', tid: 'e-tid-1', email: 'test@test.com' }
    }]

    const result = transformContactDetails(contacts as any, [], 'John Doe', true, true)
    expect(result?.mobile?.[0].id).toBe('m-tid-1')
    expect(result?.mobile?.[0].isDefault).toBe(true)
    expect(result?.email?.[0].id).toBe('e-tid-1')
    expect(result?.email?.[0].isDefault).toBe(true)
  })

  it('omits country code from mobile payload even when source contains a label', () => {
    const contacts = [{ contactType: 'mobile', mobileNumber: { tid: '', mobileNumber: '1234567890' }, countryCode: 'United Kingdom (+44)', email: { tid: '', email: '' } }]
    const result = transformContactDetails(contacts as any, [], 'John Doe')
    expect(result?.mobile?.[0]).not.toHaveProperty('countryCode')
  })

  it('sets default address contact when allowed', () => {
    const addresses = [{ addressPurpose: 'home', street: '123 Main', city: 'NY', state: 'NY', country: 'US', postalCode: '10001' }]
    const result = transformContactDetails([], addresses as any, 'John Doe', true)
    expect(result?.address?.[0].isDefault).toBe(true)
  })
})

// ─── transformTravelDocuments ─────────────────────────────────────────────────
describe('transformTravelDocuments', () => {
  const personalDetails = { title: 'Mr', firstName: 'John', lastName: 'Doe', gender: 'Male', dob: new Date('1990-01-01'), memberId: '', loyaltyProgram: '', associationId: '' }

  it('returns undefined for empty travel documents', () => {
    expect(transformTravelDocuments([], personalDetails)).toBeUndefined()
  })

  it('returns undefined for undefined travel documents', () => {
    expect(transformTravelDocuments(undefined, personalDetails)).toBeUndefined()
  })

  it('transforms travel document correctly', () => {
    const docs = [{ DocumentType: 'Passport', number: 'A12345678', issuanceDate: new Date('2020-01-01'), expiryDate: new Date('2030-01-01'), issuanceCountry: 'US', nationality: 'US' }]
    const result = transformTravelDocuments(docs, personalDetails)
    expect(result).toHaveLength(1)
    expect(result![0].regulatoryApisType).toBe(RegulatoryApisType.ApisDetailRegulatoryDocument)
    expect(result![0].regulatoryDocument?.documentType).toBe('Passport')
    expect(result![0].regulatoryDocument?.number).toBe('A12345678')
    expect(result![0].regulatoryDocument?.nationalityCode).toBe('US')
  })

  it('includes personal details in regulatory document', () => {
    const docs = [{ DocumentType: 'Passport', number: 'A1', issuanceDate: undefined, expiryDate: undefined, issuanceCountry: 'US', nationality: 'US', firstName: 'John', lastName: 'Doe', title: 'Mr', gender: 'Male' }]
    const result = transformTravelDocuments(docs, personalDetails)
    expect(result![0].regulatoryDocument?.name?.firstName).toBe('John')
    expect(result![0].regulatoryDocument?.name?.lastName).toBe('Doe')
  })
})

// ─── getAssociatedPassengerId ─────────────────────────────────────────────────
describe('getAssociatedPassengerId', () => {
  it('returns undefined when no associations', () => {
    expect(getAssociatedPassengerId(makePassenger(), [])).toBeUndefined()
  })

  it('returns undefined when associations is undefined', () => {
    expect(getAssociatedPassengerId(makePassenger(), undefined)).toBeUndefined()
  })

  it('returns selectedBy for ADT passenger that is selected', () => {
    const associations = [{ passengerId: 'p1', passengerTitle: 'John', isSelected: true, selectedBy: 'inf-1' }]
    expect(getAssociatedPassengerId(makePassenger(), associations)).toBe('inf-1')
  })

  it('returns undefined for ADT passenger that is not selected', () => {
    const associations = [{ passengerId: 'p1', passengerTitle: 'John', isSelected: false, selectedBy: '' }]
    expect(getAssociatedPassengerId(makePassenger(), associations)).toBeUndefined()
  })

  it('returns undefined for non-ADT passenger', () => {
    const associations = [{ passengerId: 'p1', passengerTitle: 'Infant', isSelected: true, selectedBy: 'a1' }]
    expect(getAssociatedPassengerId(makePassenger({ passengerType: 'INF' }), associations)).toBeUndefined()
  })
})

// ─── transformSinglePassenger ─────────────────────────────────────────────────
describe('transformSinglePassenger', () => {
  it('sets id from passenger.id', () => {
    const result = transformSinglePassenger(makePassenger())
    expect(result.id).toBe('p1')
  })

  it('uses _apiData.passengerTypeCode for passengerTypeCode', () => {
    const result = transformSinglePassenger(makePassenger())
    expect(result.passengerTypeCode).toBe('ADT')
  })

  it('falls back to passengerType when _apiData is missing', () => {
    const p = makePassenger({ _apiData: undefined })
    const result = transformSinglePassenger(p)
    expect(result.passengerTypeCode).toBe('ADT')
  })

  it('includes identityDetails', () => {
    const result = transformSinglePassenger(makePassenger())
    expect(result.identityDetails).toBeDefined()
    expect(result.identityDetails.firstName).toBe('John')
  })

  it('does not set regulatoryDetails when isSecureFlight is true (currently disabled in implementation)', () => {
    const p = makePassenger({
      travelDocument: [{ DocumentType: 'Passport', number: 'A1', issuanceDate: new Date(), expiryDate: new Date(), issuanceCountry: 'US', nationality: 'US' }],
    })
    const result = transformSinglePassenger(p, [], true)
    expect(result.regulatoryDetails).toBeUndefined()
  })

  it('sets regulatoryDetails to undefined when isSecureFlight is false', () => {
    const result = transformSinglePassenger(makePassenger(), [], false)
    expect(result.regulatoryDetails).toBeUndefined()
  })

  it('includes frequentFlyer when loyaltyProgram and memberId are set', () => {
    const p = makePassenger({ personalDetails: { ...makePassenger().personalDetails, loyaltyProgram: 'FF', memberId: 'M123' } })
    const result = transformSinglePassenger(p)
    expect(result.frequentFlyer).toBeDefined()
    expect(result.frequentFlyer![0].companyCode).toBe('FF')
    expect(result.frequentFlyer![0].cardNumber).toBe('M123')
  })

  it('sets frequentFlyer to undefined when loyaltyProgram is empty', () => {
    const result = transformSinglePassenger(makePassenger())
    expect(result.frequentFlyer).toBeUndefined()
  })

  it('sends frequentFlyer id-only payload in patch flow when loyalty fields are cleared', () => {
    const p = makePassenger({
      personalDetails: {
        ...makePassenger().personalDetails,
        loyaltyProgram: '',
        memberId: '',
        frequentFlyerId: 'ff-123',
      },
    })

    const result = transformSinglePassenger(p, [], undefined, false, false, undefined, true)

    expect(result.frequentFlyer).toEqual([{ id: 'ff-123' }])
  })

  it('keeps frequentFlyer undefined in non-patch flow when loyalty fields are cleared', () => {
    const p = makePassenger({
      personalDetails: {
        ...makePassenger().personalDetails,
        loyaltyProgram: '',
        memberId: '',
        frequentFlyerId: 'ff-123',
      },
    })

    const result = transformSinglePassenger(p)

    expect(result.frequentFlyer).toBeUndefined()
  })

  it('sets associatedPassengerId from selected association for internal requests', () => {
    const result = transformSinglePassenger(
      makePassenger(),
      [],
      [{ passengerId: 'p1', passengerTitle: 'John Doe', isSelected: true, selectedBy: 'inf-1' } as any]
    )

    expect(result.associatedPassengerId).toBe('inf-1')
  })

  it('sets associatedPassengerId from infant link for external requests', () => {
    const adult = makePassenger()
    const infant = makePassenger({ id: 'inf-1', passengerType: 'INF', personalDetails: { ...makePassenger().personalDetails, associationId: 'p1' } })

    const result = transformSinglePassenger(adult, [adult, infant], [], false, true)
    expect(result.associatedPassengerId).toBe('inf-1')
  })

  it('marks first adult contact details as default when no other adults have contacts', () => {
    const adult = makePassenger({
      contact: [{ contactType: 'mobile', mobileNumber: { id: '', tid: 'm1', mobileNumber: '123' }, countryCode: '+1', email: { id: '', tid: 'e1', email: 'a@test.com' } } as any]
    })

    const result = transformSinglePassenger(adult, [adult])
    expect(result.contactDetails?.mobile?.[0].isDefault).toBe(true)
    expect(result.contactDetails?.email?.[0].isDefault).toBe(true)
  })

  it('does not mark first adult as default when another adult has contacts', () => {
    const firstAdult = makePassenger({
      contact: [{ contactType: 'mobile', mobileNumber: { id: '', tid: 'm1', mobileNumber: '123' }, countryCode: '+1', email: { id: '', tid: 'e1', email: 'a@test.com' } } as any]
    })
    const secondAdult = makePassenger({
      id: 'p2',
      contact: [{ contactType: 'mobile', mobileNumber: { id: '', tid: 'm2', mobileNumber: '456' }, countryCode: '+1', email: { id: '', tid: 'e2', email: '' } } as any]
    })

    const result = transformSinglePassenger(firstAdult, [firstAdult, secondAdult])
    expect(result.contactDetails?.mobile?.[0].isDefault).toBe(false)
  })
})

// ─── transformPassengers ──────────────────────────────────────────────────────
describe('transformPassengers', () => {
  it('transforms array of passengers', () => {
    const result = transformPassengers([makePassenger(), makePassenger({ id: 'p2' })])
    expect(result).toHaveLength(2)
    expect(result[0].id).toBe('p1')
    expect(result[1].id).toBe('p2')
  })

  it('returns empty array for empty input', () => {
    expect(transformPassengers([])).toEqual([])
  })

  it('applies frequentFlyer delete-by-id only in patch mode', () => {
    const p = makePassenger({
      personalDetails: {
        ...makePassenger().personalDetails,
        loyaltyProgram: '',
        memberId: '',
        frequentFlyerId: 'ff-987',
      },
    })

    const patchPayload = transformPassengers([p], [], false, false, true)
    const updatePayload = transformPassengers([p], [], false, false, false)

    expect(patchPayload[0].frequentFlyer).toEqual([{ id: 'ff-987' }])
    expect(updatePayload[0].frequentFlyer).toBeUndefined()
  })

  it('copies contacts from first adult to optional adults without contacts when some optional adults have contacts', () => {
    const firstAdult = makePassenger({
      id: 'a1',
      contact: [{ contactType: 'mobile', mobileNumber: { id: '', tid: 'm1', mobileNumber: '123' }, countryCode: '+1', email: { id: '', tid: 'e1', email: 'a@test.com' } } as any]
    })
    const secondAdult = makePassenger({
      id: 'a2',
      contact: []
    })
    const thirdAdult = makePassenger({
      id: 'a3',
      contact: [{ contactType: 'mobile', mobileNumber: { id: '', tid: 'm3', mobileNumber: '999' }, countryCode: '+1', email: { id: '', tid: 'e3', email: '' } } as any]
    })

    const result = transformPassengers([firstAdult, secondAdult, thirdAdult])
    expect(result[0].copyContactsToPassengers).toEqual(['a2'])
  })

  it('does not copy contacts when no optional adults have contacts', () => {
    const firstAdult = makePassenger({ id: 'a1', contact: [] })
    const secondAdult = makePassenger({ id: 'a2', contact: [] })

    const result = transformPassengers([firstAdult, secondAdult])
    expect(result[0].copyContactsToPassengers).toBeUndefined()
  })

  it('never sets copyContactsToPassengers on non-first passengers', () => {
    const firstAdult = makePassenger({ id: 'a1', contact: [] })
    const secondAdult = makePassenger({ id: 'a2', contact: [] })
    const result = transformPassengers([firstAdult, secondAdult])
    expect(result[1].copyContactsToPassengers).toBeUndefined()
  })
})

// ─── addPassengers ────────────────────────────────────────────────────────────
describe('addPassengers', () => {
  beforeEach(() => jest.clearAllMocks())

  it('calls passengerService.initiateRequest with correct checkoutId', async () => {
    await addPassengers([makePassenger()], [], 'checkout-123', false, false)
    expect(passengerService.initiateRequest).toHaveBeenCalledWith(
      expect.objectContaining({ checkoutId: 'checkout-123' }),
      false
    )
  })

  it('calls passengerService.initiateRequest with transformed passengers', async () => {
    await addPassengers([makePassenger()], [], 'cid', false, false)
    const call = (passengerService.initiateRequest as jest.Mock).mock.calls[0][0]
    expect(call.passengers).toHaveLength(1)
    expect(call.passengers[0].id).toBe('p1')
  })

  it('returns the result from passengerService', async () => {
    const mockResult = { passengers: [{ id: 'p1' }] }
    ;(passengerService.initiateRequest as jest.Mock).mockResolvedValueOnce(mockResult)
    const result = await addPassengers([makePassenger()], [], 'cid', false, false)
    expect(result).toEqual(mockResult)
  })

  it('passes isSecureFlight=true but regulatoryDetails remains undefined in current implementation', async () => {
    const p = makePassenger({
      travelDocument: [{ DocumentType: 'Passport', number: 'A1', issuanceDate: new Date(), expiryDate: new Date(), issuanceCountry: 'US', nationality: 'US' }],
    })
    await addPassengers([p], [], 'cid', true, false)
    const call = (passengerService.initiateRequest as jest.Mock).mock.calls[0][0]
    expect(call.passengers[0].regulatoryDetails).toBeUndefined()
  })
})

describe('formatDateForAPI – error handling', () => {
  it('returns empty string when Date constructor throws', () => {
    // Pass an object that causes formatDateLocal to throw
    const badDate = { getFullYear: () => { throw new Error('bad') }, getMonth: () => 0, getDate: () => 1 } as any
    expect(formatDateForAPI(badDate)).toBe('')
  })
})
