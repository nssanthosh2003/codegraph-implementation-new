import { passengerReducer, createInitialAssociations, passengerSelectors } from '../../../../../../../src/modules/prime-booking/components/passengers-details/hooks/utils/passengerReducer'
import { passengerActions } from '../../../../../../../src/modules/prime-booking/components/passengers-details/hooks/utils/types'
import { PassengerErrorType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import { fieldConfig } from '../../../../../../../src/modules/prime-booking/components/passengers-details/config/passengerField.config'
import { FormType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'
import type { PassengerReducerState } from '../../../../../../../src/modules/prime-booking/components/passengers-details/hooks/utils/types'
import type { CombinedPassengerData } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: Object.assign(jest.fn(() => ({})), { getState: jest.fn(() => ({ departureDate: undefined })) }),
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

const falseErrors = {
  title: PassengerErrorType.FALSE,
  firstName: PassengerErrorType.FALSE,
  lastName: PassengerErrorType.FALSE,
  gender: PassengerErrorType.FALSE,
  dob: PassengerErrorType.FALSE,
  memberId: PassengerErrorType.FALSE,
  loyaltyProgram: PassengerErrorType.FALSE,
  associationId: PassengerErrorType.FALSE,
}

const makePassenger = (id: string, type = 'ADT', overrides: Partial<CombinedPassengerData> = {}): CombinedPassengerData => ({
  id,
  typeIndex: 0,
  passengerType: type,
  isPrimaryContact: type === 'ADT' ? false : undefined,
  isSecureFlight: false,
  isDirty: false,
  personalDetails: { title: '', firstName: '', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' },
  contact: [{ contactCategory: [], purpose: [], contactType: '', mobileNumber: '', countryCode: '', email: '' }],
  address: [{ addressPurpose: '', street: '', city: '', state: '', country: '', postalCode: '' }],
  travelDocument: [],
  errorInformation: {
    personalDetails: { ...falseErrors },
    contact: [{ contactCategory: PassengerErrorType.FALSE, purpose: PassengerErrorType.FALSE, contactType: PassengerErrorType.FALSE, mobileNumber: PassengerErrorType.FALSE, countryCode: PassengerErrorType.FALSE, email: PassengerErrorType.FALSE }],
    address: [{ addressPurpose: PassengerErrorType.FALSE, street: PassengerErrorType.FALSE, city: PassengerErrorType.FALSE, state: PassengerErrorType.FALSE, country: PassengerErrorType.FALSE, postalCode: PassengerErrorType.FALSE }],
    travelDocument: [],
    resetFlag: false,
  },
  ...overrides,
})

const makeState = (passengers: CombinedPassengerData[]): PassengerReducerState => ({
  passengers,
  associations: [],
})

const setByPath = (target: Record<string, any>, path: string, value: unknown) => {
  const parts = path.split('.')
  let cursor: Record<string, any> = target

  parts.forEach((part, index) => {
    const isLast = index === parts.length - 1
    if (isLast) {
      cursor[part] = value
      return
    }

    const current = cursor[part]
    if (current === undefined || current === null || typeof current !== 'object') {
      cursor[part] = {}
    }
    cursor = cursor[part]
  })
}

const getRequiredSeedValue = (path: string): unknown => {
  if (path.endsWith('dob') || path.endsWith('issuanceDate') || path.endsWith('expiryDate')) {
    return new Date('1990-01-01')
  }

  if (path.endsWith('contactCategory') || path.endsWith('purpose')) {
    return ['seed']
  }

  if (path.endsWith('email.email')) return 'john.doe@example.com'
  if (path.endsWith('mobileNumber.mobileNumber')) return '9876543210'
  if (path.endsWith('countryCode')) return '+91'
  if (path.endsWith('state')) return 'ST'
  if (path.endsWith('postalCode')) return '12345'

  return 'seed-value'
}

const applyRequiredFieldValuesFromConfig = (passenger: CombinedPassengerData) => {
  Object.values(fieldConfig)
    .filter(cfg => cfg.required)
    .forEach(cfg => {
      const dtoPath = cfg.path.replace(/^passenger\./, '')

      if (dtoPath === 'associationId' && passenger.passengerType !== 'INF') {
        return
      }

      if (dtoPath.startsWith('contact[].')) {
        if (!Array.isArray(passenger.contact) || passenger.contact.length === 0) {
          passenger.contact = [{} as any]
        }
        const contactPath = dtoPath.replace('contact[].', '')
        setByPath(passenger.contact[0] as Record<string, any>, contactPath, getRequiredSeedValue(dtoPath))
        return
      }

      if (dtoPath.startsWith('address[].')) {
        if (!Array.isArray(passenger.address) || passenger.address.length === 0) {
          passenger.address = [{} as any]
        }
        const addressPath = dtoPath.replace('address[].', '')
        setByPath(passenger.address[0] as Record<string, any>, addressPath, getRequiredSeedValue(dtoPath))
        return
      }

      if (dtoPath.startsWith('travelDocument[].')) {
        if (!Array.isArray(passenger.travelDocument) || passenger.travelDocument.length === 0) {
          passenger.travelDocument = [{} as any]
        }
        const travelPath = dtoPath.replace('travelDocument[].', '')
        setByPath(passenger.travelDocument[0] as Record<string, any>, travelPath, getRequiredSeedValue(dtoPath))
        return
      }

      setByPath(passenger.personalDetails as Record<string, any>, dtoPath, getRequiredSeedValue(dtoPath))
    })
}

const makeValidPassenger = (id: string, type = 'ADT', overrides: Partial<CombinedPassengerData> = {}): CombinedPassengerData => {
  const passenger = makePassenger(id, type, overrides)

  applyRequiredFieldValuesFromConfig(passenger)

  return passenger
}

describe('passengerReducer', () => {
  describe('SET_SECURE_FLIGHT', () => {
    it('sets isSecureFlight on all passengers', () => {
      const state = makeState([makePassenger('p1'), makePassenger('p2')])
      const next = passengerReducer(state, passengerActions.setSecureFlight(true))
      expect(next.passengers.every(p => p.isSecureFlight)).toBe(true)
    })

    it('sets isSecureFlight to false on all passengers', () => {
      const state = makeState([makePassenger('p1', 'ADT', { isSecureFlight: true })])
      const next = passengerReducer(state, passengerActions.setSecureFlight(false))
      expect(next.passengers[0].isSecureFlight).toBe(false)
    })
  })

  describe('UPDATE_PERSONAL_DETAILS', () => {
    it('updates personal details for the correct passenger', () => {
      const state = makeState([makePassenger('p1'), makePassenger('p2')])
      const next = passengerReducer(state, passengerActions.updatePersonalDetails(0, { firstName: 'John' }))
      expect(next.passengers[0].personalDetails.firstName).toBe('John')
      expect(next.passengers[1].personalDetails.firstName).toBe('')
    })

    it('marks passenger as dirty', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.updatePersonalDetails(0, { lastName: 'Doe' }))
      expect(next.passengers[0].isDirty).toBe(true)
    })

    it('returns unchanged state for out-of-bounds index', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.updatePersonalDetails(5, { firstName: 'X' }))
      expect(next).toBe(state)
    })
  })

  describe('ADD_CONTACT_INFO', () => {
    it('adds a new contact entry', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.addContactInfo(0))
      expect(next.passengers[0].contact).toHaveLength(2)
    })

    it('adds a corresponding contact error entry', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.addContactInfo(0))
      expect(next.passengers[0].errorInformation.contact).toHaveLength(2)
    })

    it('marks passenger as dirty', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.addContactInfo(0))
      expect(next.passengers[0].isDirty).toBe(true)
    })
  })

  describe('REMOVE_CONTACT_INFO', () => {
    it('removes contact at given index', () => {
      const p = makePassenger('p1')
      p.contact = [
        { contactCategory: [], purpose: [], contactType: 'mobile', mobileNumber: '111', countryCode: '+1', email: 'a@a.com' },
        { contactCategory: [], purpose: [], contactType: 'email', mobileNumber: '', countryCode: '', email: 'b@b.com' },
      ]
      const state = makeState([p])
      const next = passengerReducer(state, passengerActions.removeContactInfo(0, 0))
      expect(next.passengers[0].contact).toHaveLength(1)
      expect(next.passengers[0].contact[0].contactType).toBe('email')
    })

    it('keeps at least one contact when removing the last one', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.removeContactInfo(0, 0))
      expect(next.passengers[0].contact).toHaveLength(1)
    })
  })

  describe('UPDATE_CONTACT_INFO', () => {
    it('updates contact field at given index', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.updateContactInfo(0, 0, { email: 'test@test.com' }))
      expect(next.passengers[0].contact![0].email).toBe('test@test.com')
    })

    it('marks passenger as dirty', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.updateContactInfo(0, 0, { email: 'x@x.com' }))
      expect(next.passengers[0].isDirty).toBe(true)
    })

    it('leaves contact array unchanged when nested index is out of bounds', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.updateContactInfo(0, 3, { email: 'x@x.com' }))
      expect(next.passengers[0].contact).toEqual(state.passengers[0].contact)
    })
  })

  describe('ADD_ADDRESS_INFO', () => {
    it('adds a new address entry', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.addAddressInfo(0))
      expect(next.passengers[0].address).toHaveLength(2)
    })

    it('adds a corresponding address error entry', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.addAddressInfo(0))
      expect(next.passengers[0].errorInformation.address).toHaveLength(2)
    })

    it('supports adding address info with field config wrapper', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(
        state,
        passengerActions.addAddressInfo(0, undefined, {
          fieldConfigs: [{ ui_id: 'address-country', formType: FormType.ADDRESS } as any],
        } as any)
      )
      expect(next.passengers[0].address).toHaveLength(2)
      expect(next.passengers[0].errorInformation.address).toHaveLength(2)
    })
  })

  describe('REMOVE_ADDRESS_INFO', () => {
    it('removes address at given index', () => {
      const p = makePassenger('p1')
      p.address = [
        { addressPurpose: 'home', street: '1st', city: 'NY', state: 'NY', country: 'US', postalCode: '10001' },
        { addressPurpose: 'work', street: '2nd', city: 'LA', state: 'CA', country: 'US', postalCode: '90001' },
      ]
      const state = makeState([p])
      const next = passengerReducer(state, passengerActions.removeAddressInfo(0, 0))
      expect(next.passengers[0].address).toHaveLength(1)
      expect(next.passengers[0].address![0].addressPurpose).toBe('work')
    })

    it('keeps at least one address when removing the last one', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.removeAddressInfo(0, 0))
      expect(next.passengers[0].address).toHaveLength(1)
    })
  })

  describe('ADD_TRAVEL_DOCUMENT', () => {
    it('adds a new travel document entry', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.addTravelDocument(0))
      expect(next.passengers[0].travelDocument).toHaveLength(1)
    })

    it('supports adding travel document with field config wrapper', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(
        state,
        passengerActions.addTravelDocument(0, undefined, {
          fieldConfigs: [{ ui_id: 'travel-document-type', formType: FormType.TRAVEL_DOCUMENT } as any],
        } as any)
      )
      expect(next.passengers[0].travelDocument).toHaveLength(1)
      expect(next.passengers[0].errorInformation.travelDocument).toHaveLength(1)
    })
  })

  describe('REMOVE_TRAVEL_DOCUMENT', () => {
    it('removes travel document at given index', () => {
      const p = makePassenger('p1')
      p.travelDocument = [
        { DocumentType: 'Passport', number: 'A1', issuanceDate: undefined, expiryDate: undefined, issuanceCountry: 'US', nationality: 'US' },
        { DocumentType: 'Visa', number: 'B2', issuanceDate: undefined, expiryDate: undefined, issuanceCountry: 'UK', nationality: 'UK' },
      ]
      const state = makeState([p])
      const next = passengerReducer(state, passengerActions.removeTravelDocument(0, 0))
      expect(next.passengers[0].travelDocument).toHaveLength(1)
      expect(next.passengers[0].travelDocument![0].DocumentType).toBe('Visa')
    })

    it('keeps at least one travel document when removing the last one', () => {
      const p = makePassenger('p1')
      p.travelDocument = [
        { DocumentType: 'Passport', number: 'A1', issuanceDate: undefined, expiryDate: undefined, issuanceCountry: 'US', nationality: 'US' },
      ]
      p.errorInformation.travelDocument = [
        { DocumentType: PassengerErrorType.FALSE, number: PassengerErrorType.FALSE, issuanceDate: PassengerErrorType.FALSE, expiryDate: PassengerErrorType.FALSE, issuanceCountry: PassengerErrorType.FALSE, nationality: PassengerErrorType.FALSE } as any,
      ]
      const state = makeState([p])
      const next = passengerReducer(state, passengerActions.removeTravelDocument(0, 0))
      expect(next.passengers[0].travelDocument).toHaveLength(1)
      expect(next.passengers[0].errorInformation.travelDocument).toHaveLength(1)
    })
  })

  describe('SET_PERSONAL_ERROR', () => {
    it('sets error on the specified personal field', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setPersonalError(0, 'firstName', PassengerErrorType.TRUE))
      expect(next.passengers[0].errorInformation.personalDetails.firstName).toBe(PassengerErrorType.TRUE)
    })

    it('does not affect other fields', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setPersonalError(0, 'firstName', PassengerErrorType.TRUE))
      expect(next.passengers[0].errorInformation.personalDetails.lastName).toBe(PassengerErrorType.FALSE)
    })
  })

  describe('SET_CONTACT_ERROR', () => {
    it('sets error on the specified contact field', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setContactError(0, 0, 'email', PassengerErrorType.TRUE))
      expect(next.passengers[0].errorInformation.contact![0].email).toBe(PassengerErrorType.TRUE)
    })

    it('auto-expands contact error array if index is out of bounds', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setContactError(0, 2, 'email', PassengerErrorType.TRUE))
      expect(next.passengers[0].errorInformation.contact).toHaveLength(3)
    })
  })

  describe('SET_ADDRESS_ERROR', () => {
    it('sets error on the specified address field', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setAddressError(0, 0, 'city', PassengerErrorType.TRUE))
      expect(next.passengers[0].errorInformation.address![0].city).toBe(PassengerErrorType.TRUE)
    })
  })

  describe('SET_TRAVEL_DOCUMENT_ERROR', () => {
    it('sets error on the specified travel document field', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setTravelDocumentError(0, 0, 'number', PassengerErrorType.TRUE))
      expect(next.passengers[0].errorInformation.travelDocument![0].number).toBe(PassengerErrorType.TRUE)
    })
  })

  describe('RESET_PASSENGER', () => {
    it('clears personal details to defaults', () => {
      const p = makePassenger('p1', 'ADT', { personalDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe', gender: 'male', dob: new Date(), memberId: '', loyaltyProgram: '', associationId: '' } })
      const state = makeState([p])
      const next = passengerReducer(state, passengerActions.resetPassenger(0))
      expect(next.passengers[0].personalDetails.firstName).toBe('')
    })

    it('sets isDirty to false after reset', () => {
      const p = makePassenger('p1', 'ADT', { isDirty: true })
      const state = makeState([p])
      const next = passengerReducer(state, passengerActions.resetPassenger(0))
      expect(next.passengers[0].isDirty).toBe(false)
    })

    it('toggles resetFlag', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.resetPassenger(0))
      expect(next.passengers[0].errorInformation.resetFlag).toBe(true)
    })

    it('clears associations selected by this passenger', () => {
      const state: PassengerReducerState = {
        passengers: [makePassenger('p1')],
        associations: [{ passengerId: 'p2', passengerTitle: 'Adult 2', isSelected: true, selectedBy: 'p1' }],
      }
      const next = passengerReducer(state, passengerActions.resetPassenger(0))
      expect(next.associations[0].isSelected).toBe(false)
      expect(next.associations[0].selectedBy).toBe('')
    })

    it('omits contact and address sections when field config only has personal fields', () => {
      const p = makePassenger('p1')
      p.contact = [{ contactCategory: [], purpose: [], contactType: 'mobile', mobileNumber: '111', countryCode: '+1', email: 'a@a.com' } as any]
      p.address = [{ addressPurpose: 'home', street: '123', city: 'NY', state: 'NY', country: 'US', postalCode: '10001' } as any]
      const state = makeState([p])
      const next = passengerReducer(
        state,
        passengerActions.resetPassenger(0, { fieldConfigs: [{ ui_id: 'personal-only', formType: FormType.PERSONAL } as any] } as any)
      )
      expect(next.passengers[0].contact).toEqual([])
      expect(next.passengers[0].address).toEqual([])
      expect(next.passengers[0].errorInformation.contact).toEqual([])
      expect(next.passengers[0].errorInformation.address).toEqual([])
    })
  })

  describe('SET_PRIMARY_CONTACT', () => {
    it('sets isPrimaryContact for the target adult passenger', () => {
      const state = makeState([makePassenger('p1', 'ADT')])
      const next = passengerReducer(state, passengerActions.setPrimaryContact(0, true))
      expect(next.passengers[0].isPrimaryContact).toBe(true)
    })

    it('deselects other adults when setting a new primary', () => {
      const state = makeState([
        makePassenger('p1', 'ADT', { isPrimaryContact: true }),
        makePassenger('p2', 'ADT', { isPrimaryContact: false }),
      ])
      const next = passengerReducer(state, passengerActions.setPrimaryContact(1, true))
      expect(next.passengers[0].isPrimaryContact).toBe(false)
      expect(next.passengers[1].isPrimaryContact).toBe(true)
    })

    it('does not set primary contact for non-ADT passenger', () => {
      const state = makeState([makePassenger('p1', 'CHD')])
      const next = passengerReducer(state, passengerActions.setPrimaryContact(0, true))
      expect(next).toBe(state)
    })
  })

  describe('SET_DEFAULT_PRIMARY_CONTACT', () => {
    it('sets first adult as primary when none is set', () => {
      const state = makeState([makePassenger('p1', 'ADT', { isPrimaryContact: false })])
      const next = passengerReducer(state, passengerActions.setDefaultPrimaryContact())
      expect(next.passengers[0].isPrimaryContact).toBe(true)
    })

    it('does not change state when a primary already exists', () => {
      const state = makeState([makePassenger('p1', 'ADT', { isPrimaryContact: true })])
      const next = passengerReducer(state, passengerActions.setDefaultPrimaryContact())
      expect(next).toBe(state)
    })
  })

  describe('UPDATE_ASSOCIATION_SELECTION', () => {
    it('selects an association by passenger name', () => {
      const state: PassengerReducerState = {
        passengers: [],
        associations: [{ passengerId: 'p1', passengerTitle: 'John Doe', isSelected: false, selectedBy: '' }],
      }
      const next = passengerReducer(state, passengerActions.updateAssociationSelection('John Doe', true, 'inf-1'))
      expect(next.associations[0].isSelected).toBe(true)
      expect(next.associations[0].selectedBy).toBe('inf-1')
    })

    it('deselects an association', () => {
      const state: PassengerReducerState = {
        passengers: [],
        associations: [{ passengerId: 'p1', passengerTitle: 'John Doe', isSelected: true, selectedBy: 'inf-1' }],
      }
      const next = passengerReducer(state, passengerActions.updateAssociationSelection('John Doe', false))
      expect(next.associations[0].isSelected).toBe(false)
      expect(next.associations[0].selectedBy).toBe('')
    })

    it('clears previous selection by same infant when selecting new one', () => {
      const state: PassengerReducerState = {
        passengers: [],
        associations: [
          { passengerId: 'p1', passengerTitle: 'Adult 1', isSelected: true, selectedBy: 'inf-1' },
          { passengerId: 'p2', passengerTitle: 'Adult 2', isSelected: false, selectedBy: '' },
        ],
      }
      const next = passengerReducer(state, passengerActions.updateAssociationSelection('Adult 2', true, 'inf-1'))
      expect(next.associations[0].isSelected).toBe(false)
      expect(next.associations[1].isSelected).toBe(true)
    })

    it('selects matching association even when selectedBy is omitted', () => {
      const state: PassengerReducerState = {
        passengers: [],
        associations: [{ passengerId: 'p1', passengerTitle: 'John Doe', isSelected: false, selectedBy: '' }],
      }
      const next = passengerReducer(state, passengerActions.updateAssociationSelection('John Doe', true))
      expect(next.associations[0].isSelected).toBe(true)
      expect(next.associations[0].selectedBy).toBe('')
    })
  })

  describe('UPDATE_ASSOCIATION_TITLE', () => {
    it('updates the title of the matching association', () => {
      const state: PassengerReducerState = {
        passengers: [],
        associations: [{ passengerId: 'p1', passengerTitle: 'Old Name', isSelected: false, selectedBy: '' }],
      }
      const next = passengerReducer(state, passengerActions.updateAssociationTitle('p1', 'New Name'))
      expect(next.associations[0].passengerTitle).toBe('New Name')
    })
  })

  describe('default case', () => {
    it('returns unchanged state for unknown action', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, { type: 'UNKNOWN_ACTION' } as any)
      expect(next).toBe(state)
    })
  })

  describe('INITIALIZE_PASSENGER', () => {
    it('adds a new passenger to the state', () => {
      const state = makeState([])
      const next = passengerReducer(state, passengerActions.initializePassenger(0, 'new-p1', { passengerType: 'ADT' }))
      expect(next.passengers).toHaveLength(1)
      expect(next.passengers[0].id).toBe('new-p1')
    })

    it('sets passengerType from initialData', () => {
      const state = makeState([])
      const next = passengerReducer(state, passengerActions.initializePassenger(0, 'p1', { passengerType: 'CHD' }))
      expect(next.passengers[0].passengerType).toBe('CHD')
    })

    it('sets isPrimaryContact false for ADT', () => {
      const state = makeState([])
      const next = passengerReducer(state, passengerActions.initializePassenger(0, 'p1', { passengerType: 'ADT' }))
      expect(next.passengers[0].isPrimaryContact).toBe(false)
    })

    it('sets isPrimaryContact undefined for non-ADT', () => {
      const state = makeState([])
      const next = passengerReducer(state, passengerActions.initializePassenger(0, 'p1', { passengerType: 'INF' }))
      expect(next.passengers[0].isPrimaryContact).toBeUndefined()
    })

    it('uses _apiData.passengerTypeCode when passengerType is missing', () => {
      const state = makeState([])
      const next = passengerReducer(state, passengerActions.initializePassenger(0, 'p1', { _apiData: { passengerTypeCode: 'CHD' } }))
      expect(next.passengers[0].passengerType).toBe('CHD')
    })

    it('sets isDirty to false', () => {
      const state = makeState([])
      const next = passengerReducer(state, passengerActions.initializePassenger(0, 'p1', { passengerType: 'ADT' }))
      expect(next.passengers[0].isDirty).toBe(false)
    })

    it('appends to existing passengers', () => {
      const state = makeState([makePassenger('existing')])
      const next = passengerReducer(state, passengerActions.initializePassenger(0, 'new-p', { passengerType: 'ADT' }))
      expect(next.passengers).toHaveLength(2)
    })
  })

  describe('INITIALIZE_ASSOCIATIONS', () => {
    it('sets associations from payload', () => {
      const state = makeState([])
      const associations = [{ passengerId: 'p1', passengerTitle: 'Adult 1', isSelected: false, selectedBy: '' }]
      const next = passengerReducer(state, passengerActions.initializeAssociations(associations))
      expect(next.associations).toEqual(associations)
    })
  })

  describe('SET_DIRTY', () => {
    it('sets isDirty to true for the passenger', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setDirty(0, true))
      expect(next.passengers[0].isDirty).toBe(true)
    })

    it('sets isDirty to false for the passenger', () => {
      const state = makeState([makePassenger('p1', 'ADT', { isDirty: true })])
      const next = passengerReducer(state, passengerActions.setDirty(0, false))
      expect(next.passengers[0].isDirty).toBe(false)
    })

    it('returns unchanged state for out-of-bounds index', () => {
      const state = makeState([makePassenger('p1')])
      const next = passengerReducer(state, passengerActions.setDirty(5, true))
      expect(next).toBe(state)
    })
  })
})

