/**
 * Data processing functions for ServiceInfo component
 * Contains service grouping, categorization, and business logic
 */

import type { ServiceData, SeatData } from './serviceInfoUtils';

export interface GroupedServices {
  baggage: ServiceData[];
  meals: ServiceData[];
  seat: ServiceData[];
  extras: ServiceData[];
}

export function getServicesByCategory(
  passengerId: string,
  allServices: ServiceData[],
  flightId: string,
  segmentSeats: SeatData[],
  currencyCode: string
): GroupedServices {
  const passengerServices = allServices.filter((service: ServiceData) =>
    service.travelerId === passengerId &&
    (flightId ? service.flightIds?.includes(flightId) : true)
  );

  const grouped: GroupedServices = {
    baggage: [],
    meals: [],
    seat: [],
    extras: []
  };

  passengerServices.forEach((service: ServiceData) => {
    const category = service.categoryType?.toLowerCase() || '';

    if (category.includes('baggage') || category.includes('bag') || category.includes('luggage')) {
      grouped.baggage.push(service);
    } else if (category.includes('meal') || category.includes('food')) {
      grouped.meals.push(service);
    } else if (category.includes('seat')) {
      grouped.seat.push(service);
    } else {
      grouped.extras.push(service);
    }
  });

  const passengerSeat = segmentSeats.find((seat: SeatData) => seat.passengerId === passengerId);
  if (passengerSeat) {
    grouped.seat.push({
      categoryType: 'Seat',
      serviceName: `Seat (${passengerSeat.seatNumber}`,
      count: 1,
      status: passengerSeat.status || passengerSeat.statusCode ,
      price: passengerSeat.price,
      currencyCode,
      seatNumber: passengerSeat.seatNumber
    });
  }

  return grouped;
}

export function extractServicesData(orderConfirmation: any): ServiceData[] {
  return orderConfirmation?.servicesTab?.services || [];
}

export function extractSegmentSeats(segment: any): SeatData[] {
  return segment?.seat || [];
}

export function getFareFamilyDisplay(segment: {fareFamilyCode?: string; bookingClass?: string} | undefined): string {
  const fareFamilyCode = segment?.fareFamilyCode;
  const bookingClass = segment?.bookingClass?.trim()
  return bookingClass? `${fareFamilyCode} ${bookingClass}`:fareFamilyCode;
}

export function getPassengerSeat(passengerId: string, segmentSeats: SeatData[]): SeatData | undefined {
  return segmentSeats.find((seat: SeatData) => seat.passengerId === passengerId);
}
