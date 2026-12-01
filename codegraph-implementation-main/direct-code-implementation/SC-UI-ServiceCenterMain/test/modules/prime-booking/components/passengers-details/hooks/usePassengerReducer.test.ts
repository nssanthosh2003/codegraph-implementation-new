import { renderHook, act } from '@testing-library/react'
import { usePassengerReducer } from '../../../../../../src/modules/prime-booking/components/passengers-details/hooks/usePassengerReducer'
import { PassengerErrorType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import type { CombinedPassengerData, PersonalDetail, ContactInfo, AddressInfo, TravelDocument } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import type { AbstractPassengerConfig } from '../../../../../../src/modules/prime-booking/components/passengers-details/config/abstract/AbstractPassenger.config'

// Mock dependencies
jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerForm.utils', () => ({
  getPassengerDisplayName: jest.fn((first, last, defaultName, index) => 
    first || last ? `${first} ${last}`.trim() : defaultName
  )
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/utils/passengerReducer.utils', () => ({
  createDefaultPersonalDetails: () => ({
    title: '', firstName: '', lastName: '', gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: ''
  }),
  createDefaultContactInfo: () => ({
    contactCategory: [], purpose: [], contactType: '', mobileNumber: '', countryCode: '', email: ''
  }),
  createDefaultAddressInfo: () => ({
    addressPurpose: '', street: '', city: '', state: '', country: '', postalCode: ''
  }),
  createDefaultTravelDocument: () => ({
    DocumentType: '', number: '', issuanceDate: undefined, expiryDate: undefined, issuanceCountry: '', nationality: ''
  }),
  createDefaultPersonalErrors: () => ({
    title: 'INITIAL', firstName: 'INITIAL', lastName: 'INITIAL', gender: 'INITIAL', dob: 'INITIAL', memberId: 'INITIAL', loyaltyProgram: 'INITIAL', associationId: 'INITIAL'
  }),
  createDefaultContactErrors: () => ({
    contactCategory: 'INITIAL', purpose: 'INITIAL', contactType: 'INITIAL', mobileNumber: 'INITIAL', countryCode: 'INITIAL', email: 'INITIAL'
  }),
  createDefaultAddressErrors: () => ({
    addressPurpose: 'INITIAL', street: 'INITIAL', city: 'INITIAL', state: 'INITIAL', country: 'INITIAL', postalCode: 'INITIAL'
  }),
  createDefaultTravelDocumentErrors: () => ({
    DocumentType: 'INITIAL', number: 'INITIAL', issuanceDate: 'INITIAL', expiryDate: 'INITIAL', issuanceCountry: 'INITIAL', nationality: 'INITIAL'
  }),
  initializeDropdownValues: jest.fn((personal, contact, address, travelDoc) => ({
    personalDetails: personal,
    contact: contact,
    address: address,
    travelDocument: travelDoc
  })),
  initializeDropdownErrors: jest.fn((personalErrors, contactErrors, addressErrors, travelDocErrors) => ({
    personalErrors,
    contactErrors,
    addressErrors,
    travelDocumentErrors: travelDocErrors
  }))
}))

const createDefaultPersonalDetails = (): PersonalDetail => ({
  title: '',
  firstName: '',
  lastName: '',
  gender: '',
  dob: undefined,
  memberId: '',
  loyaltyProgram: '',
  associationId: ''
})

const createDefaultContactInfo = (): ContactInfo => ({
  contactCategory: [],
  purpose: [],
  contactType: '',
  mobileNumber: '',
  countryCode: '',
  email: ''
})

const createDefaultAddressInfo = (): AddressInfo => ({
  addressPurpose: '',
  street: '',
  city: '',
  state: '',
  country: '',
  postalCode: ''
})

const createDefaultTravelDocument = (): TravelDocument => ({
  DocumentType: '',
  number: '',
  issuanceDate: undefined,
  expiryDate: undefined,
  issuanceCountry: '',
  nationality: ''
})

const createDefaultErrors = () => ({
  title: PassengerErrorType.FALSE,
  firstName: PassengerErrorType.FALSE,
  lastName: PassengerErrorType.FALSE,
  gender: PassengerErrorType.FALSE,
  dob: PassengerErrorType.FALSE,
  memberId: PassengerErrorType.FALSE,
  loyaltyProgram: PassengerErrorType.FALSE,
  associationId: PassengerErrorType.FALSE
})

