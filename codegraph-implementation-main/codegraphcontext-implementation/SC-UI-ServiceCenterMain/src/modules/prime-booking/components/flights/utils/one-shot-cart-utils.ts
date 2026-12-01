/**
 * One-Shot Cart Response Handler Utilities
 *
 * Handles processing of one-shot cart API responses and updates the global store
 * with checkout ID and secure flight status values.
 */

import { useGlobalStore } from "@/common/store/store/globalStore";

// Error state for toaster
let cartErrorMessage: string | null = null;
let cartErrorCallback: ((message: string) => void) | null = null;

export function setCartErrorCallback(callback: (message: string) => void) {
  cartErrorCallback = callback;
}

export function getCartErrorMessage(): string | null {
  return cartErrorMessage;
}

export function clearCartErrorMessage() {
  cartErrorMessage = null;
}

/**
 * Extract error message from nested cart error response structure
 */
function extractCartErrorMessage(error: any): string {
  try {
    // Check for errors array in response
    if (
      error?.errors &&
      Array.isArray(error.errors) &&
      error.errors.length > 0
    ) {
      const firstError = error.errors[0];
      if (firstError.message) {
        const message = firstError.message;
        // Check if message contains nested JSON after status code
        const statusCodeMatch = message.match(/^\d+\s*-\s*(.+)$/);
        if (statusCodeMatch) {
          const jsonString = statusCodeMatch[1];

          try {
            const nestedError = JSON.parse(jsonString);

            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) {
                return innerError.message;
              }
            }
          } catch (parseError) {}
        }

        // Try to find any JSON in the message
        const jsonMatch = message.match(/\{.*\}/);
        if (jsonMatch) {
          try {
            const nestedError = JSON.parse(jsonMatch[0]);
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) {
                return innerError.message;
              }
            }
          } catch (parseError) {}
        }

        return message;
      }
    }

    // Check for direct message
    if (error?.message) {
      return extractCartErrorMessage({ errors: [{ message: error.message }] });
    }

    return "Cart operation failed";
  } catch (err) {
    return "Cart operation failed";
  }
}

/**
 * Passenger data structure from one-shot cart response
 */
export interface CartResponsePassenger {
  passengerId: string;
  passengerTypeCode: string;
  id?: string;
}

/**
 * Air connection data structure from one-shot cart response
 */
export interface CartResponseAirConnection {
  id: string;
  originLocationCode?: string|null
  destinationLocationCode?: string|null
  flights: Array<{ id: string; bookingClass?: string|null }>;
}

export function getConnectionKey(origin: string, destination: string): string {
  return `${origin.trim().toUpperCase()}-${destination.trim().toUpperCase()}`;
}
 
export function bookingClassByRoutes(
  connections: ReadonlyArray<{
    originLocationCode?: string | null;
    destinationLocationCode?: string | null;
    flights?: ReadonlyArray<{ bookingClass?: string | null } | null> | null;
  } | null>,
): Record<string, string[]> {
  return connections.reduce<Record<string, string[]>>((bookingClassesByRoute, connection) => {
    if (!connection) {
      return bookingClassesByRoute;
    }
 
    const origin = connection.originLocationCode;
    const destination = connection.destinationLocationCode;
 
    if (!origin || !destination) {
      return bookingClassesByRoute;
    }
 
    const routeKey = getConnectionKey(origin, destination);
    const bookingClasses = (connection.flights || [])
      .filter((flight): flight is { bookingClass?: string | null } => Boolean(flight))
      .map((flight) => flight.bookingClass)
      .filter((bookingClass): bookingClass is string => Boolean(bookingClass));
 
    bookingClassesByRoute[routeKey] = [
      ...new Set([...(bookingClassesByRoute[routeKey] || []), ...bookingClasses]),
    ];
    return bookingClassesByRoute;
  }, {});
}
/**
 * Air section data structure from one-shot cart response
 */
export interface CartResponseAir {
  isSecureFlight?: boolean;
  connections?: CartResponseAirConnection[];
}

/**
 * Main response structure from one-shot cart API
 */
export interface CartResponse {
  checkoutId?: string;
  isSecureFlight?: boolean;
  air?: CartResponseAir;
  passengers?: CartResponsePassenger[];
}

/**
 * Complete one-shot cart API response structure
 */
export interface OneShotCartResponse {
  response?: CartResponse;
  dataList?: {
    flights?: Record<string, any>;
  };
}

