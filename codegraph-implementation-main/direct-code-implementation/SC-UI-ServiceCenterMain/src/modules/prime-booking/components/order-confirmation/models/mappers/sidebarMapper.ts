/**
 * Sidebar Mapper
 * 
 * Handles mapping of sidebar-specific data for the Sidebar component.
 * Transforms order data into sidebar-friendly format with proper calculations.
 */

import type {
  SidebarData,
  SidebarPriceData,
  SidebarCurrencyInfo,
  SidebarFlightSegment,
  SidebarLocations,
  SidebarContactInfo,
  FareSummary,
  OverViewTab,
  ContactInfo
} from '../orderConfirmation-model';
import { formatPaymentDeadline, formatContactName, formatContactEmail } from '../resolvers/formatResolver';
import { resolveLocationName } from '../resolvers/dataResolver';

/**
 * Maps sidebar data for the Sidebar component
 * @param fareSummary - Fare summary information
 * @param overviewTab - Flight overview data
 * @param paymentDeadline - Payment deadline information
 * @param primaryContact - Primary contact information
 * @param passengers - Passengers data
 * @returns Structured sidebar data object
 */
export function mapSidebarData(
  fareSummary: FareSummary | null,
  overviewTab: OverViewTab,
  paymentDeadline: string | null | undefined,
  primaryContact: ContactInfo | null,
  passengers: Record<string, any>
): SidebarData {
  return {
    priceData: mapSidebarPriceData(fareSummary),
    currencyInfo: mapSidebarCurrencyInfo(fareSummary?.currencyCode),
    flightSegments: mapSidebarFlightSegments(overviewTab),
    locations: mapSidebarLocations(overviewTab),
    paymentDeadlineFormatted: formatPaymentDeadline(paymentDeadline),
    contactInfo: mapSidebarContactInfo(primaryContact, passengers)
  };
}

/**
 * Maps fare summary to sidebar price data
 * @param fareSummary - Fare summary object
 * @returns Sidebar price data structure
 */
export function mapSidebarPriceData(fareSummary: FareSummary | null): SidebarPriceData {
  if (!fareSummary) {
    return createEmptySidebarPriceData();
  }

  // Calculate total including all components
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

/**
 * Creates empty sidebar price data with default values
 * @returns Empty sidebar price data structure
 */
function createEmptySidebarPriceData(): SidebarPriceData {
  return {
    FlightFare: 0,
    Seats: 0,
    Services: 0,
    Total: 0,
    ToPay: 0,
    FareTaxesAndSurcharges: 0,
    ServicesTaxesAndSurcharges: 0,
    SeatsTaxesAndSurcharges: 0,
    FeesAndAdditionalCharges: 0
  };
}

/**
 * Maps currency information for sidebar display
 * @param currencyCode - Currency code from fare summary
 * @returns Sidebar currency info structure
 */
export function mapSidebarCurrencyInfo(currencyCode?: string): SidebarCurrencyInfo {
  const currency = currencyCode || "";
  
  // Currency-specific decimal places
  const decimalPlaces = currency === 'JPY' ? 0 : 2;
  
  return {
    actualCurrency: currency,
    decimalPlaces: decimalPlaces
  };
}

/**
 * Maps flight segments for sidebar display
 * @param overviewTab - Overview tab containing connections
 * @returns Array of sidebar flight segments
 */
export function mapSidebarFlightSegments(overviewTab: OverViewTab): SidebarFlightSegment[] {
  if (!overviewTab.connections || overviewTab.connections.length === 0) {
    return [];
  }

  return overviewTab.connections.flatMap((connection) => {
    if (!connection.flightTab || connection.flightTab.length === 0) {
      return [];
    }

    // Map each segment in the connection
    return connection.flightTab.map((segment) => ({
      departure: {
        locationCode: segment.departureAirportCode || '',
        dateTime: segment.departureDateTime || ''
      },
      arrival: {
        locationCode: segment.arrivalCode || '',
        dateTime: segment.arrivalDateTime || ''
      },
      airBoundId: segment.flight?.id || ''
    }));
  });
}

/**
 * Maps location information for sidebar display
 * @param overviewTab - Overview tab containing connections
 * @returns Sidebar locations structure
 */
export function mapSidebarLocations(overviewTab: OverViewTab): SidebarLocations {
  if (!overviewTab.connections || overviewTab.connections.length === 0) {
    return { from: '', to: '' };
  }

  const firstConnection = overviewTab.connections[0];
  const lastConnection = overviewTab.connections[overviewTab.connections.length - 1];

  return {
    from: firstConnection.originName || firstConnection.originCode || '',
    to: lastConnection.destinationName || lastConnection.destinationCode || ''
  };
}

/**
 * Maps contact information for sidebar display
 * @param primaryContact - Primary contact information
 * @param passengers - Passengers data (fallback)
 * @returns Sidebar contact info structure
 */
export function mapSidebarContactInfo(
  primaryContact: ContactInfo | null,
  passengers: Record<string, any>
): SidebarContactInfo {
  // Only use primaryContact data, no fallback
  if (primaryContact) {
    const nameObj = primaryContact.name;
    const fullName = `${nameObj.title} ${nameObj.firstName} ${nameObj.lastName}`.trim();
    
    return {
      name: fullName ? formatContactName(fullName) : '',
      address: primaryContact.address || '',
      email: primaryContact.mail ? formatContactEmail(primaryContact.mail) : '',
      phone: primaryContact.mobile || '',
      phonecode: primaryContact.name?.phonecode || ''
    };
  }

  // No fallback - return empty if no primary contact
  return {
    name: '',
    address: '',
    email: '',
    phone: '',
    phonecode: ''
  };
}