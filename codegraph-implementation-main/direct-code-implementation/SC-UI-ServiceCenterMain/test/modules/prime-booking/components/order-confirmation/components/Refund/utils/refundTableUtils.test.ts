import {
  formatAmountWithCode,
  getAmountTotal,
  getPaymentLabel,
  getRefundLabel,
  getRefundStatusLabel,
  getPassengerDisplayName,
  getPassengerTypeLabel,
  getPassengerTypeWithIndex,
  getPassengerSummary,
} from '@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundTableUtils';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const makeAmount = (baseFare: number, taxes: { value: number; currencyCode: string; code: string; category: string }[] = []) => ({
  baseFare,
  taxes,
});

const makeService = (overrides: any = {}) => ({
  serviceType: 'E-TICKET',
  serviceTypeId: 'DOC-001',
  currencycode: 'EUR',
  totalAmount: makeAmount(100),
  usedAmount: makeAmount(0),
  penalityAmount: makeAmount(0),
  refundedAmount: makeAmount(100),
  payment: { paymentType: 'Credit Card', cardNumber: '4111111111111234' },
  status: 'Refundable',
  ...overrides,
});

const makePassengerEntry = (overrides: any = {}) => ({
  passengerId: 'PT1',
  firstName: 'John',
  lastName: 'Doe',
  passengerType: 'ADT',
  services: [makeService()],
  ...overrides,
});

// ─── formatAmountWithCode ─────────────────────────────────────────────────────

describe('formatAmountWithCode', () => {
  it('formats positive number with currency code', () => {
    expect(formatAmountWithCode(1234.5, 'EUR')).toBe('EUR 1,234.50');
  });

  it('formats zero value', () => {
    expect(formatAmountWithCode(0, 'USD')).toBe('USD 0.00');
  });

  it('formats large number with thousand separators', () => {
    expect(formatAmountWithCode(10000, 'GBP')).toBe('GBP 10,000.00');
  });

  it('handles null/undefined value defaulting to 0', () => {
    expect(formatAmountWithCode(null as any, 'EUR')).toBe('EUR 0.00');
    expect(formatAmountWithCode(undefined as any, 'EUR')).toBe('EUR 0.00');
  });

  it('formats negative values', () => {
    const result = formatAmountWithCode(-100, 'EUR');
    expect(result).toContain('-');
    expect(result).toContain('100.00');
  });

  it('includes exactly 2 decimal places', () => {
    expect(formatAmountWithCode(50, 'EUR')).toBe('EUR 50.00');
  });
});

// ─── getAmountTotal ───────────────────────────────────────────────────────────

describe('getAmountTotal', () => {
  it('returns 0 for undefined amount', () => {
    expect(getAmountTotal(undefined)).toBe(0);
  });

  it('returns baseFare when no taxes', () => {
    expect(getAmountTotal(makeAmount(200))).toBe(200);
  });

  it('sums baseFare and all taxes', () => {
    const amount = makeAmount(100, [
      { value: 20, currencyCode: 'EUR', code: 'TAX1', category: 'VAT' },
      { value: 15, currencyCode: 'EUR', code: 'TAX2', category: 'FUEL' },
    ]);
    expect(getAmountTotal(amount)).toBe(135);
  });

  it('handles empty taxes array', () => {
    expect(getAmountTotal(makeAmount(150, []))).toBe(150);
  });

  it('handles zero baseFare with taxes', () => {
    const amount = makeAmount(0, [{ value: 10, currencyCode: 'EUR', code: 'TX', category: 'TAX' }]);
    expect(getAmountTotal(amount)).toBe(10);
  });
});

// ─── getPaymentLabel ──────────────────────────────────────────────────────────

describe('getPaymentLabel', () => {
  it('returns "Paid with Card XXXX" for card payment', () => {
    expect(getPaymentLabel('Credit Card', '4111111111111234')).toBe('Paid with Card 1234');
  });

  it('returns "Paid with Card XXXX" for debit card', () => {
    expect(getPaymentLabel('Debit Card', '5500000000001111')).toBe('Paid with Card 1111');
  });

  it('returns "Paid with [type]" for non-card payment', () => {
    expect(getPaymentLabel('Bank Transfer', '')).toBe('Paid with Bank Transfer');
  });

  it('returns "Paid with [type]" when card type without card number', () => {
    expect(getPaymentLabel('Credit Card', '')).toBe('Paid with Credit Card');
  });

  it('returns empty string for empty paymentType', () => {
    expect(getPaymentLabel('', '1234')).toBe('');
    expect(getPaymentLabel(null as any, '')).toBe('');
  });

  it('uses last 4 digits of card number', () => {
    const result = getPaymentLabel('card payment', '9876543210');
    expect(result).toBe('Paid with Card 3210');
  });
});

