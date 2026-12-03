import {
  formatPassengerCount,
  generateBoundDetailsDisplay,
  generateFlightDetailsDisplay,
  getPassengerCounts,
  pluralizePassengerLabel,
  type ConnectionInfo,
  type PassengerInfo,
  type PassengerTypeCount,
} from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/overviewUtils';
import type { PassengerTypes } from '@/shared/services/searchPanel/api.models';

const searchPanelPassengerTypes: PassengerTypes[] = [
  { code: 'ADT', name: 'Adult (ADT)' },
  { code: 'CHD', name: 'Child (CHD)' },
  { code: 'YTH', name: 'Youth (YTH)' },
  { code: 'INF', name: 'Infant (INF)' },
  { code: 'INS', name: 'Infant with Seat (INS)' },
];

const connection: ConnectionInfo = {
  originCode: 'HEL',
  destinationCode: 'LHR',
  flightTab: [{
    departureDateTime: '2026-10-23T19:30:00.000+03:00',
    arrivalDateTime: '2026-10-23T20:40:00.000+01:00',
    departureAirportCode: 'HEL',
    arrivalCode: 'LHR',
    flight: { airlineCode: 'AY', flightNumber: '1339', id: 'ST1' },
  }],
};

const toPassengers = (...types: string[]): Record<string, PassengerInfo> =>
  Object.fromEntries(types.map((type, i) => [`PT${i + 1}`, { type }]));

// ─── pluralizePassengerLabel ────────────────────────────────────────────────

describe('pluralizePassengerLabel', () => {
  it.each([
    ['Adult', 1, 'Adult'],
    ['Adult', 0, 'Adult'],
    ['Adult', 2, 'Adults'],
    ['Child', 2, 'Children'],
    ['child', 3, 'Children'],
    ['Youth', 2, 'Youth'],
    ['Infant', 2, 'Infants'],
    ['Infant with Seat', 2, 'Infants with Seat'],
    ['Seniors', 2, 'Seniors'],
  ])('pluralizes "%s" with count %i as "%s"', (label, count, expected) => {
    expect(pluralizePassengerLabel(label, count)).toBe(expected);
  });
});

// ─── getPassengerCounts ─────────────────────────────────────────────────────

describe('getPassengerCounts', () => {
  it('returns empty list for empty passengers', () => {
    expect(getPassengerCounts({}, searchPanelPassengerTypes)).toEqual([]);
  });

  it('returns empty list for null/undefined passengers', () => {
    expect(getPassengerCounts(undefined as unknown as Record<string, PassengerInfo>)).toEqual([]);
  });

  it('ignores passengers without a type', () => {
    expect(getPassengerCounts(toPassengers('', 'ADT'), searchPanelPassengerTypes)).toEqual([
      { code: 'ADT', label: 'Adult', count: 1 },
    ]);
  });

  it('uses the search panel name without the code suffix', () => {
    expect(getPassengerCounts(toPassengers('ADT', 'ADT'), searchPanelPassengerTypes)).toEqual([
      { code: 'ADT', label: 'Adult', count: 2 },
    ]);
  });

  it('keeps names without a code suffix as-is', () => {
    expect(getPassengerCounts(toPassengers('ADT'), [{ code: 'ADT', name: 'Aikuinen' }])).toEqual([
      { code: 'ADT', label: 'Aikuinen', count: 1 },
    ]);
  });

  it('orders results by the search panel passenger types order', () => {
    const result = getPassengerCounts(toPassengers('INS', 'CHD', 'ADT', 'INF'), searchPanelPassengerTypes);
    expect(result.map(c => c.label)).toEqual(['Adult', 'Child', 'Infant', 'Infant with Seat']);
  });

  it('maps CNN to the configured CHD passenger type', () => {
    expect(getPassengerCounts(toPassengers('CNN', 'ADT'), searchPanelPassengerTypes)).toEqual([
      { code: 'ADT', label: 'Adult', count: 1 },
      { code: 'CHD', label: 'Child', count: 1 },
    ]);
  });

  it('combines CNN and CHD into a single child count', () => {
    expect(getPassengerCounts(toPassengers('CNN', 'CHD', 'CNN'), searchPanelPassengerTypes)).toEqual([
      { code: 'CHD', label: 'Child', count: 3 },
    ]);
  });

  it('uses the CNN entry directly when the search panel configures it', () => {
    const passengerTypes: PassengerTypes[] = [{ code: 'CNN', name: 'Kid (CNN)' }, { code: 'CHD', name: 'Child (CHD)' }];
    expect(getPassengerCounts(toPassengers('CNN'), passengerTypes)).toEqual([
      { code: 'CNN', label: 'Kid', count: 1 },
    ]);
  });

  it('merges different codes sharing the same search panel name', () => {
    const passengerTypes: PassengerTypes[] = [{ code: 'CHD', name: 'Child (CHD)' }, { code: 'C15', name: 'Child (C15)' }];
    expect(getPassengerCounts(toPassengers('CHD', 'C15'), passengerTypes)).toEqual([
      { code: 'CHD', label: 'Child', count: 2 },
    ]);
  });

  it('falls back to the raw code for types not in the search panel', () => {
    expect(getPassengerCounts(toPassengers('ADT', 'C15'), searchPanelPassengerTypes)).toEqual([
      { code: 'ADT', label: 'Adult', count: 1 },
      { code: 'C15', label: 'C15', count: 1 },
    ]);
  });

  it('falls back to the raw code when the search panel entry has no name', () => {
    expect(getPassengerCounts(toPassengers('ADT'), [{ code: 'ADT', name: null }])).toEqual([
      { code: 'ADT', label: 'ADT', count: 1 },
    ]);
  });

  it('falls back to raw codes when search panel data is not loaded', () => {
    expect(getPassengerCounts(toPassengers('ADT', 'CHD'))).toEqual([
      { code: 'ADT', label: 'ADT', count: 1 },
      { code: 'CHD', label: 'CHD', count: 1 },
    ]);
  });

  it('skips null entries and entries without code in search panel data', () => {
    const passengerTypes = [null, { name: 'No code' }, { code: 'ADT', name: 'Adult (ADT)' }] as unknown as PassengerTypes[];
    expect(getPassengerCounts(toPassengers('ADT'), passengerTypes)).toEqual([
      { code: 'ADT', label: 'Adult', count: 1 },
    ]);
  });
});

