import { FLIGHT_CONSTANTS } from '@/modules/prime-booking/components/flights/constants';
import { FLIGHT_CONSTANTS as directConstants } from '@/modules/prime-booking/components/flights/constants/flightResultConstants';

describe('Flight constants barrel export', () => {
  it('exports FLIGHT_CONSTANTS from the constants module', () => {
    expect(FLIGHT_CONSTANTS).toBe(directConstants);
    expect(FLIGHT_CONSTANTS).toBeDefined();
  });
});