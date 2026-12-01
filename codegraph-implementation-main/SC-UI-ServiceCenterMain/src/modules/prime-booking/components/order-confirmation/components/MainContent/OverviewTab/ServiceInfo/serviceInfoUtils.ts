/**
 * Utility functions for ServiceInfo component
 * Contains formatting, display logic, and helper functions
 */

export interface PassengerData {
  id: string;
  type: string;
  title?: string;
  firstName?: string;
  lastName?: string;
  displayIndex: number;
  passengerTypeCode: string;
  [key: string]: any;
}

export interface ServiceData {
  categoryType?: string;
  serviceName?: string;
  name?: string;
  count?: number;
  status?: string;
  price?: number;
  currencyCode?: string;
  flightIds?: string[];
  travelerId?: string;
  paymentStatus?: string | null;
  [key: string]: any;
}

export interface SeatData {
  passengerId: string;
  seatNumber: string;
  [key: string]: any;
}

export function formatPassengerName(passenger: PassengerData): string {
  const title = passenger.title || '';
  const firstName = passenger.firstName || '';
  const lastName = passenger.lastName || '';

  const toTitleCase = (text: string) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  const formattedTitle = title ? toTitleCase(title.replace(/\.$/, '')) + '.' : '';
  return `${formattedTitle} ${toTitleCase(firstName)} ${toTitleCase(lastName)}`.trim();
}

export function truncatePassengerId(id: string): string {
  if (!id || id.length <= 6) return id;
  return `${id.slice(0, 3)}...${id.slice(-2)}`;
}

export function getPassengerTypeBadge(passenger: PassengerData): string {
  const typeCode = passenger.passengerTypeCode || 'ADT';
  const displayIndex = passenger.displayIndex || 1;
  return `${typeCode} ${displayIndex}`;
}

export function getStatusDisplay(service: ServiceData): { text: string; isIncluded: boolean; isConfirmed: boolean; isPending: boolean; isPaid: boolean } {
  // Check payment status first (null also means pending — not yet paid)
  if (service.paymentStatus !== undefined) {
    if (service.paymentStatus === null || service.paymentStatus.toLowerCase() === 'pending') {
      return { text: 'Pending', isIncluded: false, isConfirmed: false, isPending: true, isPaid: false };
    }
    if (service.paymentStatus.toLowerCase() === 'paid') {
      return { text: 'Paid', isIncluded: false, isConfirmed: false, isPending: false, isPaid: true };
    }
  }
  
  // Existing logic for non-payment status cases
  if (service.price === 0 || service.status?.toLowerCase() === 'included') {
    return { text: 'Included in Fare', isIncluded: true, isConfirmed: true, isPending: false, isPaid: false };
  }
  
  const statusCode = service.statusCode as string;
  const statusText = (service.status || '').toLowerCase();
  const isConfirmed =
    statusCode === 'KK' ||
    statusCode === 'HK' ||
    statusText === 'confirmed' ||
    statusText === 'holding confirmed';
  return { text: service.status || service.statusCode, isIncluded: false, isConfirmed, isPending: false, isPaid: false };
}

export function processPassengers(
  passengersRecord: Record<string, any>,
  apiPassengers: any[] = [],
): PassengerData[] {
  const entries = apiPassengers.length > 0
    ? apiPassengers.map((passenger) => {
        const id = passenger.id;
        const mappedPassenger = passengersRecord[id] || {};
        const identityDetails = passenger.identityDetails || passenger;

        return {
          id,
          ...mappedPassenger,
          title: identityDetails.title || mappedPassenger.title,
          firstName: identityDetails.firstName || mappedPassenger.firstName,
          lastName: identityDetails.lastName || mappedPassenger.lastName,
          passengerTypeCode: passenger.passengerTypeCode || mappedPassenger.passengerTypeCode || mappedPassenger.type,
          type: passenger.passengerTypeCode || mappedPassenger.type,
        };
      })
    : Object.entries(passengersRecord).map(([id, passengerData]) => ({
        id,
        ...passengerData,
        passengerTypeCode: passengerData.passengerTypeCode || passengerData.type,
      }));

  const typeCounts: Record<string, number> = {};
  return entries.map((entry) => {
    const typeCode = entry.passengerTypeCode;
    typeCounts[typeCode] = (typeCounts[typeCode] || 0) + 1;
    return {
      ...entry,
      displayIndex: typeCounts[typeCode]
    };
  });
}

export function getInitialSelectedPassenger(passengers: PassengerData[]): string | null {
  return passengers.length > 0 ? passengers[0].id : null;
}

/**
 * Get frequent flyer card display for a passenger
 * @param passengerId - The passenger ID (e.g., "PT1")
 * @param frequentFlyerCards - Array of frequent flyer cards from orderConfirmation
 * @returns Formatted card string (e.g., "AY992....00") or null
 */
export function getFrequentFlyerCardDisplay(
  passengerId: string,
  frequentFlyerCards?: Array<{
    travelerId: string;
    companyCode: string;
    cardNumber: string;
    [key: string]: any;
  }>
): string | null {
  if (!frequentFlyerCards || frequentFlyerCards.length === 0) {
    return null;
  }

  const card = frequentFlyerCards.find(
    (card) => card.travelerId === passengerId
  );

  if (!card || !card.companyCode || !card.cardNumber) {
    return null;
  }

  // Format: companyCode + first 3 digits + "..." + last 2 digits
  const fullNumber = card.cardNumber;
  if (fullNumber.length > 5) {
    const firstThree = fullNumber.substring(0, 3);
    const lastTwo = fullNumber.substring(fullNumber.length - 2);
    return `${card.companyCode}${firstThree}....${lastTwo}`;
  }

  // If number is too short, return as is
  return `${card.companyCode}${card.cardNumber}`;
}

/**
 * Get full frequent flyer card display for tooltip
 * @param passengerId - The passenger ID (e.g., "PT1")
 * @param frequentFlyerCards - Array of frequent flyer cards from orderConfirmation
 * @returns Full card string (e.g., "AY992003172079000") or null
 */
export function getFullFrequentFlyerCard(
  passengerId: string,
  frequentFlyerCards?: Array<{
    travelerId: string;
    companyCode: string;
    cardNumber: string;
    [key: string]: any;
  }>
): string | null {
  if (!frequentFlyerCards || frequentFlyerCards.length === 0) {
    return null;
  }

  const card = frequentFlyerCards.find(
    (card) => card.travelerId === passengerId
  );

  if (!card || !card.companyCode || !card.cardNumber) {
    return null;
  }

  return `${card.companyCode}${card.cardNumber}`;
}
