import {
  getServicesByCategory,
  extractServicesData,
  extractSegmentSeats,
  getFareFamilyCode,
  getPassengerSeat,
  type GroupedServices,
} from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/serviceInfoProcessing';
import type { ServiceData, SeatData } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/serviceInfoUtils';

// ─── Helpers ────────────────────────────────────────────────────────────────

const makeService = (category: string, overrides: Partial<ServiceData> = {}): ServiceData => ({
  categoryType: category,
  serviceName: 'Test Service',
  count: 1,
  travelerId: 'p1',
  flightIds: ['flight-1'],
  price: 50,
  currencyCode: 'EUR',
  status: 'Confirmed',
  ...overrides,
});

const makeSeat = (passengerId: string, seatNumber: string, overrides: Partial<SeatData> = {}): SeatData => ({
  passengerId,
  seatNumber,
  ...overrides,
});

// ─── getServicesByCategory ────────────────────────────────────────────────────

describe('getServicesByCategory', () => {
  const passengerId = 'p1';
  const flightId = 'flight-1';

  it('groups baggage services correctly', () => {
    const services = [makeService('Baggage')];
    const result = getServicesByCategory(passengerId, services, flightId, [], 'EUR');
    expect(result.baggage).toHaveLength(1);
    expect(result.meals).toHaveLength(0);
    expect(result.extras).toHaveLength(0);
  });

  it('groups meal services correctly', () => {
    const services = [makeService('Meal')];
    const result = getServicesByCategory(passengerId, services, flightId, [], 'EUR');
    expect(result.meals).toHaveLength(1);
    expect(result.baggage).toHaveLength(0);
  });

  it('groups seat services correctly', () => {
    const services = [makeService('Seat')];
    const result = getServicesByCategory(passengerId, services, flightId, [], 'EUR');
    expect(result.seat).toHaveLength(1);
  });

  it('groups extras for unknown category', () => {
    const services = [makeService('Insurance')];
    const result = getServicesByCategory(passengerId, services, flightId, [], 'EUR');
    expect(result.extras).toHaveLength(1);
  });

  it('filters services by passengerId', () => {
    const services = [
      makeService('Baggage', { travelerId: 'p1' }),
      makeService('Baggage', { travelerId: 'p2' }),
    ];
    const result = getServicesByCategory('p1', services, flightId, [], 'EUR');
    expect(result.baggage).toHaveLength(1);
  });

  it('filters services by flightId', () => {
    const services = [
      makeService('Baggage', { flightIds: ['flight-1'] }),
      makeService('Baggage', { flightIds: ['flight-2'] }),
    ];
    const result = getServicesByCategory(passengerId, services, 'flight-1', [], 'EUR');
    expect(result.baggage).toHaveLength(1);
  });

  it('includes all passenger services when flightId is empty string', () => {
    const services = [
      makeService('Baggage', { flightIds: ['flight-1'] }),
      makeService('Meal', { flightIds: ['flight-2'] }),
    ];
    const result = getServicesByCategory(passengerId, services, '', [], 'EUR');
    expect(result.baggage).toHaveLength(1);
    expect(result.meals).toHaveLength(1);
  });

  it('appends segment seat to seat category when seat exists', () => {
    const services: ServiceData[] = [];
    const seats = [makeSeat('p1', '14A', { status: 'Confirmed', price: 0 })];
    const result = getServicesByCategory(passengerId, services, flightId, seats, 'EUR');
    expect(result.seat).toHaveLength(1);
    expect(result.seat[0].seatNumber).toBe('14A');
    expect(result.seat[0].currencyCode).toBe('EUR');
  });

  it('does not append seat when passenger has no seat in segment', () => {
    const services: ServiceData[] = [];
    const seats = [makeSeat('p2', '15B')]; // different passenger
    const result = getServicesByCategory(passengerId, services, flightId, seats, 'EUR');
    expect(result.seat).toHaveLength(0);
  });

  it('uses statusCode when status is undefined for seat', () => {
    const services: ServiceData[] = [];
    const seats = [{ passengerId: 'p1', seatNumber: '12C', statusCode: 'KK', price: 30 } as any];
    const result = getServicesByCategory(passengerId, services, flightId, seats, 'EUR');
    expect(result.seat[0].status).toBe('KK');
  });

  it('recognizes luggage category variant', () => {
    const services = [makeService('luggage')];
    const result = getServicesByCategory(passengerId, services, flightId, [], 'EUR');
    expect(result.baggage).toHaveLength(1);
  });

  it('recognizes food category variant', () => {
    const services = [makeService('food')];
    const result = getServicesByCategory(passengerId, services, flightId, [], 'EUR');
    expect(result.meals).toHaveLength(1);
  });

  it('returns all empty arrays when no services and no seats', () => {
    const result = getServicesByCategory(passengerId, [], flightId, [], 'EUR');
    expect(result.baggage).toHaveLength(0);
    expect(result.meals).toHaveLength(0);
    expect(result.seat).toHaveLength(0);
    expect(result.extras).toHaveLength(0);
  });
});

