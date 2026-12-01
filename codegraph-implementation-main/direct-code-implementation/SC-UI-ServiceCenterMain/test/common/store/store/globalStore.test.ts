import { BookingStep, useGlobalStore } from '@/common/store/store/globalStore'

jest.mock('@/modules/prime-booking/components', () => ({
  usePaymentStore: {
    getState: () => ({ resetPayeeDetails: jest.fn() }),
  },
}))

describe('Manage Order search navigation', () => {
  beforeEach(() => {
    useGlobalStore.setState({
      activeStep: BookingStep.Flights,
      manageOrderSearchTrigger: 0,
    })
  })

  it('opens the Manage Order search step', () => {
    useGlobalStore.getState().showManageOrderSearch()

    expect(useGlobalStore.getState().activeStep).toBe(BookingStep.ManageOrder)
    expect(useGlobalStore.getState().manageOrderSearchTrigger).toBe(1)
  })

  it('emits another reset request when Manage Order is already active', () => {
    useGlobalStore.getState().showManageOrderSearch()
    useGlobalStore.getState().showManageOrderSearch()

    expect(useGlobalStore.getState().activeStep).toBe(BookingStep.ManageOrder)
    expect(useGlobalStore.getState().manageOrderSearchTrigger).toBe(2)
  })
})