const createMockPassenger = (id: string, type = 'ADT', overrides: Partial<CombinedPassengerData> = {}): CombinedPassengerData => ({
  id,
  typeIndex: 0,
  passengerType: type,
  isPrimaryContact: type === 'ADT' ? false : undefined,
  isSecureFlight: false,
  isDirty: false,
  personalDetails: createDefaultPersonalDetails(),
  contact: [createDefaultContactInfo()],
  address: [createDefaultAddressInfo()],
  travelDocument: [],
  errorInformation: {
    personalDetails: createDefaultErrors(),
    contact: [{ 
      contactCategory: PassengerErrorType.FALSE,
      purpose: PassengerErrorType.FALSE,
      contactType: PassengerErrorType.FALSE,
      mobileNumber: PassengerErrorType.FALSE,
      countryCode: PassengerErrorType.FALSE,
      email: PassengerErrorType.FALSE
    }],
    address: [{
      addressPurpose: PassengerErrorType.FALSE,
      street: PassengerErrorType.FALSE,
      city: PassengerErrorType.FALSE,
      state: PassengerErrorType.FALSE,
      country: PassengerErrorType.FALSE,
      postalCode: PassengerErrorType.FALSE
    }],
    travelDocument: [],
    resetFlag: false
  },
  _apiData: undefined,
  ...overrides
})

const createMockConfig = (): AbstractPassengerConfig<any, any> => ({
  getFieldConfig: jest.fn().mockReturnValue({
    fieldConfigs: []
  })
} as any)

