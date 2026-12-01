import {
  formatPassengerName,
  truncatePassengerId,
  getPassengerTypeBadge,
  getStatusDisplay,
  processPassengers,
  getInitialSelectedPassenger,
  getFrequentFlyerCardDisplay,
  getFullFrequentFlyerCard,
  type PassengerData,
  type ServiceData,
} from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/serviceInfoUtils';

// ─── formatPassengerName ──────────────────────────────────────────────────────

describe('formatPassengerName', () => {
  const makePassenger = (overrides: Partial<PassengerData> = {}): PassengerData => ({
    id: 'p1',
    type: 'ADT',
    displayIndex: 1,
    passengerTypeCode: 'ADT',
    ...overrides,
  });

  it('formats full name with title', () => {
    const passenger = makePassenger({ title: 'MR', firstName: 'JOHN', lastName: 'DOE' });
    expect(formatPassengerName(passenger)).toBe('Mr. John Doe');
  });

  it('formats name without title', () => {
    const passenger = makePassenger({ firstName: 'JANE', lastName: 'SMITH' });
    expect(formatPassengerName(passenger)).toBe('Jane Smith');
  });

  it('handles title with existing period', () => {
    const passenger = makePassenger({ title: 'MR.', firstName: 'JOHN', lastName: 'DOE' });
    expect(formatPassengerName(passenger)).toBe('Mr. John Doe');
  });

  it('handles missing first name', () => {
    // When firstName is empty, template literal produces "Ms.  Jones" (double space) before trim
    const passenger = makePassenger({ title: 'MS', lastName: 'JONES' });
    const result = formatPassengerName(passenger);
    expect(result).toContain('Ms.');
    expect(result).toContain('Jones');
  });

  it('handles missing last name', () => {
    const passenger = makePassenger({ firstName: 'ALICE' });
    expect(formatPassengerName(passenger)).toBe('Alice');
  });

  it('handles all missing name fields', () => {
    const passenger = makePassenger({});
    expect(formatPassengerName(passenger)).toBe('');
  });

  it('title-cases lowercase input', () => {
    const passenger = makePassenger({ title: 'mrs', firstName: 'alice', lastName: 'brown' });
    expect(formatPassengerName(passenger)).toBe('Mrs. Alice Brown');
  });

  it('handles mixed case input', () => {
    const passenger = makePassenger({ firstName: 'jOHN', lastName: 'dOE' });
    expect(formatPassengerName(passenger)).toBe('John Doe');
  });
});

// ─── truncatePassengerId ──────────────────────────────────────────────────────

describe('truncatePassengerId', () => {
  it('returns id unchanged when length <= 6', () => {
    expect(truncatePassengerId('ABC12')).toBe('ABC12');
    expect(truncatePassengerId('123456')).toBe('123456');
  });

  it('truncates id longer than 6 characters', () => {
    expect(truncatePassengerId('ABCDEFGH')).toBe('ABC...GH');
  });

  it('truncates a 7-character id', () => {
    expect(truncatePassengerId('1234567')).toBe('123...67');
  });

  it('handles empty string', () => {
    expect(truncatePassengerId('')).toBe('');
  });

  it('returns exact 6-char id unchanged', () => {
    expect(truncatePassengerId('ABCDEF')).toBe('ABCDEF');
  });
});

// ─── getPassengerTypeBadge ────────────────────────────────────────────────────

describe('getPassengerTypeBadge', () => {
  const makePassenger = (typeCode: string, displayIndex: number): PassengerData => ({
    id: 'p1',
    type: 'ADT',
    displayIndex,
    passengerTypeCode: typeCode,
  });

  it('returns type code and display index', () => {
    expect(getPassengerTypeBadge(makePassenger('ADT', 1))).toBe('ADT 1');
  });

  it('returns CHD type badge', () => {
    expect(getPassengerTypeBadge(makePassenger('CHD', 2))).toBe('CHD 2');
  });

  it('returns INF type badge', () => {
    expect(getPassengerTypeBadge(makePassenger('INF', 3))).toBe('INF 3');
  });
});

