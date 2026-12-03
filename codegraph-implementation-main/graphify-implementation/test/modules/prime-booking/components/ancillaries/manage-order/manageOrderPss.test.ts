import {
  hasSeatSelections,
  isManageOrderArdRequired,
} from '@/modules/prime-booking/components/ancillaries/manage-order/manageOrderPss';

describe('manageOrderPss', () => {
  it('recognizes seat selections only when at least one selection exists', () => {
    expect(hasSeatSelections({ seats: [{ seatSelections: [] }] })).toBe(false);
    expect(hasSeatSelections({ seats: [{ seatSelections: [{ seatNumber: '12A' }] }] })).toBe(true);
  });

  it('does not require ARD outside the manage-order ancillary flow', () => {
    expect(isManageOrderArdRequired({
      renderImmediately: false,
      paymentStatus: 'Pending',
      retrieveOrderResponse: { paymentInfo: null },
      catalogueSystem: 'PSS',
      seatMapSystem: 'PSS',
    })).toBe(false);
  });

  it.each([
    ['pending payment without payment info', { paymentStatus: 'Pending', retrieveOrderResponse: { paymentInfo: null } }],
    ['unknown payment status', { paymentStatus: 'Unknown', retrieveOrderResponse: {} }],
    ['PSS catalogue', { paymentStatus: 'Paid', retrieveOrderResponse: {}, catalogueSystem: 'PSS' }],
    ['PSS seat map', { paymentStatus: 'Paid', retrieveOrderResponse: {}, seatMapSystem: 'PSS' }],
    ['existing seat selection', { paymentStatus: 'Paid', retrieveOrderResponse: { seats: [{ seatSelections: [{ seatNumber: '12A' }] }] } }],
  ])('requires ARD for %s', (_reason, overrides) => {
    expect(isManageOrderArdRequired({
      renderImmediately: true,
      paymentStatus: undefined,
      retrieveOrderResponse: {},
      ...overrides,
    })).toBe(true);
  });

  it('keeps Nevio manage-order services available for a paid order without selected seats', () => {
    expect(isManageOrderArdRequired({
      renderImmediately: true,
      paymentStatus: 'Paid',
      retrieveOrderResponse: { paymentInfo: [{ id: 'payment-1' }], seats: [] },
      catalogueSystem: 'NEVIO',
      seatMapSystem: 'NEVIO',
    })).toBe(false);
  });
});
