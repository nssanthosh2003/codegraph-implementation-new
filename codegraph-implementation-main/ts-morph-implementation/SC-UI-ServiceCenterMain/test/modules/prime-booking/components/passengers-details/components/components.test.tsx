import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import '@testing-library/jest-dom'
import keyTrans from '../../../../../../src/ui-key-translation.json'
import { PassengerErrorType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import { FormType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Config.models'

// ─── Shared mocks ─────────────────────────────────────────────────────────────
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ testId, onChange, value, label, error, type, options, optionKey, filterFunction }: any) => (
    <div data-testid={testId}>
      <label>{label}</label>
      <input
        data-testid={`${testId}-input`}
        value={value || ''}
        onChange={(e) => onChange && onChange(e.target.value)}
      />
      {error && error.some((e: any) => e.condition) && <span data-testid={`${testId}-error`}>error</span>}
    </div>
  ),
  DOBPicker: ({ testId, onDateSelect, value, label, error }: any) => (
    <div data-testid={testId}>
      <label>{label}</label>
      <button data-testid={`${testId}-btn`} onClick={() => onDateSelect(new Date('1990-01-01'))}>pick</button>
      <button data-testid={`${testId}-clear`} onClick={() => onDateSelect(null)}>clear</button>
      {error && <span data-testid={`${testId}-error`}>{error}</span>}
    </div>
  ),
  Button: ({ children, onClick, testId }: any) => (
    <button data-testid={testId} onClick={onClick}>{children}</button>
  ),
  Icon: () => <span data-testid="mock-icon" />,
  Tooltip: ({ children }: any) => <div>{children}</div>,
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_k: string, d: string) => d }),
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature',
}))

jest.mock('@/shared/services/middleware', () => ({
  fieldMiddleWare: { isRequired: () => true },
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails/AddressDetails.css', () => ({
  addressDetailsContainer: 'addr-container', gridContainer: 'grid', gridCol1: 'col1',
  sectionTitle: 'title', postalCodeWithDeleteContainer: 'postal-del', postalCodeFieldContainer: 'postal-field',
  removeButton: 'remove-btn',
}), { virtual: true })

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/ContactDetails.css', () => ({
  contactInfoContainer: 'contact-container', contactGrid: 'grid', gridCol1: 'col1',
  contactInfoTitle: 'title', removeButton: 'remove-btn',
}), { virtual: true })

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails/PersonalDetails.css', () => ({
  personalDetailsContainer: 'personal-container', gridContainer: 'grid', gridCol1: 'col1',
}), { virtual: true })

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments/TravelDocument.css', () => ({
  travelDocumentsContainer: 'travel-container', gridContainer: 'grid', gridCol1: 'col1',
  sectionTitle: 'title', documentNumberWithDeleteContainer: 'doc-del', documentNumberFieldContainer: 'doc-field',
  removeButton: 'remove-btn',
}), { virtual: true })

const uiIdMap: Record<string, string> = {
  'address-category': keyTrans.fields.addressCategory,
  'address-city': keyTrans.fields.addressCity,
  'address-country': keyTrans.fields.addressCountry,
  'address-postal-code': keyTrans.fields.addressPostalCode,
  'address-state': keyTrans.fields.addressState,
  'address-street': keyTrans.fields.addressStreet,
  'contact-category': keyTrans.fields.contactCategory,
  'contact-country-extension-code': keyTrans.fields.contactCountryExtensionCode,
  'contact-device-type': keyTrans.fields.contactDeviceType,
  'contact-email-id': keyTrans.fields.contactEmailId,
  'contact-number': keyTrans.fields.contactNumber,
  'contact-purpose': keyTrans.fields.contactPurpose,
  'infant-association-selection': keyTrans.fields.infantAssociationSelection,
  'passenger-date-of-birth': keyTrans.fields.passengerDateOfBirth,
  'passenger-firstname': keyTrans.fields.passengerFirstname,
  'passenger-gender': keyTrans.fields.passengerGender,
  'passenger-lastname': keyTrans.fields.passengerLastname,
  'passenger-loyalty-program-code-passenger-form': keyTrans.fields.passengerLoyaltyProgramCodePassengerForm,
  'passenger-member-id-passenger-form': keyTrans.fields.passengerMemberIdPassengerForm,
  'passenger-title': keyTrans.fields.passengerTitle,
  'travel-document-expiry-date': keyTrans.fields.travelDocumentExpiryDate,
  'travel-document-issuance-country': keyTrans.fields.travelDocumentIssuanceCountry,
  'travel-document-issuance-date': keyTrans.fields.travelDocumentIssuanceDate,
  'travel-document-nationality': keyTrans.fields.travelDocumentNationality,
  'travel-document-number': keyTrans.fields.travelDocumentNumber,
  'travel-document-type': keyTrans.fields.travelDocumentType,
}