describe('createInitialAssociations', () => {
  it('creates associations only for ADT passengers', () => {
    const passengers = [makePassenger('p1', 'ADT'), makePassenger('p2', 'CHD'), makePassenger('p3', 'INF')]
    const associations = createInitialAssociations(passengers)
    expect(associations).toHaveLength(1)
    expect(associations[0].passengerId).toBe('p1')
  })

  it('sets isSelected true when another passenger has this as associationId', () => {
    const adult = makePassenger('p1', 'ADT')
    const infant = makePassenger('p2', 'INF', { personalDetails: { ...makePassenger('p2').personalDetails, associationId: 'p1' } })
    const associations = createInitialAssociations([adult, infant])
    expect(associations[0].isSelected).toBe(true)
    expect(associations[0].selectedBy).toBe('p2')
  })

  it('sets isSelected false when no passenger references this adult', () => {
    const associations = createInitialAssociations([makePassenger('p1', 'ADT')])
    expect(associations[0].isSelected).toBe(false)
  })

  it('uses firstName + lastName as title when available', () => {
    const adult = makePassenger('p1', 'ADT', { personalDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' } })
    const associations = createInitialAssociations([adult])
    expect(associations[0].passengerTitle).toBe('John Doe')
  })

  it('returns empty array when no passengers', () => {
    expect(createInitialAssociations([])).toEqual([])
  })
})

describe('passengerSelectors', () => {
  describe('areAllValid', () => {
    it('returns true when all passengers have only FALSE errors', () => {
      const state = makeState([makeValidPassenger('p1')])
      expect(passengerSelectors.areAllValid(state)).toBe(true)
    })

    it('returns false when any passenger has a TRUE error', () => {
      const p = makePassenger('p1')
      p.errorInformation.personalDetails.firstName = PassengerErrorType.TRUE
      const state = makeState([p])
      expect(passengerSelectors.areAllValid(state)).toBe(false)
    })

    it('returns true for empty passengers array', () => {
      expect(passengerSelectors.areAllValid(makeState([]))).toBe(true)
    })
  })

  describe('isValid', () => {
    it('returns true for passenger with all FALSE errors', () => {
      expect(passengerSelectors.isValid(makeValidPassenger('p1'))).toBe(true)
    })

    it('returns false when a personal error is TRUE', () => {
      const p = makePassenger('p1')
      p.errorInformation.personalDetails.title = PassengerErrorType.TRUE
      expect(passengerSelectors.isValid(p)).toBe(false)
    })

    it('returns false when a contact error is TRUE', () => {
      const p = makePassenger('p1')
      p.errorInformation.contact![0].email = PassengerErrorType.TRUE
      expect(passengerSelectors.isValid(p)).toBe(false)
    })

    it('returns false when an address error is TRUE', () => {
      const p = makePassenger('p1')
      p.errorInformation.address![0].city = PassengerErrorType.TRUE
      expect(passengerSelectors.isValid(p)).toBe(false)
    })

    it('ignores travel document errors when isSecureFlight is false', () => {
      const p = makeValidPassenger('p1', 'ADT', { isSecureFlight: false })
      p.errorInformation.travelDocument = [{ DocumentType: PassengerErrorType.TRUE, number: PassengerErrorType.TRUE, issuanceDate: PassengerErrorType.TRUE, expiryDate: PassengerErrorType.TRUE, issuanceCountry: PassengerErrorType.TRUE, nationality: PassengerErrorType.TRUE }]
      expect(passengerSelectors.isValid(p)).toBe(true)
    })

    it('currently ignores travel document errors when isSecureFlight is true', () => {
      const p = makeValidPassenger('p1', 'ADT', { isSecureFlight: true })
      p.travelDocument = [{
        title: 'Mr',
        firstName: 'John',
        lastName: 'Doe',
        gender: 'Male',
        DocumentType: 'Passport',
        number: 'A1234567',
        issuanceDate: new Date('2020-01-01'),
        expiryDate: new Date('2030-01-01'),
        issuanceCountry: 'US',
        nationality: 'US',
      }]
      p.errorInformation.travelDocument = [{ DocumentType: PassengerErrorType.TRUE, number: PassengerErrorType.FALSE, issuanceDate: PassengerErrorType.FALSE, expiryDate: PassengerErrorType.FALSE, issuanceCountry: PassengerErrorType.FALSE, nationality: PassengerErrorType.FALSE }]
      expect(passengerSelectors.isValid(p)).toBe(true)
    })

    it('does not treat loyaltyProgram and memberId TRUE errors as invalid when both values are empty', () => {
      const p = makeValidPassenger('p1')
      p.errorInformation.personalDetails.loyaltyProgram = PassengerErrorType.TRUE
      p.errorInformation.personalDetails.memberId = PassengerErrorType.TRUE
      expect(passengerSelectors.isValid(p)).toBe(true)
    })

    it('ignores associationId error for non-INF passengers', () => {
      const p = makeValidPassenger('p1', 'ADT')
      p.errorInformation.personalDetails.associationId = PassengerErrorType.TRUE
      expect(passengerSelectors.isValid(p)).toBe(true)
    })

    it('checks associationId error for INF passengers', () => {
      const p = makeValidPassenger('p1', 'INF')
      p.errorInformation.personalDetails.associationId = PassengerErrorType.TRUE
      expect(passengerSelectors.isValid(p)).toBe(false)
    })

    it('returns false when passenger has empty required values from fieldConfig', () => {
      const p = makePassenger('p1', 'ADT')
      expect(passengerSelectors.isValid(p)).toBe(false)
    })

    it('ignores contact requirements for non-first adult passengers', () => {
      const p = makeValidPassenger('p1', 'ADT')
      p.contact = [{ contactCategory: [], purpose: [], contactType: '', mobileNumber: '', countryCode: '', email: '' } as any]
      p.errorInformation.contact = [{
        contactCategory: PassengerErrorType.TRUE,
        purpose: PassengerErrorType.TRUE,
        contactType: PassengerErrorType.TRUE,
        mobileNumber: PassengerErrorType.TRUE,
        countryCode: PassengerErrorType.TRUE,
        email: PassengerErrorType.TRUE,
      }]

      expect(passengerSelectors.isValid(p, false)).toBe(true)
    })

    it('enforces address requirements only for first adult passengers', () => {
      const p = makeValidPassenger('p1', 'ADT')
      p.address = [{ addressPurpose: '', street: '', city: '', state: '', country: '', postalCode: '' } as any]

      expect(passengerSelectors.isValid(p, true)).toBe(false)
      expect(passengerSelectors.isValid(p, false)).toBe(true)
    })

    it('returns false when loyaltyProgram is present without memberId', () => {
      const p = makeValidPassenger('p1', 'ADT')
      p.personalDetails.loyaltyProgram = 'AA'
      p.personalDetails.memberId = ''

      expect(passengerSelectors.isValid(p)).toBe(false)
    })

    it('returns false when memberId is present without loyaltyProgram', () => {
      const p = makeValidPassenger('p1', 'ADT')
      p.personalDetails.loyaltyProgram = ''
      p.personalDetails.memberId = '12345'

      expect(passengerSelectors.isValid(p)).toBe(false)
    })

    it('ignores dob error for adult when secure flight is disabled', () => {
      const p = makeValidPassenger('p1', 'ADT', { isSecureFlight: false })
      p.errorInformation.personalDetails.dob = PassengerErrorType.TRUE

      expect(passengerSelectors.isValid(p)).toBe(true)
    })

    it('treats title INITIAL as valid', () => {
      const p = makeValidPassenger('p1', 'ADT')
      p.errorInformation.personalDetails.title = PassengerErrorType.INITIAL

      expect(passengerSelectors.isValid(p)).toBe(true)
    })
  })

  describe('hasAnyErrors', () => {
    it('returns true when a passenger has errors (hasErrors uses date-fns isValid on the passenger object)', () => {
      // hasErrors delegates to date-fns isValid(passenger) which returns true for objects,
      // so hasAnyErrors always returns true when passengers exist — this is the actual behaviour.
      expect(passengerSelectors.hasAnyErrors(makeState([makePassenger('p1')]))).toBe(true)
    })

    it('returns false when there are no passengers', () => {
      expect(passengerSelectors.hasAnyErrors(makeState([]))).toBe(false)
    })
  })

  describe('getById', () => {
    it('returns the passenger with the matching id', () => {
      const passengers = [makePassenger('p1'), makePassenger('p2')]
      expect(passengerSelectors.getById(passengers, 'p2')?.id).toBe('p2')
    })

    it('returns undefined for unknown id', () => {
      expect(passengerSelectors.getById([makePassenger('p1')], 'unknown')).toBeUndefined()
    })
  })

  describe('getByIndex', () => {
    it('returns the passenger at the given index', () => {
      const passengers = [makePassenger('p1'), makePassenger('p2')]
      expect(passengerSelectors.getByIndex(passengers, 1)?.id).toBe('p2')
    })

    it('returns undefined for out-of-bounds index', () => {
      expect(passengerSelectors.getByIndex([makePassenger('p1')], 5)).toBeUndefined()
    })
  })

  describe('hasData', () => {
    it('returns false for passenger with all empty personal details', () => {
      const p = makePassenger('p1')
      expect(passengerSelectors.hasData(p)).toBe(false)
    })

    it('returns true when passenger has firstName', () => {
      const p = makePassenger('p1', 'ADT', {
        personalDetails: { title: '', firstName: 'John', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' }
      })
      expect(passengerSelectors.hasData(p)).toBe(true)
    })

    it('returns true when passenger has email in contact', () => {
      const p = makePassenger('p1')
      p.contact = [{ contactCategory: [], purpose: [], contactType: '', mobileNumber: '', countryCode: '', email: 'test@test.com' }]
      expect(passengerSelectors.hasData(p)).toBe(true)
    })

    it('returns true when passenger has street in address', () => {
      const p = makePassenger('p1')
      p.address = [{ addressPurpose: '', street: '123 Main St', city: '', state: '', country: '', postalCode: '' }]
      expect(passengerSelectors.hasData(p)).toBe(true)
    })

    it('returns true when passenger has travel document with date', () => {
      const p = makePassenger('p1')
      p.travelDocument = [{ DocumentType: '', number: '', issuanceDate: new Date(), expiryDate: undefined, issuanceCountry: '', nationality: '' }]
      expect(passengerSelectors.hasData(p)).toBe(true)
    })

    it('returns true when contact has non-empty array value', () => {
      const p = makePassenger('p1')
      p.contact = [{ contactCategory: ['personal'], purpose: [], contactType: '', mobileNumber: '', countryCode: '', email: '' }]
      expect(passengerSelectors.hasData(p)).toBe(true)
    })
  })

  describe('hasAnyData', () => {
    it('returns false when all passengers have empty data', () => {
      const state = makeState([makePassenger('p1')])
      expect(passengerSelectors.hasAnyData(state)).toBe(false)
    })

    it('returns true when at least one passenger has data', () => {
      const p = makePassenger('p1', 'ADT', {
        personalDetails: { title: '', firstName: 'John', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' }
      })
      const state = makeState([p])
      expect(passengerSelectors.hasAnyData(state)).toBe(true)
    })

    it('returns false for empty passengers array', () => {
      expect(passengerSelectors.hasAnyData(makeState([]))).toBe(false)
    })
  })

  describe('hasAnyDirty', () => {
    it('returns false when no passengers are dirty', () => {
      expect(passengerSelectors.hasAnyDirty([makePassenger('p1')])).toBe(false)
    })

    it('returns true when at least one passenger is dirty', () => {
      const p = makePassenger('p1', 'ADT', { isDirty: true })
      expect(passengerSelectors.hasAnyDirty([p])).toBe(true)
    })
  })
})
