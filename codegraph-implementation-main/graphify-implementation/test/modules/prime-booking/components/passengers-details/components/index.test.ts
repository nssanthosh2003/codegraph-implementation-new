jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  DOBPicker: () => null,
  Button: () => null,
}))

import * as ComponentsModule from '../../../../../../src/modules/prime-booking/components/passengers-details/components/index'

describe('passengers-details components index', () => {
  it('exports PersonalDetails component', () => {
    expect(ComponentsModule.PersonalDetails).toBeDefined()
    expect(typeof ComponentsModule.PersonalDetails).toBe('function')
  })

  it('exports ContactDetails component', () => {
    expect(ComponentsModule.ContactDetails).toBeDefined()
    expect(typeof ComponentsModule.ContactDetails).toBe('function')
  })

  it('exports AddressDetails component', () => {
    expect(ComponentsModule.AddressDetails).toBeDefined()
    expect(typeof ComponentsModule.AddressDetails).toBe('function')
  })

  it('exports PassengerForm component', () => {
    expect(ComponentsModule.PassengerForm).toBeDefined()
    expect(typeof ComponentsModule.PassengerForm).toBe('function')
  })

  it('exports PassengerFormComposer component', () => {
    expect(ComponentsModule.PassengerFormComposer).toBeDefined()
    expect(typeof ComponentsModule.PassengerFormComposer).toBe('function')
  })
})