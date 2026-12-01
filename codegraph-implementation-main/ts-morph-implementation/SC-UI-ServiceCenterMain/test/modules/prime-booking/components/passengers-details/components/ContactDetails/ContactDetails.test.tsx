import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ContactDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/ContactDetails'
import { PassengerErrorType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ label, value, onChange, testId, error, required, type, options, optionKey, filterFunction, disabled }: any) => (
    <div data-testid={testId}>
      <label>{label}{required ? ' *' : ''}</label>
      {type === 'dropdown' ? (
        <select data-testid={`${testId}-select`} value={value || ''} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          {options?.map((option: any, index: number) => (
            <option key={index} value={option[optionKey || 'value']}>
              {option[optionKey || 'name']}
            </option>
          ))}
        </select>
      ) : type === 'searchable-dropdown' ? (
        <input
          data-testid={`${testId}-input`}
          value={value || ''}
          onChange={(e) => {
            const inputValue = e.target.value
            const filtered = filterFunction ? filterFunction(inputValue) : options
            const exact = filtered?.find((option: any) => option.name === inputValue)
            onChange(exact ? exact.name : inputValue)
          }}
          disabled={disabled}
        />
      ) : (
        <input data-testid={`${testId}-input`} value={value || ''} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      )}
      {error?.length ? <span data-testid={`${testId}-error`}>Error</span> : null}
    </div>
  ),
  Button: ({ children, onClick, testId, disabled }: any) => (
    <button data-testid={testId} onClick={onClick} disabled={disabled}>{children}</button>
  ),
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: { primary3: 'red' },
  },
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_key: string, fallback: string) => fallback }),
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'feature-ui-id',
}))

jest.mock('@/shared/services/middleware', () => ({
  fieldMiddleWare: {
    isRequired: () => true,
  },
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/ui-key-translation.json', () => ({
  fields: {
    contactCategory: 'contact-category',
    contactPurpose: 'contact-purpose',
    contactDeviceType: 'contact-device-type',
    contactEmailId: 'contact-email-id',
    contactCountryExtensionCode: 'contact-country-extension-code',
    contactNumber: 'contact-number',
  },
  components: {
    contactDetailsForm: 'contactDetailsForm',
    contactRemoveBtn: 'contactRemoveBtn',
  },
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn((selector: (state: any) => any) => selector({
    flightSearchParams: { origin: 'JFK', destination: 'LHR' },
    searchPanelData: {
      countries: [
        { countryname: 'United States', cities: [{ citycode: 'NYC', airports: [{ airportcode: 'JFK' }] }] },
        { countryname: 'United Kingdom', cities: [{ citycode: 'LON', airports: [{ airportcode: 'LHR' }] }] },
      ],
    },
  })),
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils', () => ({
  getTestId: (prefix: string, index: number) => `${prefix}_${index}`,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerCommon.utils', () => ({
  getErrorScenario: () => (value: any, errorData?: any) => {
    if (typeof value === 'string' && value.toLowerCase().includes('bad')) {
      return [{ condition: true, message: 'Invalid value' }]
    }
    if (errorData === PassengerErrorType.TRUE || errorData === 'true') {
      return [{ condition: true, message: 'Error' }]
    }
    return []
  },
  getMultiValueErrorScenario: () => () => [],
  getNameFromAllowedValues: (value: string, options: any[]) => options?.find((option) => option.value === value)?.name || value,
  getNamesFromAllowedValues: (values: string[], options: any[]) => values?.map((value) => options?.find((option) => option.value === value)?.name || value) || [],
  getSelectedValue: (value: string) => value,
  getValueFromAllowedValues: (name: string, options: any[]) => options?.find((option) => option.name === name)?.value || name,
  getValuesFromAllowedValues: (names: string[], options: any[]) => names.map((name) => options?.find((option) => option.name === name)?.value || name),
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/requiredField.utils', () => ({
  isPassengerFieldRequired: () => true,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/ContactDetails.css', () => ({
  contactInfoContainer: 'contactInfoContainer',
  contactInfoTitle: 'contactInfoTitle',
  contactGrid: 'contactGrid',
  gridCol1: 'gridCol1',
  gridCol2: 'gridCol2',
  removeButton: 'removeButton',
}))

