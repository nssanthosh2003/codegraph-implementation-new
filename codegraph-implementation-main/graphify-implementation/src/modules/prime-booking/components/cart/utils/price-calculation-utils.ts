import { Connection } from "@/common/models/flights.models";
import { AddedSeat } from "../../ancillaries/components/AncillarySeats/types/seatMapping.types";
import { CartBundleData, Service, ServicesMap } from '../../ancillaries/models/service-catalogue.model';

export function calculateTotalPrice(bounds: Connection[]): number {
  if (!bounds?.length) return 0;
  return bounds.reduce((total, bound) => total + bound.farecard.totalPrice, 0);
}

export function calculateSeatsTotal(addedSeats: AddedSeat[]): number {
  // Safety check: return 0 if addedSeats is null/undefined or empty
  if (!addedSeats || !Array.isArray(addedSeats) || addedSeats.length === 0) {
    return 0;
  }
  
  return addedSeats.reduce((total, addedSeat) => {
    const seatTotal = addedSeat.seat.reduce((seatSum, seat) => {
      return seatSum + (Number(seat.price) || 0);
    }, 0);
    return total + seatTotal;
  }, 0);
};

export function calculateServicesTotalDep (services: Service[]): number {
  // Safety check: return 0 if services is null/undefined or empty
  if (!services || !Array.isArray(services) || services.length === 0) {
    return 0;
  }
  
  return services.reduce((total, service) =>total + (Number(service.price)*Number(service.quantity) || 0), 0)
}

export function calculateServicesTotal(services: ServicesMap): number {
  // Safety check: return 0 if services is null/undefined
  if (!services || typeof services !== 'object') {
    return 0;
  }
  
  let total = 0;
  if(!services) return 0;
  Object.values(services).forEach(boundLevelInfos => {
    boundLevelInfos.forEach(boundInfo => {
      boundInfo.services.forEach(service => {
        total += Number(service.price.totalAmount) * Number(service.quantity) || 0;
      });

      boundInfo.segments.forEach(segment => {
        segment.services.forEach(service => {
          total += Number(service.price.totalAmount) * Number(service.quantity) || 0;
        });
      });
    });
  });

  return total;
}

export function calculateBundlesTotal(bundles: CartBundleData): number {
  if (!bundles || typeof bundles !== 'object') {
    return 0;
  }

  return Object.values(bundles)
    .reduce((total, bundleOption) => {
      const bundleTotal = bundleOption.reduce(
        (sum, bundle) => sum + (Number(bundle.price?.totalAmount) || 0),
        0,
      );

      return total + bundleTotal;
    }, 0);
}

export function getTotalCurrency(bounds: Connection[]): string {
  if (!bounds?.length) return 'EUR';
  for (const bound of bounds) {
    const curCode = bound.farecard.curCode;
    if (curCode) return curCode;
  }
  return 'EUR';
}

/**
 * Generate a formatted price change message based on price difference
 * @param priceDifference - The price difference (positive for increase, negative for decrease)
 * @param currency - Currency code (default: 'EUR')
 * @returns Formatted message like "The fare has increased/decreased by <price> due to updated airline pricing."
 */
export function getPriceChangeMessage(
  priceDifference: number | undefined,
  currency: string = 'EUR'
): string | null {
  if (!priceDifference || priceDifference === 0) {
    return null;
  }

  const absolutePrice = Math.abs(priceDifference);
  const formattedPrice = `${currency} ${absolutePrice.toFixed(2)}`;
  const changeType = priceDifference > 0 ? 'increased' : 'decreased';

  return `The fare has ${changeType} by ${formattedPrice} due to updated airline pricing.`;
}
