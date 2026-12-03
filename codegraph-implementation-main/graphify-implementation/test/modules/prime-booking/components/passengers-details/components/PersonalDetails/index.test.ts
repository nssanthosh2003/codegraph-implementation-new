jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  DOBPicker: () => null,
}))

import { PersonalDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails/index'

describe('PersonalDetails index', () => {
  it('exports PersonalDetails component', () => {
    expect(PersonalDetails).toBeDefined()
    expect(typeof PersonalDetails).toBe('function')
  })
})
