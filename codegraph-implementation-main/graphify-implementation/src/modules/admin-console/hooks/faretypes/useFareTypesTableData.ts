import { useMemo } from 'react';
import type { FareType } from 'src/shared/services/appconfig/types';

/**
 * Hook for FareTypes table data processing
 * Handles filtering, sorting, and data transformation
 */
export function useFareTypesTableData(
  fareTypes: FareType[],
  searchTerm: string,
  airlinecode: string
) {
  return useMemo(() => {
    // Filter fare types based on search term
    const filteredFareTypes = searchTerm 
      ? fareTypes.filter(fareType => 
          fareType.cffcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fareType.farename.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fareType.country?.countrycode?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : fareTypes;
    
    // Sort fare types alphabetically by cffcode for consistent ordering
    const sortedFareTypes = [...filteredFareTypes].sort((a, b) => a.cffcode.localeCompare(b.cffcode));
      
    const transformedData = sortedFareTypes.map(fareType => ({
      id: fareType.cffcode, // Use cffcode as ID for simpler lookup
      'CFF Code': fareType.cffcode,
      'Fare Name': fareType.farename,
      'Country Code': fareType.country?.countrycode || 'N/A',
      ranking: fareType.ranking || 0,
      isactive: fareType.isactive ?? true,
      airline: fareType.airline?.airlinecode || airlinecode,
    }));
    
    return transformedData;
  }, [fareTypes, searchTerm, airlinecode]);
}