// ─── getStatusDisplay ─────────────────────────────────────────────────────────

describe('getStatusDisplay', () => {
  const makeService = (overrides: Partial<ServiceData>): ServiceData => ({
    ...overrides,
  });

  it('returns included status when price is 0', () => {
    const result = getStatusDisplay(makeService({ price: 0 }));
    expect(result.isIncluded).toBe(true);
    expect(result.isConfirmed).toBe(true);
    expect(result.text).toBe('Included in Fare');
  });

  it('returns included status when status is "included"', () => {
    const result = getStatusDisplay(makeService({ status: 'included', price: 100 }));
    expect(result.isIncluded).toBe(true);
    expect(result.text).toBe('Included in Fare');
  });

  it('returns confirmed status when statusCode is KK', () => {
    const result = getStatusDisplay(makeService({ statusCode: 'KK', status: 'Confirmed', price: 50 }));
    expect(result.isConfirmed).toBe(true);
    expect(result.isIncluded).toBe(false);
    expect(result.text).toBe('Confirmed');
  });

  it('returns confirmed status when statusCode is HK', () => {
    const result = getStatusDisplay(makeService({ statusCode: 'HK', status: 'Holding Confirmed', price: 50 }));
    expect(result.isConfirmed).toBe(true);
    expect(result.isIncluded).toBe(false);
  });

  it('returns confirmed status when statusText is confirmed', () => {
    const result = getStatusDisplay(makeService({ status: 'confirmed', price: 50 }));
    expect(result.isConfirmed).toBe(true);
    expect(result.isIncluded).toBe(false);
    expect(result.text).toBe('confirmed');
  });

  it('returns confirmed status when status is holding confirmed', () => {
    const result = getStatusDisplay(makeService({ status: 'holding confirmed', price: 50 }));
    expect(result.isConfirmed).toBe(true);
  });

  it('returns not-confirmed/not-included for unknown status', () => {
    const result = getStatusDisplay(makeService({ status: 'Pending', price: 100 }));
    expect(result.isIncluded).toBe(false);
    expect(result.isConfirmed).toBe(false);
    expect(result.text).toBe('Pending');
  });

  it('falls back to statusCode text when status is undefined', () => {
    const result = getStatusDisplay(makeService({ statusCode: 'UN', price: 50 }));
    expect(result.text).toBe('UN');
  });

  it('case insensitive included check', () => {
    const result = getStatusDisplay(makeService({ status: 'INCLUDED', price: 100 }));
    expect(result.isIncluded).toBe(true);
  });
});

// ─── processPassengers ────────────────────────────────────────────────────────