function createProps(overrides: Record<string, any> = {}) {
  return {
    passengerId: 'p1',
    contactIndex: 0,
    currentFormData: {
      contactCategory: 'PERSONAL',
      purpose: 'HOME',
      contactType: 'MOBILE',
      countryCode: 'United States (+1)',
      mobileNumber: { id: 'm1', tid: 'mt1', mobileNumber: '1234567' },
      email: { id: 'e1', tid: 'et1', email: 'john@test.com' },
    },
    currentFormErrorData: {
      contactCategory: PassengerErrorType.FALSE,
      purpose: PassengerErrorType.FALSE,
      contactType: PassengerErrorType.FALSE,
      countryCode: PassengerErrorType.FALSE,
      mobileNumber: PassengerErrorType.FALSE,
      email: PassengerErrorType.FALSE,
    },
    onFieldChange: jest.fn(),
    onErrorChange: jest.fn(),
    onRemoveContact: jest.fn(),
    isFirstForm: true,
    fieldConfigs: [
      {
        ui_id: 'contact-category',
        allowedValues: [{ name: 'Personal', value: 'PERSONAL' }, { name: 'Business', value: 'BUSINESS' }],
        validation: [],
        range: { min: '', max: '' },
      },
      {
        ui_id: 'contact-purpose',
        allowedValues: [{ name: 'Home', value: 'HOME' }, { name: 'Work', value: 'WORK' }],
        validation: [],
        range: { min: '', max: '' },
      },
      {
        ui_id: 'contact-device-type',
        allowedValues: [{ name: 'Mobile', value: 'MOBILE' }, { name: 'Landline', value: 'LANDLINE' }],
        validation: [],
        range: { min: '', max: '' },
      },
      {
        ui_id: 'contact-email-id',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' },
      },
      {
        ui_id: 'contact-country-extension-code',
        allowedValues: [
          { name: 'United States (+1)', value: '+1' },
          { name: 'United Kingdom (+44)', value: '+44' },
        ],
        validation: [],
        range: { min: '', max: '' },
      },
      {
        ui_id: 'contact-number',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' },
      },
    ],
    resetFlag: false,
    isContactMandatory: true,
    isReadOnly: false,
    isFormLocked: false,
    ...overrides,
  }
}

describe('ContactDetails', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders header and all configured fields for first form', () => {
    render(<ContactDetails {...(createProps() as any)} />)

    expect(screen.getByText('Contact Info')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_contactcategory_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_contactpurpose_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_contacttype_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_email_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_countrycode_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_mobilenumber_0')).toBeInTheDocument()
  })

  it('does not render header and shows remove button for non-first form', () => {
    render(<ContactDetails {...(createProps({ isFirstForm: false }) as any)} />)

    expect(screen.queryByText('Contact Info')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /remove contact/i })).toBeInTheDocument()
  })

  it('updates category dropdown and clears error on valid input', () => {
    const props = createProps()
    render(<ContactDetails {...(props as any)} />)

    fireEvent.change(screen.getByTestId('passengers_contactcategory_0-select'), { target: { value: 'Business' } })

    expect(props.onFieldChange).toHaveBeenCalledWith('contactCategory', 'BUSINESS')
    expect(props.onErrorChange).toHaveBeenCalledWith('contactCategory', PassengerErrorType.FALSE)
  })

  it('updates email object and flags invalid email input', () => {
    const props = createProps()
    render(<ContactDetails {...(props as any)} />)

    fireEvent.change(screen.getByTestId('passengers_email_0-input'), { target: { value: 'bad-email' } })

    expect(props.onFieldChange).toHaveBeenCalledWith('email', { id: 'e1', tid: 'p1_e_0', email: 'bad-email' })
    expect(props.onErrorChange).toHaveBeenCalledWith('email', PassengerErrorType.TRUE)
  })

  it('treats empty optional email as valid', () => {
    const props = createProps({ isContactMandatory: false })
    render(<ContactDetails {...(props as any)} />)

    fireEvent.change(screen.getByTestId('passengers_email_0-input'), { target: { value: '' } })

    expect(props.onFieldChange).toHaveBeenCalledWith('email', { id: 'e1', tid: 'p1_e_0', email: '' })
    expect(props.onErrorChange).toHaveBeenCalledWith('email', PassengerErrorType.FALSE)
  })

  it('updates country code via searchable dropdown and validates resolved value', () => {
    const props = createProps()
    render(<ContactDetails {...(props as any)} />)

    fireEvent.change(screen.getByTestId('passengers_countrycode_0-input'), { target: { value: 'United Kingdom (+44)' } })

    expect(props.onFieldChange).toHaveBeenCalledWith('countryCode', 'United Kingdom (+44)')
    expect(props.onErrorChange).toHaveBeenCalledWith('countryCode', PassengerErrorType.FALSE)
  })

  it('updates mobile number object and clears error', () => {
    const props = createProps()
    render(<ContactDetails {...(props as any)} />)

    fireEvent.change(screen.getByTestId('passengers_mobilenumber_0-input'), { target: { value: '999999' } })

    expect(props.onFieldChange).toHaveBeenCalledWith('mobileNumber', { id: 'm1', tid: 'p1_m_0', mobileNumber: '999999' })
    expect(props.onErrorChange).toHaveBeenCalledWith('mobileNumber', PassengerErrorType.FALSE)
  })

  it('prevents field changes when form is locked', () => {
    const props = createProps({ isFormLocked: true })
    render(<ContactDetails {...(props as any)} />)

    fireEvent.change(screen.getByTestId('passengers_email_0-input'), { target: { value: 'new@test.com' } })

    expect(props.onFieldChange).not.toHaveBeenCalled()
    expect(props.onErrorChange).not.toHaveBeenCalled()
  })

  it('removes contact when unlocked and ignores remove when locked', () => {
    const props = createProps({ isFirstForm: false })
    const lockedProps = createProps({ isFirstForm: false, isFormLocked: true })

    const { rerender } = render(<ContactDetails {...(props as any)} />)
    fireEvent.click(screen.getByRole('button', { name: /remove contact/i }))
    expect(props.onRemoveContact).toHaveBeenCalled()

    rerender(<ContactDetails {...(lockedProps as any)} />)
    fireEvent.click(screen.getByRole('button', { name: /remove contact/i }))
    expect(lockedProps.onRemoveContact).not.toHaveBeenCalled()
  })
})
