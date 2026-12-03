import {
  AirlineData,
  FlightData,
  Maybe,
  Price,
  Response,
  Scalars,
  ServiceType,
  Sku,
} from "@/shared/services/ancillary/api.models";
import {
  Service,
  ServiceCatalogue,
  ServiceCategory,
  ServiceAvailabilityMap,
  ServiceTypeLevelAvailabilityMap,
  ServiceTypePassengerAvailabilityMap,
  CurrencyDetails,
  ServiceTypeLevelMap,
  ServiceTypeCategoryMap,
  ServicePrice,
  Bundle,
  BundleToServiceMap,
  PackedServices
} from "../models/service-catalogue.model";
import { serviceCatalogueService } from "@/shared/services/serviceCatalogue/serviceCatalogueService";
import { postOrderServiceService } from "@/shared/services/postOrderService/postOrderServiceService";
import type { OrderMetadata } from "@/shared/services/postOrderService/api.services.models";
import { getServicesFromProducts } from "../utils/ancillaryBundles.utils";

export async function getServicesCatalogue(
  checkoutId: string,
): Promise<ServiceCatalogue> {
  const response =
    await serviceCatalogueService.getServicesCatalogue(checkoutId);

  const mappedResponse = transformServicesCatalogue(response);

  return mappedResponse;
}

export async function getServicesCatalogueByOrderId(
  orderId: string,
  lastName: string,
  orderMeta?: OrderMetadata
): Promise<ServiceCatalogue> {
  const response =
    await postOrderServiceService.getServicesCatalogueByOrderId(orderId, { lastName: lastName }, orderMeta);

  return transformServicesCatalogue(response);
}

