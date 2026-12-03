jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  Button: () => null,
}))

import { ContactDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/index'

describe('ContactDetails index', () => {
  it('exports ContactDetails component', () => {
    expect(ContactDetails).toBeDefined()
    expect(typeof ContactDetails).toBe('function')
  })
})
