import {
  createDefaultPersonalDetails,
  createDefaultContactInfo,
  createDefaultAddressInfo,
  createDefaultTravelDocument,
  createDefaultPersonalErrors,
  createDefaultContactErrors,
  createDefaultAddressErrors,
  createDefaultTravelDocumentErrors,
  initializeDropdownValues,
  initializeDropdownErrors
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/passengerReducer.utils'
import { PassengerErrorType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import type { PersonalDetail, ContactInfo, AddressInfo, TravelDocument, PersonalErrorDetail, ContactErrorInfo, AddressErrorInfo, TravelDocumentErrorDetail } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import type { FieldConfigWrapper, FieldConfig } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'

// Mock UI key mappings
jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/utils/PersonalDetails.utils', () => ({
  getPersonalUIKeyToFieldMaps: jest.fn(() => [
    { UIKey: 'personalTitle', field: 'title', isMultiValued: false },
    { UIKey: 'personalGender', field: 'gender', isMultiValued: false },
    { UIKey: 'personalLoyaltyProgram', field: 'loyaltyProgram', isMultiValued: false }
  ])
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/utils/ContactDetails.utils', () => ({
  getContactUIKeyToFieldMaps: jest.fn(() => [
    { UIKey: 'contactType', field: 'contactType', isMultiValued: false },
    { UIKey: 'contactCategory', field: 'contactCategory', isMultiValued: true },
    { UIKey: 'contactPurpose', field: 'purpose', isMultiValued: true }
  ]),
  getFirstOptionAsArray: jest.fn((allowedValues) => [allowedValues[0].value])
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/utils/AddressDetails.utils', () => ({
  getAddressUIKeyToFieldMaps: jest.fn(() => [
    { UIKey: 'addressPurpose', field: 'addressPurpose', isMultiValued: false },
    { UIKey: 'addressCountry', field: 'country', isMultiValued: false },
    { UIKey: 'addressState', field: 'state', isMultiValued: false }
  ])
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/utils/TravelDocuments.utils', () => ({
  getTravelDocumentUIKeyToFieldMaps: jest.fn(() => [
    { UIKey: 'travelDocumentType', field: 'DocumentType', isMultiValued: false },
    { UIKey: 'travelDocumentNationality', field: 'nationality', isMultiValued: false },
    { UIKey: 'travelDocumentIssuanceCountry', field: 'issuanceCountry', isMultiValued: false }
  ])
}))

// Mock UI key translation
jest.mock('../../../../../../src/ui-key-translation.json', () => ({
  fields: {
    personalTitle: 'personal.title',
    personalGender: 'personal.gender',
    personalLoyaltyProgram: 'personal.loyaltyProgram',
    contactType: 'contact.type',
    contactCategory: 'contact.category',
    contactPurpose: 'contact.purpose',
    addressPurpose: 'address.purpose',
    addressCountry: 'address.country',
    addressState: 'address.state',
    travelDocumentType: 'travel.documentType',
    travelDocumentNationality: 'travel.nationality',
    travelDocumentIssuanceCountry: 'travel.issuanceCountry'
  }
}), { virtual: true })

