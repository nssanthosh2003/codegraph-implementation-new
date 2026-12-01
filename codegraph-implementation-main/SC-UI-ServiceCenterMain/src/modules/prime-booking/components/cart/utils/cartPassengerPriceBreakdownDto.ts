import { RetrieveCartResponse, Passenger as ApiPassenger, Seat as ApiSeat, Service as ApiService, Bundle as ApiBundle, Price as ApiPrice, Prices as ApiPrices, Taxes as ApiTaxes, Fees as ApiFees, Surcharges as ApiSurcharges, TaxData, DataList, FarePerPassenger } from '@/shared/services/retrieveCart/api.models'
import { PassengerPriceBreakdown, Taxes, TotalPriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown.model'
import { capitalize } from "./capitalize-utils";
import { formatCurrency } from '@/common/lib/currency-formatting';

/**
 * Maps an ApiPrice object to a breakdown of base, total, and taxes/fees/surcharges.
 * @param price ApiPrice object or null
 * @param locale Optional locale string
 * @param taxDataList Optional tax data lookup
 * @returns Object with formatted base, total, totalTaxesFeesAndCharges, and array of taxes/fees/surcharges
 */
function mapPriceToPriceBreakdown(
  price?: ApiPrice | null,
  locale?: string,
  taxDataList?: Record<string, TaxData>
): {
  base: string;
  total: string;
  totalTaxes: string;
  taxes: Taxes[];
} {
  const prices: ApiPrices | undefined | null = price?.totalPrices?.[0] ?? null;
  const currencyCode = prices?.currencyCode ?? '';
  const base = prices?.base != null ? formatCurrency(prices.base, currencyCode) : '0';
  const total = prices?.total != null ? formatCurrency(prices.total, currencyCode) : '0';
  const totalTaxes = formatCurrency(prices?.totalTaxes ?? 0, currencyCode);

  // Taxes
  const taxes: Taxes[] = (prices?.taxes ?? [])
    .filter((tax): tax is ApiTaxes => tax != null)
    .map((tax) => ({
      name: taxDataList && tax.code && taxDataList[tax.code] ? capitalize(String(taxDataList[tax.code])) : tax.code ?? 'TAX',
      amount: tax.value != null ? formatCurrency(tax.value, currencyCode) : '0',
    }));

  return {
    base,
    total,
    totalTaxes,
    taxes,
  };
}

/**
 * Maps a RetrieveCartResponse to an array of PassengerPriceBreakdown objects.
 * @param response RetrieveCartResponse or null/undefined
 * @returns Array of PassengerPriceBreakdown
 */
export function mapRetrieveCartResponseToPassengerPriceBreakdown(
  response: RetrieveCartResponse | null | undefined,
  dataList: DataList 
): PassengerPriceBreakdown[] {
  if (!response || !response.farePerPassengers || !response.passengers) return [];

  return response.farePerPassengers.filter((p): p is FarePerPassenger => p != null).map((passenger: FarePerPassenger) => {

    const identityDetails = response?.passengers?.find(pass=>pass?.id===passenger.id)?.identityDetails
    const name = [
      identityDetails?.firstName??'',
      identityDetails?.lastName??'',
    ]
      .filter(Boolean)
      .join(' ') || '';

    const passengerType = passenger.passengerType ?? '';
    const currencyCode = passenger.air?.price?.totalPrices?.[0]?.currencyCode ?? '';
    const taxData = dataList.tax ?? undefined;

    // Flights price breakdown
    const flights = {
      pricebreakdown: mapPriceToPriceBreakdown(
        passenger.air?.price,
        currencyCode,
        taxData
      ),
    };

    const passengerBundles = (passenger.bundles ?? []).filter(
      (b): b is ApiBundle => b != null
    );

    // flight IDs covered by a bundle 
    const bundleFlightIds = new Set(passengerBundles.flatMap(b => b.flightIds ?? []));

    const passengerSeats = (passenger.seats ?? []).filter(
      seat => seat?.seatSelections?.some(s => s?.travelerId === passenger.id)
    );

    // only count seats NOT covered by a bundle 
    const standaloneSeats = passengerSeats.filter(
      seat => !bundleFlightIds.has(seat?.flightId ?? '')
    );

    const seats = standaloneSeats.length > 0 ? {
      count: standaloneSeats.length,
      total: formatCurrency(standaloneSeats.reduce((sum, seat) => sum + (seat?.price?.totalPrices?.[0]?.total ?? 0), 0), currencyCode)
    } : undefined;

   // Passenger services and bundle services
    const services = (passenger.services ?? [])
      .filter((s): s is ApiService => s != null)
      .map((service: ApiService) => ({
        flight: service.flightIds?.[0] ?? '',
        name: capitalize(service.name),
        quantity: service.quantity,
        pricebreakdown: mapPriceToPriceBreakdown(service.price, currencyCode, taxData),
      }));

    const bundleServices = passengerBundles.map((bundle: ApiBundle) => {
      const associatedName = bundle.associatedService?.[0]?.name;
      const displayName = associatedName ? `Seat + ${capitalize(associatedName)}` : `Seat + ${capitalize(bundle.name)}`;
      return {
        flight: bundle.flightIds?.[0] ?? '',
        name: displayName,
        quantity: bundle.quantity,
        pricebreakdown: mapPriceToPriceBreakdown(bundle.price, currencyCode, taxData),
      };
    });
    
    const serviceCombos = passenger?.productCombinations?.map(product=>{
      return {
        flight: product?.flightIds?.[0]??'',
        name: product?.products?.map(p=>capitalize(p?.name)).join(" + ")??'',
        quantity: 1,
        pricebreakdown: mapPriceToPriceBreakdown(product?.price, currencyCode, taxData),
      }
    })
    const allServices = [...bundleServices, ...services, ...serviceCombos??[]];

    return {
      name,
      passengerType,
      flights,
      seats,
      services: allServices,
    };
  });
}

export function mapRetrieveCartResponseToTotal(response: RetrieveCartResponse | null | undefined): TotalPriceBreakdown {
  if (!response || !response.air || !response.air.price?.totalPrices?.[0]) {
    return {
      flightsBaseFare: '0',
      flightsTax: undefined,
      flightsFees: undefined,
      flightsSurcharge: undefined,
      travelExtras: undefined,
      grandTotal: '0',
    };
  }
  const airPrice = response.air.price.totalPrices[0];
  const currencyCode = airPrice.currencyCode as string;
  let travelExtras = 0;
  if (response.seats){
    travelExtras = response.seats.reduce((sum,seat)=>sum+(seat?.price?.totalPrices?.[0]?.total ?? 0),0)
  }
  if (response.services){
    travelExtras += response.services.reduce((sum,service)=>sum+(service?.price?.totalPrices?.[0]?.total ?? 0),0)
  }
  if (response.productCombinations){
    travelExtras = response.productCombinations.reduce((sum,combo)=>sum+(combo?.price?.totalPrices?.[0]?.total ?? 0),0)
  }
  const grandTotal = (airPrice.total ?? 0) + travelExtras
  return {
    flightsBaseFare: formatCurrency(airPrice.base ?? 0, currencyCode),
    flightsTax: formatCurrency(airPrice.totalTaxes ?? 0, currencyCode),
    flightsFees: formatCurrency(airPrice.totalFees ?? 0, currencyCode),
    flightsSurcharge: airPrice.totalSurcharges ? formatCurrency(airPrice.totalSurcharges, currencyCode):undefined,
    travelExtras: travelExtras>0 ? formatCurrency(travelExtras, currencyCode) : undefined,
    grandTotal: formatCurrency(grandTotal,currencyCode)
  }
}