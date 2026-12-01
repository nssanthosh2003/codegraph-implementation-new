/**
 * Flight Response Mapper
 * Converts FlightSearchResponse to flight domain models
 */

import { FlightSearchResponse } from "../../../../../shared/services/flightSearch/types";
import {
  Connection,
  FlightOption,
  FlightSegment,
  Cabin,
  FlightSKU,
  FlightStop,
} from "../models/FlightResultLists/flightData.models";
import { mapAPIResponseToFiltersModel } from "./filter-operations";

const PASSENGER_TYPE_DISPLAY_ORDER: Record<string, number> = {
  ADT: 1,
  CHD: 2,
  INF: 3,
  INS: 4,
  C15: 5,
};

export function mapFlightSearchResponseToConnections(
  response: FlightSearchResponse,
  originalSearchParams?: any,
): Connection[] {
  if (!response?.connections) return [];

  const filters = mapAPIResponseToFiltersModel(response);

  // Extract passenger data once from dataLists (applies to all connections)
  const passengerData = extractPassengerData(response.dataLists);

  const mappedConnections = response.connections.map((apiConnection, index) => {
    const conn = {
      refresh: false,
      origin: apiConnection.departureLocationCode,
      destination: apiConnection.arrivalLocationCode,
      request: {
        tripType: "OW",
        trips: [],
        passengers: [],
        fareTypes: [],
      } as any,
      selectedFlightId: null,
      response: mapFlightProductsToFlightOptions(
        apiConnection.flightProducts,
        response.dataLists,
      ),
      dataLists: response.dataLists,
      boundIndex: index,
      cartResponse: null,
      isCartCreated: false,
      filters,
      passengerData: passengerData, // Store passenger data at connection level
      searchParams: originalSearchParams || null,
      next: () => {},
    };
    return conn;
  });

  return mappedConnections;
}

function mapFlightProductsToFlightOptions(
  flightProducts: any[],
  dataLists: any,
): FlightOption[] {
  if (!flightProducts || !Array.isArray(flightProducts)) return [];

  // No longer extract passenger data here - it's extracted at connection level
  return flightProducts.map((product, index) => ({
    ranking: product.ranking || index + 1,
    duration: product.duration || 0,
    formattedDuration: product.FormatedDuration || "", // Use API's pre-formatted duration
    daysIndication: product.daysIndication || "", // Add missing daysIndication field
    isSelectedFlightId: "",
    isSlectedCabin: "",
    segments: mapProductSegments(product.segments, dataLists),
    cabins: mapProductCabins(product.flightSKUs || [], dataLists),
    // passengerCodes removed - now stored at Connection level
  }));
}

/**
 * Maps product segments to FlightSegment array
 */
