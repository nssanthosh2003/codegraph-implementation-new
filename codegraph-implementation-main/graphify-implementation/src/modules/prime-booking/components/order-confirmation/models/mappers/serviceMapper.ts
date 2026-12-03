/**
 * Service Mapper
 * 
 * Handles mapping of services data with dynamic categorization.
 * Uses configuration-driven approach for service classification.
 */

import type { ServicesTab, Services, Passenger } from '../orderConfirmation-model';
import { extractServiceCategory, resolveServiceStatus } from '../config/serviceCategories';
import { formatProperCase } from '../resolvers/formatResolver';

/**
 * Maps services tab data with passenger context
 * @param response - API response containing services and passenger data
 * @returns Structured services tab data
 */
export function mapServicesTab(response: any): ServicesTab {
  const passengers = response.passengers || [];
  const services = response.services || [];
  const dataList = response.dataList;
  
  // For now, return the first passenger with their services
  // This might need adjustment based on business requirements
  const firstPassenger = passengers[0];
  
  return {
    passenger: mapSinglePassenger(firstPassenger),
    services: mapServices(services, dataList)
  };
}

/**
 * Maps services array with dynamic categorization
 * @param servicesData - Raw services data from API
 * @param dataList - Data lists for additional lookups
 * @returns Array of structured service objects
 */
export function mapServices(servicesData: any[], dataList?: any): Services[] {
  if (!Array.isArray(servicesData)) {
    return [];
  }

  const grouped = servicesData.reduce((acc: Record<string, any>, service: any) => {
    const serviceName = formatProperCase(service.description || service.name || '');
    const flight = service.flightIds?.[0] || '';
    const key = `${serviceName}__${flight}__${service.travelerId}`;

    if (acc[key]) {
      acc[key].quantity += service.quantity;
      const incoming = service.price?.totalPrices?.[0];
      if (incoming) {
        acc[key].accumulatedPrice.totalAmount += incoming.total ?? incoming.totalAmount ?? 0;
        acc[key].accumulatedPrice.baseAmount += incoming.base ?? incoming.baseAmount ?? 0;
        acc[key].accumulatedPrice.totalTaxes += incoming.totalTaxes ?? 0;
      }
    } else {
      const totalPrices0 = service.price?.totalPrices?.[0];
      acc[key] = {
        ...service,
        quantity: service.quantity,
        accumulatedPrice: {
          totalAmount: totalPrices0?.total ?? totalPrices0?.totalAmount ?? 0,
          baseAmount: totalPrices0?.base ?? totalPrices0?.baseAmount ?? 0,
          totalTaxes: totalPrices0?.totalTaxes ?? 0,
          currencyCode: totalPrices0?.currencyCode ?? '',
        }
      };
    }
    return acc;
  }, {});

  return Object.values(grouped).map((service: any) => {
    const categoryType = extractServiceCategory(service);
    const statusDisplay = resolveServiceStatus(service.statusCode, dataList);
    
    const mapped = {
      count: service.quantity,
      category: categoryType,
      categoryType: categoryType,
      code: extractServiceCode(service),
      serviceName: formatProperCase(service.description || service.name || ''),
      status: statusDisplay,
      price: extractServicePrice(service),
      currencyCode: extractServiceCurrency(service),
      travelerId: extractServiceTravelerId(service),
      flightIds: extractServiceFlightIds(service),
      paymentStatus: service.paymentStatus || null
    };
    
    return mapped;
  });
}

function extractServiceCode(service: any): string {
  if (typeof service?.code === 'string' && service.code.trim()) {
    return service.code.trim();
  }

  const parameterCode = getServiceParameterValue(service, [
    'serviceCode',
    'code',
    'skuCode',
    'sku',
    'service_code',
  ]);

  return parameterCode || '';
}

function extractServiceTravelerId(service: any): string {
  if (typeof service?.travelerId === 'string' && service.travelerId.trim()) {
    return service.travelerId.trim();
  }

  if (Array.isArray(service?.travelerIds) && service.travelerIds.length > 0) {
    const travelerId = String(service.travelerIds[0] || '').trim();
    if (travelerId) return travelerId;
  }

  if (Array.isArray(service?.price?.unitPrices)) {
    for (const unitPrice of service.price.unitPrices) {
      if (Array.isArray(unitPrice?.travelerIds) && unitPrice.travelerIds.length > 0) {
        const travelerId = String(unitPrice.travelerIds[0] || '').trim();
        if (travelerId) return travelerId;
      }
    }
  }

  return getServiceParameterValue(service, ['travelerId', 'traveler_id', 'passengerId']) || '';
}

function extractServiceFlightIds(service: any): string[] {
  const directFlightIds = normalizeFlightIds(service?.flightIds);
  if (directFlightIds.length > 0) {
    return directFlightIds;
  }

  if (Array.isArray(service?.price?.unitPrices)) {
    for (const unitPrice of service.price.unitPrices) {
      const nestedFlightIds = normalizeFlightIds(unitPrice?.flightIds);
      if (nestedFlightIds.length > 0) {
        return nestedFlightIds;
      }
    }
  }

  const parameterFlightIds = getServiceParameterValue(service, ['flightIds', 'flightId', 'flight_id']);
  if (!parameterFlightIds) {
    return [];
  }

  return parameterFlightIds
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
}

