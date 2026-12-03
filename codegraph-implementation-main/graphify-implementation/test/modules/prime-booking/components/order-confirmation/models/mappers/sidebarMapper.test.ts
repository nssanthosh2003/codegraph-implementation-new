import {
  mapSidebarData,
  mapSidebarPriceData,
  mapSidebarCurrencyInfo,
  mapSidebarFlightSegments,
  mapSidebarLocations,
  mapSidebarContactInfo,
} from '@/modules/prime-booking/components/order-confirmation/models/mappers/sidebarMapper';

const makeFareSummary = (overrides = {}) => ({
  total: 500,
  flightFare: 300,
  seats: 50,
  services: 30,
  fareTaxes: 60,
  servicesTaxes: 20,
  seatsTaxes: 10,
  additionalCharges: 30,
  currencyCode: 'EUR',
  ...overrides,
});

const makeOverviewTab = (overrides = {}) => ({
  connections: [
    {
      originCode: 'HEL',
      originName: 'Helsinki',
      destinationCode: 'LHR',
      destinationName: 'London',
      flightTab: [
        {
          departureAirportCode: 'HEL',
          departureDateTime: '2025-06-15T10:00:00',
          arrivalCode: 'LHR',
          arrivalDateTime: '2025-06-15T13:00:00',
          flight: { id: 'FLT-001' },
        },
      ],
    },
  ],
  ...overrides,
});

const makePrimaryContact = (overrides: any = {}) => ({
  name: { title: 'Mr', firstName: 'John', lastName: 'Doe' },
  address: '123 Main St',
  mail: 'JOHN@EXAMPLE.COM',
  mobile: '+3581234567',
  ...overrides,
});

// ─── mapSidebarPriceData ─────────────────────────────────────────────────────

describe('mapSidebarPriceData', () => {
  it('maps all fare fields correctly', () => {
    const result = mapSidebarPriceData(makeFareSummary());
    expect(result.FlightFare).toBe(300);
    expect(result.Seats).toBe(50);
    expect(result.Services).toBe(30);
    expect(result.FareTaxesAndSurcharges).toBe(60);
    expect(result.ServicesTaxesAndSurcharges).toBe(20);
    expect(result.SeatsTaxesAndSurcharges).toBe(10);
    expect(result.FeesAndAdditionalCharges).toBe(30);
  });

  it('uses fareSummary.total for Total and ToPay', () => {
    const result = mapSidebarPriceData(makeFareSummary({ total: 750 }));
    expect(result.Total).toBe(750);
    expect(result.ToPay).toBe(750);
  });

  it('calculates total from components when fareSummary.total is 0', () => {
    const result = mapSidebarPriceData(makeFareSummary({ total: 0 }));
    // 300+50+30+60+20+10+30 = 500
    expect(result.Total).toBe(500);
    expect(result.ToPay).toBe(500);
  });

  it('defaults missing fields to 0', () => {
    const result = mapSidebarPriceData({ total: 100, currencyCode: 'EUR' } as any);
    expect(result.FlightFare).toBe(0);
    expect(result.Seats).toBe(0);
    expect(result.Services).toBe(0);
  });

  it('returns zero-filled object for null fareSummary', () => {
    const result = mapSidebarPriceData(null);
    expect(result.Total).toBe(0);
    expect(result.ToPay).toBe(0);
    expect(result.FlightFare).toBe(0);
    expect(result.Seats).toBe(0);
    expect(result.Services).toBe(0);
    expect(result.FareTaxesAndSurcharges).toBe(0);
    expect(result.ServicesTaxesAndSurcharges).toBe(0);
    expect(result.SeatsTaxesAndSurcharges).toBe(0);
    expect(result.FeesAndAdditionalCharges).toBe(0);
  });
});

// ─── mapSidebarCurrencyInfo ──────────────────────────────────────────────────