// ─── formatPassengerCount ───────────────────────────────────────────────────

describe('formatPassengerCount', () => {
  const counts = (...entries: [string, number][]): PassengerTypeCount[] =>
    entries.map(([label, count]) => ({ code: label, label, count }));

  it('returns empty string for no passengers', () => {
    expect(formatPassengerCount([])).toBe('');
  });

  it('formats a single adult', () => {
    expect(formatPassengerCount(counts(['Adult', 1]))).toBe('1 Adult');
  });

  it('formats plural adults and children', () => {
    expect(formatPassengerCount(counts(['Adult', 2], ['Child', 3]))).toBe('2 Adults, 3 Children');
  });

  it('formats multi-word labels in plural', () => {
    expect(formatPassengerCount(counts(['Infant with Seat', 2]))).toBe('2 Infants with Seat');
  });

  it('omits entries with zero count', () => {
    expect(formatPassengerCount(counts(['Adult', 1], ['Child', 0]))).toBe('1 Adult');
  });
});

// ─── Summary displays ───────────────────────────────────────────────────────

describe('order confirmation passenger summaries', () => {
  const passengers = toPassengers('CNN', 'ADT');

  it('shows the CNN child as Child in the overall flight summary', () => {
    const result = generateFlightDetailsDisplay([connection], passengers, searchPanelPassengerTypes);
    expect(result).toContain('1 Child, 1 Adult');
    expect(result).not.toMatch(/\(ADT\)|\(CHD\)|CNN/);
  });

  it('shows the CNN child as Child in the bound summary', () => {
    const result = generateBoundDetailsDisplay(connection, passengers, searchPanelPassengerTypes);
    expect(result).toContain('1 Child, 1 Adult');
    expect(result).not.toMatch(/\(ADT\)|\(CHD\)|CNN/);
  });

  it('pluralizes all passenger types in the flight summary', () => {
    const result = generateFlightDetailsDisplay(
      [connection],
      toPassengers('ADT', 'ADT', 'CNN', 'CHD', 'INS', 'INS', 'YTH', 'YTH'),
      searchPanelPassengerTypes
    );
    expect(result).toContain('2 Adults, 2 Children, 2 Infants with Seat, 2 Youth');
  });

  it('shows raw codes in the bound summary when search panel data is unavailable', () => {
    expect(generateBoundDetailsDisplay(connection, passengers)).toContain('1 CHD, 1 ADT');
  });

  it('preserves the first API passenger type occurrence when grouping counts', () => {
    const apiOrderedPassengers = toPassengers('INS', 'ADT', 'CHD', 'INS', 'ADT');
    const expected = '2 Infants with Seat, 2 Adults, 1 Child';

    expect(generateFlightDetailsDisplay([connection], apiOrderedPassengers, searchPanelPassengerTypes)).toContain(expected);
    expect(generateBoundDetailsDisplay(connection, apiOrderedPassengers, searchPanelPassengerTypes)).toContain(expected);
  });
});
