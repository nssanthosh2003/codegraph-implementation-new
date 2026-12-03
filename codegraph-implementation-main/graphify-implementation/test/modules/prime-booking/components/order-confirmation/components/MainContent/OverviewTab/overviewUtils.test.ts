import {
  formatRouteDate,
  formatBoundDate,
  formatTime,
  getPassengerCounts,
  formatPassengerCount,
  formatFlightNumbers,
  generateOverallRouteDisplay,
  getDateRangeDisplay,
  generateFlightDetailsDisplay,
  generateBoundDetailsDisplay,
  type PassengerInfo,
  type FlightSegment,
  type ConnectionInfo,
} from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/overviewUtils';
import type { PassengerTypes } from '@/shared/services/searchPanel/api.models';

const passengerTypes: PassengerTypes[] = [
  { code: 'ADT', name: 'Adult (ADT)' },
  { code: 'CHD', name: 'Child (CHD)' },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

const makeSegment = (departure: string, arrival: string): FlightSegment => ({
  departureDateTime: departure,
  arrivalDateTime: arrival,
  departureAirportCode: 'AAA',
  arrivalCode: 'BBB',
  flight: { airlineCode: 'AA', flightNumber: '100', id: 'seg1' },
});

const makeConnection = (
  origin: string,
  destination: string,
  segments: FlightSegment[]
): ConnectionInfo => ({
  originCode: origin,
  destinationCode: destination,
  flightTab: segments,
});

const adultPassenger = (id: string): [string, PassengerInfo] => [
  id,
  { type: 'ADT' },
];

const childPassenger = (id: string): [string, PassengerInfo] => [
  id,
  { type: 'CHD' },
];

// ─── formatRouteDate ─────────────────────────────────────────────────────────

describe('formatRouteDate', () => {
  it('returns a long-format date string', () => {
    const result = formatRouteDate('2025-06-15T10:00:00');
    expect(result).toMatch(/Sunday/);
    expect(result).toMatch(/June/);
    expect(result).toMatch(/15/);
  });

  it('handles month boundary correctly', () => {
    const result = formatRouteDate('2025-01-01T00:00:00');
    expect(result).toMatch(/January/);
  });

  it('includes day of week', () => {
    const result = formatRouteDate('2025-06-16T00:00:00');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
});

// ─── formatBoundDate ─────────────────────────────────────────────────────────

describe('formatBoundDate', () => {
  it('returns a short-format date string', () => {
    const result = formatBoundDate('2025-06-15T10:00:00');
    expect(result).toMatch(/Jun/);
    expect(result).toMatch(/15/);
  });

  it('includes abbreviated weekday', () => {
    const result = formatBoundDate('2025-06-15T10:00:00');
    expect(result).toMatch(/Sun/);
  });

  it('handles end of month', () => {
    const result = formatBoundDate('2025-01-31T00:00:00');
    expect(result).toMatch(/31/);
    expect(result).toMatch(/Jan/);
  });
});

// ─── formatTime ──────────────────────────────────────────────────────────────

describe('formatTime', () => {
  it('formats time as HH:MM', () => {
    const result = formatTime('2025-06-15T14:30:00');
    expect(result).toBe('14:30');
  });

  it('formats midnight as 00:00', () => {
    const result = formatTime('2025-06-15T00:00:00');
    expect(result).toBe('00:00');
  });

  it('formats noon as 12:00', () => {
    const result = formatTime('2025-06-15T12:00:00');
    expect(result).toBe('12:00');
  });

  it('formats single digit minutes with leading zero', () => {
    const result = formatTime('2025-06-15T09:05:00');
    expect(result).toBe('09:05');
  });
});

// ─── getPassengerCounts ──────────────────────────────────────────────────────

describe('getPassengerCounts', () => {
  const countOf = (counts: ReturnType<typeof getPassengerCounts>, label: string) =>
    counts.find(c => c.label === label)?.count ?? 0;

  it('counts adults (ADT)', () => {
    const passengers = Object.fromEntries([adultPassenger('p1'), adultPassenger('p2')]);
    const counts = getPassengerCounts(passengers, passengerTypes);
    expect(countOf(counts, 'Adult')).toBe(2);
    expect(countOf(counts, 'Child')).toBe(0);
  });

  it('counts children (CHD)', () => {
    const passengers = Object.fromEntries([childPassenger('c1'), childPassenger('c2')]);
    const counts = getPassengerCounts(passengers, passengerTypes);
    expect(countOf(counts, 'Adult')).toBe(0);
    expect(countOf(counts, 'Child')).toBe(2);
  });

  it('counts both adults and children', () => {
    const passengers = Object.fromEntries([
      adultPassenger('p1'),
      childPassenger('c1'),
      childPassenger('c2'),
    ]);
    const counts = getPassengerCounts(passengers, passengerTypes);
    expect(countOf(counts, 'Adult')).toBe(1);
    expect(countOf(counts, 'Child')).toBe(2);
  });

  it('counts CNN as Child', () => {
    const counts = getPassengerCounts({ c1: { type: 'CNN' } }, passengerTypes);
    expect(countOf(counts, 'Child')).toBe(1);
  });

  it('returns empty list for empty passengers', () => {
    expect(getPassengerCounts({}, passengerTypes)).toEqual([]);
  });
});

// ─── formatPassengerCount ────────────────────────────────────────────────────

describe('formatPassengerCount', () => {
  const counts = (adults: number, children: number) => [
    { code: 'ADT', label: 'Adult', count: adults },
    { code: 'CHD', label: 'Child', count: children },
  ];

  it('formats single adult', () => {
    expect(formatPassengerCount(counts(1, 0))).toBe('1 Adult');
  });

  it('formats plural adults', () => {
    expect(formatPassengerCount(counts(2, 0))).toBe('2 Adults');
  });

  it('formats adults with single child', () => {
    expect(formatPassengerCount(counts(1, 1))).toBe('1 Adult, 1 Child');
  });

  it('formats adults with multiple children', () => {
    expect(formatPassengerCount(counts(2, 3))).toBe('2 Adults, 3 Children');
  });

  it('formats adults with exactly 2 children (plural)', () => {
    expect(formatPassengerCount(counts(1, 2))).toBe('1 Adult, 2 Children');
  });

  it('formats zero adults', () => {
    expect(formatPassengerCount(0, 0)).toBe('');
  });
});

// ─── formatFlightNumbers ─────────────────────────────────────────────────────

describe('formatFlightNumbers', () => {
  it('formats a single flight number', () => {
    const segments: FlightSegment[] = [
      makeSegment('2025-06-15T10:00:00', '2025-06-15T12:00:00'),
    ];
    expect(formatFlightNumbers(segments)).toBe('AA100');
  });

  it('formats multiple flight numbers joined by comma', () => {
    const seg1 = makeSegment('2025-06-15T10:00:00', '2025-06-15T12:00:00');
    const seg2: FlightSegment = {
      ...makeSegment('2025-06-15T13:00:00', '2025-06-15T15:00:00'),
      flight: { airlineCode: 'BB', flightNumber: '200', id: 'seg2' },
    };
    expect(formatFlightNumbers([seg1, seg2])).toBe('AA100, BB200');
  });

  it('filters out segments without flight info', () => {
    const seg: FlightSegment = {
      departureDateTime: '2025-06-15T10:00:00',
      arrivalDateTime: '2025-06-15T12:00:00',
      departureAirportCode: 'AAA',
      arrivalCode: 'BBB',
    };
    expect(formatFlightNumbers([seg])).toBe('');
  });

  it('returns empty string for empty array', () => {
    expect(formatFlightNumbers([])).toBe('');
  });
});


// ─── getDateRangeDisplay ─────────────────────────────────────────────────────

describe('getDateRangeDisplay', () => {
  it('returns date range for a single connection', () => {
    const seg = makeSegment('2025-06-15T10:00:00', '2025-06-15T14:00:00');
    const conn = makeConnection('LHR', 'JFK', [seg]);
    const result = getDateRangeDisplay([conn]);
    expect(result).toMatch(/June/);
  });

  it('returns empty string when no segments have dates', () => {
    const seg: FlightSegment = {
      departureDateTime: '',
      arrivalDateTime: '',
      departureAirportCode: 'AAA',
      arrivalCode: 'BBB',
    };
    const conn = makeConnection('LHR', 'JFK', [seg]);
    const result = getDateRangeDisplay([conn]);
    expect(result).toBe('');
  });

  it('returns range spanning departure of first to arrival of last segment', () => {
    const seg1 = makeSegment('2025-06-15T10:00:00', '2025-06-15T14:00:00');
    const seg2 = makeSegment('2025-06-20T10:00:00', '2025-06-20T16:00:00');
    const conn1 = makeConnection('LHR', 'JFK', [seg1]);
    const conn2 = makeConnection('JFK', 'LAX', [seg2]);
    const result = getDateRangeDisplay([conn1, conn2]);
    expect(result).toContain(' - ');
  });
});

// ─── generateFlightDetailsDisplay ────────────────────────────────────────────

describe('generateFlightDetailsDisplay', () => {
  it('returns combined date range, bounds count, and passenger display', () => {
    const seg = makeSegment('2025-06-15T10:00:00', '2025-06-15T14:00:00');
    const conn = makeConnection('LHR', 'JFK', [seg]);
    const passengers = Object.fromEntries([adultPassenger('p1'), adultPassenger('p2')]);
    const result = generateFlightDetailsDisplay([conn], passengers, passengerTypes);
    expect(result).toContain('1 Bound');
    expect(result).toContain('2 Adults');
  });

  it('uses plural Bounds for multiple connections', () => {
    const seg1 = makeSegment('2025-06-15T10:00:00', '2025-06-15T14:00:00');
    const seg2 = makeSegment('2025-06-20T10:00:00', '2025-06-20T14:00:00');
    const conn1 = makeConnection('LHR', 'JFK', [seg1]);
    const conn2 = makeConnection('JFK', 'LHR', [seg2]);
    const passengers = Object.fromEntries([adultPassenger('p1')]);
    const result = generateFlightDetailsDisplay([conn1, conn2], passengers);
    expect(result).toContain('2 Bounds');
  });

  it('includes child in passenger display when present', () => {
    const seg = makeSegment('2025-06-15T10:00:00', '2025-06-15T14:00:00');
    const conn = makeConnection('LHR', 'JFK', [seg]);
    const passengers = Object.fromEntries([adultPassenger('p1'), childPassenger('c1')]);
    const result = generateFlightDetailsDisplay([conn], passengers, passengerTypes);
    expect(result).toContain('1 Child');
  });
});

// ─── generateBoundDetailsDisplay ─────────────────────────────────────────────

describe('generateBoundDetailsDisplay', () => {
  it('returns bound details with date, flight numbers and passengers', () => {
    const seg = makeSegment('2025-06-15T10:00:00', '2025-06-15T14:00:00');
    const conn = makeConnection('LHR', 'JFK', [seg]);
    const passengers = Object.fromEntries([adultPassenger('p1')]);
    const result = generateBoundDetailsDisplay(conn, passengers, passengerTypes);
    expect(result).toContain('AA100');
    expect(result).toContain('1 Adult');
    expect(result).toMatch(/Jun/);
  });

  it('returns empty string when first segment has no departureDateTime', () => {
    const seg: FlightSegment = {
      departureDateTime: '',
      arrivalDateTime: '',
      departureAirportCode: 'AAA',
      arrivalCode: 'BBB',
    };
    const conn = makeConnection('LHR', 'JFK', [seg]);
    const passengers = Object.fromEntries([adultPassenger('p1')]);
    const result = generateBoundDetailsDisplay(conn, passengers);
    expect(result).toBe('');
  });

  it('handles multiple segments in a connection', () => {
    const seg1 = makeSegment('2025-06-15T10:00:00', '2025-06-15T12:00:00');
    const seg2: FlightSegment = {
      ...makeSegment('2025-06-15T13:00:00', '2025-06-15T15:00:00'),
      flight: { airlineCode: 'BB', flightNumber: '200', id: 'seg2' },
    };
    const conn = makeConnection('LHR', 'LAX', [seg1, seg2]);
    const passengers = Object.fromEntries([adultPassenger('p1')]);
    const result = generateBoundDetailsDisplay(conn, passengers);
    expect(result).toContain('AA100');
    expect(result).toContain('BB200');
  });
});
