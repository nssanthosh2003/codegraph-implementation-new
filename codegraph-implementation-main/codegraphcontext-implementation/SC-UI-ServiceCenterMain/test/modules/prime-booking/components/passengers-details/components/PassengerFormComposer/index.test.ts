jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  DOBPicker: () => null,
  Button: () => null,
}))

import { PassengerFormComposer } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/index'

describe('PassengerFormComposer index', () => {
  it('exports PassengerFormComposer component', () => {
    expect(PassengerFormComposer).toBeDefined()
    expect(typeof PassengerFormComposer).toBe('function')
  })
})