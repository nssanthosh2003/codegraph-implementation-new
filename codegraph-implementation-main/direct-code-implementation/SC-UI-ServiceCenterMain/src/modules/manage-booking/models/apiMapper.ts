import type {
  ManageOrderConfirmationModel,
  ManageWarning,
} from "./manageOrder-model";
import { mapManageOrderOverviewTab } from "./mappers/flightMapper";
import {
  mapManageOrderServicesTab,
  mapPaymentInfo,
} from "./mappers/serviceMapper";
import {
  mapManageOrderPassengers,
  mapManageOrderPrimaryContact,
} from "./mappers/passengerMapper";
import { mapManageOrderFareSummary } from "./mappers/pricingMapper";
import { mapManageOrderSidebarData } from "./mappers/sidebarMapper";
import { mapOrderRetrieveToTotalPriceBreakdown } from "@/common/components/PriceBreakdown/mapper";
import { formatCurrency } from "@/common/lib/currency-formatting";
import type { PassengerPriceBreakdown } from "@/common/components/PriceBreakdown/PriceBreakdown.model";

/**
 * Maps the raw manage-order-retrieve API response to the ManageOrderConfirmationModel.
 * Fully independent of the order-confirmation flow.
 *
 * @param apiResponse - Raw { response, warnings } from the manage-order-retrieve API
 * @returns Structured ManageOrderConfirmationModel or null if invalid
 */
export function mapManageOrderToConfirmation(
  apiResponse: any,
): ManageOrderConfirmationModel | null {
  if (!apiResponse?.response) return null;

  const response = apiResponse.response;
  const warnings = apiResponse.warnings || [];

  try {
    const overviewTab = mapManageOrderOverviewTab(response);
    const fareSummary = mapManageOrderFareSummary(response);
    const primaryContact = mapManageOrderPrimaryContact(response);
    const passengers = mapManageOrderPassengers(response.passengers);
    const servicesTab = mapManageOrderServicesTab(response);
    const paymentInfo = mapPaymentInfo(response);
    const paymentDeadline =
      response.paymentTimeLimit || response.expirationDateTime;
    const totalPriceBreakdown = getManageOrderPaidPriceBreakdown(response);

    return {
      orderId: response.id,
      pnrId: response.pnrId || response.id,
      agentId: 'API-Agent',
      createdChannel: response.creationPointOfSale?.pointOfSaleId || '',
      createdTime: response.creationDateTime,
      updatedTime: response.lastModificationDateTime || '',
      overviewTab,
      servicesTab,
      paymentStatus: response.paymentStatus,
      paymentDeadline,
      paidOn: response.lastModificationDateTime || '',
      primaryContact,
      fareSummary,
      passenger: passengers,
      warnings: mapManageOrderWarnings(warnings),
      sidebarData: mapManageOrderSidebarData(
        fareSummary,
        overviewTab,
        paymentDeadline,
        primaryContact,
        passengers,
      ),
      priceBreakdownPerPassenger: mapManageOrderPassengerPriceBreakdown(
        response,
        fareSummary?.currencyCode || "",
      ),
      totalPriceBreakdown: totalPriceBreakdown,
      paymentInfo: paymentInfo,
    };
  } catch (error) {
    console.error("Error mapping manage order data:", error);
    return null;
  }
}

function getManageOrderPaidPriceBreakdown(response: any) {
  const totalPriceBreakdown = mapOrderRetrieveToTotalPriceBreakdown(response);
  const totalPrice = response?.price?.totalPrices?.[0];
  const currencyCode = totalPrice?.total?.currencyCode || totalPrice?.base?.currencyCode || "";

  const paidTravelExtras = (response?.seats || []).reduce((sum: number, seat: any) => {
    return sum + (Number(seat?.price?.totalPrices?.[0]?.totalAmount ?? seat?.price?.totalPrices?.[0]?.baseAmount ?? 0));
  }, 0) + (response?.services || []).reduce((sum: number, service: any) => {
    return sum + (Number(service?.price?.totalPrices?.[0]?.totalAmount ?? service?.price?.totalPrices?.[0]?.baseAmount ?? 0) * (service?.quantity || 1));
  }, 0);

  if (paidTravelExtras <= 0) {
    return {
      ...totalPriceBreakdown,
      travelExtras: undefined,
      grandTotal: formatCurrency(Number(totalPrice?.total?.value ?? totalPrice?.base?.value ?? 0), currencyCode),
    };
  }

  const grandTotal = Number(totalPrice?.total?.value ?? totalPrice?.base?.value ?? 0) + paidTravelExtras;

  return {
    ...totalPriceBreakdown,
    travelExtras: formatCurrency(paidTravelExtras, currencyCode),
    grandTotal: formatCurrency(grandTotal, currencyCode),
  };
}

function mapManageOrderWarnings(warnings: any[]): ManageWarning[] {
  if (!Array.isArray(warnings)) return [];
  return warnings.map((w: any) => ({
    code: w.code || "",
    message: w.message || "",
    title: w.title || "",
  }));
}

function mapManageOrderPassengerPriceBreakdown(
  response: any,
  currencyCode: string,
): PassengerPriceBreakdown[] {
  const passengers: any[] = response.passengers || [];
  const unitPrices: any[] = response.price?.unitPrices || [];

  return passengers.map((passenger: any) => {
    const name = [
      passenger.identityDetails?.firstName,
      passenger.identityDetails?.lastName,
    ]
      .filter(Boolean)
      .join(" ");
    const passengerType = passenger.passengerTypeCode || "";

    const unitPrice = unitPrices.find(
      (u: any) =>
        Array.isArray(u.travelerIds) && u.travelerIds.includes(passenger.id),
    );
    const prices = unitPrice?.prices?.[0] ?? unitPrice?.prices ?? null;

    const base = prices?.base?.value ?? 0;
    const totalTaxesVal = prices?.totalTaxes?.value ?? 0;
    const taxes = (prices?.taxes || []).map((t: any) => ({
      name: t.code || "TAX",
      amount: formatCurrency(t.value ?? 0, currencyCode),
    }));

    return {
      name,
      passengerType,
      flights: {
        pricebreakdown: {
          base: formatCurrency(base, currencyCode),
          total: formatCurrency(prices?.total?.value ?? 0, currencyCode),
          totalTaxes: formatCurrency(totalTaxesVal, currencyCode),
          taxes,
        },
      },
      seats: undefined,
      services: [],
    };
  });
}