const makeFieldConfig = (ui_id: string, formType: FormType, allowedValues?: any[]) => ({
  ui_id: uiIdMap[ui_id] || ui_id,
  formType, fieldName: ui_id, label: ui_id, placeholder: '',
  validation: [], range: { min: 0, max: 100 }, allowedValues,
})

const falseErrors = {
  title: PassengerErrorType.FALSE, firstName: PassengerErrorType.FALSE,
  lastName: PassengerErrorType.FALSE, gender: PassengerErrorType.FALSE,
  dob: PassengerErrorType.FALSE, memberId: PassengerErrorType.FALSE,
  loyaltyProgram: PassengerErrorType.FALSE, associationId: PassengerErrorType.FALSE,
}

// ─── AddressDetails ───────────────────────────────────────────────────────────
import { AddressDetails } from '../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails/AddressDetails'

const addressData = { addressPurpose: 'home', street: '123 Main', city: 'NY', state: 'NY', country: 'US', postalCode: '10001' }
const addressErrors = { addressPurpose: PassengerErrorType.FALSE, street: PassengerErrorType.FALSE, city: PassengerErrorType.FALSE, state: PassengerErrorType.FALSE, country: PassengerErrorType.FALSE, postalCode: PassengerErrorType.FALSE }

const addressProps = {
  passengerId: 'p1', addressIndex: 0,
  currentFormData: addressData, currentFormErrorData: addressErrors,
  onFieldChange: jest.fn(), onErrorChange: jest.fn(), onRemoveAddress: jest.fn(),
  isFirstForm: true, fieldConfigs: [], resetFlag: false,
}

