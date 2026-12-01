import { UsePassengerTabList } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/PassengerTabStore';

beforeEach(() => {
  UsePassengerTabList.setState({ Activepassenger: '' });
});

describe('PassengerTabStore', () => {
  it('has empty Activepassenger as initial state', () => {
    expect(UsePassengerTabList.getState().Activepassenger).toBe('');
  });

  it('setActivePassenger updates Activepassenger', () => {
    UsePassengerTabList.getState().setActivePassenger('PAX-1');
    expect(UsePassengerTabList.getState().Activepassenger).toBe('PAX-1');
  });

  it('setActivePassenger replaces previous value', () => {
    UsePassengerTabList.getState().setActivePassenger('PAX-1');
    UsePassengerTabList.getState().setActivePassenger('PAX-2');
    expect(UsePassengerTabList.getState().Activepassenger).toBe('PAX-2');
  });

  it('setActivePassenger accepts empty string', () => {
    UsePassengerTabList.getState().setActivePassenger('PAX-1');
    UsePassengerTabList.getState().setActivePassenger('');
    expect(UsePassengerTabList.getState().Activepassenger).toBe('');
  });
});
