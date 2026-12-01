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

import { ContactDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/index'

describe('ContactDetails index', () => {
  it('exports ContactDetails component', () => {
    expect(ContactDetails).toBeDefined()
    expect(typeof ContactDetails).toBe('function')
  })
})
