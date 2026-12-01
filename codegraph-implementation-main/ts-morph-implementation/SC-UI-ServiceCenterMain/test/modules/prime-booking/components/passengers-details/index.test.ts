jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  DOBPicker: () => null,
  Button: () => null,
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f00' } },
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => children,
}))

import * as PassengersDetailsModule from '../../../../../src/modules/prime-booking/components/passengers-details/index'

describe('passengers-details index', () => {
  it('exports all required modules', () => {
    expect(PassengersDetailsModule).toBeDefined()
  })

  it('exports models', () => {
    expect(PassengersDetailsModule.PassengerErrorType).toBeDefined()
    expect(PassengersDetailsModule.FormType).toBeDefined()
  })

  it('exports utils', () => {
    expect(PassengersDetailsModule.getTestId).toBeDefined()
    expect(PassengersDetailsModule.convertAPIPassengerToPassengerData).toBeDefined()
    expect(PassengersDetailsModule.processOneShotCartPassengers).toBeDefined()
    expect(PassengersDetailsModule.getErrorScenario).toBeDefined()
    expect(PassengersDetailsModule.isFieldValid).toBeDefined()
    expect(PassengersDetailsModule.isRequiredFieldValid).toBeDefined()
    expect(PassengersDetailsModule.validateDateOfBirth).toBeDefined()
    expect(PassengersDetailsModule.initialPassengerErrorInformationFilteredByFieldConfig).toBeDefined()
  })

  it('exports components', () => {
    expect(PassengersDetailsModule.PersonalDetails).toBeDefined()
    expect(PassengersDetailsModule.ContactDetails).toBeDefined()
    expect(PassengersDetailsModule.AddressDetails).toBeDefined()
    expect(PassengersDetailsModule.PassengerForm).toBeDefined()
    expect(PassengersDetailsModule.PassengerFormComposer).toBeDefined()
  })

  it('exports store', () => {
    expect(PassengersDetailsModule.usePassengerStore).toBeDefined()
  })
})