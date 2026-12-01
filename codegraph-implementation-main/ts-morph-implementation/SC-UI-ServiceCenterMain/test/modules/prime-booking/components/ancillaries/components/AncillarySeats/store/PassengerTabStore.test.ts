import { UsePassengerTabList } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/PassengerTabStore'

describe('PassengerTabStore', () => {
  beforeEach(() => {
    UsePassengerTabList.setState({ Activepassenger: '' })
  })

  it('has default active passenger as empty string', () => {
    expect(UsePassengerTabList.getState().Activepassenger).toBe('')
  })

  it('updates active passenger id', () => {
    UsePassengerTabList.getState().setActivePassenger('P100')

    expect(UsePassengerTabList.getState().Activepassenger).toBe('P100')
  })
})
