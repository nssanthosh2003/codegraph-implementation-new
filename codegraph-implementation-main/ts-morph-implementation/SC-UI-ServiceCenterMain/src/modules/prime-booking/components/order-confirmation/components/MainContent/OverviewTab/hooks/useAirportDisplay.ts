/**
 * Custom hook for airport display name calculation
 * 
 * Extracts business logic for getting and formatting airport display names.
 * This follows the coding standards by separating business logic from presentation logic.
 */

import { useMemo } from 'react';
import { orderConfirmationUtils } from '../../../../utils/orderConfirmationUtils';

interface UseAirportDisplayProps {
  segment: any;
  dataLists: any;
}

export const useAirportDisplay = ({ segment, dataLists }: UseAirportDisplayProps) => {
  return useMemo(() => {
    const depAirportName = orderConfirmationUtils.getAirportDisplayNameFromLocation(
      dataLists?.location?.[segment?.departure?.locationCode], 
      dataLists
    );

    const arrAirportName = orderConfirmationUtils.getAirportDisplayNameFromLocation(
      dataLists?.location?.[segment?.arrival?.locationCode], 
      dataLists
    );

    return {
      departure: depAirportName,
      arrival: arrAirportName
    };
  }, [segment, dataLists]);
};