// ─── extractServicesData ──────────────────────────────────────────────────────

describe('extractServicesData', () => {
  it('extracts services from orderConfirmation', () => {
    const oc = { servicesTab: { services: [{ id: 's1' }, { id: 's2' }] } };
    expect(extractServicesData(oc)).toHaveLength(2);
  });

  it('returns empty array when servicesTab is absent', () => {
    expect(extractServicesData({})).toEqual([]);
  });

  it('returns empty array when services is absent', () => {
    expect(extractServicesData({ servicesTab: {} })).toEqual([]);
  });

  it('returns empty array for null input', () => {
    expect(extractServicesData(null)).toEqual([]);
  });
});

// ─── extractSegmentSeats ──────────────────────────────────────────────────────

describe('extractSegmentSeats', () => {
  it('returns seats array from segment', () => {
    const segment = { seat: [{ passengerId: 'p1', seatNumber: '12A' }] };
    expect(extractSegmentSeats(segment)).toHaveLength(1);
  });

  it('returns empty array when seat property is absent', () => {
    expect(extractSegmentSeats({})).toEqual([]);
  });

  it('returns empty array for null segment', () => {
    expect(extractSegmentSeats(null)).toEqual([]);
  });

  it('returns empty array for undefined segment', () => {
    expect(extractSegmentSeats(undefined)).toEqual([]);
  });
});

// ─── getFareFamilyCode ────────────────────────────────────────────────────────

describe('getFareFamilyCode', () => {
  it('returns fareFamilyCode from segment', () => {
    expect(getFareFamilyCode({ fareFamilyCode: 'EcoFlex' })).toBe('EcoFlex');
  });

  it('returns default when fareFamilyCode is absent', () => {
    expect(getFareFamilyCode({})).toBe('Eco Super Light');
  });

  it('returns default for null segment', () => {
    expect(getFareFamilyCode(null)).toBe('Eco Super Light');
  });

  it('returns default for undefined segment', () => {
    expect(getFareFamilyCode(undefined)).toBe('Eco Super Light');
  });
});

// ─── getPassengerSeat ─────────────────────────────────────────────────────────

describe('getPassengerSeat', () => {
  it('returns matching seat for passenger', () => {
    const seats = [makeSeat('p1', '14A'), makeSeat('p2', '15B')];
    const result = getPassengerSeat('p1', seats);
    expect(result?.seatNumber).toBe('14A');
  });

  it('returns undefined when passenger has no seat', () => {
    const seats = [makeSeat('p2', '15B')];
    expect(getPassengerSeat('p1', seats)).toBeUndefined();
  });

  it('returns undefined for empty seats array', () => {
    expect(getPassengerSeat('p1', [])).toBeUndefined();
  });

  it('returns first matching seat when multiple exist for same passenger', () => {
    const seats = [makeSeat('p1', '14A'), makeSeat('p1', '20C')];
    const result = getPassengerSeat('p1', seats);
    expect(result?.seatNumber).toBe('14A');
  });
});
