jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: () => null,
  DOBPicker: () => null,
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f00' } },
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => children,
}))

import { PersonalDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails/index'

describe('PersonalDetails index', () => {
  it('exports PersonalDetails component', () => {
    expect(PersonalDetails).toBeDefined()
    expect(typeof PersonalDetails).toBe('function')
  })
})