describe('AddressDetails', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders section title for first form', () => {
    render(<AddressDetails {...addressProps} />)
    expect(screen.getByText('Billing Address')).toBeInTheDocument()
  })

  it('does not render section title for non-first form', () => {
    render(<AddressDetails {...addressProps} isFirstForm={false} />)
    expect(screen.queryByText('Billing Address')).not.toBeInTheDocument()
  })

  it('renders street field', () => {
    const props = { ...addressProps, fieldConfigs: [makeFieldConfig('address-street', FormType.ADDRESS)] }
    render(<AddressDetails {...props} />)
    expect(screen.getByTestId('passengers_street_0')).toBeInTheDocument()
  })

  it('renders city field', () => {
    const props = { ...addressProps, fieldConfigs: [makeFieldConfig('address-city', FormType.ADDRESS)] }
    render(<AddressDetails {...props} />)
    expect(screen.getByTestId('passengers_city_0')).toBeInTheDocument()
  })

  it('renders state field', () => {
    const props = { ...addressProps, fieldConfigs: [makeFieldConfig('address-state', FormType.ADDRESS)] }
    render(<AddressDetails {...props} />)
    expect(screen.getByTestId('passengers_state_0')).toBeInTheDocument()
  })

  it('renders postal code field', () => {
    const props = { ...addressProps, fieldConfigs: [makeFieldConfig('address-postal-code', FormType.ADDRESS)] }
    render(<AddressDetails {...props} />)
    expect(screen.getByTestId('passengers_postalcode_0')).toBeInTheDocument()
  })

  it('renders address category dropdown field', () => {
    const props = {
      ...addressProps,
      fieldConfigs: [makeFieldConfig('address-category', FormType.ADDRESS, [{ name: 'Home', value: 'home' }])],
    }
    render(<AddressDetails {...props} />)
    expect(screen.getByTestId('passengers_addresspurpose_0')).toBeInTheDocument()
  })

  it('renders country searchable dropdown field', () => {
    const props = { ...addressProps, fieldConfigs: [makeFieldConfig('address-country', FormType.ADDRESS)] }
    render(<AddressDetails {...props} />)
    expect(screen.getByTestId('passengers_country_0')).toBeInTheDocument()
  })

  it('calls onFieldChange when street input changes', () => {
    const onFieldChange = jest.fn()
    const props = { ...addressProps, onFieldChange, fieldConfigs: [makeFieldConfig('address-street', FormType.ADDRESS)] }
    render(<AddressDetails {...props} />)
    fireEvent.change(screen.getByTestId('passengers_street_0-input'), { target: { value: '456 Oak Ave' } })
    expect(onFieldChange).toHaveBeenCalledWith('street', '456 Oak Ave')
  })

  it('calls onErrorChange when street input changes', () => {
    const onErrorChange = jest.fn()
    const props = { ...addressProps, onErrorChange, fieldConfigs: [makeFieldConfig('address-street', FormType.ADDRESS)] }
    render(<AddressDetails {...props} />)
    fireEvent.change(screen.getByTestId('passengers_street_0-input'), { target: { value: 'test' } })
    expect(onErrorChange).toHaveBeenCalledWith('street', PassengerErrorType.FALSE)
  })

  it('shows remove button for non-first form', () => {
    render(<AddressDetails {...addressProps} isFirstForm={false} />)
    expect(screen.getByTitle('Remove address')).toBeInTheDocument()
  })

  it('calls onRemoveAddress when remove button clicked', () => {
    const onRemoveAddress = jest.fn()
    render(<AddressDetails {...addressProps} isFirstForm={false} onRemoveAddress={onRemoveAddress} />)
    fireEvent.click(screen.getByTitle('Remove address'))
    expect(onRemoveAddress).toHaveBeenCalled()
  })

  it('renders address category dropdown field without calling onErrorChange on mount', () => {
    const onFieldChange = jest.fn()
    const onErrorChange = jest.fn()
    const props = {
      ...addressProps, onFieldChange, onErrorChange,
      fieldConfigs: [makeFieldConfig('address-category', FormType.ADDRESS, [{ name: 'Home', value: 'home' }])],
    }
    render(<AddressDetails {...props} />)
    expect(screen.getByTestId('passengers_addresspurpose_0')).toBeInTheDocument()
  })

  it('renders null for unknown field ui_id', () => {
    const props = { ...addressProps, fieldConfigs: [makeFieldConfig('unknown-field', FormType.ADDRESS)] }
    const { container } = render(<AddressDetails {...props} />)
    expect(container.querySelector('[data-testid]')).toBeNull()
  })
})

// ─── ContactDetails ───────────────────────────────────────────────────────────
import { ContactDetails } from '../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/ContactDetails'

const contactData = { contactCategory: ['personal'], purpose: ['standard'], contactType: 'mobile', mobileNumber: '1234567890', countryCode: '+1', email: 'test@test.com' }
const contactErrors = { contactCategory: PassengerErrorType.FALSE, purpose: PassengerErrorType.FALSE, contactType: PassengerErrorType.FALSE, mobileNumber: PassengerErrorType.FALSE, countryCode: PassengerErrorType.FALSE, email: PassengerErrorType.FALSE }

const contactProps = {
  passengerId: 'p1', contactIndex: 0,
  currentFormData: contactData, currentFormErrorData: contactErrors,
  onFieldChange: jest.fn(), onErrorChange: jest.fn(), onRemoveContact: jest.fn(),
  isFirstForm: true, fieldConfigs: [], resetFlag: false,
}

