import type {
  ManageServicesTab,
  ManageServices,
  ManagePassenger,
  PaymentInfoDTO,
} from "../manageOrder-model";
import {
  extractManageOrderServiceCategory,
  resolveManageOrderServiceStatus,
} from "../config/manageOrderConfig";
import { formatManageOrderProperCase } from "../resolvers/formatResolver";
import { RetrieveOrderResponse } from "@/shared/services/order-retrieve/api.models";

export function mapManageOrderServicesTab(response: any): ManageServicesTab {
  const passengers = response.passengers || [];
  const services = response.services || [];
  const firstPassenger = passengers[0];

  return {
    passenger: mapManageOrderServicePassenger(firstPassenger),
    services: mapManageOrderServices(services, response.dataList),
  };
}
export function mapPaymentInfo(
  response: RetrieveOrderResponse,
): PaymentInfoDTO[] | null {
  if (!response.paymentInfo?.length) {
    return null;
  }
  return response.paymentInfo
    .filter((info): info is NonNullable<typeof info> => info != null)
    .map((info) => ({
      id: info.id ?? "",
      type: info.paymentType ?? "",
      amount: String(info.amount ?? ""),
      currencyCode: info.currencyCode ?? "",
      cardNumber: (info as any).cardNumber ?? "",
    } as PaymentInfoDTO));
}
function mapManageOrderServicePassenger(passenger: any): ManagePassenger {
  if (!passenger) return { title: "", firstName: "", lastName: "", type: "" };
  const identity = passenger.identityDetails;
  return {
    title: identity?.title || "",
    firstName: identity?.firstName || "",
    lastName: identity?.lastName || "",
    type: passenger.passengerTypeCode || "",
  };
}

function mapManageOrderServices(
  servicesData: any[],
  dataList?: any,
): ManageServices[] {
  if (!Array.isArray(servicesData)) return [];

  return servicesData.map((service: any) => ({
    count: service.quantity,
    category: extractManageOrderServiceCategory(service),
    categoryType: extractManageOrderServiceCategory(service),
    code: service.code || "",
    serviceName: formatManageOrderProperCase(
      service.description || service.name || "",
    ),
    status: resolveManageOrderServiceStatus(service.statusCode, dataList),
    price: extractManageOrderServicePrice(service),
    currencyCode: extractManageOrderServiceCurrency(service),
    travelerId: service.travelerId || "",
    flightIds: service.flightIds || [],
    paymentStatus: service.paymentStatus || null,
  }));
}

function extractManageOrderServicePrice(service: any): number {
  if (service.price?.totalPrices?.[0]?.totalAmount !== undefined)
    return parseFloat(service.price.totalPrices[0].totalAmount) || 0;
  if (service.price?.totalPrices?.[0]?.baseAmount !== undefined)
    return parseFloat(service.price.totalPrices[0].baseAmount) || 0;
  if (service.price?.unitPrices?.[0]?.prices?.[0]?.totalAmount !== undefined)
    return parseFloat(service.price.unitPrices[0].prices[0].totalAmount) || 0;
  if (service.price?.unitPrices?.[0]?.prices?.[0]?.baseAmount !== undefined)
    return parseFloat(service.price.unitPrices[0].prices[0].baseAmount) || 0;
  return 0;
}

function extractManageOrderServiceCurrency(service: any): string {
  if (service.price?.totalPrices?.[0]?.currencyCode)
    return service.price.totalPrices[0].currencyCode;
  if (service.price?.unitPrices?.[0]?.prices?.[0]?.currencyCode)
    return service.price.unitPrices[0].prices[0].currencyCode;
  if (service.price?.currencyCode) return service.price.currencyCode;
  return "";
}
