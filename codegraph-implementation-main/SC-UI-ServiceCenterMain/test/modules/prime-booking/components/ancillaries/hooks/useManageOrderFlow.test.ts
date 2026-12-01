jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
  BookingStep: {
    Seats: 'seats',
    ManageOrder: 'manage-order',
  },
}))

import { isManageOrderFlowFromState } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow'
import { BookingStep } from '@/common/store/store/globalStore'

describe('isManageOrderFlowFromState', () => {
  it('returns true when active step is manage order', () => {
    expect(isManageOrderFlowFromState(BookingStep.ManageOrder)).toBe(true)
  })

  it('returns false when active step is not manage order', () => {
    expect(isManageOrderFlowFromState(BookingStep.Seats)).toBe(false)
  })
})
