import type { ManageFareSummary } from '../manageOrder-model';

export function mapManageOrderFareSummary(response: any): ManageFareSummary {
  const price = response.price;
  if (!price?.totalPrices?.[0]) return createEmptyManageFareSummary();

  const totalPrice = price.totalPrices[0];
  const seatsTotal = calculateManageOrderSeatsTotal(response.seats);
  const servicesTotal = calculateManageOrderServicesTotal(response.services);

  const flightFare = parseFloat(totalPrice.base?.value || 0);
  const flightTaxes = parseFloat(totalPrice.totalTaxes?.value || 0);
  // totalFees is in unitPrices, not totalPrices - sum fees from all unit prices
  const flightFees = calculateManageOrderTotalFees(price.unitPrices);

  const calculatedTotal = flightFare + seatsTotal.amount + servicesTotal.amount +
    flightTaxes + seatsTotal.taxes + servicesTotal.taxes + flightFees;

  return {
    total: calculatedTotal,
    flightFare,
    seats: seatsTotal.amount,
    services: servicesTotal.amount,
    fareTaxes: flightTaxes,
    servicesTaxes: servicesTotal.taxes,
    seatsTaxes: seatsTotal.taxes,
    additionalCharges: flightFees,
    currencyCode: totalPrice.total?.currencyCode || totalPrice.base?.currencyCode || ''
  };
}

function createEmptyManageFareSummary(): ManageFareSummary {
  return { total: 0, flightFare: 0, seats: 0, services: 0, fareTaxes: 0, servicesTaxes: 0, seatsTaxes: 0, additionalCharges: 0, currencyCode: '' };
}

function isPaidManageOrderItem(item: any): boolean {
  const rawStatus = item?.paymentStatus;
  return typeof rawStatus === 'string' && rawStatus.trim().toLowerCase() === 'paid';
}

export function calculateManageOrderSeatsTotal(seats: any[]): { amount: number; taxes: number } {
  if (!Array.isArray(seats) || seats.length === 0) return { amount: 0, taxes: 0 };
  let totalAmount = 0;
  let totalTaxes = 0;
  seats.forEach((seatGroup: any) => {
    if (!isPaidManageOrderItem(seatGroup)) return;

    if (seatGroup.price?.totalPrices?.[0]) {
      const p = seatGroup.price.totalPrices[0];
      totalAmount += parseFloat(p.totalAmount || p.baseAmount || 0);
      totalTaxes += parseFloat(p.totalTaxes || 0);
    } else if (seatGroup.price?.unitPrices) {
      seatGroup.price.unitPrices.forEach((u: any) => {
        if (u.prices?.[0]) {
          totalAmount += parseFloat(u.prices[0].totalAmount || u.prices[0].baseAmount || 0);
          totalTaxes += parseFloat(u.prices[0].totalTaxes || 0);
        }
      });
    }
  });
  return { amount: totalAmount, taxes: totalTaxes };
}

export function calculateManageOrderServicesTotal(services: any[]): { amount: number; taxes: number } {
  if (!Array.isArray(services) || services.length === 0) return { amount: 0, taxes: 0 };
  let totalAmount = 0;
  let totalTaxes = 0;
  services.forEach((service: any) => {
    if (!isPaidManageOrderItem(service)) return;

    const quantity = service.quantity || 1;
    if (service.price?.totalPrices?.[0]) {
      const p = service.price.totalPrices[0];
      totalAmount += parseFloat(p.totalAmount || p.baseAmount || 0) * quantity;
      totalTaxes += parseFloat(p.totalTaxes || 0) * quantity;
    } else if (service.price?.unitPrices?.[0]?.prices?.[0]) {
      const p = service.price.unitPrices[0].prices[0];
      totalAmount += parseFloat(p.totalAmount || p.baseAmount || 0) * quantity;
      totalTaxes += parseFloat(p.totalTaxes || 0) * quantity;
    }
  });
  return { amount: totalAmount, taxes: totalTaxes };
}

/**
 * Calculates total fees from unit prices
 * Fees are stored in unitPrices[].prices[].totalFees, not in totalPrices
 */
export function calculateManageOrderTotalFees(unitPrices: any[]): number {
  if (!Array.isArray(unitPrices) || unitPrices.length === 0) return 0;
  let totalFees = 0;
  unitPrices.forEach((unitPrice: any) => {
    if (unitPrice.prices && Array.isArray(unitPrice.prices)) {
      unitPrice.prices.forEach((priceItem: any) => {
        if (priceItem.totalFees?.value) {
          totalFees += parseFloat(priceItem.totalFees.value);
        }
      });
    }
  });
  return totalFees;
}
