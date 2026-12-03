import { mapManageOrderSidebarData } from '@/modules/prime-booking/components/manage-order/models/mappers/sidebarMapper';
import type { ManageFareSummary, ManageOverViewTab, ManageContactInfo } from '@/modules/prime-booking/components/manage-order/models/manageOrder-model';

const mockFareSummary: ManageFareSummary = {
  total: 300,
  flightFare: 200,
  seats: 30,
  services: 20,
  fareTaxes: 30,
  servicesTaxes: 5,
  seatsTaxes: 5,
  additionalCharges: 10,
  currencyCode: 'EUR',
};

const mockOverviewTab: ManageOverViewTab = {
  connections: [
    {
      originCode: 'HEL',
      destinationCode: 'LHR',
      originName: 'Helsinki',
      destinationName: 'London',
      duration: 9000,
      flightTab: [
        {
          departureAirportCode: 'HEL',
          departureDateTime: '2026-06-15T08:00:00',
          departureTerminal: 2,
          departureLocationName: 'Helsinki',
          departureAirportName: 'Helsinki-Vantaa Airport',
          departureCountryName: 'Finland',
          departureCityCode: 'HEL',
          arrivalCode: 'LHR',
          arrivalDateTime: '2026-06-15T10:30:00',
          arrivalTerminal: 5,
          arrivalLocationCode: 'LHR',
          arrivalLocationName: 'London',
          arrivalAirportName: 'Heathrow Airport',
          arrivalCountryName: 'Great Britain',
          arrivalCityCode: 'LON',
          fareFamilyCode: 'LIGHT',
          services: [],
          passengerTab: ['PAX1'],
          flight: {
            id: 'FL001',
            airlineCode: 'AY',
            flightNumber: 101,
            aircraftType: '320',
            aircraftName: 'Airbus A320',
            operator: 'AY',
            operatorName: 'Finnair',
            duration: '2h 30m',
          },
          layoverDetails: '',
          seat: [],
        },
      ],
    },
  ],
};

const mockPrimaryContact: ManageContactInfo = {
  name: { title: 'Mr.', firstName: 'John', lastName: 'Doe' } as any,
  address: '123 Main St, Helsinki',
  mobile: '+358401234567',
  mail: 'john.doe@example.com',
};

const mockPassengers = {
  PAX1: { title: 'Mr.', firstName: 'John', lastName: 'Doe', type: 'ADT' },
};

describe('mapManageOrderSidebarData', () => {
  it('returns all required sidebar data fields', () => {
    const result = mapManageOrderSidebarData(
      mockFareSummary, mockOverviewTab, '2026-07-01T12:00:00Z', mockPrimaryContact, mockPassengers
    );
    expect(result).toHaveProperty('priceData');
    expect(result).toHaveProperty('currencyInfo');
    expect(result).toHaveProperty('flightSegments');
    expect(result).toHaveProperty('locations');
    expect(result).toHaveProperty('paymentDeadlineFormatted');
    expect(result).toHaveProperty('contactInfo');
  });

  describe('priceData', () => {
    it('maps flight fare correctly', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.priceData.FlightFare).toBe(200);
    });

    it('maps seats correctly', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.priceData.Seats).toBe(30);
    });

    it('maps services correctly', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.priceData.Services).toBe(20);
    });

    it('maps Total and ToPay from fareSummary.total', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.priceData.Total).toBe(300);
      expect(result.priceData.ToPay).toBe(300);
    });

    it('returns zeros when fareSummary is null', () => {
      const result = mapManageOrderSidebarData(null, mockOverviewTab, null, null, {});
      expect(result.priceData.FlightFare).toBe(0);
      expect(result.priceData.Total).toBe(0);
    });

    it('calculates Total from components when fareSummary.total is 0', () => {
      const fare = { ...mockFareSummary, total: 0 };
      const result = mapManageOrderSidebarData(fare, mockOverviewTab, null, null, {});
      // When total is 0 (falsy), it uses the calculated total
      const expectedTotal = 200 + 30 + 20 + 30 + 5 + 5 + 10;
      expect(result.priceData.Total).toBe(expectedTotal);
    });
  });

  describe('currencyInfo', () => {
    it('maps EUR currency with 2 decimal places', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.currencyInfo.actualCurrency).toBe('EUR');
      expect(result.currencyInfo.decimalPlaces).toBe(2);
    });

    it('maps JPY currency with 0 decimal places', () => {
      const fare = { ...mockFareSummary, currencyCode: 'JPY' };
      const result = mapManageOrderSidebarData(fare, mockOverviewTab, null, null, {});
      expect(result.currencyInfo.actualCurrency).toBe('JPY');
      expect(result.currencyInfo.decimalPlaces).toBe(0);
    });

    it('handles undefined currencyCode', () => {
      const result = mapManageOrderSidebarData(null, mockOverviewTab, null, null, {});
      expect(result.currencyInfo.actualCurrency).toBe('');
      expect(result.currencyInfo.decimalPlaces).toBe(2);
    });
  });

  describe('flightSegments', () => {
    it('maps departure and arrival info', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.flightSegments).toHaveLength(1);
      expect(result.flightSegments[0].departure.locationCode).toBe('HEL');
      expect(result.flightSegments[0].arrival.locationCode).toBe('LHR');
    });

    it('maps airBoundId from flight id', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.flightSegments[0].airBoundId).toBe('FL001');
    });

    it('returns empty array when overviewTab has no connections', () => {
      const emptyOverview: ManageOverViewTab = { connections: [] };
      const result = mapManageOrderSidebarData(mockFareSummary, emptyOverview, null, null, {});
      expect(result.flightSegments).toHaveLength(0);
    });
  });

  describe('locations', () => {
    it('maps from and to from first and last connection', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.locations.from).toBe('HEL');
      expect(result.locations.to).toBe('LHR');
    });

    it('returns empty from/to when no connections', () => {
      const emptyOverview: ManageOverViewTab = { connections: [] };
      const result = mapManageOrderSidebarData(mockFareSummary, emptyOverview, null, null, {});
      expect(result.locations.from).toBe('');
      expect(result.locations.to).toBe('');
    });
  });

  describe('paymentDeadlineFormatted', () => {
    it('formats a valid deadline', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, '2026-07-01T12:00:00Z', null, {});
      expect(result.paymentDeadlineFormatted).toBeTruthy();
    });

    it('returns empty string for null deadline', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.paymentDeadlineFormatted).toBe('');
    });
  });

  describe('contactInfo', () => {
    it('maps full name, address, email, phone', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, mockPrimaryContact, mockPassengers);
      expect(result.contactInfo.name).toContain('John');
      expect(result.contactInfo.address).toBe('123 Main St, Helsinki');
      expect(result.contactInfo.email).toBe('john.doe@example.com');
      expect(result.contactInfo.phone).toBe('+358401234567');
    });

    it('returns empty contactInfo when primaryContact is null', () => {
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, null, {});
      expect(result.contactInfo.name).toBe('');
      expect(result.contactInfo.address).toBe('');
      expect(result.contactInfo.email).toBe('');
      expect(result.contactInfo.phone).toBe('');
    });

    it('handles contact with partial name', () => {
      const contact: ManageContactInfo = {
        name: { firstName: 'Jane' } as any,
        address: '',
        mobile: '',
        mail: '',
      };
      const result = mapManageOrderSidebarData(mockFareSummary, mockOverviewTab, null, contact, {});
      expect(result.contactInfo.name).toBe('Jane');
    });
  });
});
