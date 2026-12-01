jest.mock('@nevioservicecenter/design-system', () => ({
  formatCurrency: jest.fn((val: number) => `$${val}`),
}));

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTypesutils',
  () => ({ getDesignSystemSeatType: jest.fn(() => 'free') })
);

jest.mock('@/modules/prime-booking/components/cart/utils/capitalize-utils', () => ({
  capitalize: jest.fn((s: string) => s.charAt(0).toUpperCase() + s.slice(1)),
}));

import {
  getSeatTooltipContent,
  getTooltipPosition,
  getToolTipStyle,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils';

const makeSeat = (status = 'available', prices: any = [{ total: 100, currencyCode: 'USD' }], cabin = 'eco') => ({
  cabin,
  seatNumber: '12A',
  coordinates: { x: 1, y: 0 },
  travelers: [{ id: 'PAX-1', seatAvailabilityStatus: status, seatCharacteristicsCodes: [], prices }],
});

describe('getSeatTooltipContent', () => {
  it('returns correct seatID and status', () => {
    const result = getSeatTooltipContent({ seat: makeSeat(), seatID: 'S1', currencyCode: 'USD' });
    expect(result.seatID).toBe('S1');
    expect(result.status).toBe('available');
  });

  it('formats price > 0 as currency string', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', [{ total: 150 }]), seatID: 'S1', currencyCode: 'USD' });
    expect(result.price).toMatch(/150/);
  });

  it('returns 0 when price is 0', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', [{ total: 0 }]), seatID: 'S1', currencyCode: 'USD' });
    expect(result.price).toBe(0);
  });

  it('handles prices as object (non-array)', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', { total: 200 }), seatID: 'S1', currencyCode: 'USD' });
    expect(result.price).toMatch(/200/);
  });

  it('returns originalPrice when discount exists', () => {
    const prices = [{ total: 100, discount: { originalTotal: 150 } }];
    const result = getSeatTooltipContent({ seat: makeSeat('available', prices), seatID: 'S1', currencyCode: 'USD' });
    expect(result.originalPrice).toBeTruthy();
  });

  it('returns null originalPrice when no discount', () => {
    const result = getSeatTooltipContent({ seat: makeSeat(), seatID: 'S1', currencyCode: 'USD' });
    expect(result.originalPrice).toBeNull();
  });

  it('transforms notavailable seatType', () => {
    jest.requireMock(
      '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTypesutils'
    ).getDesignSystemSeatType.mockReturnValueOnce('notAvailable');
    const result = getSeatTooltipContent({ seat: makeSeat(), seatID: 'S1', currencyCode: 'USD' });
    expect(result.seatType).toBe('Not Available');
  });

  it('transforms extralegroom seatType', () => {
    jest.requireMock(
      '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTypesutils'
    ).getDesignSystemSeatType.mockReturnValueOnce('extraLegRoom');
    const result = getSeatTooltipContent({ seat: makeSeat(), seatID: 'S1', currencyCode: 'USD' });
    expect(result.seatType).toBe('Extra Legroom');
  });

  it('returns Economy for eco cabin', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', [{ total: 0 }], 'eco'), seatID: 'S1', currencyCode: 'USD' });
    expect(result.cabinType).toBe('Economy');
  });

  it('returns Business for business cabin', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', [{ total: 0 }], 'business'), seatID: 'S1', currencyCode: 'USD' });
    expect(result.cabinType).toBe('Business');
  });

  it('returns First Class for other cabin', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', [{ total: 0 }], 'first'), seatID: 'S1', currencyCode: 'USD' });
    expect(result.cabinType).toBe('First Class');
  });

  // L21-22: array prices with only base (total is falsy)
  it('uses base price when total is 0 and base exists (array)', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', [{ total: 0, base: 75 }]), seatID: 'S1', currencyCode: 'USD' });
    expect(result.price).toMatch(/75/);
  });

  it('uses base price when total is undefined (array)', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', [{ base: 75 }]), seatID: 'S1', currencyCode: 'USD' });
    expect(result.price).toMatch(/75/);
  });

  // L28: object prices with only base (total is falsy)
  it('uses base price when total is 0 and base exists (object)', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', { total: 0, base: 80 }), seatID: 'S1', currencyCode: 'USD' });
    expect(result.price).toMatch(/80/);
  });

  it('uses base price when total is undefined (object)', () => {
    const result = getSeatTooltipContent({ seat: makeSeat('available', { base: 80 }), seatID: 'S1', currencyCode: 'USD' });
    expect(result.price).toMatch(/80/);
  });

  it('handles originalPrice from object prices', () => {
    const prices = { total: 100, discount: { originalTotal: 150 } };
    const result = getSeatTooltipContent({ seat: makeSeat('available', prices), seatID: 'S1', currencyCode: 'USD' });
    expect(result.originalPrice).toBeTruthy();
  });
});