export function transformServicesCatalogue(
  response: Response,
): ServiceCatalogue {
  const services: Service[] = [];
  const serviceCategoryMap = new Map<string, ServiceCategory>();
  const bundles: Bundle[] = [];
  let serviceAvailabilityMap: ServiceAvailabilityMap = {};
  const serviceTypePassengerAvailabilityMap: ServiceTypePassengerAvailabilityMap = {
    Seats: [],
  };
  const serviceTypeLevelMap = getServiceTypeLevelMap(response.serviceTypes);
  const serviceTypeCategoryMap: ServiceTypeCategoryMap = {};
  let initialServiceTypeAvailability: ServiceTypeLevelAvailabilityMap = {};
  response.serviceTypes.map(
    (type) => (initialServiceTypeAvailability[type.unitType] = false),
  );
  initialServiceTypeAvailability["Service Combo"] = false;

  let currencyObj: Maybe<Scalars["CurrencyDataJson"]["output"]> =
    response.datalist.currency!;

  let currencyDetails = {
    code: Object.keys(currencyObj)[0],
    name: currencyObj[Object.keys(currencyObj)[0]].name,
    decimalPlaces: currencyObj[Object.keys(currencyObj)[0]].decimalPlaces,
  } as CurrencyDetails;
  // Second pass: collect all services
  response.connections.forEach((connection, boundIndex) => {
    connection.passengers?.forEach((passenger) => {
      // Add segment-specific services
      let paxId = passenger.id;
      if (!serviceTypePassengerAvailabilityMap.Seats.includes(paxId)) {
        serviceTypePassengerAvailabilityMap.Seats.push(paxId);
      }

      passenger.segments?.forEach((segment) => {
        if (!(passenger.type === "INF" || passenger.type === "INS")) {
          let serviceTypeLevelAvailability: ServiceTypeLevelAvailabilityMap =
            serviceAvailabilityMap[segment.flightId] ?? {
              ...initialServiceTypeAvailability,
            };

          segment.SKUs?.forEach((sku) => {
            const service = buildService(
              sku,
              paxId,
              segment.flightId,
              boundIndex,
            );
            const categoryKey = `${sku.unitType || "unknown"}-${sku.serviceCategory}`;
            const serviceType = sku.unitType!;

            serviceTypeLevelAvailability[serviceType] = true;
            if (!serviceTypePassengerAvailabilityMap[serviceType]) {
              serviceTypePassengerAvailabilityMap[serviceType] = [];
            }
            if (!serviceTypePassengerAvailabilityMap[serviceType].includes(paxId)) {
              serviceTypePassengerAvailabilityMap[serviceType].push(paxId);
            }
            addServiceTypeCategory(
              serviceTypeCategoryMap,
              segment.flightId,
              serviceType,
              sku.serviceCategory,
            );

            serviceCategoryMap.set(categoryKey, {
              parentType: serviceType,
              categoryName: sku.serviceCategory,
            });
            services.push(service);
          });

          segment.serviceBundles?.forEach((bundle) => {
            if (!bundle?.id || !bundle.travelerId) {
              return;
            }
            serviceTypeLevelAvailability["Service Combo"] = true;
            if (!serviceTypePassengerAvailabilityMap["Service Combo"]) {
              serviceTypePassengerAvailabilityMap["Service Combo"] = [];
            }
            if (!serviceTypePassengerAvailabilityMap["Service Combo"].includes(bundle.travelerId)) {
              serviceTypePassengerAvailabilityMap["Service Combo"].push(bundle.travelerId);
            }
            bundles.push({
              id: parseInt(bundle.id),
              code: bundle.code?.at(0) ?? "",
              passengerId: bundle.travelerId,
              flightId: bundle.flightIds?.filter(Boolean).at(0) ?? "",
              boundIndex,
              products: bundle.products
                ?.map((product) => product.bundleSku)
                .filter((product): product is NonNullable<typeof product> => Boolean(product)) ?? [],
              price: buildPriceObj(bundle.prices),
            });
          });

          serviceAvailabilityMap[segment.flightId] =
            serviceTypeLevelAvailability;
        }
      });
      let serviceTypeLevelAvailability: ServiceTypeLevelAvailabilityMap =
        serviceAvailabilityMap[String(boundIndex)] ?? {
          ...initialServiceTypeAvailability,
        };
      passenger.SKUs?.forEach((sku) => {
        const serviceType = sku.unitType!;
        serviceTypeLevelAvailability[serviceType] = true;
        if (!serviceTypePassengerAvailabilityMap[serviceType]) {
          serviceTypePassengerAvailabilityMap[serviceType] = [];
        }
        if (!serviceTypePassengerAvailabilityMap[serviceType].includes(paxId)) {
          serviceTypePassengerAvailabilityMap[serviceType].push(paxId);
        }
        addServiceTypeCategory(
          serviceTypeCategoryMap,
          String(boundIndex),
          serviceType,
          sku.serviceCategory,
        );
        const categoryKey = `${sku.unitType || "unknown"}-${sku.serviceCategory}`;
        serviceCategoryMap.set(categoryKey, {
          parentType: serviceType,
          categoryName: sku.serviceCategory,
        });
        const service = buildService(sku, paxId, "*", boundIndex);
        services.push(service);
      });
      serviceAvailabilityMap[String(boundIndex)] = serviceTypeLevelAvailability;
    });
  });

  const flightAirlineMap = buildFlightAirlineMap(
    response.datalist.flights ?? {},
    response.datalist.airline ?? {},
  );
  let serviceTypes: Array<string> = [];
  if (bundles.length != 0) {
    serviceTypes = ["Service Combo", ...response.serviceTypes.map((type) => type.unitType)];
  } else {
    serviceTypes = response.serviceTypes.map((type) => type.unitType);
  }
  return {
    serviceInventory: services,
    serviceTypes: serviceTypes,
    serviceCategories: Array.from(serviceCategoryMap.values()),
    serviceAvailabilityMap: serviceAvailabilityMap,
    serviceTypePassengerAvailabilityMap,
    currencyDetails: currencyDetails,
    serviceTypeLevelMap: serviceTypeLevelMap,
    serviceTypeCategoryMap: serviceTypeCategoryMap,
    flightAirlineMap,
    clientFactToken: (response as any).clientFactToken,
    system: (response as any).system ?? undefined,
    bundles,
    bundleToServiceMap: createBundleToServiceMap(bundles, services)
  };
}

