// Business logic for flight operations

import { Seat, SeatType, Passenger, CartItem } from './types';

export function calculateTotalFare(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.totalFare, 0);
}

export function calculateTaxes(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    const taxes = item.fareBreakdown
      .filter(fare => fare.code !== 'ADT' && fare.code !== 'CHD')
      .reduce((taxSum, fare) => taxSum + (fare.amount * fare.quantity), 0);
    return sum + taxes;
  }, 0);
}

export function formatCurrency(amount: number, currency: string = '€'): string {
  return `${currency} ${amount.toFixed(2)}`;
}

export function formatDuration(duration: string): string {
  return duration;
}

export function generateSeatMap(
  rows: number,
  columns: string[],
  unavailableSeats: string[] = []
): Seat[] {
  const seats: Seat[] = [];
  
  const paidSeats = ['8C', '9B', '9C', '9D', '9E', '10B', '10C', '11B', '11C', '12B', '12C'];
  const extraLegroomSeats = ['7C', '8B'];
  const bassinetSeats = ['6C', '6D', '6E'];
  const accessibleSeats = ['8E'];
  
  for (let row = 1; row <= rows; row++) {
    for (const column of columns) {
      const seatId = `${row}${column}`;
      const isUnavailable = unavailableSeats.includes(seatId);
      
      // Determine seat type based on position
      let seatType: SeatType['type'] = 'regular';
      
      if (isUnavailable) {
        seatType = 'unavailable';
      } else if (paidSeats.includes(seatId)) {
        seatType = 'paid';
      } else if (extraLegroomSeats.includes(seatId)) {
        seatType = 'extraLegroom';
      } else if (bassinetSeats.includes(seatId)) {
        seatType = 'bassinet';
      } else if (accessibleSeats.includes(seatId)) {
        seatType = 'accessible';
      }
      
      seats.push({
        row,
        column,
        type: seatType,
        available: !isUnavailable,
      });
    }
  }
  
  return seats;
}

export function getSeatTypeLabel(type: SeatType['type']): string {
  const labels: Record<SeatType['type'], string> = {
    regular: 'Regular',
    paid: 'Paid',
    extraLegroom: 'Extra Legroom',
    unavailable: 'Not Available',
    bassinet: 'Bassinet',
    accessible: 'Accessible',
  };
  
  return labels[type];
}

export function isSeatAvailable(seat: Seat): boolean {
  return seat.available && seat.type !== 'unavailable';
}

export function getPassengerFullName(passenger: Passenger): string {
  return `${passenger.title}.${passenger.firstName} ${passenger.lastName}`;
}
