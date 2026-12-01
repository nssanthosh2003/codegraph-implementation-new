import type {
  ManageSidebarData,
  ManageSidebarPriceData,
  ManageSidebarCurrencyInfo,
  ManageSidebarFlightSegment,
  ManageSidebarLocations,
  ManageSidebarContactInfo,
  ManageFareSummary,
  ManageOverViewTab,
  ManageContactInfo
} from '../manageOrder-model';
import { formatManageOrderPaymentDeadline } from '../resolvers/formatResolver';

export function mapManageOrderSidebarData(
  fareSummary: ManageFareSummary | null,
  overviewTab: ManageOverViewTab,
  paymentDeadline: string | null | undefined,
  primaryContact: ManageContactInfo | null,
  passengers: Record<string, any>
): ManageSidebarData {
  return {
    priceData: mapManageOrderSidebarPriceData(fareSummary),
    currencyInfo: mapManageOrderSidebarCurrencyInfo(fareSummary?.currencyCode),
    flightSegments: mapManageOrderSidebarFlightSegments(overviewTab),
    locations: mapManageOrderSidebarLocations(overviewTab),
    paymentDeadlineFormatted: formatManageOrderPaymentDeadline(paymentDeadline),
    contactInfo: mapManageOrderSidebarContactInfo(primaryContact, passengers)
  };
}

function mapManageOrderSidebarPriceData(fareSummary: ManageFareSummary | null): ManageSidebarPriceData {
  if (!fareSummary) {
    return { FlightFare: 0, Seats: 0, Services: 0, Total: 0, ToPay: 0, FareTaxesAndSurcharges: 0, ServicesTaxesAndSurcharges: 0, SeatsTaxesAndSurcharges: 0, FeesAndAdditionalCharges: 0 };
  }

  const calculatedTotal =
    (fareSummary.flightFare || 0) +
    (fareSummary.seats || 0) +
    (fareSummary.services || 0) +
    (fareSummary.fareTaxes || 0) +
    (fareSummary.servicesTaxes || 0) +
    (fareSummary.seatsTaxes || 0) +
    (fareSummary.additionalCharges || 0);

  return {
    FlightFare: fareSummary.flightFare || 0,
    Seats: fareSummary.seats || 0,
    Services: fareSummary.services || 0,
    Total: fareSummary.total || calculatedTotal,
    ToPay: fareSummary.total || calculatedTotal,
    FareTaxesAndSurcharges: fareSummary.fareTaxes || 0,
    ServicesTaxesAndSurcharges: fareSummary.servicesTaxes || 0,
    SeatsTaxesAndSurcharges: fareSummary.seatsTaxes || 0,
    FeesAndAdditionalCharges: fareSummary.additionalCharges || 0
  };
}

function mapManageOrderSidebarCurrencyInfo(currencyCode?: string): ManageSidebarCurrencyInfo {
  const currency = currencyCode || '';
  return { actualCurrency: currency, decimalPlaces: currency === 'JPY' ? 0 : 2 };
}

function mapManageOrderSidebarFlightSegments(overviewTab: ManageOverViewTab): ManageSidebarFlightSegment[] {
  if (!overviewTab.connections?.length) return [];

  return overviewTab.connections.flatMap(connection =>
    (connection.flightTab || []).map(segment => ({
      departure: { locationCode: segment.departureAirportCode || '', dateTime: segment.departureDateTime || '' },
      arrival: { locationCode: segment.arrivalCode || '', dateTime: segment.arrivalDateTime || '' },
      airBoundId: segment.flight?.id || ''
    }))
  );
}

function mapManageOrderSidebarLocations(overviewTab: ManageOverViewTab): ManageSidebarLocations {
  const connections = overviewTab.connections;
  if (!connections?.length) return { from: '', to: '' };

  const first = connections[0];
  const last = connections[connections.length - 1];
  return { from: first.originCode || '', to: last.destinationCode || '' };
}

function mapManageOrderSidebarContactInfo(
  primaryContact: ManageContactInfo | null,
  passengers: Record<string, any>
): ManageSidebarContactInfo {
  if (!primaryContact) return { name: '', address: '', email: '', phone: '' };

  const { name, address, mobile, mail } = primaryContact;
  const fullName = [name?.title, name?.firstName, name?.lastName].filter(Boolean).join(' ');

  return { name: fullName, address: address || '', email: mail || '', phone: mobile || '' };
}
