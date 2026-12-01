import { useMemo } from 'react';
import type { FrequentFlyerPrograms } from 'src/shared/services/appconfig/types';

/**
 * Hook for LoyaltyProgram table data processing
 * Handles filtering, sorting, and data transformation
 */
export function useLoyaltyProgramTableData(
  frequentFlyerPrograms: FrequentFlyerPrograms[],
  searchTerm: string
) {
  return useMemo(() => {
    // Filter programs based on search term
    const filteredPrograms = searchTerm 
      ? frequentFlyerPrograms.filter((program: FrequentFlyerPrograms) => 
          program.companycode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          program.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : frequentFlyerPrograms;
      
    const transformedData = filteredPrograms.map((program: FrequentFlyerPrograms) => ({
      id: program.companycode,
      companycode: program.companycode,
      name: program.name,
      is_active: program.is_active,
      _dbData: program,
    }));
    
    return transformedData;
  }, [frequentFlyerPrograms, searchTerm]);
}