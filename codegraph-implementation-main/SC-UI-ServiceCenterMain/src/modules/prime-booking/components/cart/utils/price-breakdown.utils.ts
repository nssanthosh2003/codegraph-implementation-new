import type { CurrencyData, DataList, Response, RetrieveCartResponse as BaseRetrieveCartResponse } from '@/shared/services/retrieveCart/api.models';
import type { FareSummaryDetail, FareSummarySeatsAndServices, PassengerDetailSeatInfo, PassengerDetailServiceInfo, Seat, SeatWrapper, Service, ServiceWrapper } from '../models/fare-summery.models';
import { capitalize } from './capitalize-utils';

type AirConnection = {
  originLocationCode?: string
  destinationLocationCode?: string
  flights?: Array<{ id?: string }>
}

type CartPassenger = {
  id?: string
  passengerType?: string
  passengerTypeCode?: string
  identityDetails?: { title?: string; firstName?: string; lastName?: string }
}

type RetrieveCartResponse = Omit<BaseRetrieveCartResponse, 'passengers'> & {
  air?: { price?: any; connections?: AirConnection[] }
  seats?: Array<{ flightId?: string; seatSelections?: Array<{ travelerId: string; seatNumber: string }>; price?: any }>
  services?: Array<{ travelerId?: string; flightIds?: string[]; name?: string; code?: string; quantity?: number; isChargeable?: boolean; price?: any }>
  passengers?: CartPassenger[]
}

function resolveLocationName(locationCode: string, dataList: DataList): string {
  if (!locationCode || !dataList.location) return locationCode;
  const info = dataList.location[locationCode];
  if (!info) return locationCode;
  if (info.type === 'city' && info.cityName) return capitalize(info.cityName);
  if (info.type === 'airport' && info.cityCode) {
    const city = dataList.location[info.cityCode];
    if (city?.cityName) return capitalize(city.cityName);
  }
  if (info.cityName) return capitalize(info.cityName);
  if (info.CountryCode && dataList.country?.[info.CountryCode]?.name) {
    return capitalize(dataList.country[info.CountryCode].name);
  }
  return locationCode;
}

function formatPassengerName(passenger: CartPassenger): { title: string; fullname: string } {
  const rawTitle = passenger.identityDetails?.title || '';
  const capitalizedTitle = rawTitle ? rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1).toLowerCase() : '';
  const title = capitalizedTitle ? `${capitalizedTitle}. ` : '';
  return {
    title: passenger.identityDetails?.title || '',
    fullname: `${title}${passenger.identityDetails?.firstName || ''} ${passenger.identityDetails?.lastName || ''}`.trim()
  };
}

function getTypePrefix(typeCode: string): string {
  return typeCode === 'ADT' ? 'A' : typeCode === 'CHD' ? 'C' : typeCode === 'INF' ? 'I' : typeCode.charAt(0);
}

function calculateTotalFromPassengerPrices(response: RetrieveCartResponse): number {
  return (response.air?.price?.unitPrices || []).reduce((total: number, unitPrice: any) => {
    if (!unitPrice?.prices?.[0]?.total?.value) return total;
    return total + unitPrice.prices[0].total.value * (unitPrice.travelerIds?.length || 1);
  }, 0);
}

function getPassengerDetailsForBounds(response: RetrieveCartResponse) {
  const passengerDetail: Record<string, any[]> = {};
  const passengerCounts: Record<string, number> = {};

  response.passengers?.forEach(passenger => {
    const typeCode = passenger?.passengerType || 'ADT';
    passengerCounts[typeCode] = (passengerCounts[typeCode] || 0) + 1;
    const { title, fullname } = formatPassengerName(passenger);
    const price = (response.air?.price?.unitPrices || []).find((u: any) => u?.travelerIds?.includes(passenger?.id))?.prices?.[0]?.total?.value || 0;
    if (!passengerDetail[typeCode]) passengerDetail[typeCode] = [];
    passengerDetail[typeCode].push({ title, fullname, typeCode, price, passengerSuffix: `${getTypePrefix(typeCode)}${passengerCounts[typeCode]}` });
  });

  return passengerDetail;
}