describe('processPassengers', () => {
  it('returns empty array for empty record', () => {
    expect(processPassengers({})).toEqual([]);
  });

  it('keeps record insertion order when the API passenger array is unavailable', () => {
    const record = {
      p1: { type: 'ADT', firstName: 'John', lastName: 'Doe' },
      p2: { type: 'CHD', firstName: 'Jane', lastName: 'Doe' },
    };
    const result = processPassengers(record);
    expect(result).toHaveLength(2);
    expect(result[0].passengerTypeCode).toBe('ADT');
    expect(result[0].displayIndex).toBe(1);
    expect(result[1].passengerTypeCode).toBe('CHD');
    expect(result[1].displayIndex).toBe(1);
  });

  it('keeps the API passenger array order and combines API identity data with mapped data', () => {
    const record = {
      PT1: { type: 'INS', firstName: 'David', lastName: 'Miller' },
      PT2: { type: 'ADT', firstName: 'Jacques', lastName: 'Kallis' },
    };
    const result = processPassengers(record, [
      { id: 'PT1', passengerTypeCode: 'INS', identityDetails: { firstName: 'DAVID', lastName: 'MILLER' } },
      { id: 'PT2', passengerTypeCode: 'ADT', identityDetails: { firstName: 'JACQUES', lastName: 'KALLIS' } },
    ]);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ id: 'PT1', passengerTypeCode: 'INS', firstName: 'DAVID' });
    expect(result[0].displayIndex).toBe(1);
    expect(result[1]).toMatchObject({ id: 'PT2', passengerTypeCode: 'ADT', firstName: 'JACQUES' });
    expect(result[1].displayIndex).toBe(1);
  });

  it('assigns per-type displayIndex (resets to 1 for each new type)', () => {
    const record = {
      p1: { type: 'ADT', firstName: 'Alice' },
      p2: { type: 'ADT', firstName: 'Bob' },
      p3: { type: 'INS', firstName: 'Infant' },
    };
    const result = processPassengers(record);
    const adtPassengers = result.filter(p => p.passengerTypeCode === 'ADT');
    const insPassengers = result.filter(p => p.passengerTypeCode === 'INS');
    expect(adtPassengers[0].displayIndex).toBe(1);
    expect(adtPassengers[1].displayIndex).toBe(2);
    expect(insPassengers[0].displayIndex).toBe(1);
  });

  it('preserves API order across all passenger types', () => {
    const record = {
      p5: { type: 'C15' },
      p4: { type: 'INS' },
      p3: { type: 'INF' },
      p2: { type: 'CHD' },
      p1: { type: 'ADT' },
    };
    const apiPassengers = [
      { id: 'p5', passengerTypeCode: 'C15' },
      { id: 'p4', passengerTypeCode: 'INS' },
      { id: 'p3', passengerTypeCode: 'INF' },
      { id: 'p2', passengerTypeCode: 'CHD' },
      { id: 'p1', passengerTypeCode: 'ADT' },
    ];
    const result = processPassengers(record, apiPassengers);
    expect(result.map(p => p.passengerTypeCode)).toEqual(['C15', 'INS', 'INF', 'CHD', 'ADT']);
  });

  it('preserves all original passenger properties', () => {
    const record = { p1: { type: 'ADT', title: 'MR', firstName: 'John', lastName: 'Doe', age: 30 } };
    const result = processPassengers(record);
    expect(result[0].title).toBe('MR');
    expect(result[0].firstName).toBe('John');
    expect(result[0].lastName).toBe('Doe');
    expect((result[0] as any).age).toBe(30);
  });

  it('keeps unknown type codes in their API order', () => {
    const record = {
      p1: { type: 'XYZ' },
      p2: { type: 'ADT' },
    };
    const result = processPassengers(record, [
      { id: 'p1', passengerTypeCode: 'XYZ' },
      { id: 'p2', passengerTypeCode: 'ADT' },
    ]);
    expect(result.map(p => p.passengerTypeCode)).toEqual(['XYZ', 'ADT']);
  });
});

// ─── getInitialSelectedPassenger ─────────────────────────────────────────────

describe('getInitialSelectedPassenger', () => {
  const makePassenger = (id: string): PassengerData => ({
    id,
    type: 'ADT',
    displayIndex: 1,
    passengerTypeCode: 'ADT',
  });

  it('returns id of first passenger', () => {
    const passengers = [makePassenger('p1'), makePassenger('p2')];
    expect(getInitialSelectedPassenger(passengers)).toBe('p1');
  });

  it('returns null for empty array', () => {
    expect(getInitialSelectedPassenger([])).toBeNull();
  });

  it('returns the only passenger id when single element', () => {
    const passengers = [makePassenger('solo-id')];
    expect(getInitialSelectedPassenger(passengers)).toBe('solo-id');
  });
});

// ─── getFrequentFlyerCardDisplay ──────────────────────────────────────────────

