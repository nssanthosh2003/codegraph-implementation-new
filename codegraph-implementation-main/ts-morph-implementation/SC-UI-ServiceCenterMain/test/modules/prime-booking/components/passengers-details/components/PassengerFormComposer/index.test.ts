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

import { PassengerFormComposer } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/index'

describe('PassengerFormComposer index', () => {
  it('exports PassengerFormComposer component', () => {
    expect(PassengerFormComposer).toBeDefined()
    expect(typeof PassengerFormComposer).toBe('function')
  })
})