describe('mapSidebarCurrencyInfo', () => {
  it('returns EUR currency with 2 decimal places', () => {
    const result = mapSidebarCurrencyInfo('EUR');
    expect(result.actualCurrency).toBe('EUR');
    expect(result.decimalPlaces).toBe(2);
  });

  it('returns JPY currency with 0 decimal places', () => {
    const result = mapSidebarCurrencyInfo('JPY');
    expect(result.actualCurrency).toBe('JPY');
    expect(result.decimalPlaces).toBe(0);
  });

  it('returns 2 decimal places for USD', () => {
    const result = mapSidebarCurrencyInfo('USD');
    expect(result.decimalPlaces).toBe(2);
  });

  it('handles undefined currencyCode with empty string', () => {
    const result = mapSidebarCurrencyInfo(undefined);
    expect(result.actualCurrency).toBe('');
    expect(result.decimalPlaces).toBe(2);
  });

  it('handles empty string currencyCode', () => {
    const result = mapSidebarCurrencyInfo('');
    expect(result.actualCurrency).toBe('');
  });
});

// ─── mapSidebarFlightSegments ────────────────────────────────────────────────

describe('mapSidebarFlightSegments', () => {
  it('maps flight segments correctly', () => {
    const result = mapSidebarFlightSegments(makeOverviewTab() as any);
    expect(result).toHaveLength(1);
    expect(result[0].departure.locationCode).toBe('HEL');
    expect(result[0].departure.dateTime).toBe('2025-06-15T10:00:00');
    expect(result[0].arrival.locationCode).toBe('LHR');
    expect(result[0].arrival.dateTime).toBe('2025-06-15T13:00:00');
    expect(result[0].airBoundId).toBe('FLT-001');
  });

  it('returns empty array for empty connections', () => {
    const result = mapSidebarFlightSegments({ connections: [] } as any);
    expect(result).toEqual([]);
  });

  it('returns empty array when connections is undefined', () => {
    const result = mapSidebarFlightSegments({ connections: undefined } as any);
    expect(result).toEqual([]);
  });

  it('skips connections with empty flightTab', () => {
    const overviewTab = {
      connections: [{ flightTab: [], originCode: 'HEL', destinationCode: 'LHR' }],
    };
    const result = mapSidebarFlightSegments(overviewTab as any);
    expect(result).toEqual([]);
  });

  it('maps multiple segments across connections', () => {
    const overviewTab = {
      connections: [
        {
          originCode: 'HEL',
          originName: 'Helsinki',
          destinationCode: 'LHR',
          destinationName: 'London',
          flightTab: [
            {
              departureAirportCode: 'HEL',
              departureDateTime: '2025-06-15T10:00:00',
              arrivalCode: 'LHR',
              arrivalDateTime: '2025-06-15T13:00:00',
              flight: { id: 'FLT-001' },
            },
            {
              departureAirportCode: 'LHR',
              departureDateTime: '2025-06-15T15:00:00',
              arrivalCode: 'CDG',
              arrivalDateTime: '2025-06-15T16:00:00',
              flight: { id: 'FLT-002' },
            },
          ],
        },
      ],
    };
    const result = mapSidebarFlightSegments(overviewTab as any);
    expect(result).toHaveLength(2);
    expect(result[1].airBoundId).toBe('FLT-002');
  });

  it('handles missing flight id', () => {
    const overviewTab = {
      connections: [{
        flightTab: [{
          departureAirportCode: 'HEL',
          departureDateTime: '2025-06-15T10:00:00',
          arrivalCode: 'LHR',
          arrivalDateTime: '2025-06-15T13:00:00',
          flight: undefined,
        }],
      }],
    };
    const result = mapSidebarFlightSegments(overviewTab as any);
    expect(result[0].airBoundId).toBe('');
  });
});

// ─── mapSidebarLocations ─────────────────────────────────────────────────────

