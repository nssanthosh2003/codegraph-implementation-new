import { useMemo } from 'react';
import type { TripTypes } from 'src/shared/services/appconfig/types';

export function useTripTypeTableData(tripTypes: TripTypes[], searchTerm: string, airlinecode: string) {
  return useMemo(() => {
    // Sort alphabetically by code for consistency
    const sortedTripTypes = [...tripTypes].sort((a, b) => a.code.localeCompare(b.code));

    // Filter trip types based on search term
    const filteredTripTypes = searchTerm
      ? sortedTripTypes.filter(tripType =>
          tripType.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tripType.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : sortedTripTypes;

    return filteredTripTypes.map(tripType => ({
      id: tripType.code, // Use code as ID for simpler lookup
      code: typeof tripType.code === 'string' ? tripType.code.trim() : tripType.code,
      name: typeof tripType.name === 'string' ? tripType.name.trim() : tripType.name,
      isactive: tripType.is_active,
      airline: tripType.airline?.airlinecode || airlinecode,
      _dbData: tripType,
    }));
  }, [tripTypes, searchTerm, airlinecode]);
}
