jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  Button: () => null,
}))

import { AddressDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails/index'

describe('AddressDetails index', () => {
  it('exports AddressDetails component', () => {
    expect(AddressDetails).toBeDefined()
    expect(typeof AddressDetails).toBe('function')
  })
})
