// SeatPrice model for storing selected seat pricing information
export interface SeatPrice {
  passengerId: string; // Format: "EXN-1-EXN"
  flightId: string;
  seatNumber: string;
  price: number;
  currencyCode: string;
}

// Collection of selected seat prices
export interface SeatPriceCollection {
  [passengerId: string]: SeatPrice;
}

// Function to create a new SeatPrice entry
export function createSeatPrice(
  passengerId: string,
  flightId: string,
  seatNumber: string,
  price: number,
  currencyCode: string
): SeatPrice {
  const seatPrice: SeatPrice = {
    passengerId,
    flightId,
    seatNumber,
    price,
    currencyCode
  };

  // Console output as requested
  console.log('=====SeatPriceModel=====');
  console.log('SelectedSeatNumber:', seatPrice.seatNumber);
  console.log('Price:', seatPrice.price);
  console.log('PassengerId:', seatPrice.passengerId);
  console.log('=====End=====');

  return seatPrice;
}

// Function to extract price from API response seat data
export function extractSeatPrice(seatData: any): { price: number; currencyCode: string } {
  // Extract from travelers array in the seat data
  if (seatData?.travelers && Array.isArray(seatData.travelers) && seatData.travelers.length > 0) {
    const traveler = seatData.travelers[0];
    if (traveler?.prices && Array.isArray(traveler.prices) && traveler.prices.length > 0) {
      const priceData = traveler.prices[0];
      return {
        price: priceData.total || priceData.amount || 0,
        currencyCode: priceData.currencyCode || 'USD'
      };
    }
  }

  // Fallback: look for direct price structure
  if (seatData?.prices && Array.isArray(seatData.prices) && seatData.prices.length > 0) {
    const priceData = seatData.prices[0];
    return {
      price: priceData.total || priceData.amount || 0,
      currencyCode: priceData.currencyCode || 'USD'
    };
  }

  // If no price found, return zero
  return { price: 0, currencyCode: 'USD' };
}