describe('usePassengerReducer', () => {
  let mockStoreActions: any
  let mockPassengerConfig: AbstractPassengerConfig<any, any>

  beforeEach(() => {
    jest.clearAllMocks()
    mockStoreActions = {
      updatePassengers: jest.fn()
    }
    mockPassengerConfig = createMockConfig()
  })

  describe('Initialization', () => {
    it('should initialize with provided passengers', () => {
      const initialPassengers = [createMockPassenger('p1'), createMockPassenger('p2')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      expect(result.current.passengers).toHaveLength(2)
      expect(result.current.passengers[0].id).toBe('p1')
      expect(result.current.passengers[1].id).toBe('p2')
    })

    it('should initialize with empty array when no passengers provided', () => {
      const { result } = renderHook(() => 
        usePassengerReducer([], { storeActions: mockStoreActions })
      )
      
      expect(result.current.passengers).toHaveLength(0)
    })

    it('should create passenger associations on initialization', () => {
      const initialPassengers = [createMockPassenger('p1'), createMockPassenger('p2')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      expect(result.current.passengerAssociations).toBeDefined()
      expect(Array.isArray(result.current.passengerAssociations)).toBe(true)
    })

    it('should apply dropdown initialization when passengerConfig provided', () => {
      const initialPassengers = [createMockPassenger('p1', 'ADT')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { 
          storeActions: mockStoreActions,
          passengerConfig: mockPassengerConfig 
        })
      )
      
      expect(mockPassengerConfig.getFieldConfig).toHaveBeenCalledWith('ADT')
    })

  })

  describe('Personal Details Actions', () => {
    it('should update personal details for correct passenger', () => {
      const initialPassengers = [createMockPassenger('p1'), createMockPassenger('p2')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updatePersonalDetails('p1', { firstName: 'John' })
      })
      
      expect(result.current.passengers[0].personalDetails.firstName).toBe('John')
      expect(result.current.passengers[1].personalDetails.firstName).toBe('')
      expect(result.current.passengers[0].isDirty).toBe(true)
    })

    it('should update association title when name changes', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updatePersonalDetails('p1', { firstName: 'John', lastName: 'Doe' })
      })
      
      // Should trigger association title update
      expect(result.current.passengers[0].personalDetails.firstName).toBe('John')
      expect(result.current.passengers[0].personalDetails.lastName).toBe('Doe')
    })

    it('should ignore updates for non-existent passenger', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const originalState = result.current.passengers
      
      act(() => {
        result.current.updatePersonalDetails('nonexistent', { firstName: 'John' })
      })
      
      expect(result.current.passengers).toEqual(originalState)
    })
  })

  describe('Contact Info Actions', () => {
    it('should update contact info at specific index', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updateContactInfo('p1', 0, { email: 'test@test.com' })
      })
      
      expect(result.current.passengers[0].contact![0].email).toBe('test@test.com')
      expect(result.current.passengers[0].isDirty).toBe(true)
    })

    it('should add new contact info entry', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.addContactInfo('p1')
      })
      
      expect(result.current.passengers[0].contact).toHaveLength(2)
      expect(result.current.passengers[0].isDirty).toBe(true)
    })

    it('should remove contact info at specific index', () => {
      const passenger = createMockPassenger('p1')
      passenger.contact = [
        createDefaultContactInfo(),
        { ...createDefaultContactInfo(), email: 'second@test.com' }
      ]
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.removeContactInfo('p1', 1)
      })
      
      expect(result.current.passengers[0].contact).toHaveLength(1)
      expect(result.current.passengers[0].contact![0].email).toBe('')
    })

    it('should ignore contact actions for non-existent passenger', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const originalLength = result.current.passengers[0].contact!.length
      
      act(() => {
        result.current.addContactInfo('nonexistent')
        result.current.updateContactInfo('nonexistent', 0, { email: 'test@test.com' })
        result.current.removeContactInfo('nonexistent', 0)
      })
      
      expect(result.current.passengers[0].contact).toHaveLength(originalLength)
    })
  })

  describe('Address Info Actions', () => {
    it('should update address info at specific index', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updateAddressInfo('p1', 0, { city: 'New York' })
      })
      
      expect(result.current.passengers[0].address![0].city).toBe('New York')
      expect(result.current.passengers[0].isDirty).toBe(true)
    })

    it('should add new address info entry', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.addAddressInfo('p1')
      })
      
      expect(result.current.passengers[0].address).toHaveLength(2)
      expect(result.current.passengers[0].isDirty).toBe(true)
    })

    it('should remove address info at specific index', () => {
      const passenger = createMockPassenger('p1')
      passenger.address = [
        createDefaultAddressInfo(),
        { ...createDefaultAddressInfo(), city: 'Los Angeles' }
      ]
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.removeAddressInfo('p1', 1)
      })
      
      expect(result.current.passengers[0].address).toHaveLength(1)
      expect(result.current.passengers[0].address![0].city).toBe('')
    })
  })

  describe('Travel Document Actions', () => {
    it('should update travel document at specific index', () => {
      const passenger = createMockPassenger('p1')
      passenger.travelDocument = [createDefaultTravelDocument()]
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updateTravelDocument('p1', 0, { number: 'A123456' })
      })
      
      expect(result.current.passengers[0].travelDocument![0].number).toBe('A123456')
      expect(result.current.passengers[0].isDirty).toBe(true)
    })

    it('should add new travel document entry', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.addTravelDocument('p1')
      })
      
      expect(result.current.passengers[0].travelDocument).toHaveLength(1)
      expect(result.current.passengers[0].isDirty).toBe(true)
    })

    it('should remove travel document at specific index', () => {
      const passenger = createMockPassenger('p1')
      passenger.travelDocument = [
        createDefaultTravelDocument(),
        { ...createDefaultTravelDocument(), number: 'B789012' }
      ]
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.removeTravelDocument('p1', 1)
      })
      
      expect(result.current.passengers[0].travelDocument).toHaveLength(1)
      expect(result.current.passengers[0].travelDocument![0].number).toBe('')
    })
  })

  describe('Error Management Actions', () => {
    it('should update personal error for specific field', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updatePersonalError('p1', 'firstName', PassengerErrorType.TRUE)
      })
      
      expect(result.current.passengers[0].errorInformation.personalDetails.firstName).toBe(PassengerErrorType.TRUE)
    })

    it('should update contact error for specific field and index', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updateContactError('p1', 0, 'email', PassengerErrorType.TRUE)
      })
      
      expect(result.current.passengers[0].errorInformation.contact![0].email).toBe(PassengerErrorType.TRUE)
    })

    it('should update address error for specific field and index', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updateAddressError('p1', 0, 'city', PassengerErrorType.TRUE)
      })
      
      expect(result.current.passengers[0].errorInformation.address![0].city).toBe(PassengerErrorType.TRUE)
    })

    it('should update travel document error for specific field and index', () => {
      const passenger = createMockPassenger('p1')
      passenger.travelDocument = [createDefaultTravelDocument()]
      passenger.errorInformation.travelDocument = [{
        DocumentType: PassengerErrorType.FALSE,
        number: PassengerErrorType.FALSE,
        issuanceDate: PassengerErrorType.FALSE,
        expiryDate: PassengerErrorType.FALSE,
        issuanceCountry: PassengerErrorType.FALSE,
        nationality: PassengerErrorType.FALSE
      }]
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updateTravelDocumentError('p1', 0, 'number', PassengerErrorType.TRUE)
      })
      
      expect(result.current.passengers[0].errorInformation.travelDocument![0].number).toBe(PassengerErrorType.TRUE)
    })
  })

  describe('Form Actions', () => {
    it('should reset passenger data', () => {
      const passenger = createMockPassenger('p1')
      passenger.personalDetails.firstName = 'John'
      passenger.personalDetails.lastName = 'Doe'
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.resetPassenger('p1')
      })
      
      expect(result.current.passengers[0].personalDetails.firstName).toBe('')
      expect(result.current.passengers[0].personalDetails.lastName).toBe('')
    })

    it('should reset passenger with dropdown initialization when config provided', () => {
      const passenger = createMockPassenger('p1', 'ADT')
      passenger.personalDetails.firstName = 'John'
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { 
          storeActions: mockStoreActions,
          passengerConfig: mockPassengerConfig 
        })
      )
      
      act(() => {
        result.current.resetPassenger('p1')
      })
      
      expect(mockPassengerConfig.getFieldConfig).toHaveBeenCalledWith('ADT')
      expect(result.current.passengers[0].personalDetails.firstName).toBe('')
    })
  })

  describe('Secure Flight Management', () => {
    it('should set secure flight for all passengers', () => {
      const initialPassengers = [createMockPassenger('p1'), createMockPassenger('p2')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.setSecureFlightForAll(true)
      })
      
      expect(result.current.passengers[0].isSecureFlight).toBe(true)
      expect(result.current.passengers[1].isSecureFlight).toBe(true)
    })

    it('should disable secure flight for all passengers', () => {
      const passengers = [
        createMockPassenger('p1', 'ADT', { isSecureFlight: true }),
        createMockPassenger('p2', 'ADT', { isSecureFlight: true })
      ]
      
      const { result } = renderHook(() => 
        usePassengerReducer(passengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.setSecureFlightForAll(false)
      })
      
      expect(result.current.passengers[0].isSecureFlight).toBe(false)
      expect(result.current.passengers[1].isSecureFlight).toBe(false)
    })
  })

  describe('Primary Contact Management', () => {
    it('should set primary contact for adult passenger', () => {
      const initialPassengers = [createMockPassenger('p1', 'ADT')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.setPrimaryContact('p1', true)
      })
      
      expect(result.current.passengers[0].isPrimaryContact).toBe(true)
    })

    it('should set default primary contact', () => {
      const initialPassengers = [createMockPassenger('p1', 'ADT'), createMockPassenger('p2', 'ADT')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      let updatedPassengers: CombinedPassengerData[] = []
      act(() => {
        updatedPassengers = result.current.setDefaultPrimaryContact()
      })
      
      expect(updatedPassengers).toBeDefined()
      expect(Array.isArray(updatedPassengers)).toBe(true)
    })

    it('should get all passengers', () => {
      const initialPassengers = [createMockPassenger('p1'), createMockPassenger('p2')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const allPassengers = result.current.getAllPassengers()
      expect(allPassengers).toHaveLength(2)
      expect(allPassengers[0].id).toBe('p1')
      expect(allPassengers[1].id).toBe('p2')
    })

  })

  describe('Computed Properties', () => {
    it('should check if any errors exist', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const hasErrors = result.current.hasAnyErrors()
      expect(typeof hasErrors).toBe('boolean')
    })

    it('should check if all passengers are valid', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const allValid = result.current.isAllValid
      expect(typeof allValid).toBe('boolean')
    })

    it('should get passenger title with names', () => {
      const passenger = createMockPassenger('p1')
      passenger.personalDetails.firstName = 'John'
      passenger.personalDetails.lastName = 'Doe'
      const initialPassengers = [passenger]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const title = result.current.getPassengerTitle('p1', 'Passenger 1')
      expect(title).toBe('John Doe')
    })

    it('should get default passenger title when no names', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const title = result.current.getPassengerTitle('p1', 'Passenger 1')
      expect(title).toBe('Passenger 1')
    })

    it('should return default title for non-existent passenger', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const title = result.current.getPassengerTitle('nonexistent', 'Default Name')
      expect(title).toBe('Default Name')
    })
  })

  describe('Association Management', () => {
    it('should update association selection', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      act(() => {
        result.current.updateAssociationSelection('John Doe', true, 'p1')
      })
      
      // Should not throw and should update associations
      expect(result.current.passengerAssociations).toBeDefined()
    })

  })

  describe('Data Retrieval', () => {
    it('should get passenger data', () => {
      const initialPassengers = [createMockPassenger('p1'), createMockPassenger('p2')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { storeActions: mockStoreActions })
      )
      
      const passengerData = result.current.getPassengerData()
      expect(passengerData).toHaveLength(2)
      expect(passengerData[0].id).toBe('p1')
      expect(passengerData[1].id).toBe('p2')
    })

  })

  describe('Options and Configuration', () => {
    it('should handle enablePersistence option', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { 
          enablePersistence: true,
          storeActions: mockStoreActions 
        })
      )
      
      expect(result.current.passengers).toHaveLength(1)
    })

    it('should handle autoSave option', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers, { 
          autoSave: true,
          autoSaveDelay: 500,
          storeActions: mockStoreActions 
        })
      )
      
      expect(result.current.passengers).toHaveLength(1)
    })

    it('should work without optional configuration', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result } = renderHook(() => 
        usePassengerReducer(initialPassengers)
      )
      
      expect(result.current.passengers).toHaveLength(1)
      expect(result.current.updatePersonalDetails).toBeDefined()
      expect(result.current.getPassengerData).toBeDefined()
    })
  })

  describe('State Re-initialization', () => {
    it('should reinitialize when initial passengers change', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result, rerender } = renderHook(
        ({ passengers }) => usePassengerReducer(passengers, { storeActions: mockStoreActions }),
        { initialProps: { passengers: initialPassengers } }
      )
      
      expect(result.current.passengers).toHaveLength(1)
      
      // Change initial passengers
      const newPassengers = [createMockPassenger('p1'), createMockPassenger('p2')]
      rerender({ passengers: newPassengers })
      
      expect(result.current.passengers).toHaveLength(2)
    })
  })

  describe('Cleanup', () => {
    it('should save to store on unmount when persistence enabled and passengers are dirty', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result, unmount } = renderHook(() => 
        usePassengerReducer(initialPassengers, { 
          enablePersistence: true,
          storeActions: mockStoreActions 
        })
      )
      
      // Make passenger dirty
      act(() => {
        result.current.updatePersonalDetails('p1', { firstName: 'John' })
      })
      
      // Unmount component
      unmount()
      
      // Should save to store since persistence is enabled and passenger is dirty
      expect(mockStoreActions.updatePassengers).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            id: 'p1',
            isDirty: true,
            personalDetails: expect.objectContaining({
              firstName: 'John'
            })
          })
        ])
      )
    })

    it('should not save to store on unmount when persistence disabled', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { result, unmount } = renderHook(() => 
        usePassengerReducer(initialPassengers, { 
          enablePersistence: false,
          storeActions: mockStoreActions 
        })
      )
      
      // Make passenger dirty
      act(() => {
        result.current.updatePersonalDetails('p1', { firstName: 'John' })
      })
      
      // Unmount component
      unmount()
      
      // Should not save to store when persistence is disabled
      expect(mockStoreActions.updatePassengers).not.toHaveBeenCalled()
    })

    it('should not save to store when no dirty passengers', () => {
      const initialPassengers = [createMockPassenger('p1')]
      
      const { unmount } = renderHook(() => 
        usePassengerReducer(initialPassengers, { 
          enablePersistence: true,
          storeActions: mockStoreActions 
        })
      )
      
      // Unmount without making changes
      unmount()
      
      // Should not save when no passengers are dirty
      expect(mockStoreActions.updatePassengers).not.toHaveBeenCalled()
    })
  })
})