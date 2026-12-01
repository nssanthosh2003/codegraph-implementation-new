// Mock passengerConfig before imports
jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/config/DemoPassenger.config.impl', () => ({
  passengerConfig: {
    getFieldConfig: jest.fn((code: string) => ({
      typeCode: code,
      typeName: code === 'ADT' ? 'Adult' : 'Child',
      fieldConfigs: [
        { ui_id: 'passenger-firstname', formType: 'personal', fieldName: 'First Name', label: '', placeholder: '', validation: [], range: { min: 0, max: 100 } },
        { ui_id: 'contact-email-id', formType: 'contact', fieldName: 'Email', label: '', placeholder: '', validation: [], range: { min: 0, max: 100 } },
        { ui_id: 'address-city', formType: 'address', fieldName: 'City', label: '', placeholder: '', validation: [], range: { min: 0, max: 100 } },
        { ui_id: 'travel-document-number', formType: 'travelDocument', fieldName: 'Document Number', label: '', placeholder: '', validation: [], range: { min: 0, max: 100 } },
      ],
    })),
  },
}))

import { initializePassengerHelper, sortOneShotCartInitialPassengerInformation, replacePassengerIdsToStoredPassengers, replaceOldIdsToNew } from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerStore.utils'
import {
  convertAPIPassengerToPassengerData,
  processOneShotCartPassengers,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/external.utils'
import type { OneShotCartPassenger } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Passengerscommon.model'
import { PassengerErrorType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

const apiPassenger = (id: string, type = 'ADT', oldId?: string): OneShotCartPassenger => ({
  passengerId: id,
  passengerTypeCode: type,
  oldPassengerId: oldId,
})

describe('PassengerStore.utils – initializePassengerHelper', () => {
  it('converts API passengers to CombinedPassengerData', () => {
    const result = initializePassengerHelper([apiPassenger('p1')])
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('p1')
  })

  it('sorts passengers by type order: ADT, CHD, INF, C15, INS', () => {
    const api = [
      apiPassenger('i1', 'INF'),
      apiPassenger('a1', 'ADT'),
      apiPassenger('c1', 'CHD'),
      apiPassenger('y1', 'C15'),
      apiPassenger('is1', 'INS'),
    ]
    const result = initializePassengerHelper(api)
    expect(result[0].passengerType).toBe('ADT')
    expect(result[1].passengerType).toBe('CHD')
    expect(result[2].passengerType).toBe('INF')
    expect(result[3].passengerType).toBe('C15')
    expect(result[4].passengerType).toBe('INS')
  })

  it('assigns typeIndex starting from 1 for each type', () => {
    const api = [apiPassenger('a1', 'ADT'), apiPassenger('a2', 'ADT'), apiPassenger('c1', 'CHD')]
    const result = initializePassengerHelper(api)
    expect(result[0].typeIndex).toBe(1)
    expect(result[1].typeIndex).toBe(2)
    expect(result[2].typeIndex).toBe(1)
  })

  it('handles empty array', () => {
    expect(initializePassengerHelper([])).toEqual([])
  })

  it('handles single passenger', () => {
    const result = initializePassengerHelper([apiPassenger('p1')])
    expect(result).toHaveLength(1)
    expect(result[0].typeIndex).toBe(1)
  })

  it('applies loyalty per passenger index and keeps blank entries blank', () => {
    const api = [
      apiPassenger('a1', 'ADT'),
      apiPassenger('a2', 'ADT'),
      apiPassenger('c1', 'CHD'),
      apiPassenger('c2', 'CHD'),
    ]

    const result = initializePassengerHelper(api, [
      { loyaltyProgram: '', memberId: '' },
      { loyaltyProgram: 'LOY_ADT', memberId: 'ADT123' },
      { loyaltyProgram: '', memberId: '' },
      { loyaltyProgram: 'LOY_CHD', memberId: 'CHD456' },
    ])

    expect(result[0].personalDetails.loyaltyProgram).toBe('')
    expect(result[0].personalDetails.memberId).toBe('')
    expect(result[1].personalDetails.loyaltyProgram).toBe('LOY_ADT')
    expect(result[1].personalDetails.memberId).toBe('ADT123')
    expect(result[2].personalDetails.loyaltyProgram).toBe('')
    expect(result[2].personalDetails.memberId).toBe('')
    expect(result[3].personalDetails.loyaltyProgram).toBe('LOY_CHD')
    expect(result[3].personalDetails.memberId).toBe('CHD456')
  })

  it('treats missing loyalty indexes as blank (no type-based spread)', () => {
    const api = [apiPassenger('a1', 'ADT'), apiPassenger('a2', 'ADT')]

    const result = initializePassengerHelper(api, [
      { loyaltyProgram: 'LOY_ADT', memberId: 'ADT123' },
    ])

    expect(result[0].personalDetails.loyaltyProgram).toBe('LOY_ADT')
    expect(result[0].personalDetails.memberId).toBe('ADT123')
    expect(result[1].personalDetails.loyaltyProgram).toBe('')
    expect(result[1].personalDetails.memberId).toBe('')
  })

  it('marks loyalty errors false when member id is prefilled from loyalty data', () => {
    const result = initializePassengerHelper([apiPassenger('a1', 'ADT')], [
      { loyaltyProgram: '', memberId: 'ADT123' },
    ])

    expect(result[0].errorInformation.personalDetails.loyaltyProgram).toBe(PassengerErrorType.FALSE)
    expect(result[0].errorInformation.personalDetails.memberId).toBe(PassengerErrorType.FALSE)
  })
})

describe('external.utils – convertAPIPassengerToPassengerData', () => {
  it('sets id from passengerId', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.id).toBe('p1')
  })

  it('sets passengerType from passengerTypeCode', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1', 'CHD'))
    expect(result.passengerType).toBe('CHD')
  })

  it('sets typeIndex to -1 initially', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.typeIndex).toBe(-1)
  })

  it('initializes contact array when contact fields are configured', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.contact).toBeDefined()
    expect(result.contact).toHaveLength(1)
  })

  it('initializes address array when address fields are configured', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.address).toBeDefined()
    expect(result.address).toHaveLength(1)
  })

  it('initializes travelDocument array when travel document fields are configured', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.travelDocument).toBeDefined()
    expect(result.travelDocument).toHaveLength(1)
  })

  it('sets isPrimaryContact to false for ADT passengers', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1', 'ADT'))
    expect(result.isPrimaryContact).toBe(false)
  })

  it('sets isPrimaryContact to undefined for non-ADT passengers', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1', 'CHD'))
    expect(result.isPrimaryContact).toBeUndefined()
  })

  it('initializes all personal error fields to INITIAL', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    Object.values(result.errorInformation.personalDetails).forEach(v => {
      expect(v).toBe(PassengerErrorType.INITIAL)
    })
  })

  it('initializes contact error info when contact fields exist', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.errorInformation.contact).toBeDefined()
    expect(result.errorInformation.contact![0].email).toBe(PassengerErrorType.INITIAL)
  })

  it('sets isDirty to false', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.isDirty).toBe(false)
  })

  it('sets isSecureFlight to false', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1'))
    expect(result.isSecureFlight).toBe(false)
  })

  it('stores _apiData with passengerTypeCode and oldPassengerId', () => {
    const result = convertAPIPassengerToPassengerData(apiPassenger('p1', 'ADT', 'old-p1'))
    expect(result._apiData?.passengerTypeCode).toBe('ADT')
    expect(result._apiData?.oldPassengerId).toBe('old-p1')
  })
})

