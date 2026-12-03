jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  DOBPicker: () => null,
  Button: () => null,
}))

import { PassengerForm } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/index'

describe('PassengerForm index', () => {
  it('exports PassengerForm component', () => {
    expect(PassengerForm).toBeDefined()
    expect(typeof PassengerForm).toBe('function')
  })
})