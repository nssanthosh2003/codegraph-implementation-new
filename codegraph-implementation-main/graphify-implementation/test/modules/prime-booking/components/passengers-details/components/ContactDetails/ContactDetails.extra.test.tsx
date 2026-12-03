import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ContactDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/ContactDetails'
import { PassengerErrorType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ testId, value, onChange }: any) => (
    <input data-testid={testId} value={value || ''} onChange={(e) => onChange(e.target.value)} />
  ),
  Button: ({ children }: any) => <button>{children}</button>,
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({ themeVars: { color: { primary3: '#f00' } } }))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_k: string, d: string) => d }),
}))

jest.mock('@/common/utils/featureUtils', () => ({ useCurrentFeatureUIID: () => 'feature-id' }))
jest.mock('@/shared/services/middleware', () => ({ fieldMiddleWare: { isRequired: () => true } }))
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
    contactDetailsForm: 'contact-details-form',
    contactRemoveBtn: 'contact-remove-btn',
  },
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils', () => ({
  getTestId: (prefix: string, index: number) => `${prefix}_${index}`,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/requiredField.utils', () => ({
  isPassengerFieldRequired: () => true,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/store/countries.config.json', () => ({
  Country: { dropdown: [{ name: 'United States', value: '+1' }] },
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: (selector: any) => selector({
    flightSearchParams: { origin: 'JFK', destination: 'LHR' },
    searchPanelData: { countries: [] },
  }),
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerCommon.utils', () => ({
  getErrorScenario: () => (value: any) => (String(value).toLowerCase().includes('invalid') ? [{ condition: true, message: 'invalid' }] : []),
  getMultiValueErrorScenario: () => () => [],
  getNameFromAllowedValues: (value: any) => value,
  getNamesFromAllowedValues: (value: any) => value,
  getSelectedValue: (value: any) => value,
  getValueFromAllowedValues: (value: any) => value,
  getValuesFromAllowedValues: (value: any) => value,
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/ContactDetails.utils', () => ({
  getMultiSelectValue: (v: any) => v,
  isValueEmpty: (v: any) => !v,
  removeRequiredErrorsForOptionalPassenger: (s: any) => s,
  getPriorityCountryOptions: (opts: any) => opts || [],
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/ContactDetails.css', () => ({
  contactInfoContainer: 'contactInfoContainer',
  contactInfoTitle: 'contactInfoTitle',
  contactGrid: 'contactGrid',
  gridCol1: 'gridCol1',
  gridCol2: 'gridCol2',
  removeButton: 'removeButton',
}), { virtual: true })

function makeProps(overrides: Record<string, any> = {}) {
  return {
    passengerId: 'p1',
    contactIndex: 0,
    currentFormData: {
      contactCategory: 'Personal',
      purpose: 'Business',
      contactType: 'Mobile',
      countryCode: '+1',
      mobileNumber: { id: 'm1', tid: 'tm1', mobileNumber: '99999' },
      email: { id: 'e1', tid: 'te1', email: 'a@test.com' },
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
    isFirstForm: false,
    isContactMandatory: true,
    isReadOnly: false,
    isFormLocked: false,
    resetFlag: false,
    fieldConfigs: [
      { ui_id: 'contact-email-id', validation: [], allowedValues: [], range: { min: 0, max: 0 } },
      { ui_id: 'contact-number', validation: [], allowedValues: [], range: { min: 0, max: 0 } },
      { ui_id: 'contact-country-extension-code', validation: [], allowedValues: [{ name: '+1', value: '+1' }], range: { min: 0, max: 0 } },
    ],
    ...overrides,
  }
}

describe('ContactDetails extra coverage', () => {
  it('sets FALSE for optional empty email', () => {
    const props = makeProps({ isContactMandatory: false })
    render(<ContactDetails {...(props as any)} />)
    fireEvent.change(screen.getByTestId('passengers_email_0'), { target: { value: '' } })
    expect(props.onErrorChange).toHaveBeenCalledWith('email', PassengerErrorType.FALSE)
  })

  it('sets TRUE for invalid email value', () => {
    const props = makeProps({ isContactMandatory: true })
    render(<ContactDetails {...(props as any)} />)
    fireEvent.change(screen.getByTestId('passengers_email_0'), { target: { value: 'invalid' } })
    expect(props.onErrorChange).toHaveBeenCalledWith('email', PassengerErrorType.TRUE)
  })

  it('does not update field when locked', () => {
    const props = makeProps({ isFormLocked: true })
    render(<ContactDetails {...(props as any)} />)
    fireEvent.change(screen.getByTestId('passengers_mobilenumber_0'), { target: { value: '12345' } })
    expect(props.onFieldChange).not.toHaveBeenCalled()
  })

  it('remove contact button calls handler only when unlocked', () => {
    const props = makeProps({ isFirstForm: false, isFormLocked: false })
    const { rerender } = render(<ContactDetails {...(props as any)} />)
    fireEvent.click(screen.getByTitle('Remove contact'))
    expect(props.onRemoveContact).toHaveBeenCalled()

    const lockedProps = makeProps({ isFirstForm: false, isFormLocked: true })
    rerender(<ContactDetails {...(lockedProps as any)} />)
    fireEvent.click(screen.getByTitle('Remove contact'))
    expect(lockedProps.onRemoveContact).not.toHaveBeenCalled()
  })
})