describe('passengerReducer.utils', () => {
  const createMockFieldConfig = (ui_id: string, allowedValues: any[]): FieldConfig => ({
    ui_id,
    allowedValues: allowedValues.map(value => ({ value, name: value })),
    required: false,
    type: 'dropdown'
  })

  const createMockFieldConfigWrapper = (fieldConfigs: FieldConfig[]): FieldConfigWrapper => ({
    fieldConfigs
  })

  describe('Default Creation Functions', () => {
    describe('createDefaultPersonalDetails', () => {
      it('should create default personal details with empty values', () => {
        const result = createDefaultPersonalDetails()
        
        expect(result).toEqual({
          title: '',
          firstName: '',
          lastName: '',
          gender: '',
          dob: undefined,
          memberId: '',
          loyaltyProgram: '',
          associationId: '',
          frequentFlyerId: '',
          frequentFlyerTid: ''
        })
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultPersonalDetails()
        const result2 = createDefaultPersonalDetails()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })

    describe('createDefaultContactInfo', () => {
      it('should create default contact info with empty values', () => {
        const result = createDefaultContactInfo()
        
        expect(result.contactCategory).toBeDefined()
        expect(result.purpose).toBeDefined()
        expect(result.contactType).toBe('')
        expect(result.countryCode).toBe('')
        expect(result.mobileNumber).toBeDefined()
        expect(result.email).toBeDefined()
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultContactInfo()
        const result2 = createDefaultContactInfo()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })

    describe('createDefaultAddressInfo', () => {
      it('should create default address info with empty values', () => {
        const result = createDefaultAddressInfo()
        
        expect(result).toEqual({
          addressPurpose: '',
          street: '',
          city: '',
          state: '',
          country: '',
          postalCode: ''
        })
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultAddressInfo()
        const result2 = createDefaultAddressInfo()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })

    describe('createDefaultTravelDocument', () => {
      it('should create default travel document with empty values', () => {
        const result = createDefaultTravelDocument()
        
        expect(result).toEqual({
          title: '',
          firstName: '',
          lastName: '',
          gender: '',
          DocumentType: '',
          number: '',
          issuanceDate: undefined,
          expiryDate: undefined,
          issuanceCountry: '',
          nationality: ''
        })
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultTravelDocument()
        const result2 = createDefaultTravelDocument()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })

    describe('createDefaultPersonalErrors', () => {
      it('should create default personal errors with INITIAL state', () => {
        const result = createDefaultPersonalErrors()
        
        expect(result).toEqual({
          title: PassengerErrorType.INITIAL,
          firstName: PassengerErrorType.INITIAL,
          lastName: PassengerErrorType.INITIAL,
          gender: PassengerErrorType.INITIAL,
          dob: PassengerErrorType.INITIAL,
          memberId: PassengerErrorType.INITIAL,
          loyaltyProgram: PassengerErrorType.INITIAL,
          associationId: PassengerErrorType.INITIAL
        })
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultPersonalErrors()
        const result2 = createDefaultPersonalErrors()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })

    describe('createDefaultContactErrors', () => {
      it('should create default contact errors with INITIAL state', () => {
        const result = createDefaultContactErrors()
        
        expect(result).toEqual({
          contactCategory: PassengerErrorType.INITIAL,
          purpose: PassengerErrorType.INITIAL,
          contactType: PassengerErrorType.INITIAL,
          mobileNumber: PassengerErrorType.INITIAL,
          countryCode: PassengerErrorType.INITIAL,
          email: PassengerErrorType.INITIAL
        })
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultContactErrors()
        const result2 = createDefaultContactErrors()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })

    describe('createDefaultAddressErrors', () => {
      it('should create default address errors with INITIAL state', () => {
        const result = createDefaultAddressErrors()
        
        expect(result).toEqual({
          addressPurpose: PassengerErrorType.INITIAL,
          street: PassengerErrorType.INITIAL,
          city: PassengerErrorType.INITIAL,
          state: PassengerErrorType.INITIAL,
          country: PassengerErrorType.INITIAL,
          postalCode: PassengerErrorType.INITIAL
        })
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultAddressErrors()
        const result2 = createDefaultAddressErrors()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })

    describe('createDefaultTravelDocumentErrors', () => {
      it('should create default travel document errors with INITIAL state', () => {
        const result = createDefaultTravelDocumentErrors()
        
        expect(result).toEqual({
          title: PassengerErrorType.INITIAL,
          firstName: PassengerErrorType.INITIAL,
          lastName: PassengerErrorType.INITIAL,
          gender: PassengerErrorType.INITIAL,
          DocumentType: PassengerErrorType.INITIAL,
          number: PassengerErrorType.INITIAL,
          issuanceDate: PassengerErrorType.INITIAL,
          expiryDate: PassengerErrorType.INITIAL,
          issuanceCountry: PassengerErrorType.INITIAL,
          nationality: PassengerErrorType.INITIAL
        })
      })

      it('should return a new object each time', () => {
        const result1 = createDefaultTravelDocumentErrors()
        const result2 = createDefaultTravelDocumentErrors()
        
        expect(result1).not.toBe(result2)
        expect(result1).toEqual(result2)
      })
    })
  })

  describe('Dropdown Initialization Functions', () => {
    describe('initializeDropdownValues', () => {
      it('should return unchanged data when no field config provided', () => {
        const personalDetails = createDefaultPersonalDetails()
        const contact = [createDefaultContactInfo()]
        const address = [createDefaultAddressInfo()]
        const travelDocument = [createDefaultTravelDocument()]

        const result = initializeDropdownValues(
          personalDetails,
          contact,
          address,
          travelDocument,
          createMockFieldConfigWrapper([])
        )

        expect(result.personalDetails).toEqual(personalDetails)
        expect(result.contact).toEqual(contact)
        expect(result.address).toEqual(address)
        expect(result.travelDocument).toEqual(travelDocument)
      })

      it('should return unchanged data when fieldConfigs is undefined', () => {
        const personalDetails = createDefaultPersonalDetails()
        const contact = [createDefaultContactInfo()]
        const address = [createDefaultAddressInfo()]
        const travelDocument = [createDefaultTravelDocument()]

        const fieldConfigWrapper = { fieldConfigs: undefined } as any

        const result = initializeDropdownValues(
          personalDetails,
          contact,
          address,
          travelDocument,
          fieldConfigWrapper
        )

        expect(result.personalDetails).toEqual(personalDetails)
        expect(result.contact).toEqual(contact)
        expect(result.address).toEqual(address)
        expect(result.travelDocument).toEqual(travelDocument)
      })

      it('should initialize personal details dropdowns', () => {
        const personalDetails = createDefaultPersonalDetails()
        const fieldConfigs = [
          createMockFieldConfig('personal.title', ['Mr', 'Ms', 'Mrs']),
          createMockFieldConfig('personal.gender', ['Male', 'Female'])
        ]

        const result = initializeDropdownValues(
          personalDetails,
          [],
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.personalDetails.title).toBe('Mr')
        expect(result.personalDetails.gender).toBe('Male')
      })

      it('should preserve existing personal details values', () => {
        const personalDetails: PersonalDetail = {
          ...createDefaultPersonalDetails(),
          title: 'Dr',
          gender: 'Female'
        }
        const fieldConfigs = [
          createMockFieldConfig('personal.title', ['Mr', 'Ms', 'Mrs']),
          createMockFieldConfig('personal.gender', ['Male', 'Female'])
        ]

        const result = initializeDropdownValues(
          personalDetails,
          [],
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.personalDetails.title).toBe('Dr') // Preserved
        expect(result.personalDetails.gender).toBe('Female') // Preserved
      })

      it('should initialize contact dropdowns for single-valued fields', () => {
        const contact = [createDefaultContactInfo()]
        const fieldConfigs = [
          createMockFieldConfig('contact.type', ['mobile', 'email', 'phone'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          contact,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.contact[0].contactType).toBe('mobile')
      })

      it('should initialize contact dropdowns for multi-valued fields', () => {
        const contact = [createDefaultContactInfo()]
        const fieldConfigs = [
          createMockFieldConfig('contact.category', ['primary', 'secondary', 'emergency'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          contact,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.contact[0].contactCategory).toEqual(['primary'])
      })

      it('should preserve existing contact values for multi-valued fields', () => {
        const contact = [{ 
          ...createDefaultContactInfo(),
          contactCategory: ['emergency', 'secondary']
        }]
        const fieldConfigs = [
          createMockFieldConfig('contact.category', ['primary', 'secondary', 'emergency'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          contact,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.contact[0].contactCategory).toEqual(['emergency', 'secondary']) // Preserved
      })

      it('should handle empty array for multi-valued fields', () => {
        const contact = [{ 
          ...createDefaultContactInfo(),
          contactCategory: []
        }]
        const fieldConfigs = [
          createMockFieldConfig('contact.category', ['primary', 'secondary'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          contact,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.contact[0].contactCategory).toEqual(['primary']) // Initialized
      })

      it('should initialize address dropdowns excluding country field', () => {
        const address = [createDefaultAddressInfo()]
        const fieldConfigs = [
          createMockFieldConfig('address.purpose', ['home', 'work', 'billing']),
          createMockFieldConfig('address.country', ['US', 'CA', 'UK']), // Should be excluded
          createMockFieldConfig('address.state', ['NY', 'CA', 'TX'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          [],
          address,
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.address[0].addressPurpose).toBe('home')
        expect(result.address[0].country).toBe('') // Not initialized due to special handling
        expect(result.address[0].state).toBe('NY')
      })

      it('should initialize travel document dropdowns excluding nationality and issuance country', () => {
        const travelDocument = [createDefaultTravelDocument()]
        const fieldConfigs = [
          createMockFieldConfig('travel.documentType', ['Passport', 'Visa', 'ID']),
          createMockFieldConfig('travel.nationality', ['US', 'CA']), // Should be excluded
          createMockFieldConfig('travel.issuanceCountry', ['US', 'CA']) // Should be excluded
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          [],
          [],
          travelDocument,
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.travelDocument[0].DocumentType).toBe('Passport')
        expect(result.travelDocument[0].nationality).toBe('') // Not initialized
        expect(result.travelDocument[0].issuanceCountry).toBe('') // Not initialized
      })

      it('should handle multiple contact entries', () => {
        const contact = [createDefaultContactInfo(), createDefaultContactInfo()]
        const fieldConfigs = [
          createMockFieldConfig('contact.type', ['mobile', 'email'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          contact,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.contact[0].contactType).toBe('mobile')
        expect(result.contact[1].contactType).toBe('mobile')
      })

      it('should handle multiple address entries', () => {
        const address = [createDefaultAddressInfo(), createDefaultAddressInfo()]
        const fieldConfigs = [
          createMockFieldConfig('address.purpose', ['home', 'work'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          [],
          address,
          [],
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.address[0].addressPurpose).toBe('home')
        expect(result.address[1].addressPurpose).toBe('home')
      })

      it('should handle multiple travel document entries', () => {
        const travelDocument = [createDefaultTravelDocument(), createDefaultTravelDocument()]
        const fieldConfigs = [
          createMockFieldConfig('travel.documentType', ['Passport', 'Visa'])
        ]

        const result = initializeDropdownValues(
          createDefaultPersonalDetails(),
          [],
          [],
          travelDocument,
          createMockFieldConfigWrapper(fieldConfigs)
        )

        expect(result.travelDocument[0].DocumentType).toBe('Passport')
        expect(result.travelDocument[1].DocumentType).toBe('Passport')
      })
    })

    describe('initializeDropdownErrors', () => {
      it('should return unchanged errors when no field config provided', () => {
        const personalErrors = createDefaultPersonalErrors()
        const contactErrors = [createDefaultContactErrors()]
        const addressErrors = [createDefaultAddressErrors()]
        const travelDocumentErrors = [createDefaultTravelDocumentErrors()]

        const result = initializeDropdownErrors(
          personalErrors,
          contactErrors,
          addressErrors,
          travelDocumentErrors,
          createMockFieldConfigWrapper([]),
          createDefaultPersonalDetails(),
          [createDefaultContactInfo()],
          [createDefaultAddressInfo()],
          [createDefaultTravelDocument()]
        )

        expect(result.personalErrors).toEqual(personalErrors)
        expect(result.contactErrors).toEqual(contactErrors)
        expect(result.addressErrors).toEqual(addressErrors)
        expect(result.travelDocumentErrors).toEqual(travelDocumentErrors)
      })

      it('should set personal errors to FALSE for valid dropdown values', () => {
        const personalErrors = createDefaultPersonalErrors()
        const personalDetails: PersonalDetail = {
          ...createDefaultPersonalDetails(),
          title: 'Mr',
          gender: 'Male'
        }
        const fieldConfigs = [
          createMockFieldConfig('personal.title', ['Mr', 'Ms']),
          createMockFieldConfig('personal.gender', ['Male', 'Female'])
        ]

        const result = initializeDropdownErrors(
          personalErrors,
          [],
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          personalDetails,
          [],
          [],
          []
        )

        expect(result.personalErrors.title).toBe(PassengerErrorType.FALSE)
        expect(result.personalErrors.gender).toBe(PassengerErrorType.FALSE)
        expect(result.personalErrors.firstName).toBe(PassengerErrorType.INITIAL) // No config, unchanged
      })

      it('should keep personal errors INITIAL for empty dropdown values', () => {
        const personalErrors = createDefaultPersonalErrors()
        const personalDetails = createDefaultPersonalDetails() // Empty values
        const fieldConfigs = [
          createMockFieldConfig('personal.title', ['Mr', 'Ms']),
          createMockFieldConfig('personal.gender', ['Male', 'Female'])
        ]

        const result = initializeDropdownErrors(
          personalErrors,
          [],
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          personalDetails,
          [],
          [],
          []
        )

        expect(result.personalErrors.title).toBe(PassengerErrorType.INITIAL) // Empty value
        expect(result.personalErrors.gender).toBe(PassengerErrorType.INITIAL) // Empty value
      })

      it('should set contact errors to FALSE for valid single-valued dropdown values', () => {
        const contactErrors = [createDefaultContactErrors()]
        const contact = [{ 
          ...createDefaultContactInfo(),
          contactType: 'mobile'
        }]
        const fieldConfigs = [
          createMockFieldConfig('contact.type', ['mobile', 'email'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          contactErrors,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          contact,
          [],
          []
        )

        expect(result.contactErrors[0].contactType).toBe(PassengerErrorType.FALSE)
      })

      it('should set contact errors to FALSE for valid multi-valued dropdown values', () => {
        const contactErrors = [createDefaultContactErrors()]
        const contact = [{ 
          ...createDefaultContactInfo(),
          contactCategory: ['primary', 'emergency']
        }]
        const fieldConfigs = [
          createMockFieldConfig('contact.category', ['primary', 'secondary', 'emergency'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          contactErrors,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          contact,
          [],
          []
        )

        expect(result.contactErrors[0].contactCategory).toBe(PassengerErrorType.FALSE)
      })

      it('should keep contact errors INITIAL for empty multi-valued arrays', () => {
        const contactErrors = [createDefaultContactErrors()]
        const contact = [{ 
          ...createDefaultContactInfo(),
          contactCategory: []
        }]
        const fieldConfigs = [
          createMockFieldConfig('contact.category', ['primary', 'secondary'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          contactErrors,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          contact,
          [],
          []
        )

        expect(result.contactErrors[0].contactCategory).toBe(PassengerErrorType.INITIAL) // Empty array
      })

      it('should set address errors to FALSE for valid values excluding country', () => {
        const addressErrors = [createDefaultAddressErrors()]
        const address = [{ 
          ...createDefaultAddressInfo(),
          addressPurpose: 'home',
          country: 'US', // Should be ignored
          state: 'NY'
        }]
        const fieldConfigs = [
          createMockFieldConfig('address.purpose', ['home', 'work']),
          createMockFieldConfig('address.country', ['US', 'CA']),
          createMockFieldConfig('address.state', ['NY', 'CA'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          [],
          addressErrors,
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          [],
          address,
          []
        )

        expect(result.addressErrors[0].addressPurpose).toBe(PassengerErrorType.FALSE)
        expect(result.addressErrors[0].country).toBe(PassengerErrorType.INITIAL) // Excluded
        expect(result.addressErrors[0].state).toBe(PassengerErrorType.FALSE)
      })

      it('should set travel document errors to FALSE excluding nationality and issuance country', () => {
        const travelDocumentErrors = [createDefaultTravelDocumentErrors()]
        const travelDocument = [{ 
          ...createDefaultTravelDocument(),
          DocumentType: 'Passport',
          nationality: 'US', // Should be ignored
          issuanceCountry: 'US' // Should be ignored
        }]
        const fieldConfigs = [
          createMockFieldConfig('travel.documentType', ['Passport', 'Visa']),
          createMockFieldConfig('travel.nationality', ['US', 'CA']),
          createMockFieldConfig('travel.issuanceCountry', ['US', 'CA'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          [],
          [],
          travelDocumentErrors,
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          [],
          [],
          travelDocument
        )

        expect(result.travelDocumentErrors[0].DocumentType).toBe(PassengerErrorType.FALSE)
        expect(result.travelDocumentErrors[0].nationality).toBe(PassengerErrorType.INITIAL) // Excluded
        expect(result.travelDocumentErrors[0].issuanceCountry).toBe(PassengerErrorType.INITIAL) // Excluded
      })

      it('should handle multiple contact error entries', () => {
        const contactErrors = [createDefaultContactErrors(), createDefaultContactErrors()]
        const contact = [
          { ...createDefaultContactInfo(), contactType: 'mobile' },
          { ...createDefaultContactInfo(), contactType: 'email' }
        ]
        const fieldConfigs = [
          createMockFieldConfig('contact.type', ['mobile', 'email'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          contactErrors,
          [],
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          contact,
          [],
          []
        )

        expect(result.contactErrors[0].contactType).toBe(PassengerErrorType.FALSE)
        expect(result.contactErrors[1].contactType).toBe(PassengerErrorType.FALSE)
      })

      it('should handle multiple address error entries', () => {
        const addressErrors = [createDefaultAddressErrors(), createDefaultAddressErrors()]
        const address = [
          { ...createDefaultAddressInfo(), addressPurpose: 'home' },
          { ...createDefaultAddressInfo(), addressPurpose: 'work' }
        ]
        const fieldConfigs = [
          createMockFieldConfig('address.purpose', ['home', 'work'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          [],
          addressErrors,
          [],
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          [],
          address,
          []
        )

        expect(result.addressErrors[0].addressPurpose).toBe(PassengerErrorType.FALSE)
        expect(result.addressErrors[1].addressPurpose).toBe(PassengerErrorType.FALSE)
      })

      it('should handle multiple travel document error entries', () => {
        const travelDocumentErrors = [createDefaultTravelDocumentErrors(), createDefaultTravelDocumentErrors()]
        const travelDocument = [
          { ...createDefaultTravelDocument(), DocumentType: 'Passport' },
          { ...createDefaultTravelDocument(), DocumentType: 'Visa' }
        ]
        const fieldConfigs = [
          createMockFieldConfig('travel.documentType', ['Passport', 'Visa'])
        ]

        const result = initializeDropdownErrors(
          createDefaultPersonalErrors(),
          [],
          [],
          travelDocumentErrors,
          createMockFieldConfigWrapper(fieldConfigs),
          createDefaultPersonalDetails(),
          [],
          [],
          travelDocument
        )

        expect(result.travelDocumentErrors[0].DocumentType).toBe(PassengerErrorType.FALSE)
        expect(result.travelDocumentErrors[1].DocumentType).toBe(PassengerErrorType.FALSE)
      })
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle null/undefined fieldConfigWrapper gracefully', () => {
      const personalDetails = createDefaultPersonalDetails()
      const contact = [createDefaultContactInfo()]
      const address = [createDefaultAddressInfo()]
      const travelDocument = [createDefaultTravelDocument()]

      const result1 = initializeDropdownValues(
        personalDetails,
        contact,
        address,
        travelDocument,
        null as any
      )

      const result2 = initializeDropdownValues(
        personalDetails,
        contact,
        address,
        travelDocument,
        undefined as any
      )

      expect(result1.personalDetails).toEqual(personalDetails)
      expect(result2.personalDetails).toEqual(personalDetails)
    })

    it('should handle empty allowed values array', () => {
      const personalDetails = createDefaultPersonalDetails()
      const fieldConfigs = [
        { ...createMockFieldConfig('personal.title', []), allowedValues: [] }
      ]

      const result = initializeDropdownValues(
        personalDetails,
        [],
        [],
        [],
        createMockFieldConfigWrapper(fieldConfigs)
      )

      expect(result.personalDetails.title).toBe('') // Unchanged
    })

    it('should handle missing UI key mappings gracefully', () => {
      const personalDetails = createDefaultPersonalDetails()
      const fieldConfigs = [
        createMockFieldConfig('unknown.field', ['value1', 'value2'])
      ]

      const result = initializeDropdownValues(
        personalDetails,
        [],
        [],
        [],
        createMockFieldConfigWrapper(fieldConfigs)
      )

      expect(result.personalDetails).toEqual(personalDetails) // Unchanged
    })

    it('should handle non-array contact category gracefully', () => {
      const contact = [{ 
        ...createDefaultContactInfo(),
        contactCategory: 'single-value' as any // Invalid type
      }]
      const fieldConfigs = [
        createMockFieldConfig('contact.category', ['primary', 'secondary'])
      ]

      const result = initializeDropdownValues(
        createDefaultPersonalDetails(),
        contact,
        [],
        [],
        createMockFieldConfigWrapper(fieldConfigs)
      )

      expect(Array.isArray(result.contact[0].contactCategory)).toBe(true)
    })
  })
})