describe('getTooltipPosition', () => {
  it('returns bottom when rowPercent <= 0.2', () => {
    expect(getTooltipPosition({ rowIndex: 1, colIndex: 5, gridHeight: 10, gridWidth: 10 })).toBe('bottom');
  });

  it('returns top when rowPercent >= 0.8', () => {
    expect(getTooltipPosition({ rowIndex: 9, colIndex: 5, gridHeight: 10, gridWidth: 10 })).toBe('top');
  });

  it('returns right when colPercent <= 0.2', () => {
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 1, gridHeight: 10, gridWidth: 10 })).toBe('right');
  });

  it('returns left when colPercent >= 0.8', () => {
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 9, gridHeight: 10, gridWidth: 10 })).toBe('left');
  });

  it('returns right when rowPercent < 0.4 and colPercent < 0.5', () => {
    expect(getTooltipPosition({ rowIndex: 3, colIndex: 3, gridHeight: 10, gridWidth: 10 })).toBe('right');
  });

  it('returns left when rowPercent < 0.4 and colPercent >= 0.5', () => {
    expect(getTooltipPosition({ rowIndex: 3, colIndex: 6, gridHeight: 10, gridWidth: 10 })).toBe('left');
  });

  it('returns bottom when rowPercent > 0.6 and colPercent < 0.5', () => {
    expect(getTooltipPosition({ rowIndex: 7, colIndex: 3, gridHeight: 10, gridWidth: 10 })).toBe('bottom');
  });

  it('returns top when rowPercent > 0.6 and colPercent >= 0.5', () => {
    expect(getTooltipPosition({ rowIndex: 7, colIndex: 6, gridHeight: 10, gridWidth: 10 })).toBe('top');
  });

  it('returns bottom when rowPercent is mid and colPercent < 0.5', () => {
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 4, gridHeight: 10, gridWidth: 10 })).toBe('bottom');
  });

  it('returns right when rowPercent is mid and colPercent >= 0.5', () => {
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 6, gridHeight: 10, gridWidth: 10 })).toBe('right');
  });
});

describe('getToolTipStyle', () => {
  const base = { content: null, position: { x: 100, y: 200 }, TooltipPosition: 'bottom' };

  it('returns fixed position style', () => {
    const style = getToolTipStyle(base as any);
    expect(style.position).toBe('fixed');
    expect(style.zIndex).toBe(999999);
    expect(style.pointerEvents).toBe('none');
  });

  it('adjusts left for left tooltip', () => {
    const style = getToolTipStyle({ ...base, TooltipPosition: 'left' } as any);
    expect(style.left).toBe(100 - 210);
  });

  it('adjusts left for right tooltip', () => {
    const style = getToolTipStyle({ ...base, TooltipPosition: 'right' } as any);
    expect(style.left).toBe(100 + 20);
  });

  it('adjusts top for top tooltip', () => {
    const style = getToolTipStyle({ ...base, TooltipPosition: 'top' } as any);
    expect(style.top).toBe(200 - 200);
  });

  it('adjusts top for bottom tooltip', () => {
    const style = getToolTipStyle({ ...base, TooltipPosition: 'bottom' } as any);
    expect(style.top).toBe(200 + 40);
  });

  it('uses translateX(-50%) transform for top/bottom', () => {
    const style = getToolTipStyle({ ...base, TooltipPosition: 'bottom' } as any);
    expect(style.transform).toBe('translateX(-50%)');
  });

  it('uses none transform for left/right', () => {
    const style = getToolTipStyle({ ...base, TooltipPosition: 'left' } as any);
    expect(style.transform).toBe('none');
  });
});
