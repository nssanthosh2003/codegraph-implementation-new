import {
  calculateSegmentServicesCount,
  processAllFlightData,
  createLayoverLookup,
  toggleExpansionState,
  buildLayoverDisplayText,
  type LayoverData,
} from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/overviewCalculations';
import type { FlightSegment } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/overviewUtils';

// ─── Helpers ────────────────────────────────────────────────────────────────

const makeSegment = (id?: string): FlightSegment => ({
  departureDateTime: '2025-06-15T10:00:00',
  arrivalDateTime: '2025-06-15T12:00:00',
  departureAirportCode: 'LHR',
  arrivalCode: 'JFK',
  flight: id ? { airlineCode: 'AA', flightNumber: '100', id } : undefined,
});

const makeOrderConfirmation = (services: any[] = []) => ({
  servicesTab: { services },
  fareSummary: { total: 1000, currencyCode: 'EUR' },
  passenger: {},
  overviewTab: { connections: [] },
});

// ─── calculateSegmentServicesCount ──────────────────────────────────────────

describe('calculateSegmentServicesCount', () => {
  it('returns 0 when no services exist', () => {
    const segment = makeSegment('flight-1');
    const oc = makeOrderConfirmation([]);
    expect(calculateSegmentServicesCount(segment, oc)).toBe(0);
  });

  it('returns 0 when segment has no flight id', () => {
    const segment = makeSegment();
    const oc = makeOrderConfirmation([{ flightIds: ['flight-1'] }]);
    expect(calculateSegmentServicesCount(segment, oc)).toBe(0);
  });

  it('counts services matching the flight id', () => {
    const segment = makeSegment('flight-1');
    const oc = makeOrderConfirmation([
      { flightIds: ['flight-1'] },
      { flightIds: ['flight-1'] },
      { flightIds: ['flight-2'] },
    ]);
    expect(calculateSegmentServicesCount(segment, oc)).toBe(2);
  });

  it('returns 0 when no services match the flight id', () => {
    const segment = makeSegment('flight-1');
    const oc = makeOrderConfirmation([{ flightIds: ['flight-99'] }]);
    expect(calculateSegmentServicesCount(segment, oc)).toBe(0);
  });

  it('handles services without flightIds property', () => {
    const segment = makeSegment('flight-1');
    const oc = makeOrderConfirmation([{ name: 'service without flightIds' }]);
    expect(calculateSegmentServicesCount(segment, oc)).toBe(0);
  });

  it('handles null servicesTab gracefully', () => {
    const segment = makeSegment('flight-1');
    const oc = {
      fareSummary: { total: 1000, currencyCode: 'EUR' },
      passenger: {},
      overviewTab: { connections: [] },
    } as any;
    expect(calculateSegmentServicesCount(segment, oc)).toBe(0);
  });
});

// ─── processAllFlightData ────────────────────────────────────────────────────

describe('processAllFlightData', () => {
  it('returns empty array for empty connections', () => {
    const mockHook = jest.fn().mockReturnValue('');
    const result = processAllFlightData([], mockHook);
    expect(result).toEqual([]);
    expect(mockHook).not.toHaveBeenCalled();
  });

  it('calls hook for each segment and returns layover data', () => {
    const mockHook = jest.fn().mockReturnValue('1h 20m layover');
    const connections = [
      {
        flightTab: [
          makeSegment('f1'),
          makeSegment('f2'),
        ],
      },
    ];
    const result = processAllFlightData(connections, mockHook);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ flightKey: '0-0', layoverDisplay: '1h 20m layover' });
    expect(result[1]).toEqual({ flightKey: '0-1', layoverDisplay: '1h 20m layover' });
    expect(mockHook).toHaveBeenCalledTimes(2);
  });

  it('generates correct keys for multiple connections', () => {
    const mockHook = jest.fn().mockReturnValue('');
    const connections = [
      { flightTab: [makeSegment('f1')] },
      { flightTab: [makeSegment('f2')] },
    ];
    const result = processAllFlightData(connections, mockHook);
    expect(result[0].flightKey).toBe('0-0');
    expect(result[1].flightKey).toBe('1-0');
  });

  it('passes correct arguments to the hook', () => {
    const mockHook = jest.fn().mockReturnValue('');
    const seg = makeSegment('f1');
    const connections = [{ flightTab: [seg] }];
    processAllFlightData(connections, mockHook);
    expect(mockHook).toHaveBeenCalledWith({
      segmentFlight: seg.flight,
      flights: connections[0].flightTab,
      flightIndex: 0,
      dataLists: {},
    });
  });
});

// ─── createLayoverLookup ─────────────────────────────────────────────────────

describe('createLayoverLookup', () => {
  it('returns empty object for empty array', () => {
    expect(createLayoverLookup([])).toEqual({});
  });

  it('creates a lookup keyed by flightKey', () => {
    const data: LayoverData[] = [
      { flightKey: '0-0', layoverDisplay: '1h 30m' },
      { flightKey: '0-1', layoverDisplay: '' },
      { flightKey: '1-0', layoverDisplay: '2h 15m' },
    ];
    const result = createLayoverLookup(data);
    expect(result['0-0']).toBe('1h 30m');
    expect(result['0-1']).toBe('');
    expect(result['1-0']).toBe('2h 15m');
  });

  it('last entry wins for duplicate keys', () => {
    const data: LayoverData[] = [
      { flightKey: '0-0', layoverDisplay: 'first' },
      { flightKey: '0-0', layoverDisplay: 'second' },
    ];
    const result = createLayoverLookup(data);
    expect(result['0-0']).toBe('second');
  });
});