describe('external.utils – processOneShotCartPassengers', () => {
  it('converts array of API passengers', () => {
    const api = [apiPassenger('p1'), apiPassenger('p2', 'CHD')]
    const result = processOneShotCartPassengers(api)
    expect(result).toHaveLength(2)
    expect(result[0].id).toBe('p1')
    expect(result[1].id).toBe('p2')
  })

  it('returns empty array for empty input', () => {
    expect(processOneShotCartPassengers([])).toEqual([])
  })
})

describe('PassengerStore.utils – sortOneShotCartInitialPassengerInformation', () => {
  it('sorts by type order: ADT < CHD < INF < C15 < INS', () => {
    const api = [
      apiPassenger('i1', 'INF'),
      apiPassenger('a1', 'ADT'),
      apiPassenger('c1', 'CHD'),
      apiPassenger('y1', 'C15'),
      apiPassenger('is1', 'INS'),
    ]
    const result = sortOneShotCartInitialPassengerInformation(api)
    expect(result[0].passengerTypeCode).toBe('ADT')
    expect(result[1].passengerTypeCode).toBe('CHD')
    expect(result[2].passengerTypeCode).toBe('INF')
    expect(result[3].passengerTypeCode).toBe('C15')
    expect(result[4].passengerTypeCode).toBe('INS')
  })

  it('does not mutate the original array', () => {
    const api = [apiPassenger('i1', 'INF'), apiPassenger('a1', 'ADT')]
    const original = [...api]
    sortOneShotCartInitialPassengerInformation(api)
    expect(api[0].passengerTypeCode).toBe(original[0].passengerTypeCode)
  })

  it('handles single passenger', () => {
    const result = sortOneShotCartInitialPassengerInformation([apiPassenger('a1', 'ADT')])
    expect(result).toHaveLength(1)
  })

  it('handles empty array', () => {
    expect(sortOneShotCartInitialPassengerInformation([])).toEqual([])
  })
})

