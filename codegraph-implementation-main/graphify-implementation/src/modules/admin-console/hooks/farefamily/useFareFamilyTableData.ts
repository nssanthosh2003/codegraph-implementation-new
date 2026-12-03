import { useMemo } from 'react';

export function useFareFamilyTableData(fareFamilies: any[], searchTerm: string, airlinecode: string) {
  return useMemo(() => {
    // Sort alphabetically by code for consistency
    const sortedFareFamilies = [...fareFamilies].sort((a, b) => a.code.localeCompare(b.code));

    // Filter fare families based on search term
    const filteredFareFamilies = searchTerm
      ? sortedFareFamilies.filter(fareFamily =>
          fareFamily.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fareFamily.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : sortedFareFamilies;

    return filteredFareFamilies.map(fareFamily => ({
      id: fareFamily.code, // Use code as ID for simpler lookup
      code: typeof fareFamily.code === 'string' ? fareFamily.code.trim() : fareFamily.code,
      name: typeof fareFamily.name === 'string' ? fareFamily.name.trim() : fareFamily.name,
      cabintypecode: fareFamily.cabintypes?.code || '',
      cabintypename: fareFamily.cabintypes?.name || '',
      airline: fareFamily.airline?.airlinecode || airlinecode,
      _dbData: fareFamily,
    }));
  }, [fareFamilies, searchTerm, airlinecode]);
}