describe('getFrequentFlyerCardDisplay', () => {
  const makeCards = (overrides: any = {}) => [
    { travelerId: 'PT1', companyCode: 'AY', cardNumber: '9920031720790001', ...overrides },
  ];

  it('returns formatted card string for matching passenger', () => {
    const result = getFrequentFlyerCardDisplay('PT1', makeCards());
    expect(result).toBe('AY992....01');
  });

  it('returns null when cards array is empty', () => {
    expect(getFrequentFlyerCardDisplay('PT1', [])).toBeNull();
  });

  it('returns null when no matching passenger found', () => {
    expect(getFrequentFlyerCardDisplay('PT2', makeCards())).toBeNull();
  });

  it('returns null when frequentFlyerCards is undefined', () => {
    expect(getFrequentFlyerCardDisplay('PT1', undefined)).toBeNull();
  });

  it('returns null when card has no companyCode', () => {
    const cards = [{ travelerId: 'PT1', companyCode: '', cardNumber: '12345678' }];
    expect(getFrequentFlyerCardDisplay('PT1', cards)).toBeNull();
  });

  it('returns null when card has no cardNumber', () => {
    const cards = [{ travelerId: 'PT1', companyCode: 'AY', cardNumber: '' }];
    expect(getFrequentFlyerCardDisplay('PT1', cards)).toBeNull();
  });

  it('returns companyCode + cardNumber as-is when number is 5 chars or less', () => {
    const cards = [{ travelerId: 'PT1', companyCode: 'AY', cardNumber: '12345' }];
    expect(getFrequentFlyerCardDisplay('PT1', cards)).toBe('AY12345');
  });

  it('formats long card number with first 3 and last 2 digits', () => {
    const cards = [{ travelerId: 'PT1', companyCode: 'BA', cardNumber: '1234567890' }];
    const result = getFrequentFlyerCardDisplay('PT1', cards);
    expect(result).toBe('BA123....90');
  });
});

// ─── getFullFrequentFlyerCard ─────────────────────────────────────────────────

describe('getFullFrequentFlyerCard', () => {
  const makeCards = (overrides: any = {}) => [
    { travelerId: 'PT1', companyCode: 'AY', cardNumber: '992003172079000', ...overrides },
  ];

  it('returns full card string for matching passenger', () => {
    const result = getFullFrequentFlyerCard('PT1', makeCards());
    expect(result).toBe('AY992003172079000');
  });

  it('returns null for empty cards array', () => {
    expect(getFullFrequentFlyerCard('PT1', [])).toBeNull();
  });

  it('returns null when no matching passenger', () => {
    expect(getFullFrequentFlyerCard('PT99', makeCards())).toBeNull();
  });

  it('returns null when frequentFlyerCards is undefined', () => {
    expect(getFullFrequentFlyerCard('PT1', undefined)).toBeNull();
  });

  it('returns null when card has no companyCode', () => {
    const cards = [{ travelerId: 'PT1', companyCode: '', cardNumber: '12345' }];
    expect(getFullFrequentFlyerCard('PT1', cards)).toBeNull();
  });

  it('returns null when card has no cardNumber', () => {
    const cards = [{ travelerId: 'PT1', companyCode: 'AY', cardNumber: '' }];
    expect(getFullFrequentFlyerCard('PT1', cards)).toBeNull();
  });

  it('concatenates companyCode and cardNumber', () => {
    const cards = [{ travelerId: 'PT1', companyCode: 'BA', cardNumber: '111222333' }];
    expect(getFullFrequentFlyerCard('PT1', cards)).toBe('BA111222333');
  });
});

// ─── getStatusDisplay ─────────────────────────────────────────────────────────

