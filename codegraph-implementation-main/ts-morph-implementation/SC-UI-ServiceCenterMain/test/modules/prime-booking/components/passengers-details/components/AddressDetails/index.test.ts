jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  Button: () => null,
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f00' } },
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => children,
}))

import { AddressDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails/index'

describe('AddressDetails index', () => {
  it('exports AddressDetails component', () => {
    expect(AddressDetails).toBeDefined()
    expect(typeof AddressDetails).toBe('function')
  })
})
