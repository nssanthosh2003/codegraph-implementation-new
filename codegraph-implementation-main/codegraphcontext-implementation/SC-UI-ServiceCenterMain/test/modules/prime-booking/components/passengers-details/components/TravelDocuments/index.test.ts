jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  DOBPicker: () => null,
  Button: () => null,
}))

import { TravelDocuments as TravelDocument } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments/index'

describe('TravelDocument index', () => {
  it('exports TravelDocument component', () => {
    expect(TravelDocument).toBeDefined()
    expect(typeof TravelDocument).toBe('function')
  })
})