// ─── toggleExpansionState ────────────────────────────────────────────────────

describe('toggleExpansionState', () => {
  it('toggles true to false', () => {
    const state = { 0: true };
    const result = toggleExpansionState(state, 0);
    expect(result[0]).toBe(false);
  });

  it('toggles false to true', () => {
    const state = { 0: false };
    const result = toggleExpansionState(state, 0);
    expect(result[0]).toBe(true);
  });

  it('adds new key with true when key does not exist', () => {
    const state: Record<number, boolean> = {};
    const result = toggleExpansionState(state, 1);
    expect(result[1]).toBe(true);
  });

  it('preserves other keys unchanged', () => {
    const state = { 0: true, 1: false, 2: true };
    const result = toggleExpansionState(state, 1);
    expect(result[0]).toBe(true);
    expect(result[1]).toBe(true);
    expect(result[2]).toBe(true);
  });

  it('does not mutate original state', () => {
    const state = { 0: true };
    toggleExpansionState(state, 0);
    expect(state[0]).toBe(true);
  });
});

// ─── buildLayoverDisplayText ──────────────────────────────────────────────────

describe('buildLayoverDisplayText', () => {
  it('returns empty string for empty calculatedLayover and empty segment data', () => {
    expect(buildLayoverDisplayText('', {})).toBe('');
  });

  it('returns empty string when both calculatedLayover and layoverDetails are empty', () => {
    const segment = { layoverDetails: '', arrivalLocationName: '' };
    expect(buildLayoverDisplayText('', segment)).toBe('');
  });

  it('returns the calculatedLayover when it already contains "Layover in"', () => {
    const result = buildLayoverDisplayText('2h 30m Layover in Helsinki', {});
    expect(result).toBe('2h 30m Layover in Helsinki');
  });

  it('builds layover text using duration and arrivalLocationName', () => {
    const segment = { arrivalLocationName: 'Helsinki' };
    const result = buildLayoverDisplayText('2h 30m', segment);
    expect(result).toBe('2h 30m Layover in Helsinki');
  });

  it('uses arrivalAirportName as fallback for location', () => {
    const segment = { arrivalAirportName: 'Helsinki-Vantaa Airport' };
    const result = buildLayoverDisplayText('1h 15m', segment);
    expect(result).toContain('Layover in');
    expect(result.toLowerCase()).toContain('helsinki');
  });

  it('uses arrivalCode as last resort location fallback', () => {
    const segment = { arrivalCode: 'HEL' };
    const result = buildLayoverDisplayText('45m', segment);
    expect(result).toContain('Layover in');
    expect(result).toContain('Hel');
  });

  it('returns just "Layover" suffix when no location available', () => {
    const result = buildLayoverDisplayText('3h 0m', {});
    expect(result).toContain('Layover');
    expect(result).not.toContain('Layover in');
  });

  it('falls back to segment.layoverDetails when calculatedLayover is empty', () => {
    const segment = { layoverDetails: '1h 20m', arrivalLocationName: 'London' };
    const result = buildLayoverDisplayText('', segment);
    expect(result).toContain('Layover in London');
  });

  it('normalizes hours-only duration format', () => {
    const result = buildLayoverDisplayText('2h 0m', { arrivalLocationName: 'Paris' });
    expect(result).toContain('Layover in Paris');
  });

  it('properly title-cases location text', () => {
    const segment = { arrivalLocationName: 'new york' };
    const result = buildLayoverDisplayText('1h 30m', segment);
    expect(result).toContain('New York');
  });

  // Additional branch coverage for normalizeLayoverDuration
  it('normalizes "2hrs" format to "2 hr"', () => {
    const result = buildLayoverDisplayText('2hrs', { arrivalLocationName: 'London' });
    expect(result).toContain('2 hr');
  });

  it('normalizes "1hr" format to "1 hr"', () => {
    const result = buildLayoverDisplayText('1hr', { arrivalLocationName: 'Paris' });
    expect(result).toContain('1 hr');
  });

  it('normalizes "3h 0m" to "3 hr" without minutes', () => {
    const result = buildLayoverDisplayText('3h 0m', { arrivalLocationName: 'Rome' });
    expect(result).toContain('3 hr');
  });

  it('handles numeric-only duration string passthrough', () => {
    const result = buildLayoverDisplayText('90', { arrivalLocationName: 'Madrid' });
    expect(result).toContain('Layover');
  });

  it('case-insensitive "layover in" check', () => {
    const result = buildLayoverDisplayText('1h 30m LAYOVER IN Berlin', {});
    expect(result).toBe('1h 30m LAYOVER IN Berlin');
  });

  it('location with multiple words is properly title-cased', () => {
    const segment = { arrivalLocationName: 'los angeles international' };
    const result = buildLayoverDisplayText('2h 15m', segment);
    expect(result).toContain('Los Angeles International');
  });
});
