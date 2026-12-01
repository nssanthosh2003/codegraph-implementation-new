import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'

// Mock all dependencies
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, testId }: any) => (
    <button onClick={onClick} data-testid={testId}>{children}</button>
  )
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f00' } },
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (key: string, defaultValue: string) => defaultValue
  })
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature-id'
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useIsSecureFlight: jest.fn(() => false),
}))

jest.mock('@/ui-key-translation.json', () => ({
  components: { passengerForm: 'passenger-form' }
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils', () => ({
  getTestId: (prefix: string, index: number) => `${prefix}_${index}`
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerForm.utils', () => ({
  getPassengerDisplayName: () => 'Test Passenger'
}))

// Mock child components
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails', () => ({
  PersonalDetails: () => <div data-testid="personal-details">Personal Details</div>
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails', () => ({
  ContactDetails: () => <div data-testid="contact-details">Contact Details</div>
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails', () => ({
  AddressDetails: () => <div data-testid="address-details">Address Details</div>
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments', () => ({
  TravelDocuments: () => <div data-testid="travel-documents">Travel Documents</div>
}))

// Mock CSS
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/PassengerForm.css', () => ({
  passengerFormContainer: 'passenger-form-container',
  passengerTypeContainer: 'passenger-type-container',
  passengerTypeTitle: 'passenger-type-title',
  componentWrapper: 'component-wrapper',
  addButton: 'add-button',
  primaryContactContainer: 'primary-contact-container',
  primaryContactCheckbox: 'primary-contact-checkbox',
  primaryContactCheckboxActive: 'primary-contact-checkbox-active',
  primaryContactLabel: 'primary-contact-label',
  separatorContainer: 'separator-container',
  separator: 'separator'
}))

import { PassengerForm } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/PassengerForm'

describe('PassengerForm', () => {
  const mockProps = {
    passengerId: 'test-passenger',
    fieldConfigWrapper: {
      typeName: 'Adult',
      fieldConfigs: [
        { ui_id: 'test-field', formType: 'PERSONAL', allowedValues: [], validation: [], range: { min: '', max: '' } }
      ]
    },
    isSecureFlight: false,
    typeIndex: 0,
    reducerProps: {
      passengerState: {
        passengerId: 'test-passenger',
        passengerType: 'ADT',
        isPrimaryContact: false,
        personalDetails: {},
        contact: [{}],
        address: [{}],
        travelDocument: [],
        errorInformation: { personalDetails: {}, contact: [{}], address: [{}], travelDocument: [], resetFlag: false }
      },
      passengerAssociations: [],
      updatePersonalDetails: jest.fn(),
      updateContactInfo: jest.fn(),
      addContactInfo: jest.fn(),
      removeContactInfo: jest.fn(),
      updateAddressInfo: jest.fn(),
      addAddressInfo: jest.fn(),
      removeAddressInfo: jest.fn(),
      updateTravelDocument: jest.fn(),
      addTravelDocument: jest.fn(),
      removeTravelDocument: jest.fn(),
      resetPassenger: jest.fn(),
      updatePersonalError: jest.fn(),
      updateContactError: jest.fn(),
      updateAddressError: jest.fn(),
      updateTravelDocumentError: jest.fn(),
      updateAssociationSelection: jest.fn(),
      setPrimaryContact: jest.fn(),
      getPassengerTitle: jest.fn(() => 'Test Passenger'),
      getErrorInformation: jest.fn(() => ({}))
    },
    isLast: false
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders passenger form', () => {
    render(<PassengerForm {...mockProps} />)
    expect(screen.getByText('Test Passenger')).toBeInTheDocument()
  })

  it('renders clear details button', () => {
    render(<PassengerForm {...mockProps} />)
    expect(screen.getByText('Clear Details')).toBeInTheDocument()
  })

  it('handles clear details click', () => {
    render(<PassengerForm {...mockProps} />)
    fireEvent.click(screen.getByText('Clear Details'))
    expect(mockProps.reducerProps.resetPassenger).toHaveBeenCalledWith('test-passenger')
  })

  it('renders personal details', () => {
    render(<PassengerForm {...mockProps} />)
    expect(screen.getByTestId('personal-details')).toBeInTheDocument()
  })

  it('does not render primary contact checkbox for adults in current implementation', () => {
    render(<PassengerForm {...mockProps} />)
    expect(screen.queryByText('Add as Primary Contact')).not.toBeInTheDocument()
  })

  it('does not render separator when isLast is true', () => {
    render(<PassengerForm {...mockProps} isLast={true} />)
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  })
})