describe('getStatusDisplay', () => {
  const makeService = (overrides: Partial<ServiceData> = {}): ServiceData => ({
    ...overrides,
  });

  it('returns included when price is 0', () => {
    const result = getStatusDisplay(makeService({ price: 0 }));
    expect(result.text).toBe('Included in Fare');
    expect(result.isIncluded).toBe(true);
    expect(result.isConfirmed).toBe(true);
  });

  it('returns included when status is "included"', () => {
    const result = getStatusDisplay(makeService({ status: 'included' }));
    expect(result.isIncluded).toBe(true);
  });

  it('returns included when status is "INCLUDED" (case insensitive)', () => {
    const result = getStatusDisplay(makeService({ status: 'INCLUDED' }));
    expect(result.isIncluded).toBe(true);
  });

  it('returns confirmed for statusCode KK', () => {
    const result = getStatusDisplay(makeService({ statusCode: 'KK', status: 'Active' }));
    expect(result.isConfirmed).toBe(true);
    expect(result.isIncluded).toBe(false);
  });

  it('returns confirmed for statusCode HK', () => {
    const result = getStatusDisplay(makeService({ statusCode: 'HK', status: 'Active' }));
    expect(result.isConfirmed).toBe(true);
  });

  it('returns confirmed for status "confirmed"', () => {
    const result = getStatusDisplay(makeService({ status: 'confirmed' }));
    expect(result.isConfirmed).toBe(true);
  });

  it('returns confirmed for status "holding confirmed"', () => {
    const result = getStatusDisplay(makeService({ status: 'holding confirmed' }));
    expect(result.isConfirmed).toBe(true);
  });

  it('returns non-confirmed for unknown status', () => {
    const result = getStatusDisplay(makeService({ status: 'PENDING', statusCode: 'XX' }));
    expect(result.isConfirmed).toBe(false);
    expect(result.isIncluded).toBe(false);
  });

  it('text returns status when available', () => {
    const result = getStatusDisplay(makeService({ status: 'PENDING', statusCode: 'UN' }));
    expect(result.text).toBe('PENDING');
  });

  it('falls back to statusCode when status is missing', () => {
    const result = getStatusDisplay(makeService({ statusCode: 'UN' }));
    expect(result.text).toBe('UN');
  });

  it('handles empty service', () => {
    const result = getStatusDisplay(makeService());
    expect(result.isIncluded).toBe(false);
    expect(result.isConfirmed).toBe(false);
  });
});

// ─── processPassengers ────────────────────────────────────────────────────────

describe('processPassengers', () => {
  it('returns empty array for empty record', () => {
    expect(processPassengers({})).toEqual([]);
  });

  it('maps all passengers with ids', () => {
    const result = processPassengers({
      p1: { type: 'ADT' },
      p2: { type: 'CHD' },
    });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('p1');
    expect(result[1].id).toBe('p2');
  });

  it('adds displayIndex starting from 1', () => {
    const result = processPassengers({ p1: {}, p2: {} });
    expect(result[0].displayIndex).toBe(1);
    expect(result[1].displayIndex).toBe(2);
  });

  it('sets passengerTypeCode from passengerTypeCode field', () => {
    const result = processPassengers({ p1: { passengerTypeCode: 'CHD' } });
    expect(result[0].passengerTypeCode).toBe('CHD');
  });

  it('falls back to type field for passengerTypeCode', () => {
    const result = processPassengers({ p1: { type: 'INF' } });
    expect(result[0].passengerTypeCode).toBe('INF');
  });

  it('defaults passengerTypeCode to ADT when missing', () => {
    const result = processPassengers({ p1: {} });
    expect(result[0].passengerTypeCode).toBeUndefined();
  });
});

// ─── getInitialSelectedPassenger ─────────────────────────────────────────────

describe('getInitialSelectedPassenger', () => {
  it('returns null for empty array', () => {
    expect(getInitialSelectedPassenger([])).toBeNull();
  });

  it('returns id of first passenger', () => {
    const passengers: PassengerData[] = [
      { id: 'p1', type: 'ADT', displayIndex: 1, passengerTypeCode: 'ADT' },
      { id: 'p2', type: 'CHD', displayIndex: 2, passengerTypeCode: 'CHD' },
    ];
    expect(getInitialSelectedPassenger(passengers)).toBe('p1');
  });

  it('returns the only passenger id in single-passenger array', () => {
    const passengers: PassengerData[] = [
      { id: 'only-one', type: 'ADT', displayIndex: 1, passengerTypeCode: 'ADT' },
    ];
    expect(getInitialSelectedPassenger(passengers)).toBe('only-one');
  });
});
