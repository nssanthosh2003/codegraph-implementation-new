import { useGlobalStore } from '@/common/store/globalStore';
import { FareFamiliesResponse, FareFamilyData } from '@/modules/prime-booking/components/flights/models/FlightResultLists/fareFamilies.models';

export const useFareFamilies = () => {
  const fareFamiliesData = useGlobalStore((state) => state.fareFamiliesData);
  const isFareFamiliesLoaded = useGlobalStore((state) => state.isFareFamiliesLoaded);
  const loadFareFamilies = useGlobalStore((state) => state.loadFareFamilies);

  const getFareFamilyBySKU = (skuCode: string): FareFamilyData | null => {
    if (!fareFamiliesData || !Array.isArray(fareFamiliesData) || fareFamiliesData.length === 0) {
     if (!isFareFamiliesLoaded) {
       loadFareFamilies();
      }
      return null;
    }
    
    const found = fareFamiliesData.find(family => family?.SKUCode === skuCode);
    return found || null;
  };

  return {
    fareFamiliesData,
    isFareFamiliesLoaded,
    loadFareFamilies,
    getFareFamilyBySKU,
  };
};