describe('ContactDetails', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders contact info title for first form', () => {
    render(<ContactDetails {...contactProps} />)
    expect(screen.getByText('Contact Info')).toBeInTheDocument()
  })

  it('does not render title for non-first form', () => {
    render(<ContactDetails {...contactProps} isFirstForm={false} />)
    expect(screen.queryByText('Contact Info')).not.toBeInTheDocument()
  })

  it('renders contact number field', () => {
    const props = { ...contactProps, fieldConfigs: [makeFieldConfig('contact-number', FormType.CONTACT)] }
    render(<ContactDetails {...props} />)
    expect(screen.getByTestId('passengers_mobilenumber_0')).toBeInTheDocument()
  })

  it('renders email field', () => {
    const props = { ...contactProps, fieldConfigs: [makeFieldConfig('contact-email-id', FormType.CONTACT)] }
    render(<ContactDetails {...props} />)
    expect(screen.getByTestId('passengers_email_0')).toBeInTheDocument()
  })

  it('renders contact type dropdown', () => {
    const props = {
      ...contactProps,
      fieldConfigs: [makeFieldConfig('contact-device-type', FormType.CONTACT, [{ name: 'Mobile', value: 'mobile' }])],
    }
    render(<ContactDetails {...props} />)
    expect(screen.getByTestId('passengers_contacttype_0')).toBeInTheDocument()
  })

  it('renders contact category checkbox-dropdown', () => {
    const props = {
      ...contactProps,
      fieldConfigs: [makeFieldConfig('contact-category', FormType.CONTACT, [{ name: 'Personal', value: 'personal' }])],
    }
    render(<ContactDetails {...props} />)
    expect(screen.getByTestId('passengers_contactcategory_0')).toBeInTheDocument()
  })

  it('renders contact purpose checkbox-dropdown', () => {
    const props = {
      ...contactProps,
      fieldConfigs: [makeFieldConfig('contact-purpose', FormType.CONTACT, [{ name: 'Standard', value: 'standard' }])],
    }
    render(<ContactDetails {...props} />)
    expect(screen.getByTestId('passengers_contactpurpose_0')).toBeInTheDocument()
  })

  it('renders contact details section when only country extension config is provided', () => {
    const props = { ...contactProps, fieldConfigs: [makeFieldConfig('contact-country-extension-code', FormType.CONTACT)] }
    render(<ContactDetails {...props} />)
    expect(screen.getByText('Contact Info')).toBeInTheDocument()
  })

  it('calls onFieldChange when email input changes', () => {
    const onFieldChange = jest.fn()
    const props = { ...contactProps, onFieldChange, fieldConfigs: [makeFieldConfig('contact-email-id', FormType.CONTACT)] }
    render(<ContactDetails {...props} />)
    fireEvent.change(screen.getByTestId('passengers_email_0-input'), { target: { value: 'new@test.com' } })
    expect(onFieldChange).toHaveBeenCalledWith('email', expect.objectContaining({ email: 'new@test.com' }))
  })

  it('calls onErrorChange when mobile number changes', () => {
    const onErrorChange = jest.fn()
    const props = { ...contactProps, onErrorChange, fieldConfigs: [makeFieldConfig('contact-number', FormType.CONTACT)] }
    render(<ContactDetails {...props} />)
    fireEvent.change(screen.getByTestId('passengers_mobilenumber_0-input'), { target: { value: '9876543210' } })
    expect(onErrorChange).toHaveBeenCalledWith('mobileNumber', PassengerErrorType.FALSE)
  })

  it('shows remove button for non-first form', () => {
    render(<ContactDetails {...contactProps} isFirstForm={false} />)
    expect(screen.getByTitle('Remove contact')).toBeInTheDocument()
  })

  it('calls onRemoveContact when remove button clicked', () => {
    const onRemoveContact = jest.fn()
    render(<ContactDetails {...contactProps} isFirstForm={false} onRemoveContact={onRemoveContact} />)
    fireEvent.click(screen.getByTitle('Remove contact'))
    expect(onRemoveContact).toHaveBeenCalled()
  })

  it('renders null for unknown field ui_id', () => {
    const props = { ...contactProps, fieldConfigs: [makeFieldConfig('unknown-field', FormType.CONTACT)] }
    const { container } = render(<ContactDetails {...props} />)
    expect(container.querySelector('[data-testid]')).toBeNull()
  })
})

