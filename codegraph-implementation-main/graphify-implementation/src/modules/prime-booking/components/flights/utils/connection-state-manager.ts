import { Connection } from "../models/FlightResultLists/flightData.models";

/**
 * Connection State Manager
 * Manages connection button states and data switching for multi-bound flights
 */

export interface ConnectionButtonState {
  index: number;
  isPrimary: boolean;
  isDisabled: boolean;
  hasData: boolean;
}

/**
 * Get button states for all connections
 * @param connections - Array of connections
 * @param activeIndex - Currently active connection index
 * @returns Array of button states
 */
export function getConnectionButtonStates(
  connections: Connection[],
  activeIndex: number,
): ConnectionButtonState[] {
  return connections.map((connection, index) => {
    const hasResponse = !!(
      connection.response &&
      Array.isArray(connection.response) &&
      connection.response.length > 0
    );
    const hasSelectedFlight = !!(
      connection.selectedFlightId && connection.selectedFlightId.length > 0
    );
    const isCartCreated = !!(connection as any).isCartCreated;
    const hasData = hasResponse || hasSelectedFlight || isCartCreated;

    const isPrimary = index === activeIndex;
    // Enable button if it has data OR if it's the first connection (always enabled)
    const isDisabled = index === 0 ? false : !hasData;

    return {
      index,
      isPrimary,
      isDisabled,
      hasData,
    };
  });
}

/**
 * Get the active connection data for display
 * @param connections - Array of connections
 * @param activeIndex - Currently active connection index
 * @returns Active connection
 */
export function getActiveConnectionData(
  connections: Connection[],
  activeIndex: number,
): Connection {
  const activeConnection = connections[activeIndex];

  return activeConnection;
}

/**
 * Handle connection button click
 * @param connections - Array of connections
 * @param clickedIndex - Index of clicked button
 * @param currentActiveIndex - Current active index
 * @returns New active index or null if click should be ignored
 */
export function handleConnectionButtonClick(
  connections: Connection[],
  clickedIndex: number,
  currentActiveIndex: number,
): number | null {
  const clickedConnection = connections[clickedIndex];

  // Don't allow click if no data (check response, selectedFlightId, and cart creation)
  const hasData =
    (clickedConnection?.response && clickedConnection.response.length > 0) ||
    (clickedConnection?.selectedFlightId &&
      clickedConnection.selectedFlightId.length > 0) ||
    !!(clickedConnection as any)?.isCartCreated;

  if (!hasData) {
    return null;
  }

  // If clicking the same button, no change needed
  if (clickedIndex === currentActiveIndex) {
    return null;
  }

  return clickedIndex;
}

/**
 * Update connection after fare card continue
 * @param connections - Array of connections
 * @param currentIndex - Current connection index
 * @param nextIndex - Next connection index
 * @returns Updated connections array and new active index
 */
export function updateConnectionsAfterContinue(
  connections: Connection[],
  currentIndex: number,
  nextIndex: number,
): { updatedConnections: Connection[]; newActiveIndex: number } {
  // If there's a next connection, switch to it
  if (nextIndex < connections.length) {
    return {
      updatedConnections: connections,
      newActiveIndex: nextIndex,
    };
  }

  // No more connections, stay on current
  return {
    updatedConnections: connections,
    newActiveIndex: currentIndex,
  };
}

/**
 * Check if should enable next connection after API call
 * @param connections - Array of connections
 * @param currentIndex - Current connection index
 * @param apiResponse - API response data
 * @returns Whether next connection should be enabled
 */
export function shouldEnableNextConnection(
  connections: Connection[],
  currentIndex: number,
  apiResponse: any,
): boolean {
  const nextIndex = currentIndex + 1;

  // Enable next if it exists and API returned data
  const shouldEnable =
    nextIndex < connections.length &&
    apiResponse?.response &&
    apiResponse.response.length > 0;
  return shouldEnable;
}