// ─── getRefundLabel ───────────────────────────────────────────────────────────

describe('getRefundLabel', () => {
  it('returns "Refund to Card XXXX" for card payment', () => {
    expect(getRefundLabel('Credit Card', '4111111111111234')).toBe('Refund to Card 1234');
  });

  it('returns "Refund to [type]" for non-card payment', () => {
    expect(getRefundLabel('Cash', '')).toBe('Refund to Cash');
  });

  it('returns empty string for empty paymentType', () => {
    expect(getRefundLabel('', '1234')).toBe('');
  });

  it('handles card type without card number', () => {
    expect(getRefundLabel('Debit Card', '')).toBe('Refund to Debit Card');
  });

  it('uses last 4 digits for card refund', () => {
    expect(getRefundLabel('card', '9999888877776666')).toBe('Refund to Card 6666');
  });
});

// ─── getRefundStatusLabel ─────────────────────────────────────────────────────

describe('getRefundStatusLabel', () => {
  it('returns "Refundable" for refundable status (case-insensitive)', () => {
    expect(getRefundStatusLabel('refundable')).toBe('Refundable');
    expect(getRefundStatusLabel('REFUNDABLE')).toBe('Refundable');
    expect(getRefundStatusLabel('Refundable')).toBe('Refundable');
  });

  it('returns "Refunded" for refunded status (case-insensitive)', () => {
    expect(getRefundStatusLabel('refunded')).toBe('Refunded');
    expect(getRefundStatusLabel('REFUNDED')).toBe('Refunded');
  });

  it('returns "Non-Refundable" for any other status', () => {
    expect(getRefundStatusLabel('non-refundable')).toBe('Non-Refundable');
    expect(getRefundStatusLabel('PENDING')).toBe('Non-Refundable');
    expect(getRefundStatusLabel('')).toBe('Non-Refundable');
  });

  it('returns "Non-Refundable" for undefined status', () => {
    expect(getRefundStatusLabel(undefined)).toBe('Non-Refundable');
  });
});

// ─── getPassengerDisplayName ──────────────────────────────────────────────────

describe('getPassengerDisplayName', () => {
  it('combines first and last name', () => {
    expect(getPassengerDisplayName('John', 'Doe')).toBe('John Doe');
  });

  it('trims whitespace from result', () => {
    expect(getPassengerDisplayName('', 'Doe').trim()).toBe('Doe');
    expect(getPassengerDisplayName('John', '').trim()).toBe('John');
  });

  it('handles empty strings', () => {
    const result = getPassengerDisplayName('', '');
    expect(result.trim()).toBe('');
  });

  it('returns full name as-is without transformation', () => {
    expect(getPassengerDisplayName('ALICE', 'SMITH')).toBe('ALICE SMITH');
  });
});

// ─── getPassengerTypeLabel ────────────────────────────────────────────────────

describe('getPassengerTypeLabel', () => {
  it('returns trimmed passenger type', () => {
    expect(getPassengerTypeLabel('ADT')).toBe('ADT');
    expect(getPassengerTypeLabel('  CHD  ')).toBe('CHD');
  });

  it('handles empty string', () => {
    expect(getPassengerTypeLabel('')).toBe('');
  });
});

// ─── getPassengerTypeWithIndex ────────────────────────────────────────────────

