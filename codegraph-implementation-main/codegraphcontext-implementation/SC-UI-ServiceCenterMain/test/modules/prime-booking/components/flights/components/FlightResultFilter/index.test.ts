import { FlightResultFilter } from '@/modules/prime-booking/components/flights/components/FlightResultFilter'

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultFilter/FlightResultFilter', () => ({
  FlightResultFilter: function MockFlightResultFilter() { return null },
}))

describe('FlightResultFilter barrel export', () => {
  it('exports FlightResultFilter', () => {
    expect(FlightResultFilter).toBeDefined()
  })
})