function normalizeFlightIds(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((id) => String(id || '').trim())
    .filter(Boolean);
}

function getServiceParameterValue(service: any, codes: string[]): string | undefined {
  if (!Array.isArray(service?.parameters)) {
    return undefined;
  }

  const normalizedCodes = new Set(codes.map((code) => code.toLowerCase()));
  const param = service.parameters.find((item: any) => {
    const code = String(item?.code || '').toLowerCase();
    return normalizedCodes.has(code);
  });

  const value = String(param?.value || '').trim();
  return value || undefined;
}

/**
 * Maps single passenger data for services context
 * @param passenger - Raw passenger data from API
 * @returns Structured passenger object
 */
function mapSinglePassenger(passenger: any): Passenger {
  if (!passenger) {
    return {
      title: '',
      firstName: '',
      lastName: '',
      type: ''
    };
  }

  const identity = passenger.identityDetails;
  
  return {
    title: identity?.title || '',
    firstName: identity?.firstName || '',
    lastName: identity?.lastName || '',
    type: passenger.passengerTypeCode || ''
  };
}

/**
 * Extracts service price from various possible fields
 * @param service - Service object from API
 * @returns Numeric price value
 */
function extractServicePrice(service: any): number {
  // Check for nested price structure from API response
  if (service.price?.totalPrices?.[0]?.totalAmount !== undefined) {
    return parseFloat(service.price.totalPrices[0].totalAmount) || 0;
  }
  
  if (service.price?.totalPrices?.[0]?.baseAmount !== undefined) {
    return parseFloat(service.price.totalPrices[0].baseAmount) || 0;
  }
  
  if (service.price?.unitPrices?.[0]?.prices?.[0]?.totalAmount !== undefined) {
    return parseFloat(service.price.unitPrices[0].prices[0].totalAmount) || 0;
  }
  
  if (service.price?.unitPrices?.[0]?.prices?.[0]?.baseAmount !== undefined) {
    return parseFloat(service.price.unitPrices[0].prices[0].baseAmount) || 0;
  }
  
  // Try simple price fields
  if (service.price?.value !== undefined) {
    return parseFloat(service.price.value) || 0;
  }
  
  if (service.totalPrice !== undefined) {
    return parseFloat(service.totalPrice) || 0;
  }
  
  if (service.amount !== undefined) {
    return parseFloat(service.amount) || 0;
  }
  
  // Check parameters for price information
  if (service.parameters && Array.isArray(service.parameters)) {
    const priceParam = service.parameters.find(
      (param: any) => param.code === 'price' || param.code === 'amount' || param.code === 'cost'
    );
    if (priceParam?.value !== undefined) {
      return parseFloat(priceParam.value) || 0;
    }
  }
  
  return 0;
}

/**
 * Extracts service currency from various possible fields
 * @param service - Service object from API
 * @returns Currency code string
 */
function extractServiceCurrency(service: any): string {
  // Check nested price structure first
  if (service.price?.totalPrices?.[0]?.currencyCode) {
    return service.price.totalPrices[0].currencyCode;
  }
  
  if (service.price?.unitPrices?.[0]?.prices?.[0]?.currencyCode) {
    return service.price.unitPrices[0].prices[0].currencyCode;
  }
  
  // Try other possible currency fields
  if (service.price?.currencyCode) {
    return service.price.currencyCode;
  }
  
  if (service.currency) {
    return service.currency;
  }
  
  if (service.currencyCode) {
    return service.currencyCode;
  }
  
  // Check parameters for currency information
  if (service.parameters && Array.isArray(service.parameters)) {
    const currencyParam = service.parameters.find(
      (param: any) => param.code === 'currency' || param.code === 'currencyCode'
    );
    if (currencyParam?.value) {
      return currencyParam.value;
    }
  }
  
  return ''; // Default currency based on API response
}

/**
 * Groups services by category for better organization
 * @param services - Array of mapped services
 * @returns Services grouped by category type
 */
export function groupServicesByCategory(services: Services[]): Record<string, Services[]> {
  return services.reduce((groups: Record<string, Services[]>, service: Services) => {
    const category = service.categoryType;
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(service);
    return groups;
  }, {});
}

/**
 * Calculates total price for a group of services
 * @param services - Array of services to calculate total for
 * @returns Total price and currency information
 */
export function calculateServicesTotal(services: Services[]): { 
  amount: number; 
  currency: string;
  taxes: number;
} {
  if (!Array.isArray(services) || services.length === 0) {
    return { amount: 0, currency: '', taxes: 0 };
  }
  
  const totalAmount = services.reduce((sum, service) => sum + (service.price || 0), 0);
  const primaryCurrency = services[0]?.currencyCode ;
  
  // For now, assume 10% taxes (this could be configurable)
  const taxes = totalAmount * 0.1;
  
  return {
    amount: totalAmount,
    currency: primaryCurrency,
    taxes: taxes
  };
}