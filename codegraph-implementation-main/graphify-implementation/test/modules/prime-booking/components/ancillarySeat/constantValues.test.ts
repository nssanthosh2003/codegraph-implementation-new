import { passengerTypeCode, SeatStatus } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/constantValues';

describe('passengerTypeCode', () => {
  it('has correct adult code', () => expect(passengerTypeCode.adult).toBe('ADT'));
  it('has correct child code', () => expect(passengerTypeCode.child).toBe('CHD'));
  it('has correct infant code', () => expect(passengerTypeCode.infant).toBe('INF'));
  it('has correct infactWithSeat code', () => expect(passengerTypeCode.infactWithSeat).toBe('INS'));
  it('has correct youth code', () => expect(passengerTypeCode.youth).toBe('C15'));
});

describe('SeatStatus', () => {
  it('has correct Available status', () => expect(SeatStatus.Available).toBe('available'));
  it('has correct Occupied status', () => expect(SeatStatus.Occupied).toBe('occupied'));
  it('has correct Blocked status', () => expect(SeatStatus.Blocked).toBe('blocked'));
});