function createBundleToServiceMap(bundles: Bundle[], servicesInventory: Service[]): BundleToServiceMap {
  let bundleToService: BundleToServiceMap = {};
  bundles.map(bundle => {
    const { passengerId, flightId, products, boundIndex } = bundle;

    let packedServices = getServicesFromProducts(products, boundIndex, flightId, passengerId, servicesInventory);
    //creating service key as set to get O(1) lookup
    let serviceKeys = servicesInventory.map(service => `${service.code}_${service.passengerId}_${service.boundIndex}_${service.flightId}`);
    bundleToService[bundle.id] = {
      serviceKeys: new Set<string>(...serviceKeys),
      services: packedServices
    } as PackedServices;
  });
  return bundleToService;
}


function buildFlightAirlineMap(
  flightsData: Record<string, FlightData>,
  airlinesData: Record<string, AirlineData>,
): Record<string, { code: string; name: string }> {
  const map: Record<string, { code: string; name: string }> = {};
  Object.entries(flightsData).forEach(([flightId, flightData]) => {
    const code =
      flightData.operatingAirlineCode ?? flightData.marketingAirlineCode ?? "";
    const name = flightData.operatingAirlineName ?? "";
    map[flightId] = { code, name };
  });
  return map;
}

function getServiceTypeLevelMap(serviceTypes: ServiceType[]) {
  let serviceTypeLevelMap: ServiceTypeLevelMap = {
    "Seats": "Segment",
    "Service Combo": "Segment"
  };
  serviceTypes.map((type) => {
    let level = type.unitLevel == "Flight" ? "Segment" : type.unitLevel;
    serviceTypeLevelMap[type.unitType] = level;
  });
  return serviceTypeLevelMap;
}

function addServiceTypeCategory(
  serviceTypeCategoryMap: ServiceTypeCategoryMap,
  scopeKey: string,
  serviceType: string,
  serviceCategory: string,
) {
  const scopedCategories = serviceTypeCategoryMap[scopeKey] ?? {};
  const existingCategories = scopedCategories[serviceType] ?? [];

  if (!existingCategories.includes(serviceCategory)) {
    scopedCategories[serviceType] = [...existingCategories, serviceCategory];
  }

  serviceTypeCategoryMap[scopeKey] = scopedCategories;
}

function buildPriceObj(price: Maybe<Price> | undefined): ServicePrice {
  const priceDetail = price?.totalPrices?.at(0);
  const discount = priceDetail?.discount ?? null;
  return {
    totalAmount: priceDetail?.totalAmount ?? 0,
    baseAmount: priceDetail?.baseAmount ?? 0,
    discount: discount
      ? {
        discountCode: discount.discountCode ?? null,
        discountCodes: discount.discountCodes ?? [],
        originalTotal: discount.originalTotal ?? null,
        originalBase: discount.originalBase ?? null,
        originalTotalTaxes: discount.originalTotalTaxes ?? null,
      }
      : null,
  };
}

function buildService(
  sku: Sku,
  paxId: string,
  flightId: string,
  boundIndex: number,
) {
  return {
    code: sku.code,
    id: sku.id,
    flightId: flightId,
    passengerId: paxId,
    boundIndex: boundIndex,
    name: sku.name,
    serviceCategory: sku.serviceCategory,
    unitCapping: sku.unitCapping ?? 1,
    serviceCapping: sku.serviceCapping,
    oncePerPassengerPerFlight: sku.oncePerPassengerPerFlight ?? false,
    price: buildPriceObj(sku.price),
    quantity: 0,
    quota: sku.quota ?? null,
    type: sku.unitType,
  } as Service;
}
