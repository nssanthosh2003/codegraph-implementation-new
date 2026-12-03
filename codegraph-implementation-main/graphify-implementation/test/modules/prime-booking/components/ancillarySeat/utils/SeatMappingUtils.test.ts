import {
  isExitRowPosition,
  getWingAreaRowStyle,
  getColumnLabelForPosition,
  getDynamicColumnLabelsForVisibleArea,
  hasSeatsInColumnForRowRange,
  findSeatByCoordinates,
  findFacilityByCoordinates,
  getFacilityIcon,
  getCurrencySymbol,
  transformSeatData,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatMappingUtils';

const wingClasses = {
  wingAreaRow: 'wing',
  wingAreaRowFirst: 'wing-first',
  wingAreaRowLast: 'wing-last',
  wingAreaRowFirstAndLast: 'wing-only',
};

const makeSeat = (x: number, y: number, seatNumber: string) => ({
  seatNumber,
  coordinates: { x, y },
});

describe('isExitRowPosition', () => {
  it('returns true when x is in exitRowsX', () => {
    expect(isExitRowPosition(3, [1, 3, 5])).toBe(true);
  });

  it('returns false when x is not in exitRowsX', () => {
    expect(isExitRowPosition(4, [1, 3, 5])).toBe(false);
  });

  it('returns false for empty array', () => {
    expect(isExitRowPosition(1, [])).toBe(false);
  });
});

describe('getWingAreaRowStyle', () => {
  it('returns baseRowClass when startWings is null', () => {
    expect(getWingAreaRowStyle({ x: 3, startWings: null, endWings: 5, baseRowClass: 'base', wingClasses })).toBe('base');
  });

  it('returns baseRowClass when endWings is null', () => {
    expect(getWingAreaRowStyle({ x: 3, startWings: 1, endWings: null, baseRowClass: 'base', wingClasses })).toBe('base');
  });

  it('returns baseRowClass when wingClasses is not provided', () => {
    expect(getWingAreaRowStyle({ x: 3, startWings: 1, endWings: 5, baseRowClass: 'base' })).toBe('base');
  });

  it('returns baseRowClass when x is outside wing area', () => {
    expect(getWingAreaRowStyle({ x: 0, startWings: 2, endWings: 5, baseRowClass: 'base', wingClasses })).toBe('base');
  });

  it('returns wingAreaRowFirstAndLast when startWings equals endWings', () => {
    const result = getWingAreaRowStyle({ x: 3, startWings: 3, endWings: 3, baseRowClass: 'base', wingClasses });
    expect(result).toBe('base wing-only');
  });

  it('returns wingAreaRowFirst when x equals startWings', () => {
    const result = getWingAreaRowStyle({ x: 2, startWings: 2, endWings: 5, baseRowClass: 'base', wingClasses });
    expect(result).toBe('base wing-first');
  });

  it('returns wingAreaRowLast when x equals endWings', () => {
    const result = getWingAreaRowStyle({ x: 5, startWings: 2, endWings: 5, baseRowClass: 'base', wingClasses });
    expect(result).toBe('base wing-last');
  });

  it('returns wingAreaRow for middle wing rows', () => {
    const result = getWingAreaRowStyle({ x: 3, startWings: 2, endWings: 5, baseRowClass: 'base', wingClasses });
    expect(result).toBe('base wing');
  });

  it('returns empty string when baseRowClass is not provided and outside wing', () => {
    expect(getWingAreaRowStyle({ x: 0, startWings: 2, endWings: 5, wingClasses })).toBe('');
  });
});

describe('getColumnLabelForPosition', () => {
  const seats = [makeSeat(1, 0, '1A'), makeSeat(1, 1, '1B'), makeSeat(2, 0, '2A')];

  it('returns column letter from exact seat position', () => {
    expect(getColumnLabelForPosition(1, 0, seats, [])).toBe('A');
  });

  it('returns column letter from same column when no exact match', () => {
    expect(getColumnLabelForPosition(3, 0, seats, [])).toBe('A');
  });

  it('returns empty string when no seat found', () => {
    expect(getColumnLabelForPosition(5, 9, [], [])).toBe('');
  });
});

describe('getDynamicColumnLabelsForVisibleArea', () => {
  const seats = [makeSeat(1, 0, '1A'), makeSeat(1, 1, '1B'), makeSeat(2, 0, '2A')];

  it('returns array of column labels for grid width', () => {
    const result = getDynamicColumnLabelsForVisibleArea(2, 1, 2, seats, []);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe('A');
    expect(result[1]).toBe('B');
  });

  it('returns empty strings when no seats exist', () => {
    const result = getDynamicColumnLabelsForVisibleArea(2, 1, 2, [], []);
    expect(result).toEqual(['', '']);
  });
});

describe('hasSeatsInColumnForRowRange', () => {
  const seats = [makeSeat(2, 1, '2B'), makeSeat(4, 1, '4B')];

  it('returns true when seat exists in column and row range', () => {
    expect(hasSeatsInColumnForRowRange(1, 1, 3, seats)).toBe(true);
  });

  it('returns false when no seat in range', () => {
    expect(hasSeatsInColumnForRowRange(1, 5, 10, seats)).toBe(false);
  });

  it('returns false for empty seat array', () => {
    expect(hasSeatsInColumnForRowRange(1, 1, 5, [])).toBe(false);
  });
});

describe('findSeatByCoordinates', () => {
  const seats = [makeSeat(1, 2, '1C'), makeSeat(3, 0, '3A')];

  it('finds seat at given coordinates', () => {
    expect(findSeatByCoordinates(seats, 1, 2)).toEqual(makeSeat(1, 2, '1C'));
  });

  it('returns undefined when no seat at coordinates', () => {
    expect(findSeatByCoordinates(seats, 9, 9)).toBeUndefined();
  });

  it('returns undefined for empty array', () => {
    expect(findSeatByCoordinates([], 1, 1)).toBeUndefined();
  });
});

describe('findFacilityByCoordinates', () => {
  const facilities = [{ code: 'GN', coordinates: { x: 2, y: 3 } }];

  it('finds facility at given coordinates', () => {
    expect(findFacilityByCoordinates(facilities, 2, 3)).toEqual(facilities[0]);
  });

  it('returns undefined when no facility at coordinates', () => {
    expect(findFacilityByCoordinates(facilities, 0, 0)).toBeUndefined();
  });
});

describe('getFacilityIcon', () => {
  it('returns fastfood for GN', () => {
    expect(getFacilityIcon('GN')).toBe('fastfood');
  });

  it('returns toilet for LA', () => {
    expect(getFacilityIcon('LA')).toBe('toilet');
  });

  it('returns star for unknown code', () => {
    expect(getFacilityIcon('XX')).toBe('star');
  });

  it('is case-insensitive', () => {
    expect(getFacilityIcon('gn')).toBe('fastfood');
    expect(getFacilityIcon('la')).toBe('toilet');
  });
});

describe('getCurrencySymbol', () => {
  it('returns $ for USD', () => {
    expect(getCurrencySymbol('USD')).toBe('$');
  });

  it('returns € for EUR', () => {
    expect(getCurrencySymbol('EUR')).toBe('€');
  });

  it('returns the code itself for invalid currency', () => {
    expect(getCurrencySymbol('INVALID')).toBe('INVALID');
  });
});

describe('transformSeatData', () => {
  const apiSeats = [
    { seatNumber: '12A', coordinates: { x: 12, y: 0 }, travelers: [] },
    { seatNumber: '5B', coordinates: { x: 5, y: 1 }, travelers: [{ id: 'PAX-1' }] },
  ];

  it('transforms seat data correctly', () => {
    const result = transformSeatData(apiSeats);
    expect(result[0]).toMatchObject({ id: '12A', row: 12, column: 'A', x: 12, y: 0, seatNumber: '12A' });
    expect(result[1]).toMatchObject({ id: '5B', row: 5, column: 'B', x: 5, y: 1 });
  });

  it('returns empty array for undefined input', () => {
    expect(transformSeatData(undefined)).toEqual([]);
  });

  it('returns empty array for empty input', () => {
    expect(transformSeatData([])).toEqual([]);
  });

  it('uses fallback row=1 when seatNumber has no digits', () => {
    const result = transformSeatData([{ seatNumber: 'A', coordinates: { x: 1, y: 0 }, travelers: [] }]);
    expect(result[0].row).toBe(1);
  });

  it('uses fallback column=A when seatNumber has no letters', () => {
    const result = transformSeatData([{ seatNumber: '12', coordinates: { x: 12, y: 0 }, travelers: [] }]);
    expect(result[0].column).toBe('A');
  });
});
