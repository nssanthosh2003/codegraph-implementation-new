/**
 * Custom hook for layover calculation
 * 
 * Extracts business logic for calculating and formatting layover time between flights.
 * This follows the coding standards by separating business logic from presentation logic.
 */

import { useMemo } from 'react';
import { orderConfirmationUtils } from '../../../../utils/orderConfirmationUtils';
import type { FlightSegment } from '../../../../types';

interface UseLayoverCalculationProps {
  segmentFlight: any;
  flights: FlightSegment[];
  flightIndex: number;
  dataLists: any;
}

export const useLayoverCalculation = ({
  segmentFlight,
  flights,
  flightIndex,
  dataLists
}: UseLayoverCalculationProps): string => {
  return useMemo(() => {
    // Only calculate layover for non-last flights
    if (flightIndex >= flights.length - 1) {
      return '';
    }

    const nextFlightData = dataLists?.flights?.[flights[flightIndex + 1].id];
    if (!nextFlightData) {
      return '';
    }

    const layoverMinutes = orderConfirmationUtils.calculateLayoverMinutes(segmentFlight, nextFlightData);
    if (layoverMinutes === null) {
      return '';
    }

    const arrAirportName = orderConfirmationUtils.getAirportDisplayNameFromLocation(
      dataLists?.location?.[segmentFlight?.arrival?.locationCode], 
      dataLists
    );

    return orderConfirmationUtils.formatLayoverDisplay(layoverMinutes, arrAirportName) || '';
  }, [segmentFlight, flights, flightIndex, dataLists]);
};