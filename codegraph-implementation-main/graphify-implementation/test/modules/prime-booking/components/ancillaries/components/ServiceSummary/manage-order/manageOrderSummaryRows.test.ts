import {
  buildPendingAdditionRows,
  buildPendingBaseRows,
  buildPurchasedRows,
  isPaidStatus,
  mergePendingRows,
  selectRowsForView,
} from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/manage-order/manageOrderSummaryRows';

const row = (overrides: Record<string, unknown> = {}) => ({
  id: 'row-1',
  passengerName: 'John Doe',
  passengerType: 'ADT',
  serviceCategory: 'Meals',
  serviceName: 'Meal',
  code: 'MEAL',
  boundSegment: 'HEL-LHR',
  flight: 'AY1',
  price: 10,
  quantity: 1,
  currency: 'EUR',
  rowType: 'service' as const,
  flightId: 'F1',
  passengerId: 'P1',
  type: 'Meals',
  ...overrides,
}) as any;

describe('manageOrderSummaryRows', () => {
  it.each([
    [' PAID ', true],
    ['paid', true],
    ['Pending', false],
    [null, false],
  ])('identifies %s as paid: %s', (status, expected) => {
    expect(isPaidStatus(status)).toBe(expected);
  });

  it('maps a pending bound-level addition with passenger and route details', () => {
    const result = buildPendingAdditionRows(
      [{
        id: 'meal-1',
        passengerId: 'P1',
        flightId: '*',
        boundIndex: 0,
        type: 'Meals',
        serviceCategory: 'Meal',
        name: 'Vegetarian Meal',
        code: 'VGML',
        price: { totalAmount: 12.5 },
        quantity: 2,
      }] as any,
      {
        response: {
          passengers: [{ id: 'P1', passengerTypeCode: 'ADT', identityDetails: { firstName: 'John', lastName: 'Doe' } }],
          dataList: {
            flights: {
              F1: { departure: { locationCode: 'HEL' }, arrival: { locationCode: 'ARN' }, marketingAirlineCode: 'AY', marketingFlightNumber: '1' },
              F2: { departure: { locationCode: 'ARN' }, arrival: { locationCode: 'LHR' }, marketingAirlineCode: 'AY', marketingFlightNumber: '2' },
            },
          },
          connections: [{ flights: [{ id: 'F1' }, { id: 'F2' }] }],
        },
      },
      'EUR',
    );

    expect(result).toEqual([
      expect.objectContaining({
        id: 'pending-meal-1__P1__*',
        passengerName: 'John Doe',
        passengerType: 'ADT',
        boundSegment: 'HEL-LHR',
        flight: 'AY, AY1, 2',
        price: 12.5,
        quantity: 2,
        paymentStatus: 'pending',
      }),
    ]);
  });

  it('splits retrieved rows into paid and pending rows while enriching pending cart rows', () => {
    const retrieveOrder = {
      response: {
        passengers: [{ id: 'P1', passengerTypeCode: 'ADT', identityDetails: { firstName: 'John', lastName: 'Doe' } }],
        dataList: { flights: { F1: { departure: { locationCode: 'HEL' }, arrival: { locationCode: 'LHR' }, marketingAirlineCode: 'AY', marketingFlightNumber: '1' } } },
        services: [
          { travelerId: 'P1', flightIds: ['F1'], code: 'PAID', categoryType: 'Meals', description: 'Paid meal', quantity: 1, paymentStatus: 'Paid', price: { totalPrices: [{ totalAmount: 10, currencyCode: 'EUR' }] } },
          { travelerId: 'P1', flightIds: ['F1'], code: 'PENDING', categoryType: 'Meals', description: 'Pending meal', quantity: 1, paymentStatus: 'Pending', price: { totalPrices: [{ totalAmount: 8, currencyCode: 'EUR' }] } },
        ],
      },
    };
    const cartRow = row({ id: 'cart-bag', code: 'BAG', serviceCategory: 'Baggage', flight: '', boundSegment: '', originalService: { id: 'bag-1', passengerId: 'P1', flightId: 'F1' } });

    expect(buildPurchasedRows(retrieveOrder as any)).toEqual([expect.objectContaining({ code: 'PAID', paymentStatus: 'Paid' })]);
    expect(buildPendingBaseRows(retrieveOrder as any, [cartRow])).toEqual([
      expect.objectContaining({ code: 'PENDING', paymentStatus: 'Pending' }),
      expect.objectContaining({ id: 'cart-bag', passengerName: 'John Doe', boundSegment: 'HEL-LHR', flight: 'AY1' }),
    ]);
  });

  it('keeps the latest row for a logical pending service', () => {
    const originalService = { id: 'meal-1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' } as any;
    const result = mergePendingRows(
      [row({ id: 'retrieved-meal', price: 10, originalService })],
      [row({ id: 'pending-meal', price: 15, originalService })],
    );

    expect(result).toEqual([expect.objectContaining({ id: 'pending-meal', price: 15 })]);
  });

  it('returns rows for the selected manage-order summary view', () => {
    const purchased = [row({ id: 'paid' })];
    const pending = [row({ id: 'pending' })];

    expect(selectRowsForView('purchased', purchased, pending)).toEqual(purchased);
    expect(selectRowsForView('pending', purchased, pending)).toEqual(pending);
    expect(selectRowsForView('all', purchased, pending)).toEqual([...purchased, ...pending]);
  });
});