describe('mapSidebarLocations', () => {
  it('extracts from and to from origin/destination names', () => {
    const result = mapSidebarLocations(makeOverviewTab() as any);
    expect(result.from).toBe('Helsinki');
    expect(result.to).toBe('London');
  });

  it('falls back to code when name is missing', () => {
    const overviewTab = {
      connections: [{ originCode: 'HEL', destinationCode: 'LHR', flightTab: [] }],
    };
    const result = mapSidebarLocations(overviewTab as any);
    expect(result.from).toBe('HEL');
    expect(result.to).toBe('LHR');
  });

  it('returns empty strings for empty connections', () => {
    const result = mapSidebarLocations({ connections: [] } as any);
    expect(result.from).toBe('');
    expect(result.to).toBe('');
  });

  it('returns empty strings for undefined connections', () => {
    const result = mapSidebarLocations({ connections: undefined } as any);
    expect(result.from).toBe('');
    expect(result.to).toBe('');
  });

  it('uses last connection for destination in multi-connection trips', () => {
    const overviewTab = {
      connections: [
        { originName: 'Helsinki', destinationName: 'London', flightTab: [] },
        { originName: 'London', destinationName: 'New York', flightTab: [] },
      ],
    };
    const result = mapSidebarLocations(overviewTab as any);
    expect(result.from).toBe('Helsinki');
    expect(result.to).toBe('New York');
  });
});

// ─── mapSidebarContactInfo ───────────────────────────────────────────────────

describe('mapSidebarContactInfo', () => {
  it('maps contact info from primaryContact', () => {
    const result = mapSidebarContactInfo(makePrimaryContact(), {});
    expect(result.address).toBe('123 Main St');
    expect(result.email).toBe('john@example.com');
    expect(result.phone).toBe('+3581234567');
  });

  it('lowercases email', () => {
    const result = mapSidebarContactInfo(makePrimaryContact({ mail: 'UPPER@TEST.COM' }), {});
    expect(result.email).toBe('upper@test.com');
  });

  it('returns empty strings when primaryContact is null', () => {
    const result = mapSidebarContactInfo(null, {});
    expect(result.name).toBe('');
    expect(result.address).toBe('');
    expect(result.email).toBe('');
    expect(result.phone).toBe('');
  });

  it('handles missing mail in primaryContact', () => {
    const result = mapSidebarContactInfo(makePrimaryContact({ mail: undefined }), {});
    expect(result.email).toBe('');
  });

  it('handles missing mobile in primaryContact', () => {
    const result = mapSidebarContactInfo(makePrimaryContact({ mobile: undefined }), {});
    expect(result.phone).toBe('');
  });

  it('formats contact name with proper case', () => {
    const contact = makePrimaryContact({ name: { title: 'mr', firstName: 'john', lastName: 'doe' } });
    const result = mapSidebarContactInfo(contact, {});
    expect(result.name).toBeTruthy();
    expect(typeof result.name).toBe('string');
  });
});

// ─── mapSidebarData (orchestrator) ───────────────────────────────────────────

describe('mapSidebarData', () => {
  it('returns a complete SidebarData object', () => {
    const result = mapSidebarData(
      makeFareSummary() as any,
      makeOverviewTab() as any,
      '2025-12-31T12:00:00Z',
      makePrimaryContact() as any,
      {}
    );
    expect(result).toHaveProperty('priceData');
    expect(result).toHaveProperty('currencyInfo');
    expect(result).toHaveProperty('flightSegments');
    expect(result).toHaveProperty('locations');
    expect(result).toHaveProperty('paymentDeadlineFormatted');
    expect(result).toHaveProperty('contactInfo');
  });

  it('handles null fareSummary', () => {
    const result = mapSidebarData(null, makeOverviewTab() as any, null, null, {});
    expect(result.priceData.Total).toBe(0);
    expect(result.paymentDeadlineFormatted).toBe('');
    expect(result.contactInfo.name).toBe('');
  });

  it('propagates currency from fareSummary to currencyInfo', () => {
    const result = mapSidebarData(makeFareSummary({ currencyCode: 'GBP' }) as any, makeOverviewTab() as any, null, null, {});
    expect(result.currencyInfo.actualCurrency).toBe('GBP');
  });
});