describe('PassengerStore.utils – replacePassengerIdsToStoredPassengers', () => {
  const makeStored = (id: string) => ({
    id,
    typeIndex: 1,
    passengerType: 'ADT',
    personalDetails: { title: '', firstName: '', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' },
    contact: [],
    address: [],
    travelDocument: [],
    isSecureFlight: false,
    isPrimaryContact: false,
    _apiData: { passengerTypeCode: 'ADT', oldPassengerId: id },
    errorInformation: { personalDetails: {} as any, contact: [], address: [], travelDocument: [], resetFlag: false },
    isDirty: false,
  })

  it('replaces passenger IDs with sorted API passenger IDs', () => {
    const stored = [makeStored('old-1'), makeStored('old-2')]
    const sorted = [apiPassenger('new-1'), apiPassenger('new-2')]
    const result = replacePassengerIdsToStoredPassengers(stored, sorted)
    expect(result[0].id).toBe('new-1')
    expect(result[1].id).toBe('new-2')
  })

  it('preserves other passenger data', () => {
    const stored = [makeStored('old-1')]
    const sorted = [apiPassenger('new-1')]
    const result = replacePassengerIdsToStoredPassengers(stored, sorted)
    expect(result[0].passengerType).toBe('ADT')
    expect(result[0].typeIndex).toBe(1)
  })

  it('returns array with same length as sorted API passengers', () => {
    const stored = [makeStored('old-1'), makeStored('old-2'), makeStored('old-3')]
    const sorted = [apiPassenger('new-1'), apiPassenger('new-2')]
    const result = replacePassengerIdsToStoredPassengers(stored, sorted)
    expect(result).toHaveLength(2)
  })
})

describe('PassengerStore.utils – replaceOldIdsToNew', () => {
  const makeStored = (id: string, type = 'ADT', associationId = '') => ({
    id,
    typeIndex: 1,
    passengerType: type,
    personalDetails: { title: '', firstName: '', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId },
    contact: [],
    address: [],
    travelDocument: [],
    isSecureFlight: false,
    isPrimaryContact: false,
    _apiData: { passengerTypeCode: type, oldPassengerId: id },
    errorInformation: { personalDetails: {} as any, contact: [], address: [], travelDocument: [], resetFlag: false },
    isDirty: false,
  })

  it('replaces old passenger id with new passenger id', () => {
    const stored = [makeStored('old-1', 'ADT')]
    const apiPassengers = [{ passengerId: 'new-1', passengerTypeCode: 'ADT', oldPassengerId: 'old-1' }]

    const result = replaceOldIdsToNew(stored as any, apiPassengers as any)
    expect(result[0].id).toBe('new-1')
    expect(result[0]._apiData?.oldPassengerId).toBe('old-1')
    expect(result[0]._apiData?.passengerTypeCode).toBe('ADT')
  })

  it('updates INF associationId to mapped ADT new id', () => {
    const stored = [
      makeStored('old-adt', 'ADT'),
      makeStored('old-inf', 'INF', 'old-adt'),
    ]

    const apiPassengers = [
      { passengerId: 'new-adt', passengerTypeCode: 'ADT', oldPassengerId: 'old-adt' },
      { passengerId: 'new-inf', passengerTypeCode: 'INF', oldPassengerId: 'old-inf' },
    ]

    const result = replaceOldIdsToNew(stored as any, apiPassengers as any)
    expect(result[1].id).toBe('new-inf')
    expect(result[1].personalDetails.associationId).toBe('new-adt')
  })

  it('replaces mapped contact ids from API contact records', () => {
    const stored = [{
      ...makeStored('old-1', 'ADT'),
      contact: [{
        email: { id: 'old-email-id', tid: 'e1', email: 'a@test.com' },
        mobileNumber: { id: 'old-mobile-id', tid: 'm1', mobileNumber: '123' },
      }],
    }]

    const apiPassengers = [{
      passengerId: 'new-1',
      passengerTypeCode: 'ADT',
      oldPassengerId: 'old-1',
      contacts: [
        { oldContactId: 'old-email-id', contactId: 'new-email-id' },
        { oldContactId: 'old-mobile-id', contactId: 'new-mobile-id' },
      ],
    }]

    const result = replaceOldIdsToNew(stored as any, apiPassengers as any)
    expect(result[0].contact[0].email.id).toBe('new-email-id')
    expect(result[0].contact[0].mobileNumber.id).toBe('new-mobile-id')
  })

  it('falls back to standard INF replacement when associated adult mapping is missing', () => {
    const stored = [makeStored('old-inf', 'INF', 'old-adt')]
    const apiPassengers = [
      { passengerId: 'new-inf', passengerTypeCode: 'INF', oldPassengerId: 'old-inf', contacts: [] },
    ]

    const result = replaceOldIdsToNew(stored as any, apiPassengers as any)
    expect(result[0].id).toBe('new-inf')
    expect(result[0].personalDetails.associationId).toBe('old-adt')
  })
})
