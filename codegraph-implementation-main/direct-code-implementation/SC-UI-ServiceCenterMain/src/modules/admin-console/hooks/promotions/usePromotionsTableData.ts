import { useMemo } from 'react';
import type { Promocode } from 'src/shared/services/appconfig/types';
import { buildExistingPromocodeInput, generatePromocodeId } from '../../utils/promotions';

export function usePromotionsTableData(promocodes: Promocode[], searchTerm: string) {
  // Transform data for table display
  const tableData = useMemo(() => {
    const filteredPromocodes = searchTerm 
      ? promocodes.filter((promocode: Promocode) => 
          promocode.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (promocode.name && promocode.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (promocode.description && promocode.description.toLowerCase().includes(searchTerm.toLowerCase()))
        )
      : promocodes;
      
    return filteredPromocodes.map((promocode: Promocode) => {
      // Use combination of code + passengertypes for unique identification as per backend requirement
      const uniqueId = generatePromocodeId(promocode);
      
      const row = {
        id: uniqueId, // Use combination as unique identifier
        ...buildExistingPromocodeInput(promocode)
      };
      
      return row;
    });
  }, [promocodes, searchTerm]);

  // Create passenger type mapping for dropdown options
  const passengerTypeMapping = useMemo(() => {
    const mapping: { [code: string]: string } = {};
    promocodes.forEach((promocode: Promocode) => {
      if (promocode.passengertypes?.code && promocode.passengertypes?.name) {
        mapping[promocode.passengertypes.code] = promocode.passengertypes.name;
      }
    });
    return mapping;
  }, [promocodes]);

  return {
    tableData,
    passengerTypeMapping
  };
}