describe('getPassengerTypeWithIndex', () => {
  const makePassengerRecord = (id: string, type: string) => ({
    passengerId: id,
    passengerType: type,
    firstName: 'Test',
    lastName: 'User',
    services: [],
  });

  it('returns "ADT 1" for the first adult', () => {
    const allPassengers = [
      makePassengerRecord('PT1', 'ADT'),
      makePassengerRecord('PT2', 'ADT'),
    ];
    expect(getPassengerTypeWithIndex(allPassengers[0], allPassengers)).toBe('ADT 1');
  });

  it('returns "ADT 2" for the second adult', () => {
    const allPassengers = [
      makePassengerRecord('PT1', 'ADT'),
      makePassengerRecord('PT2', 'ADT'),
    ];
    expect(getPassengerTypeWithIndex(allPassengers[1], allPassengers)).toBe('ADT 2');
  });

  it('resets index for a different passenger type', () => {
    const allPassengers = [
      makePassengerRecord('PT1', 'ADT'),
      makePassengerRecord('PT2', 'CHD'),
    ];
    expect(getPassengerTypeWithIndex(allPassengers[1], allPassengers)).toBe('CHD 1');
  });

  it('handles single passenger list', () => {
    const allPassengers = [makePassengerRecord('PT1', 'ADT')];
    expect(getPassengerTypeWithIndex(allPassengers[0], allPassengers)).toBe('ADT 1');
  });

  it('trims passengerType when comparing', () => {
    const allPassengers = [
      { ...makePassengerRecord('PT1', ' ADT ') },
      { ...makePassengerRecord('PT2', ' ADT ') },
    ];
    const result = getPassengerTypeWithIndex(allPassengers[1], allPassengers);
    expect(result).toContain('ADT');
  });
});

// ─── getPassengerSummary ──────────────────────────────────────────────────────

describe('getPassengerSummary', () => {
  it('sums paidAmount across services', () => {
    const entry = makePassengerEntry({
      services: [
        makeService({ totalAmount: makeAmount(100), penalityAmount: makeAmount(0), refundedAmount: makeAmount(100), status: 'Refundable' }),
        makeService({ totalAmount: makeAmount(200), penalityAmount: makeAmount(0), refundedAmount: makeAmount(200), status: 'Refundable' }),
      ],
    });
    const result = getPassengerSummary(entry);
    expect(result.paidAmount).toBe(300);
  });

  it('sums cancellation fee across services', () => {
    const entry = makePassengerEntry({
      services: [
        makeService({ penalityAmount: makeAmount(30), totalAmount: makeAmount(100), refundedAmount: makeAmount(70), status: 'Refundable' }),
      ],
    });
    const result = getPassengerSummary(entry);
    expect(result.cancellationFee).toBe(30);
  });

  it('sums refundedAmount across services', () => {
    const entry = makePassengerEntry({
      services: [
        makeService({ refundedAmount: makeAmount(80), totalAmount: makeAmount(100), penalityAmount: makeAmount(0), status: 'Refundable' }),
      ],
    });
    const result = getPassengerSummary(entry);
    expect(result.refundedAmount).toBe(80);
  });

  it('returns single status when all services have same status', () => {
    const entry = makePassengerEntry({
      services: [
        makeService({ status: 'Non-Refundable', totalAmount: makeAmount(100), penalityAmount: makeAmount(0), refundedAmount: makeAmount(0) }),
        makeService({ status: 'Non-Refundable', totalAmount: makeAmount(50), penalityAmount: makeAmount(0), refundedAmount: makeAmount(0) }),
      ],
    });
    const result = getPassengerSummary(entry);
    expect(result.status).toBe('Non-Refundable');
  });

  it('returns "Refundable" when services have mixed statuses', () => {
    const entry = makePassengerEntry({
      services: [
        makeService({ status: 'Refundable', totalAmount: makeAmount(100), penalityAmount: makeAmount(0), refundedAmount: makeAmount(100) }),
        makeService({ status: 'Non-Refundable', totalAmount: makeAmount(50), penalityAmount: makeAmount(0), refundedAmount: makeAmount(0) }),
      ],
    });
    const result = getPassengerSummary(entry);
    expect(result.status).toBe('Refundable');
  });

  it('extracts currencyCode from first service', () => {
    const entry = makePassengerEntry({
      services: [makeService({ currencycode: 'GBP' })],
    });
    expect(getPassengerSummary(entry).currencyCode).toBe('GBP');
  });

  it('handles empty services array', () => {
    const entry = makePassengerEntry({ services: [] });
    const result = getPassengerSummary(entry);
    expect(result.paidAmount).toBe(0);
    expect(result.cancellationFee).toBe(0);
    expect(result.refundedAmount).toBe(0);
  });
});
