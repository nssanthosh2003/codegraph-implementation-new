import { useMemo } from 'react';
import type { PassengerTypes } from 'src/shared/services/appconfig/types';

export interface PassengerTableRow {
  id: string;
  type: string;
  minAge: number;
  maxAge: number;
  count: number;
}

/**
 * Transform passenger types data for table display
 */
export function usePassengerConfigurationTableData(
  passengerTypes: PassengerTypes[] | undefined,
  searchTerm: string = ''
) {
  return useMemo(() => {
    if (!passengerTypes || !Array.isArray(passengerTypes)) {
      return {
        tableData: [],
        passengerTypesMap: {}
      };
    }

    const map: { [key: string]: PassengerTypes } = {};
    
    const transformedData = passengerTypes.map((passenger) => {
      map[passenger.code] = passenger;
      return {
        id: passenger.code,
        type: passenger.name || passenger.code || 'Unknown',
        minAge: passenger.age_lower_bound || 0,
        maxAge: passenger.age_upper_bound || 0,
        count: passenger.count || 0
      };
    });

    // Filter data based on search term
    const filteredData = searchTerm
      ? transformedData.filter((item) =>
          item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.id.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : transformedData;

    return {
      tableData: filteredData,
      passengerTypesMap: map
    };
  }, [passengerTypes, searchTerm]);
}