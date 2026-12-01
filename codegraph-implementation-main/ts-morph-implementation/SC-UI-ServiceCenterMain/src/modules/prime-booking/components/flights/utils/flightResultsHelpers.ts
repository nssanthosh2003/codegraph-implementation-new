import { Connection } from '../models/FlightResultLists/flightData.models';
import { shouldHideFlight, shouldHideFlightByTimeWindow, shouldHideFlightByDuration } from './flightFilter';
import { sortFlights, SortState } from './sortUtils';

/**
 * Get filtered flights with their original indices
 */
export const getFilteredFlightsWithIndices = (
  connection: Connection,
  selectedFilters: { stop?: string },
  selectedTimeWindow: string,
  selectedDuration: string
): Array<{ flight: any; originalIndex: number }> => {
  if (!connection?.response) return [];

  const filteredWithIndices: Array<{ flight: any; originalIndex: number }> = [];

  connection.response.forEach((flight, index) => {
    if (selectedFilters?.stop && shouldHideFlight(flight, selectedFilters.stop)) {
      return;
    }

    if (selectedTimeWindow && shouldHideFlightByTimeWindow(flight, selectedTimeWindow)) {
      return;
    }

    if (selectedDuration && shouldHideFlightByDuration(flight, selectedDuration)) {
      return;
    }

    filteredWithIndices.push({ flight, originalIndex: index });
  });

  return filteredWithIndices;
};

/**
 * Get filtered and sorted flights with indices
 */
export const getFilteredAndSortedFlights = (
  connection: Connection,
  selectedFilters: { stop?: string },
  selectedTimeWindow: string,
  selectedDuration: string,
  sortState: SortState
): Array<{ flight: any; originalIndex: number }> => {
  const filtered = getFilteredFlightsWithIndices(
    connection,
    selectedFilters,
    selectedTimeWindow,
    selectedDuration
  );

  const sortedFlights = sortFlights(filtered.map(f => f.flight), sortState);

  return sortedFlights.map(flight => {
    const original = filtered.find(f => f.flight === flight);
    return original ?? { flight, originalIndex: 0 };
  });
};

/**
 * Generate dynamic header information for flight results
 */
export const getDynamicHeaderInfo = (connection: Connection, activeIndex: number): string => {
  const boundNumber = activeIndex + 1;
  const origin = connection?.origin || '';
  const destination = connection?.destination || '';

  const firstFlight = connection?.response?.[0];
  const firstSegment = firstFlight?.segments?.[0];

  const departureDay = firstSegment?.depatureFormatedDay || '';
  const departureDate = firstSegment?.depatureFormatedDate || '';

  const routeInfo = `${origin} - ${destination}`;

  const dateInfo = departureDay && departureDate ? `${departureDay}, ${departureDate}` :
    departureDate ? departureDate :
      departureDay ? departureDay : '';

  return `Bound ${boundNumber} | ${routeInfo}${dateInfo ? ` | ${dateInfo}` : ''}`;
};

/**
 * Calculate dynamic width based on column count
 */
export const getDynamicWidth = (columnCount: number): string => {
  if (columnCount === 1) return '239px';
  if (columnCount === 2) return '478px';
  return '500px';
};