function mapProductSegments(segments: any[], dataLists: any): FlightSegment[] {
  if (!segments || !Array.isArray(segments)) {
    return [];
  }

  return segments.map((segment) => {
    const flightDetails = dataLists?.flights?.[segment.flightId] || {};

    // Extract departure location details from dataLists.location
    const departureLocationDetails =
      dataLists?.location?.[flightDetails.departure?.locationCode] || {};
    const arrivalLocationDetails =
      dataLists?.location?.[flightDetails.arrival?.locationCode] || {};

    // Get airline names from dataLists.airline using operator codes
    const depatureOperatorName = getAirlineName(
      flightDetails.operatingAirlineCode,
      dataLists,
    );
    const arrivalOperatorName = getAirlineName(
      flightDetails.operatingAirlineCode,
      dataLists,
    );
    const operatorAirlineName = getAirlineName(
      flightDetails.operatingAirlineCode,
      dataLists,
    );

    // Get aircraft name from dataLists.aircraft
    const aircraftName =
      dataLists?.aircraft?.[flightDetails.aircraftCode]?.name || "";

    return {
      flightId: segment.flightId,
      stops: mapFlightStops(flightDetails.stops, dataLists),
      depatureLocationCode: flightDetails.departure?.locationCode || "",
      arrivalLocationCode: flightDetails.arrival?.locationCode || "",
      depatureOperatorCode: flightDetails.marketingAirlineCode || "",
      marketingAirlineCode: flightDetails.marketingAirlineCode || "",
      operatorAirlineCode: flightDetails.marketingAirlineCode || "",
      marketingFlightNumber: flightDetails.marketingFlightNumber || "",
      operatorAirlineName: operatorAirlineName,
      depatureOperatorName: depatureOperatorName,
      arrivalOperatorName: arrivalOperatorName,
      // Map airport names, countries, terminals, cities from dataLists.location
      departureAirportName:
        departureLocationDetails.airportName ||
        departureLocationDetails.cityName ||
        "",
      departureCountry: getCountryName(
        departureLocationDetails.countryCode,
        dataLists,
      ),
      departureTerminal: flightDetails.departure?.terminal || "",
      depatureCityName: departureLocationDetails.cityName || "", // Map city name from dataLists.location
      arrivalAirportName:
        arrivalLocationDetails.airportName ||
        arrivalLocationDetails.cityName ||
        "",
      arrivalCountry: getCountryName(
        arrivalLocationDetails.countryCode,
        dataLists,
      ),
      arrivalTerminal: flightDetails.arrival?.terminal || "",
      arrivalCityName: arrivalLocationDetails.cityName || "", // Map city name from dataLists.location
      // Map API's pre-formatted departure date and time
      depatureFormatedDate: flightDetails.departure?.formateddate || "",
      depatureFormatedDay: flightDetails.departure?.formatedDay,
      depatureFormatedTime: flightDetails.departure?.formatedTime || "",
      arrivalOperatorCode: flightDetails.marketingAirlineCode || "",
      // Map API's pre-formatted arrival date and time
      arrivalFormatedDate: flightDetails.arrival?.formateddate || "",
      arrivalFormatedDay: flightDetails.arrival?.formatedDay,
      arrivalFormatedTime: flightDetails.arrival?.formatedTime || "",
      connectionTime: segment.connectionTime,
      formatedConnectionTime: segment.formatedConnectionTime || null,
      dateandTime: flightDetails.departure?.dateTime || "",
      arrivalDateTime: flightDetails.arrival?.dateTime || "",
      flightNumber: flightDetails.marketingFlightNumber || "",
      aircraftCode: flightDetails.aircraftCode || "",
      aircraftName: aircraftName,
      // Map API's pre-formatted duration
      formatDuration: flightDetails.formatDuration || "",
    };
  });
}

/**
 * Maps technical stops of a flight from dataLists.flights[].stops
 */
function mapFlightStops(stops: any, dataLists: any): FlightStop[] | undefined {
  if (!Array.isArray(stops) || stops.length === 0) return undefined;

  return stops.map((stop) => {
    const location = dataLists?.location?.[stop.locationCode] || {};
    return {
      locationCode: stop.locationCode || "",
      cityName: location.cityName || "",
      airportName: location.airportName || location.cityName || "",
      countryName: getCountryName(location.countryCode, dataLists),
      departureTerminal: stop.departureTerminal || "",
      duration: typeof stop.duration === "string" ? stop.duration : null,
      arrivalTime: stop.arrival?.formatedTime || "",
      departureTime: stop.departure?.formatedTime || "",
      arrivalDateTime: stop.arrival?.dateTime || "",
      departureDateTime: stop.departure?.dateTime || "",
      isChangeOfGauge: Boolean(stop.isChangeOfGauge),
    };
  });
}

/**
 * Maps flight SKUs to cabin groups
 */
function mapProductCabins(flightSKUs: any[], dataLists?: any): Cabin[] {
  if (!flightSKUs || !Array.isArray(flightSKUs)) return [];

  // Use Map to preserve insertion order of cabin classes
  const cabinMap = new Map<string, FlightSKU[]>();

  flightSKUs.forEach((sku) => {
    const cabinClass = sku.cabinClass || "Economy";
    if (!cabinMap.has(cabinClass)) {
      cabinMap.set(cabinClass, []);
    }
    cabinMap.get(cabinClass)!.push(mapFlightSKU(sku, dataLists));
  });

  return Array.from(cabinMap.entries()).map(([cabinClass, skus]) => ({
    cabinClass,
    priceRanges: calculatePriceRange(skus),
    flightSKUs: skus,
  }));
}

/**
 * Maps API SKU to flight domain FlightSKU
 */
