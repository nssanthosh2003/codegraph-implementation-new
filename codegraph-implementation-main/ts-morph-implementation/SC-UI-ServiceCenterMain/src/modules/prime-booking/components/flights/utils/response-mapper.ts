/**
 * Response Mapping Functions
 * Direct response transformations from GraphQL to local models
 */
import {
  FlightOption,
  FlightSegment,
  Cabin,
  FlightSKU,
  SKUService,
} from "../models/FlightResultLists/flightData.models";
import {
  ConnectionData,
  FlightProductData,
  FlightSegment as GQLSegment,
  FlightSku,
  Scalars,
  SkuService,
} from "../models/services/flights.models";
import { mapSKUPrices, calculateCabinPriceRange } from "./price-processor";

/**
 * Maps GraphQL connection data to FlightOption array
 */
export function mapConnectionToFlightOptions(
  connectionData: ConnectionData,
  dataLists: Scalars["DataListsJson"]["output"],
): FlightOption[] {
  if (!connectionData?.flightProducts) {
    return [];
  }

  return connectionData.flightProducts.map((product) => ({
    ranking: product.ranking,
    duration: product.duration,
    formattedDuration: product.duration.toString(), // Store raw value, no formatting
    isSelectedFlightId: product.segments?.[0]?.flightId || "",
    isSlectedCabin: extractCabinFromSKUs(product.flightSKUs),
    segments: mapFlightSegments(product.segments, dataLists),
    cabins: mapCabins(product.flightSKUs, dataLists),
  }));
}

/**
 * Extracts primary cabin class from flight SKUs
 */
function extractCabinFromSKUs(flightSKUs: FlightSku[]): string {
  if (!flightSKUs || flightSKUs.length === 0) return "Economy";
  return flightSKUs[0]?.cabinClass || "Economy";
}

/**
 * Maps flight segments with data lookup
 */
export function mapFlightSegments(
  segments: GQLSegment[],
  dataLists: Scalars["DataListsJson"]["output"],
): FlightSegment[] {
  if (!segments) return [];

  return segments.map((segment) => {
    const flightData = dataLists?.flights?.[segment.flightId];
    const airlineData = flightData?.marketingAirlineCode
      ? dataLists?.airline?.[flightData.marketingAirlineCode]
      : undefined;

    return {
      flightId: segment.flightId,
      depatureLocationCode: flightData?.departure?.locationCode || "",
      arrivalLocationCode: flightData?.arrival?.locationCode || "",
      depatureOperatorCode: flightData?.operatingAirlineCode || "",
      marketingAirlineCode: flightData?.marketingAirlineCode || "",
      operatorAirlineCode: flightData?.operatingAirlineCode || "",
      marketingFlightNumber: flightData?.marketingFlightNumber || "",
      operatorAirlineName: airlineData?.name || "",
      arrivalOperatorCode: flightData?.operatingAirlineCode || "",
      connectionTime: segment.connectionTime || null,
      formattedConnectionTime: segment.connectionTime?.toString() || "", // Store raw value
      dateandtime: flightData?.departure?.dateTime || "",
    };
  });
}

/**
 * Maps flight SKUs to cabin data
 */
export function mapCabins(
  flightSKUs: FlightSku[],
  dataLists: Scalars["DataListsJson"]["output"],
): Cabin[] {
  if (!flightSKUs) return [];

  const cabinMap = new Map<string, FlightSKU[]>();

  flightSKUs.forEach((sku, index) => {
    const mappedSKU = mapFlightSKU(sku, dataLists);
    const cabinClass = sku.cabinClass;
    if (!cabinMap.has(cabinClass)) {
      cabinMap.set(cabinClass, []);
    }
    cabinMap.get(cabinClass)?.push(mappedSKU);
  });

  const cabins = Array.from(cabinMap.entries()).map(([cabinClass, skus]) => {
    return {
      cabinClass,
      priceRanges: calculateCabinPriceRange(skus),
      flightSKUs: skus,
    };
  });
  return cabins;
}

/**
 * Maps individual flight SKU
 */
export function mapFlightSKU(
  sku: FlightSku,
  dataLists: Scalars["DataListsJson"]["output"],
): FlightSKU {
  // CRITICAL FIX: Handle both lowestFairIndication (API typo) and lowestFareIndication
  // Use nullish coalescing to preserve false values
  const apiLowestFair = sku.lowestFairIndication;
  const apiLowestFare = (sku as any).lowestFareIndication;
  const lowestFairValue = apiLowestFair ?? apiLowestFare ?? false;

  const mappedSKU: FlightSKU = {
    SKUId: sku.SKUId,
    SKUCode: sku.SKUCode,
    SKUName: sku.SKUName,
    cabinClass: sku.cabinClass,
    lowestFairIndication: lowestFairValue,
    seatsLeft: sku.seatsLeft,
    prices: mapSKUPrices(sku.prices, dataLists),
    isSelected: false,
    services: mapSKUServices(sku.services, dataLists),
    restrictions:
      sku.restrictions?.filter((r): r is string => r !== null) || [],
  };
  return mappedSKU;
}

/**
 * Maps SKU services with data lookup
 */
export function mapSKUServices(
  services: SkuService[],
  dataLists: Scalars["DataListsJson"]["output"],
): SKUService[] {
  if (!services) return [];

  return services.map((service) => ({
    flightId: service.flightId,
    services:
      service.services?.map((serviceCode: string) => ({
        services: serviceCode,
        servicesData: [],
      })) || [],
  }));
}

/**
 * Looks up service data from dataLists
 */
function lookupServiceData(
  serviceCode: string,
  dataLists: Scalars["DataListsJson"]["output"],
): Record<string, unknown> | null {
  if (!dataLists) return null;

  if (dataLists.serviceList?.[serviceCode]) {
    return dataLists.serviceList[serviceCode];
  }

  if (dataLists.services?.[serviceCode]) {
    return dataLists.services[serviceCode];
  }

  return null;
}
