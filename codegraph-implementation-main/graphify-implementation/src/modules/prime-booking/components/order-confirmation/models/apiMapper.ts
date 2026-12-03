/**
 * API Mapper - Refactored Main Orchestrator
 * 
 * Main entry point for API response mapping. Orchestrates specialized mappers
 * to transform raw API responses into structured OrderConfirmation models.
 * 
 * This file acts as a coordinator, delegating specific mapping tasks to
 * domain-specific mappers for better maintainability and testability.
 */

import type { OrderConfirmation, Warning } from './orderConfirmation-model';

// Import specialized mappers
import { mapOverviewTab } from './mappers/flightMapper';
import { mapServicesTab } from './mappers/serviceMapper';
import { mapPassengers, mapPrimaryContact } from './mappers/passengerMapper';
import { mapFareSummary } from './mappers/pricingMapper';
import { mapSidebarData } from './mappers/sidebarMapper';

// Import utilities
import { formatLocationDisplay } from './resolvers/formatResolver';
import { mapOrderRetrieveToTotalPriceBreakdown, mapOrderRetrieveFarePerPassengerToPriceBreakdown } from './priceBreakdown/mapper';
import { paymentStatusResponseValue } from '../constants/index';


/**
 * Format location display: "Airport Name, Country Name, TX" or "Airport Name, Country Name"
 * Re-exported for backward compatibility
 */
export { formatLocationDisplay };

/**
 * Main mapper function to convert retrieve order API response to OrderConfirmation model
 * 
 * This function coordinates the mapping process by delegating to specialized mappers
 * for different domains (flights, passengers, services, pricing).
 * 
 * @param apiResponse - Raw API response from retrieve order endpoint
 * @param locale - Optional locale for currency formatting (e.g., 'en-US', 'de-DE')
 * @returns Structured OrderConfirmation model or null if invalid
 */
export function mapRetrieveOrderToOrderConfirmation(apiResponse: any, locale?: string): OrderConfirmation | null {
  // Validate input
  if (!apiResponse?.response) {
    return null;
  }

  const response = apiResponse.response;
  const warnings = apiResponse.warnings || [];
  
  try {
    // Delegate mapping to specialized mappers
    const overviewTab = mapOverviewTab(response);
    const fareSummary = mapFareSummary(response);
    const primaryContact = mapPrimaryContact(response);
    const passengers = mapPassengers(response.passengers);
    const servicesTab = mapServicesTab(response);
    
    // Extract basic order information
    const paymentDeadline = response.paymentTimeLimit || response.expirationDateTime;
    const paymentStatus = paymentStatusResponseValue(response.paymentStatus);

    // Orchestrate final OrderConfirmation object
    return {
      orderId: response.id ,
      pnrId: response.pnrId || response.id,
      agentId: 'API-Agent', // Default value as shown in component
      createdChannel: response.creationPointOfSale?.pointOfSaleId || '',
      createdTime: response.creationDateTime,
      updatedTime: response.lastModificationDateTime,
      overviewTab,
      servicesTab,
      paymentStatus,
      paymentDeadline,
      primaryContact,
      fareSummary,
      passenger: passengers,
      warnings: mapWarnings(warnings),
      sidebarData: mapSidebarData(fareSummary, overviewTab, paymentDeadline, primaryContact, passengers),
      priceBreakdownPerPassenger: mapOrderRetrieveFarePerPassengerToPriceBreakdown(response, locale, fareSummary),
      totalPriceBreakdown: mapOrderRetrieveToTotalPriceBreakdown(response),
      frequentFlyerCards: response.frequentFlyerCards || []
    };
  } catch (error) {
    console.error('Error mapping order confirmation data:', error);
    return null;
  }
}

/**
 * Maps warning messages from API response
 * @param warnings - Array of warning objects from API
 * @returns Array of structured warning objects
 */
function mapWarnings(warnings: any[]): Warning[] {
  if (!Array.isArray(warnings)) {
    return [];
  }

  return warnings.map((warning: any) => ({
    code: warning.code || '',
    message: warning.message || '',
    title: warning.title || ''
  }));
}