function transformSeatDetails(response: RetrieveCartResponse): SeatWrapper {
  let count = 0;
  let totalPrice = 0;

  const seat = response.air?.connections?.map((bound: AirConnection) =>
    bound.flights?.map((e: { id?: string }) => e?.id as string).map((flightId: string) => {
      const flightData = response.dataList.flights?.[flightId];
      const seatSelection = response.seats?.find(s => s?.flightId === flightId);
      const passengerDetail: Record<string, PassengerDetailSeatInfo[]> = {};
      const passengerCounts: Record<string, number> = {};

      seatSelection?.seatSelections?.forEach(seatInfo => {
        const passenger = response.passengers?.find(p => p?.id === seatInfo.travelerId);
        if (!passenger) return;
        const typeCode = passenger.passengerTypeCode || 'ADT';
        passengerCounts[typeCode] = (passengerCounts[typeCode] || 0) + 1;
        const { title, fullname } = formatPassengerName(passenger);
        const seatPrice = seatSelection.price?.totalPrices?.[0]?.total?.value || 0;
        totalPrice += seatPrice;
        count++;
        if (!passengerDetail[typeCode]) passengerDetail[typeCode] = [];
        passengerDetail[typeCode].push({ title, fullname, typeCode, passengerSuffix: `${getTypePrefix(typeCode)}${passengerCounts[typeCode]}`, price: seatPrice, seatNumber: seatInfo.seatNumber || 'NONE', seatCharacteristic: '~~~' } as PassengerDetailSeatInfo);
      });

      return { from: flightData?.departure?.locationCode, to: flightData?.arrival?.locationCode, passengerDetail } as Seat;
    }) || []
  ) || [];

  return { totalPrice, title: count > 0 ? `${count}X Seats` : '0 Seats', seat } as SeatWrapper;
}

function transformServiceDetails(response: RetrieveCartResponse): ServiceWrapper {
  let count = 0;
  let totalPrice = 0;

  const services = response.air?.connections?.map((bound: AirConnection) =>
    bound.flights?.map((e: { id?: string }) => e?.id as string).map((flightId: string) => {
      const flightServices = response.services?.filter(s => s?.flightIds?.includes(flightId)) || [];
      const passengerDetail: Record<string, PassengerDetailServiceInfo[]> = {};
      const passengerCounts: Record<string, number> = {};

      flightServices.forEach(service => {
        if (!service) return;
        const passenger = response.passengers?.find(p => p?.id === service.travelerId);
        if (!passenger) return;
        const typeCode = passenger.passengerTypeCode || 'ADT';
        passengerCounts[typeCode] = (passengerCounts[typeCode] || 0) + 1;
        const { title, fullname } = formatPassengerName(passenger);
        const servicePrice = service.price?.totalPrices?.[0]?.total?.value || 0;
        totalPrice += servicePrice;
        count++;
        if (!passengerDetail[typeCode]) passengerDetail[typeCode] = [];
        passengerDetail[typeCode].push({ title, fullname, typeCode, passengerSuffix: `${getTypePrefix(typeCode)}${passengerCounts[typeCode]}`, price: servicePrice, serviceName: service.name || 'Unknown Service', serviceCode: service.code || '', quantity: service.quantity || 1, isChargeable: service.isChargeable || false } as PassengerDetailServiceInfo);
      });

      return { from: resolveLocationName(bound.originLocationCode || '', response.dataList), to: resolveLocationName(bound.destinationLocationCode || '', response.dataList), passengerDetail } as Service;
    }) || []
  ) || [];

  return { totalPrice, title: count > 0 ? `${count}X Services` : '0 Services', services } as ServiceWrapper;
}

export function transformIntoFareSummaryDetail(cartResponse: Response): FareSummaryDetail {
  if (!cartResponse.response) throw new Error('Cart response data is missing');
  if (!cartResponse.response.dataList) throw new Error('Cart data list is missing from response');

  const response = cartResponse.response as RetrieveCartResponse;
  const currencyEntries = Object.entries((response.dataList.currency || {}) as CurrencyData);
  const currency = currencyEntries.length > 0 ? currencyEntries[0][0] : 'EUR';
  const calculatedTotal = calculateTotalFromPassengerPrices(response);
  const numberOfBounds = response.air?.connections?.length || 1;

  const boundPriceDetails = response.air?.connections?.map((connection: AirConnection, index: number) => ({
    from: resolveLocationName(connection.originLocationCode || '', response.dataList),
    to: resolveLocationName(connection.destinationLocationCode || '', response.dataList),
    class: 'Economy',
    price: calculatedTotal / numberOfBounds,
    passengerDetail: getPassengerDetailsForBounds(response)
  })) || [];

  const seat = transformSeatDetails(response);
  const services = transformServiceDetails(response);

  const seatsAndServicesPriceDetail: FareSummarySeatsAndServices = {
    seat,
    services,
    totalPrice: seat.totalPrice + services.totalPrice
  };

  return { totalPrice: calculatedTotal, currencyCode: currency, boundPriceDetails, seatsAndServicesPriceDetail };
}
