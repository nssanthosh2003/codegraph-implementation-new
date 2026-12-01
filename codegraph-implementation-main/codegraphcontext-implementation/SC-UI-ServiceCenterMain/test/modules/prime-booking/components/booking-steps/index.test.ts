jest.mock('@/modules/prime-booking/components/booking-steps/BookingSteps', () => ({
  BookingSteps: () => null,
}))

import { BookingSteps } from '@/modules/prime-booking/components/booking-steps'

describe('booking-steps barrel (index.ts)', () => {
  it('re-exports the BookingSteps component', () => {
    expect(BookingSteps).toBeDefined()
    expect(typeof BookingSteps).toBe('function')
  })
})
