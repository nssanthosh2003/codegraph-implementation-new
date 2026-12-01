jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#000000' } },
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-handlers', () => ({
  handleSearch: jest.fn(),
  handleClear: jest.fn(),
}))

import {
  getTotalPassengerCount,
  formatCollapsedText,
  validateFlightSearchForm,
  isFormValid,
} from '@/modules/prime-booking/components/flights/components/flight-search/utils'

describe('flight-search utilities barrel', () => {
  it('exports flight search utility functions', () => {
    expect(getTotalPassengerCount).toBeDefined()
    expect(formatCollapsedText).toBeDefined()
    expect(validateFlightSearchForm).toBeDefined()
    expect(isFormValid).toBeDefined()
  })
})