function mapFlightSKU(apiSKU: any, dataLists?: any): FlightSKU {
  // Map lowestFairIndication from API (handle both spellings)
  const lowestFairValue =
    apiSKU.lowestFairIndication ?? apiSKU.lowestFareIndication ?? false;

  return {
    SKUId: apiSKU.SKUId || "",
    SKUCode: apiSKU.SKUCode || "",
    SKUName: apiSKU.SKUName || "",
    cabinClass: apiSKU.cabinClass || "",
    seatsLeft: apiSKU.seatsLeft || 0,
    lowestFairIndication: lowestFairValue,
    prices: {
      unitPrices:
        apiSKU.prices?.unitPrices?.map((unitPrice: any) => ({
          passengers:
            unitPrice.paxID?.map((id: string) => ({
              passengersTypes:
                dataLists?.anonymousTraveler?.[id]?.passengerTypeCode || id,
            })) || [],
          baseFare: unitPrice.prices?.baseAmount || 0,
          curCode: unitPrice.prices?.curCode || "",
          discount: "",
          taxes: unitPrice.prices?.taxSummary || [],
          totalFare: unitPrice.prices?.totalAmount || 0,
        })) || [],
      totalPrices:
        apiSKU.prices?.totalPrices?.map((totalPrice: any) => {
          const discountCode = totalPrice.discount?.discountCode || "";

          return {
            baseFare: totalPrice.baseAmount || 0,
            curCode: totalPrice.curCode || "",
            discount: discountCode,
            discountReasonCode: dataLists?.discount?.[discountCode]?.reasonCode || "",
            originalPrice: totalPrice.discount?.originalTotal || null,
            totalFare: totalPrice.totalAmount || 0,
            taxes: totalPrice.taxSummary || [],
          };
        }) || [],
      previousSelectedBound: apiSKU.prices?.previousSelectedBound || { priceDifference: 0 },
    },
    isSelected: false,
    services:
      apiSKU.services?.map((service: any) => ({
        serviceCode: service.serviceCode || "",
        flightId: service.flightIds || [],
      })) || [],
    restrictions: apiSKU.restrictions || [],
  };
}

/**
 * Helper functions
 */
function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

function formatConnectionTime(seconds: number | null): string {
  if (!seconds) return "";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

/**
 * Extract airline name from dataLists.airline using airline code
 */
function getAirlineName(airlineCode: string, dataLists: any): string {
  if (!airlineCode || !dataLists?.airline) return "";
  return dataLists.airline[airlineCode]?.name || "";
}

/**
 * Extract country name from dataLists.country using country code
 */
function getCountryName(countryCode: string, dataLists: any): string {
  if (!countryCode || !dataLists?.country) return "";
  return dataLists.country[countryCode]?.name || "";
}

/**
 * Extract passenger data from dataLists.anonymousTraveler and count by passenger type
 * Maps to PassengersData format with passengerCode and passengerCounts
 */
function extractPassengerData(dataLists: any): any[] {
  if (!dataLists?.anonymousTraveler) return [];

  const passengerCounts: { [key: string]: number } = {};

  // Count passengers by type code from anonymousTraveler
  Object.values(dataLists.anonymousTraveler).forEach((traveler: any) => {
    const passengerTypeCode = traveler.passengerTypeCode;
    if (passengerTypeCode) {
      passengerCounts[passengerTypeCode] =
        (passengerCounts[passengerTypeCode] || 0) + 1;
    }
  });

  // Convert to PassengersData format: { passengerCode, passengerCounts }
  const result = Object.entries(passengerCounts)
    .map(([passengerCode, count]) => ({
      passengerCode, // ADT, CHD, INF, etc.
      passengerCounts: count.toString(), // "1", "2", etc.
    }))
    .sort((a, b) => {
      const orderA = PASSENGER_TYPE_DISPLAY_ORDER[a.passengerCode] ?? Number.MAX_SAFE_INTEGER;
      const orderB = PASSENGER_TYPE_DISPLAY_ORDER[b.passengerCode] ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
    });
  return result;
}

function calculatePriceRange(skus: FlightSKU[]): string {
  if (!skus || skus.length === 0) return "";

  const prices = skus
    .map((sku) => sku.prices?.totalPrices?.[0]?.totalFare || 0)
    .filter((price) => price > 0);

  if (prices.length === 0) return "";

  const min = Math.min(...prices);
  const max = Math.max(...prices);

  return min === max ? min.toString() : `${min}-${max}`;
}