/**
 * Result of processing one-shot cart response
 */
export interface ProcessCartResponseResult {
  checkoutId: string | null;
  isSecureFlight: boolean;
  success: boolean;
}

/**
 * Extracted checkout data structure
 */
export interface ExtractedCheckoutData {
  checkoutId: string | null;
  isSecureFlight: boolean;
  passengers: CartResponsePassenger[];
  airConnections: CartResponseAirConnection[];
}

/**
 * Cart response validation result
 */
export interface CartResponseValidation {
  isValid: boolean;
  errors: string[];
}

/**
 * Process one-shot cart API response and update global store
 * Extracts checkoutId and isSecureFlight values and stores them
 */
export function processOneShotCartResponse(
  cartResponse: OneShotCartResponse,
): ProcessCartResponseResult {
  try {
    if (!cartResponse || !cartResponse.response) {
      const errorMsg = "Invalid cart response: Missing response data";
      cartErrorMessage = errorMsg;
      if (cartErrorCallback) cartErrorCallback(errorMsg);
      return { checkoutId: null, isSecureFlight: false, success: false };
    }

    const response = cartResponse.response;
    const checkoutId = response.checkoutId || null;

    // Check for secure flight status in air section
    const isSecureFlight =
      response.air?.isSecureFlight || response.isSecureFlight || false;

    // Update global store with the extracted values
    const globalStore = useGlobalStore.getState();
    globalStore.setOneShotCartResponse(cartResponse);

    return {
      checkoutId,
      isSecureFlight,
      success: true,
    };
  } catch (error: any) {
    const errorMsg = extractCartErrorMessage(error);
    cartErrorMessage = errorMsg;
    if (cartErrorCallback) cartErrorCallback(errorMsg);
    return { checkoutId: null, isSecureFlight: false, success: false };
  }
}

/**
 * Extract checkout data from cart response
 * Returns the essential checkout information
 */
export function extractCheckoutData(
  cartResponse: OneShotCartResponse,
): ExtractedCheckoutData {
  const defaultResponse: ExtractedCheckoutData = {
    checkoutId: null,
    isSecureFlight: false,
    passengers: [],
    airConnections: [],
  };

  if (!cartResponse?.response) {
    return defaultResponse;
  }

  const response = cartResponse.response;

  return {
    checkoutId: response.checkoutId || null,
    isSecureFlight:
      response.air?.isSecureFlight || response.isSecureFlight || false,
    passengers: response.passengers || [],
    airConnections: response.air?.connections || [],
  };
}

/**
 * Update global store with cart response data
 * Handles the complete integration with global store
 */
export function updateGlobalStoreWithCart(
  cartResponse: OneShotCartResponse,
): boolean {
  try {
    const { checkoutId, isSecureFlight, passengers } =
      extractCheckoutData(cartResponse);

    if (!checkoutId) {
      return false;
    }

    const globalStore = useGlobalStore.getState();

    // Update checkout data
    globalStore.setCheckoutData(checkoutId, isSecureFlight);

    // Update passengers ONLY if not already populated by user in passenger details step
    // Preserve user-entered passenger information during payment/order confirmation flow
    const existingPassengers = globalStore.passengers || [];
    const hasUserEnteredPassengers = existingPassengers.length > 0;
    
    if (passengers && passengers.length > 0 && !hasUserEnteredPassengers) {
      // Convert passengers to the format expected by global store
      const convertedPassengers = passengers.map(
        (p: CartResponsePassenger) => ({
          id: p.passengerId || p.id || "",
          passengerId: p.passengerId,
          passengerTypeCode: p.passengerTypeCode,
          oldPassengerId: p.passengerId,
          ...p,
        }),
      );

      globalStore.setPassengers(convertedPassengers);
    }

    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Validate cart response structure
 * Checks if the response has the expected structure
 */
export function validateCartResponse(
  cartResponse: OneShotCartResponse,
): CartResponseValidation {
  const errors: string[] = [];

  if (!cartResponse) {
    errors.push("Cart response is null or undefined");
  } else {
    if (!cartResponse.response) {
      errors.push('Cart response missing "response" property');
    } else {
      if (!cartResponse.response.checkoutId) {
        errors.push("Missing checkoutId in response");
      }

      if (
        !cartResponse.response.passengers ||
        !Array.isArray(cartResponse.response.passengers)
      ) {
        errors.push("Missing or invalid passengers array");
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
