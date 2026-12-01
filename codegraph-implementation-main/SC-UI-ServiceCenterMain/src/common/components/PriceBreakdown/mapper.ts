import { formatCurrency } from '@/common/lib/currency-formatting';
import { PassengerPriceBreakdown, Taxes, TotalPriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown.model';
import { capitalize } from '@/modules/prime-booking/components/cart/utils/capitalize-utils';
import {
  FarePerPassenger,
  FarePerPassengerPrice,
  FarePerPassengerTax,
  FarePerPassengerFee,
  FarePerPassengerSeat,
  FarePerPassengerService,
  OrderRetrieveResponse,
  OrderRetrieveDataList,
} from './types';
import { RetrieveOrderResponse } from '@/shared/services/order-retrieve/api.models';

function mapPriceToPriceBreakdown(
  price: FarePerPassengerPrice | null | undefined,
  currencyCode: string | undefined,
  locale?: string,
  taxDataList?: Record<string, string>
): {
  base: string;
  total: string;
  totalTaxes: string;
  taxes: Taxes[];
} {
  const totalPrices = price?.totalPrices?.[0];
  const currency = currencyCode ?? '';

  const base = totalPrices?.base != null
    ? formatCurrency(totalPrices.base, currency, undefined, locale)
    : '0';
  const total = totalPrices?.total != null
    ? formatCurrency(totalPrices.total, currency, undefined, locale)
    : '0';

  const totalTaxes = formatCurrency(totalPrices?.totalTaxes ?? 0, currency);

  const taxes: Taxes[] = (totalPrices?.taxes ?? [])
    .filter(Boolean)
    .map((tax: FarePerPassengerTax) => ({
      name: taxDataList && tax.code && taxDataList[tax.code]
        ? capitalize(taxDataList[tax.code])
        : tax.code || 'TAX',
      amount: tax.value != null
        ? formatCurrency(tax.value, currency, undefined, locale)
        : '0',
    }));

  return { base, total, totalTaxes, taxes };
}

function getFlightRoute(flightId: string, dataList?: OrderRetrieveDataList): string {
  const flightInfo = dataList?.flights?.[flightId];
  if (flightInfo) {
    return `${flightInfo.departure.locationCode}-${flightInfo.arrival.locationCode}`;
  }
  return flightId;
}

export function mapOrderRetrieveFarePerPassengerToPriceBreakdown(
  orderResponse: OrderRetrieveResponse | null | undefined,
  locale?: string,
  fareSummary?: any
): PassengerPriceBreakdown[] {
  if (!orderResponse?.farePerPassenger) return [];

  const { farePerPassenger, passengers, dataList } = orderResponse;
  const taxData = dataList?.tax;
  const currencyCode = fareSummary?.currencyCode || '';

  const PASSENGER_TYPE_PRIORITY: Record<string, number> = {
    ADT: 0,
    C15: 1,
    CHD: 2,
    INS: 3,
    INF: 4,
  };

  const typeCountMap: Record<string, number> = {};

  const sortedFarePerPassenger = [...farePerPassenger].sort((a, b) => {
    const typeA = (a.passengerType ?? '').toUpperCase();
    const typeB = (b.passengerType ?? '').toUpperCase();
    const priorityA = PASSENGER_TYPE_PRIORITY[typeA] ?? 99;
    const priorityB = PASSENGER_TYPE_PRIORITY[typeB] ?? 99;
    if (priorityA !== priorityB) return priorityA - priorityB;
    return typeA.localeCompare(typeB);
  });

  return sortedFarePerPassenger.map((fare: FarePerPassenger) => {
    const passengerDetail = passengers?.find(p => p.id === fare.id);

    const name = passengerDetail
      ? [passengerDetail.identityDetails?.firstName, passengerDetail.identityDetails?.lastName]
          .filter(Boolean).join(' ')
      : fare.id;

    const rawType = fare.passengerType || passengerDetail?.passengerTypeCode || '';
    typeCountMap[rawType] = (typeCountMap[rawType] ?? 0) + 1;
    const passengerType = rawType ? `${rawType} ${typeCountMap[rawType]}` : '';

    const flights = {
      pricebreakdown: mapPriceToPriceBreakdown(fare.air?.price, currencyCode, locale, taxData),
    };

    const passengerSeats = (fare.seats ?? []).filter(
      (seat: FarePerPassengerSeat) => seat.seatSelections?.some(s => s.travelerId === fare.id)
    );

    const seats = passengerSeats.length > 0 ? {
      count: passengerSeats.length,
      total: formatCurrency(
        passengerSeats.reduce((sum, seat) => sum + (seat?.price?.totalPrices?.[0]?.total ?? 0), 0),
        currencyCode, undefined, locale
      )
    } : undefined;

    const services = (fare.services ?? [])
      .filter(Boolean)
      .map((service: FarePerPassengerService) => ({
        flight: service.flightIds?.[0] ? getFlightRoute(service.flightIds[0], dataList) : '',
        name: capitalize(service.name),
        quantity: service.quantity || 1,
        pricebreakdown: mapPriceToPriceBreakdown(service.price, currencyCode, locale, taxData),
      }));

    return { name, passengerType, flights, seats, services };
  });
}

export function mapOrderRetrieveToTotalPriceBreakdown(response: RetrieveOrderResponse): TotalPriceBreakdown {
  if (!response || !response?.price || !response.price?.totalPrices?.[0]) {
    return {
      flightsBaseFare: '0',
      flightsTax: undefined,
      flightsFees: undefined,
      flightsSurcharge: undefined,
      travelExtras: undefined,
      grandTotal: '0',
    };
  }
  const airPrice = response.price.totalPrices[0];
  const currencyCode = airPrice?.total?.currencyCode ?? '';
  
  // Calculate total fees from unitPrices (fees are not in totalPrices)
  const totalFees = calculateTotalFeesFromUnitPrices(response.price.unitPrices);
  
  let travelExtras = 0;
  if (response.seats) {
    travelExtras = response.seats.reduce((sum, seat) => sum + (seat?.price?.totalPrices?.[0]?.totalAmount ?? 0), 0);
  }
  if (response.services) {
    travelExtras += response.services.reduce((sum, service) => sum + (service?.price?.totalPrices?.[0]?.totalAmount ?? 0), 0);
  }
  const grandTotal = (airPrice?.total?.value ?? 0) + travelExtras;
  return {
    flightsBaseFare: formatCurrency(airPrice?.base?.value ?? 0, currencyCode),
    flightsTax: formatCurrency(airPrice?.totalTaxes?.value ?? 0, currencyCode),
    flightsFees: totalFees > 0 ? formatCurrency(totalFees, currencyCode) : undefined,
    flightsSurcharge: airPrice?.totalSurcharges ? formatCurrency(airPrice?.totalSurcharges?.value ?? 0, currencyCode) : undefined,
    travelExtras: travelExtras > 0 ? formatCurrency(travelExtras, currencyCode) : undefined,
    grandTotal: formatCurrency(grandTotal, currencyCode)
  };
}

/**
 * Calculates total fees from unit prices
 * Fees are stored in unitPrices[].prices[].totalFees, not in totalPrices
 */
function calculateTotalFeesFromUnitPrices(unitPrices: any[] | undefined): number {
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
 