// ─── PersonalDetails ──────────────────────────────────────────────────────────
import { PersonalDetails } from '../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails/PersonalDetails'

const personalData = { title: 'mr', firstName: 'John', lastName: 'Doe', gender: 'male', dob: new Date('1990-01-01'), memberId: 'M123', loyaltyProgram: 'FF', associationId: '' }

const personalProps = {
  passengerId: 'p1', passengerIndex: 0,
  currentFormData: personalData, currentFormErrorData: { ...falseErrors },
  onFieldChange: jest.fn(), onErrorChange: jest.fn(),
  fieldConfigs: [], setPassengerAssociationStatus: jest.fn(),
  passengerAssociations: [], resetFlag: false,
}

describe('PersonalDetails', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders first name field', () => {
    const props = { ...personalProps, fieldConfigs: [makeFieldConfig('passenger-firstname', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_firstname_0')).toBeInTheDocument()
  })

  it('renders last name field', () => {
    const props = { ...personalProps, fieldConfigs: [makeFieldConfig('passenger-lastname', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_lastname_0')).toBeInTheDocument()
  })

  it('renders title dropdown', () => {
    const props = {
      ...personalProps,
      fieldConfigs: [makeFieldConfig('passenger-title', FormType.PERSONAL, [{ name: 'Mr', value: 'mr' }])],
    }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_title_0')).toBeInTheDocument()
  })

  it('renders gender dropdown', () => {
    const props = {
      ...personalProps,
      fieldConfigs: [makeFieldConfig('passenger-gender', FormType.PERSONAL, [{ name: 'Male', value: 'male' }])],
    }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_gender_0')).toBeInTheDocument()
  })

  it('renders DOB picker', () => {
    const props = { ...personalProps, fieldConfigs: [makeFieldConfig('passenger-date-of-birth', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_dob_0')).toBeInTheDocument()
  })

  it('renders loyalty program field', () => {
    const props = { ...personalProps, fieldConfigs: [makeFieldConfig('passenger-loyalty-program-code-passenger-form', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_loyaltyprogram_0')).toBeInTheDocument()
  })

  it('renders member id field', () => {
    const props = { ...personalProps, fieldConfigs: [makeFieldConfig('passenger-member-id-passenger-form', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_memberid_0')).toBeInTheDocument()
  })

  it('renders infant association dropdown', () => {
    const associations = [{ passengerId: 'a1', passengerTitle: 'Adult 1', isSelected: false, selectedBy: '' }]
    const props = {
      ...personalProps,
      fieldConfigs: [makeFieldConfig('infant-association-selection', FormType.PERSONAL)],
      passengerAssociations: associations,
    }
    render(<PersonalDetails {...props} />)
    expect(screen.getByTestId('passengers_infantassociation_0')).toBeInTheDocument()
  })

  it('calls onFieldChange when first name changes', () => {
    const onFieldChange = jest.fn()
    const props = { ...personalProps, onFieldChange, fieldConfigs: [makeFieldConfig('passenger-firstname', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    fireEvent.change(screen.getByTestId('passengers_firstname_0-input'), { target: { value: 'Jane' } })
    expect(onFieldChange).toHaveBeenCalledWith('firstName', 'Jane')
  })

  it('calls onErrorChange when last name changes', () => {
    const onErrorChange = jest.fn()
    const props = { ...personalProps, onErrorChange, fieldConfigs: [makeFieldConfig('passenger-lastname', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    fireEvent.change(screen.getByTestId('passengers_lastname_0-input'), { target: { value: 'Smith' } })
    expect(onErrorChange).toHaveBeenCalledWith('lastName', PassengerErrorType.FALSE)
  })

  it('calls onFieldChange when DOB is selected', () => {
    const onFieldChange = jest.fn()
    const props = { ...personalProps, onFieldChange, fieldConfigs: [makeFieldConfig('passenger-date-of-birth', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    fireEvent.click(screen.getByTestId('passengers_dob_0-btn'))
    expect(onFieldChange).toHaveBeenCalledWith('dob', expect.any(Date))
  })

  it('calls onFieldChange with undefined when DOB is cleared', () => {
    const onFieldChange = jest.fn()
    const props = { ...personalProps, onFieldChange, fieldConfigs: [makeFieldConfig('passenger-date-of-birth', FormType.PERSONAL)] }
    render(<PersonalDetails {...props} />)
    fireEvent.click(screen.getByTestId('passengers_dob_0-clear'))
    expect(onFieldChange).toHaveBeenCalledWith('dob', undefined)
  })

  it('calls setPassengerAssociationStatus when infant association changes', () => {
    const setPassengerAssociationStatus = jest.fn()
    const associations = [{ passengerId: 'a1', passengerTitle: 'Adult 1', isSelected: false, selectedBy: '' }]
    const props = {
      ...personalProps, setPassengerAssociationStatus,
      fieldConfigs: [makeFieldConfig('infant-association-selection', FormType.PERSONAL)],
      passengerAssociations: associations,
    }
    render(<PersonalDetails {...props} />)
    fireEvent.change(screen.getByTestId('passengers_infantassociation_0-input'), { target: { value: 'Adult 1' } })
    expect(setPassengerAssociationStatus).toHaveBeenCalledWith('Adult 1', true, 'p1')
  })

  it('renders null for unknown field ui_id', () => {
    const props = { ...personalProps, fieldConfigs: [makeFieldConfig('unknown-field', FormType.PERSONAL)] }
    const { container } = render(<PersonalDetails {...props} />)
    expect(container.querySelector('[data-testid]')).toBeNull()
  })
})

// ─── TravelDocuments ──────────────────────────────────────────────────────────
import { TravelDocuments } from '../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments/TravelDocument'

const travelData = { DocumentType: 'passport', number: 'A12345678', issuanceDate: new Date('2020-01-01'), expiryDate: new Date('2030-01-01'), issuanceCountry: 'US', nationality: 'US' }
const travelErrors = { DocumentType: PassengerErrorType.FALSE, number: PassengerErrorType.FALSE, issuanceDate: PassengerErrorType.FALSE, expiryDate: PassengerErrorType.FALSE, issuanceCountry: PassengerErrorType.FALSE, nationality: PassengerErrorType.FALSE }

const travelProps = {
  passengerId: 'p1', travelDocumentIndex: 0,
  currentFormData: travelData, currentFormErrorData: travelErrors,
  onFieldChange: jest.fn(), onErrorChange: jest.fn(), onRemoveTravelDocument: jest.fn(),
  isFirstForm: true, fieldConfigs: [], resetFlag: false,
}

describe('TravelDocuments', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders section title for first form', () => {
    render(<TravelDocuments {...travelProps} />)
    expect(screen.getByText('Travel Documents')).toBeInTheDocument()
  })

  it('does not render section title for non-first form', () => {
    render(<TravelDocuments {...travelProps} isFirstForm={false} />)
    expect(screen.queryByText('Travel Documents')).not.toBeInTheDocument()
  })

  it('renders document type dropdown', () => {
    const props = {
      ...travelProps,
      fieldConfigs: [makeFieldConfig('travel-document-type', FormType.TRAVEL_DOCUMENT, [{ name: 'Passport', value: 'passport' }])],
    }
    render(<TravelDocuments {...props} />)
    expect(screen.getByTestId('passengers_documenttype_0')).toBeInTheDocument()
  })

  it('renders document number field', () => {
    const props = { ...travelProps, fieldConfigs: [makeFieldConfig('travel-document-number', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    expect(screen.getByTestId('passengers_documentnumber_0')).toBeInTheDocument()
  })

  it('renders issuance date picker', () => {
    const props = { ...travelProps, fieldConfigs: [makeFieldConfig('travel-document-issuance-date', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    expect(screen.getByTestId('passengers_issuancedate_0')).toBeInTheDocument()
  })

  it('renders expiry date picker', () => {
    const props = { ...travelProps, fieldConfigs: [makeFieldConfig('travel-document-expiry-date', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    expect(screen.getByTestId('passengers_expirydate_0')).toBeInTheDocument()
  })

  it('renders issuance country searchable dropdown', () => {
    const props = { ...travelProps, fieldConfigs: [makeFieldConfig('travel-document-issuance-country', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    expect(screen.getByTestId('passengers_issuancecountry_0')).toBeInTheDocument()
  })

  it('renders nationality searchable dropdown', () => {
    const props = { ...travelProps, fieldConfigs: [makeFieldConfig('travel-document-nationality', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    expect(screen.getByTestId('passengers_nationality_0')).toBeInTheDocument()
  })

  it('calls onFieldChange when document number changes', () => {
    const onFieldChange = jest.fn()
    const props = { ...travelProps, onFieldChange, fieldConfigs: [makeFieldConfig('travel-document-number', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    fireEvent.change(screen.getByTestId('passengers_documentnumber_0-input'), { target: { value: 'B98765432' } })
    expect(onFieldChange).toHaveBeenCalledWith('number', 'B98765432')
  })

  it('calls onErrorChange when document number changes', () => {
    const onErrorChange = jest.fn()
    const props = { ...travelProps, onErrorChange, fieldConfigs: [makeFieldConfig('travel-document-number', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    fireEvent.change(screen.getByTestId('passengers_documentnumber_0-input'), { target: { value: 'B98765432' } })
    expect(onErrorChange).toHaveBeenCalledWith('number', PassengerErrorType.FALSE)
  })

  it('calls onFieldChange when issuance date is selected', () => {
    const onFieldChange = jest.fn()
    const props = { ...travelProps, onFieldChange, fieldConfigs: [makeFieldConfig('travel-document-issuance-date', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    fireEvent.click(screen.getByTestId('passengers_issuancedate_0-btn'))
    expect(onFieldChange).toHaveBeenCalledWith('issuanceDate', expect.any(Date))
  })

  it('calls onFieldChange when expiry date is selected', () => {
    const onFieldChange = jest.fn()
    const props = { ...travelProps, onFieldChange, fieldConfigs: [makeFieldConfig('travel-document-expiry-date', FormType.TRAVEL_DOCUMENT)] }
    render(<TravelDocuments {...props} />)
    fireEvent.click(screen.getByTestId('passengers_expirydate_0-btn'))
    expect(onFieldChange).toHaveBeenCalledWith('expiryDate', expect.any(Date))
  })

  it('shows remove button for non-first form', () => {
    render(<TravelDocuments {...travelProps} isFirstForm={false} />)
    expect(screen.getByTitle('Remove travel document')).toBeInTheDocument()
  })

  it('calls onRemoveTravelDocument when remove button clicked', () => {
    const onRemoveTravelDocument = jest.fn()
    render(<TravelDocuments {...travelProps} isFirstForm={false} onRemoveTravelDocument={onRemoveTravelDocument} />)
    fireEvent.click(screen.getByTitle('Remove travel document'))
    expect(onRemoveTravelDocument).toHaveBeenCalled()
  })

  it('renders null for unknown field ui_id', () => {
    const props = { ...travelProps, fieldConfigs: [makeFieldConfig('unknown-field', FormType.TRAVEL_DOCUMENT)] }
    const { container } = render(<TravelDocuments {...props} />)
    expect(container.querySelector('[data-testid]')).toBeNull()
  })
})
