/**
 * Checkout Data Processing Utilities
 *
 * Utilities for processing one-shot-cart API responses to extract:
 * - checkoutId from response
 * - isSecureFlight status from multiple flight IDs
 *
 * These utilities follow the project's architectural guidelines for clean separation
 * between business logic and UI components.
 */

/**
 * One-shot cart API response interface based on sample.json structure
 */
export interface OneShotCartResponse {
  data: {
    createCart: {
      response: {
        checkoutId: string;
        // ... other response fields
      };
      dataList: {
        flights: Record<
          string,
          {
            id?: string;
            isSecureFlight: boolean;
            // ... other flight fields
          }
        >;
        // ... other dataList fields
      };
    };
  };
}

/**
 * Simplified response interface for processing
 */
export interface CheckoutDataResponse {
  checkoutId: string;
  isSecureFlight: boolean;
}

/**
 * Extract checkoutId from one-shot-cart API response
 *
 * @param response - The one-shot-cart API response
 * @returns The checkoutId string or null if not found
 */
export function extractCheckoutId(response: any): string | null {
  try {
    // Handle the nested structure from sample.json
    if (response?.data?.createCart?.response?.checkoutId) {
      return response.data.createCart.response.checkoutId;
    }

    // Handle direct response structure (if API returns different format)
    if (response?.response?.checkoutId) {
      return response.response.checkoutId;
    }

    // Handle flat structure (fallback)
    if (response?.checkoutId) {
      return response.checkoutId;
    }
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Extract and determine isSecureFlight status from multiple flights
 *
 * Logic:
 * - If ANY flight has isSecureFlight = true, return true
 * - Only if ALL flights have isSecureFlight = false, return false
 *
 * @param response - The one-shot-cart API response
 * @returns boolean indicating overall secure flight status
 */
export function determineSecureFlightStatus(response: any): boolean {
  try {
    let flights: Record<string, any> = {};

    // Extract flights from nested structure (sample.json format)
    if (response?.data?.createCart?.dataList?.flights) {
      flights = response.data.createCart.dataList.flights;
    }
    // Handle direct dataList structure
    else if (response?.dataList?.flights) {
      flights = response.dataList.flights;
    }
    // Handle flat flights structure
    else if (response?.flights) {
      flights = response.flights;
    }

    if (Object.keys(flights).length === 0) {
      return false; // Default to false if no flights found
    }
    // Check each flight's isSecureFlight status
    const secureFlightStatuses: boolean[] = [];

    Object.entries(flights).forEach(([flightId, flightData]) => {
      const isSecureFlight = Boolean(flightData?.isSecureFlight);
      secureFlightStatuses.push(isSecureFlight);
    });

    // Logic: If ANY flight is secure, the overall status is secure
    const hasAnySecureFlight = secureFlightStatuses.some(
      (status) => status === true,
    );
    return hasAnySecureFlight;
  } catch (error) {
    return false; // Default to false on error
  }
}

/**
 * Process complete one-shot-cart response to extract both values
 *
 * @param response - The one-shot-cart API response
 * @returns Object with checkoutId and isSecureFlight or null if processing fails
 */
export function processCheckoutResponse(
  response: any,
): CheckoutDataResponse | null {
  try {
    const checkoutId = extractCheckoutId(response);
    const isSecureFlight = determineSecureFlightStatus(response);

    if (!checkoutId) {
      return null;
    }

    const result: CheckoutDataResponse = {
      checkoutId,
      isSecureFlight,
    };
    return result;
  } catch (error) {
    return null;
  }
}

/**
 * Validate checkout response structure
 *
 * @param response - The response to validate
 * @returns boolean indicating if the response has valid structure
 */
export function validateCheckoutResponse(response: any): boolean {
  if (!response) {
    return false;
  }

  const hasCheckoutId = extractCheckoutId(response) !== null;
  const hasFlights = !!(
    response?.data?.createCart?.dataList?.flights ||
    response?.dataList?.flights ||
    response?.flights
  );
  return hasCheckoutId && hasFlights;
}

/**
 * Utility to log detailed response structure for debugging
 *
 * @param response - The response to analyze
 */
export function debugCheckoutResponse(response: any): void {
  try {
    if (response?.data?.createCart) {
      if (response.data.createCart.dataList?.flights) {
        const flightIds = Object.keys(
          response.data.createCart.dataList.flights,
        );
        flightIds.forEach((id) => {
          const flight = response.data.createCart.dataList.flights[id];
        });
      }
    }
  } catch (error) {}
}
