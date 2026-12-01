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

import { TravelDocuments as TravelDocument } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments/index'

describe('TravelDocument index', () => {
  it('exports TravelDocument component', () => {
    expect(TravelDocument).toBeDefined()
    expect(typeof TravelDocument).toBe('function')
  })
})