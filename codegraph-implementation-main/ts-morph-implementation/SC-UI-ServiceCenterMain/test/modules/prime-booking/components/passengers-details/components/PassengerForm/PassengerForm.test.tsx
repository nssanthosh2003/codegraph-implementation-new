import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { PassengerForm } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/PassengerForm'
import { FormType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models'
import { PassengerErrorType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'feature-id',
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useIsSecureFlight: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/ui-key-translation.json', () => ({
  components: {
    contactAdditionalBtn: 'contactAdditionalBtn',
    addressAdditionalBtn: 'addressAdditionalBtn',
  },
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils', () => ({
  getTestId: (prefix: string, index: number) => `${prefix}_${index}`,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, testId, disabled }: any) => (
    <button data-testid={testId} disabled={disabled} onClick={onClick}>{children}</button>
  ),
  Toggle: ({ checked, onChange, testId }: any) => (
    <button
      data-testid={testId}
      data-checked={String(checked)}
      onClick={() => onChange(!checked)}
    >
      toggle
    </button>
  ),
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails', () => ({
  PersonalDetails: () => <div data-testid="personal-details" />,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails', () => ({
  ContactDetails: () => <div data-testid="contact-details" />,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails', () => ({
  AddressDetails: () => <div data-testid="address-details" />,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments', () => ({
  TravelDocuments: () => <div data-testid="travel-documents" />,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/PassengerForm.css', () => ({
  passengerFormContainer: 'passengerFormContainer',
  passengerTypeContainer: 'passengerTypeContainer',
  passengerTitleRow: 'passengerTitleRow',
  passengerTypeTitle: 'passengerTypeTitle',
  autoFillContainer: 'autoFillContainer',
  autoFillCheckbox: 'autoFillCheckbox',
  autoFillCheckboxDisabled: 'autoFillCheckboxDisabled',
  autoFillLabel: 'autoFillLabel',
  autoFillLabelDisabled: 'autoFillLabelDisabled',
  componentWrapper: 'componentWrapper',
  AddDetailsBlock: 'AddDetailsBlock',
  addButton: 'addButton',
  primaryContactContainer: 'primaryContactContainer',
  primaryContactLabel: 'primaryContactLabel',
  separatorContainer: 'separatorContainer',
  separator: 'separator',
}))

