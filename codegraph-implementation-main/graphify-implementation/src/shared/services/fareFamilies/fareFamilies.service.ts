import { FareFamiliesResponse } from '@/modules/prime-booking/components/flights/models/FlightResultLists/fareFamilies.models';

const FARE_FAMILIES_URL = process.env.FLIGHT_FARE_FAMLIES || 'aaistrapitest.northeurope.cloudapp.azure.com/api/fare-families';

export async function fetchFareFamilies(): Promise<FareFamiliesResponse | null> {
  try {
    const url = FARE_FAMILIES_URL.startsWith('http') 
      ? FARE_FAMILIES_URL 
      : `https://${FARE_FAMILIES_URL}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch fare families: ${response.statusText}`);
    }
    
    const rawData = await response.json();
    
    // Check if response has Strapi structure with lowercase 'farefamily'
    if (rawData.data && Array.isArray(rawData.data) && rawData.data[0]?.farefamily) {
      let fareFamiliesObj = rawData.data[0].farefamily;
      
      // If farefamily is itself a nested Strapi response, drill deeper
      if (fareFamiliesObj?.data && Array.isArray(fareFamiliesObj.data) && fareFamiliesObj.data[0]?.farefamily) {
        fareFamiliesObj = fareFamiliesObj.data[0].farefamily;
      }
      
      const transformedData: FareFamiliesResponse = Object.entries(fareFamiliesObj).map(([skuCode, fareData]: [string, any]) => ({
        SKUCode: skuCode,
        FareFamilyName: fareData.FareFamilyName,
        AirlineCode: fareData.AirlineCode,
        benefits: fareData.benefits ?? {},
        termsAndConditions: fareData.termsAndConditions ?? {},
      }));
      
      return transformedData;
    }
    
    // Check if response has Strapi structure with capital 'FareFamilies' (fallback)
    if (rawData.data && Array.isArray(rawData.data) && rawData.data[0]?.attributes?.FareFamilies) {
      const fareFamiliesObj = rawData.data[0].attributes.FareFamilies;
      
      const transformedData: FareFamiliesResponse = Object.entries(fareFamiliesObj).map(([skuCode, fareData]: [string, any]) => ({
        SKUCode: skuCode,
        FareFamilyName: fareData.FareFamilyName,
        AirlineCode: fareData.AirlineCode,
        benefits: fareData.benefits ?? {},
        termsAndConditions: fareData.termsAndConditions ?? {},
      }));
      return transformedData;
    }
    
    // Fallback: plain object
    if (typeof rawData === 'object' && !Array.isArray(rawData) && !rawData.data) {
      const transformedData: FareFamiliesResponse = Object.entries(rawData).map(([skuCode, fareData]: [string, any]) => ({
        SKUCode: skuCode,
        FareFamilyName: fareData.FareFamilyName,
        AirlineCode: fareData.AirlineCode,
        benefits: fareData.benefits ?? {},
        termsAndConditions: fareData.termsAndConditions ?? {},
      }));
      return transformedData;
    }
    
   return null;
  } catch (error) {
    return null;
  }
}

