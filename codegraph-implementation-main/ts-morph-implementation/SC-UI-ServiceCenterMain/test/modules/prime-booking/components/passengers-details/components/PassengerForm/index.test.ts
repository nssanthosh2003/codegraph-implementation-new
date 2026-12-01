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

import { PassengerForm } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/index'

describe('PassengerForm index', () => {
  it('exports PassengerForm component', () => {
    expect(PassengerForm).toBeDefined()
    expect(typeof PassengerForm).toBe('function')
  })
})