function createProps(overrides: Record<string, any> = {}) {
  const reducerProps = {
    passengerState: {
      passengerType: 'ADT',
      typeIndex: 1,
      isPrimaryContact: false,
      isContactInfoToggleActive: false,
      personalDetails: {
        firstName: '',
        lastName: '',
        memberId: '',
      },
      contact: [
        {
          countryCode: '',
          mobileNumber: { id: 'mid-1', tid: 'tid-m1', mobileNumber: '' },
          email: { id: 'eid-1', tid: 'tid-e1', email: '' },
        },
      ],
      address: [{}],
      travelDocument: [],
      errorInformation: {
        personalDetails: {},
        contact: [{}],
        address: [{}],
        travelDocument: [],
        resetFlag: false,
      },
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
    setContactInfoToggle: jest.fn(),
    getPassengerTitle: jest.fn(() => 'Adult 1'),
    getErrorInformation: jest.fn(() => ({})),
  }

  return {
    passengerId: 'p1',
    fieldConfigWrapper: {
      typeCode: 'ADT',
      typeName: 'Adult',
      fieldConfigs: [
        { ui_id: 'personal-1', formType: FormType.PERSONAL, allowedValues: [], validation: [], range: { min: 0, max: 0 } },
        { ui_id: 'contact-1', formType: FormType.CONTACT, allowedValues: [], validation: [], range: { min: 0, max: 0 } },
        { ui_id: 'address-1', formType: FormType.ADDRESS, allowedValues: [], validation: [], range: { min: 0, max: 0 } },
      ],
    },
    typeIndex: 1,
    reducerProps,
    isLast: false,
    isSalesforceAutoFillChecked: false,
    isSalesforceAutoFillDisabled: false,
    onSalesforceAutoFillToggle: jest.fn(),
    salesforceData: null,
    isFormLocked: false,
    ...overrides,
    reducerProps: {
      ...reducerProps,
      ...(overrides.reducerProps || {}),
      passengerState: {
        ...reducerProps.passengerState,
        ...(overrides.reducerProps?.passengerState || {}),
      },
    },
  }
}

describe('PassengerForm', () => {
  it('renders title, clear button, and core sections', () => {
    const props = createProps()
    render(<PassengerForm {...(props as any)} />)

    expect(screen.getByText('Adult 1')).toBeInTheDocument()
    expect(screen.getByTestId('clear-details-button')).toBeInTheDocument()
    expect(screen.getByTestId('personal-details')).toBeInTheDocument()
    expect(screen.getByTestId('contact-details')).toBeInTheDocument()
    expect(screen.getByTestId('address-details')).toBeInTheDocument()
  })

  it('calls resetPassenger on clear when unlocked', () => {
    const props = createProps()
    render(<PassengerForm {...(props as any)} />)

    fireEvent.click(screen.getByTestId('clear-details-button'))
    expect(props.reducerProps.resetPassenger).toHaveBeenCalledWith('p1')
  })

  it('does not clear when form is locked', () => {
    const props = createProps({ isFormLocked: true })
    render(<PassengerForm {...(props as any)} />)

    fireEvent.click(screen.getByTestId('clear-details-button'))
    expect(props.reducerProps.resetPassenger).not.toHaveBeenCalled()
  })

  it('turns off salesforce autofill on clear when checkbox is checked', () => {
    const props = createProps({ isSalesforceAutoFillChecked: true })
    render(<PassengerForm {...(props as any)} />)

    fireEvent.click(screen.getByTestId('clear-details-button'))
    expect(props.onSalesforceAutoFillToggle).toHaveBeenCalledWith(false)
  })

  it('shows salesforce autofill checkbox for adult when salesforce data has content', () => {
    const props = createProps({
      salesforceData: {
        displayName: 'John Doe',
        displayEmail: null,
        displayPhone: null,
        displayFFN: null,
      },
    })
    render(<PassengerForm {...(props as any)} />)

    expect(screen.getByTestId('salesforce_autofill_checkbox_1')).toBeInTheDocument()
  })

  it('does not show salesforce autofill when salesforce data is empty', () => {
    const props = createProps({
      salesforceData: {
        displayName: null,
        displayEmail: null,
        displayPhone: null,
        displayFFN: null,
      },
    })
    render(<PassengerForm {...(props as any)} />)

    expect(screen.queryByTestId('salesforce_autofill_checkbox_1')).not.toBeInTheDocument()
  })

  it('does not show salesforce autofill for non-adult passenger', () => {
    const props = createProps({
      salesforceData: { displayName: 'John Doe', displayEmail: null, displayPhone: null, displayFFN: null },
      reducerProps: {
        passengerState: {
          passengerType: 'CHD',
        },
      },
    })
    render(<PassengerForm {...(props as any)} />)

    expect(screen.queryByTestId('salesforce_autofill_checkbox_1')).not.toBeInTheDocument()
  })

  it('autofill checked populates personal and contact fields and clears errors', () => {
    const props = createProps({
      salesforceData: {
        displayName: 'Jane Smith',
        displayEmail: 'jane@test.com',
        displayPhone: '+1 9999999',
        displayFFN: 'FF123',
      },
    })

    render(<PassengerForm {...(props as any)} />)
    fireEvent.click(screen.getByTestId('salesforce_autofill_checkbox_1'))

    expect(props.onSalesforceAutoFillToggle).toHaveBeenCalledWith(true)
    expect(props.reducerProps.updatePersonalDetails).toHaveBeenCalledWith('p1', { firstName: 'Jane', lastName: 'Smith' })
    expect(props.reducerProps.updatePersonalError).toHaveBeenCalledWith('p1', 'firstName', PassengerErrorType.FALSE)
    expect(props.reducerProps.updatePersonalError).toHaveBeenCalledWith('p1', 'lastName', PassengerErrorType.FALSE)
    expect(props.reducerProps.updateContactInfo).toHaveBeenCalledWith('p1', 0, {
      email: { id: 'eid-1', tid: 'tid-e1', email: 'jane@test.com' },
    })
    expect(props.reducerProps.updateContactInfo).toHaveBeenCalledWith('p1', 0, { countryCode: '+1' })
    expect(props.reducerProps.updateContactInfo).toHaveBeenCalledWith('p1', 0, {
      mobileNumber: { id: 'mid-1', tid: 'tid-m1', mobileNumber: '9999999' },
    })
  })

  it('autofill with phone lacking country code does not set countryCode separately', () => {
    const props = createProps({
      salesforceData: {
        displayName: 'Jane Smith',
        displayEmail: null,
        displayPhone: '9999999',
        displayFFN: null,
      },
    })

    render(<PassengerForm {...(props as any)} />)
    fireEvent.click(screen.getByTestId('salesforce_autofill_checkbox_1'))

    expect(props.reducerProps.updateContactInfo).toHaveBeenCalledWith('p1', 0, {
      mobileNumber: { id: 'mid-1', tid: 'tid-m1', mobileNumber: '9999999' },
    })
    expect(props.reducerProps.updateContactInfo).not.toHaveBeenCalledWith('p1', 0, { countryCode: '' })
  })

  it('autofill unchecked clears values and resets field errors to INITIAL', () => {
    const props = createProps({
      salesforceData: {
        displayName: 'Jane Smith',
        displayEmail: 'jane@test.com',
        displayPhone: '+1 9999999',
        displayFFN: 'FF123',
      },
      isSalesforceAutoFillChecked: true,
    })

    render(<PassengerForm {...(props as any)} />)
    fireEvent.click(screen.getByTestId('salesforce_autofill_checkbox_1'))

    expect(props.onSalesforceAutoFillToggle).toHaveBeenCalledWith(false)
    expect(props.reducerProps.updatePersonalDetails).toHaveBeenCalledWith('p1', { firstName: '', lastName: '' })
    expect(props.reducerProps.updatePersonalError).toHaveBeenCalledWith('p1', 'firstName', PassengerErrorType.INITIAL)
    expect(props.reducerProps.updatePersonalError).toHaveBeenCalledWith('p1', 'lastName', PassengerErrorType.INITIAL)
    expect(props.reducerProps.updateContactError).toHaveBeenCalledWith('p1', 0, 'email', PassengerErrorType.INITIAL)
    expect(props.reducerProps.updateContactError).toHaveBeenCalledWith('p1', 0, 'countryCode', PassengerErrorType.INITIAL)
    expect(props.reducerProps.updateContactError).toHaveBeenCalledWith('p1', 0, 'mobileNumber', PassengerErrorType.INITIAL)
  })

  it('shows contact toggle for non-first adult and hides contact section when toggle is active', () => {
    const props = createProps({
      typeIndex: 2,
      reducerProps: {
        passengerState: {
          passengerType: 'ADT',
          typeIndex: 2,
          isContactInfoToggleActive: true,
        },
      },
    })

    render(<PassengerForm {...(props as any)} />)
    expect(screen.getByTestId('contact_info_toggle_2')).toBeInTheDocument()
    expect(screen.queryByTestId('contact-details')).not.toBeInTheDocument()
  })

  it('shows contact details for non-first adult when toggle is inactive', () => {
    const props = createProps({
      typeIndex: 2,
      reducerProps: {
        passengerState: {
          passengerType: 'ADT',
          typeIndex: 2,
          isContactInfoToggleActive: false,
        },
      },
    })

    render(<PassengerForm {...(props as any)} />)
    expect(screen.getByTestId('contact_info_toggle_2')).toBeInTheDocument()
    expect(screen.getByTestId('contact-details')).toBeInTheDocument()
  })

  it('does not show add contact button for non-first adult', () => {
    const props = createProps({
      typeIndex: 2,
      reducerProps: {
        passengerState: {
          passengerType: 'ADT',
          typeIndex: 2,
        },
      },
    })

    render(<PassengerForm {...(props as any)} />)
    expect(screen.queryByTestId('add_contact_button_2')).not.toBeInTheDocument()
  })

  it('does not render contact section when no contact fields are configured', () => {
    const props = createProps({
      fieldConfigWrapper: {
        typeCode: 'ADT',
        typeName: 'Adult',
        fieldConfigs: [
          { ui_id: 'personal-1', formType: FormType.PERSONAL, allowedValues: [], validation: [], range: { min: 0, max: 0 } },
        ],
      },
    })

    render(<PassengerForm {...(props as any)} />)
    expect(screen.queryByTestId('contact-details')).not.toBeInTheDocument()
  })

  it('does not render address section when no address fields are configured', () => {
    const props = createProps({
      fieldConfigWrapper: {
        typeCode: 'ADT',
        typeName: 'Adult',
        fieldConfigs: [
          { ui_id: 'personal-1', formType: FormType.PERSONAL, allowedValues: [], validation: [], range: { min: 0, max: 0 } },
          { ui_id: 'contact-1', formType: FormType.CONTACT, allowedValues: [], validation: [], range: { min: 0, max: 0 } },
        ],
      },
    })

    render(<PassengerForm {...(props as any)} />)
    expect(screen.queryByTestId('address-details')).not.toBeInTheDocument()
  })

  it('contact toggle click updates state when unlocked', () => {
    const props = createProps({
      typeIndex: 2,
      reducerProps: {
        passengerState: {
          passengerType: 'ADT',
          typeIndex: 2,
          isContactInfoToggleActive: true,
        },
      },
    })

    render(<PassengerForm {...(props as any)} />)
    fireEvent.click(screen.getByTestId('contact_info_toggle_2'))

    expect(props.reducerProps.setContactInfoToggle).toHaveBeenCalledWith('p1', false)
  })

  it('contact toggle click does not update state when locked', () => {
    const props = createProps({
      isFormLocked: true,
      typeIndex: 2,
      reducerProps: {
        passengerState: {
          passengerType: 'ADT',
          typeIndex: 2,
          isContactInfoToggleActive: true,
        },
      },
    })

    render(<PassengerForm {...(props as any)} />)
    fireEvent.click(screen.getByTestId('contact_info_toggle_2'))

    expect(props.reducerProps.setContactInfoToggle).not.toHaveBeenCalled()
  })

  it('add contact and address buttons call handlers when unlocked', () => {
    const props = createProps()
    render(<PassengerForm {...(props as any)} />)

    fireEvent.click(screen.getByTestId('add_contact_button_1'))
    fireEvent.click(screen.getByTestId('add_address_button_1'))

    expect(props.reducerProps.addContactInfo).toHaveBeenCalledWith('p1')
    expect(props.reducerProps.addAddressInfo).toHaveBeenCalledWith('p1')
  })

  it('add buttons do not call handlers when locked', () => {
    const props = createProps({ isFormLocked: true })
    render(<PassengerForm {...(props as any)} />)

    fireEvent.click(screen.getByTestId('add_contact_button_1'))
    fireEvent.click(screen.getByTestId('add_address_button_1'))

    expect(props.reducerProps.addContactInfo).not.toHaveBeenCalled()
    expect(props.reducerProps.addAddressInfo).not.toHaveBeenCalled()
  })

  it('renders separator when not last and hides separator when last', () => {
    const props = createProps({ isLast: false })
    const { rerender } = render(<PassengerForm {...(props as any)} />)
    expect(screen.getByRole('separator')).toBeInTheDocument()

    rerender(<PassengerForm {...(createProps({ isLast: true }) as any)} />)
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  })
})