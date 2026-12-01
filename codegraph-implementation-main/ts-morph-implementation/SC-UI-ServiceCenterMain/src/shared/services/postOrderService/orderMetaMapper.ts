import type { OrderMetadata } from './api.services.models';

/**
 * Builds the OrderMetadata (flights with departure/arrival/flightIds) input
 * required by getServicesCatalogueByOrderId, derived from manage-order
 * retrieve data (either the raw { response: {...} } wrapper or the
 * unwrapped response object itself).
 */
export function buildOrderMetadataFromRetrieveOrder(retrieveOrderDetails: any): OrderMetadata | undefined {
  const response = retrieveOrderDetails?.response || retrieveOrderDetails;
  const connections = Array.isArray(response?.connections) ? response.connections : [];

  const flights = connections
    .map((connection: any) => {
      const departure = String(connection?.originLocationCode || connection?.origin || '').trim();
      const arrival = String(connection?.destinationLocationCode || connection?.destination || '').trim();
      const flightIds = Array.isArray(connection?.flights)
        ? connection.flights
            .map((flight: any) => String(flight?.id || flight?.flightId || '').trim())
            .filter(Boolean)
        : [];

      if (!departure || !arrival || flightIds.length === 0) {
        return null;
      }

      return {
        departure,
        arrival,
        flightIds,
      };
    })
    .filter(Boolean) as OrderMetadata['flights'];

  if (flights.length === 0) {
    return undefined;
  }

  return { flights };
}
