
/**
 * Returns a flat list of translated service strings for a given SKU.
 * - Loops through all service codes in the SKU (across all flights)
 * - Uses Strapi translations via translation cache
 * - Handles quantity logic internally
 *
 * @param sku SKU object (should have a 'services' array as in Amadeus response)
 * @param servicesObj The full services object from dataLists.services
 * @returns string[] List of translated service strings
 *
 * Usage in your component:
 *   import { getTranslatedServicesForSKU, setTranslationCache } from './service-utils';
 *   import { useI18n } from '@/contexts/i18n-context';
 *   
 *   const { labels } = useI18n();
 *   
 *   // Set translation cache first (do this in useEffect)
 *   React.useEffect(() => {
 *     setTranslationCache(labels);
 *   }, [labels]);
 *   
 *   // Then use the function
 *   const services = getTranslatedServicesForSKU(sku, dataLists.services);
 *   services.map(service => <div>{service}</div>)
 */

import { type HomeLabels } from '@/types/home-labels';

// Cache for translations - populated from React components
let translationCache: HomeLabels | null = null;

// Function to set translations from React components that have access to useI18n
export function setTranslationCache(labels: HomeLabels | null) {
  translationCache = labels;
}

// Helper function to get translation from Strapi cache
const getTranslation = (key: string, fallback: string): string => {
  try {
    // Return translation if found in cache, otherwise return fallback
    return (translationCache as any)?.[key] || fallback;
  } catch (error) {
    console.warn('Failed to get translation for key:', key, error);
    return fallback;
  }
};

export function getTranslatedServicesForSKU(
  sku: any,
  servicesObj: Record<string, any>
): string[] {
  if (!sku || !Array.isArray(sku.services) || !servicesObj) return [];

  // Helper: format a single service object
  function formatService(serviceData: any, serviceKey: string): string | null {
    if (!serviceData) return null;
    if (typeof serviceData === 'object' && serviceData.serviceType) {
      const serviceDescription = serviceData.serviceDescription;
      const serviceCode = serviceData.serviceCode || serviceKey;
      const translatedServiceType = getTranslation(serviceCode, serviceData.serviceType);

      // Handle quantity-based services
      if (Array.isArray(serviceDescription) && serviceDescription[0]?.quantity !== undefined) {
        const quantity = serviceDescription[0].quantity;
        if (typeof quantity === 'number') {
          if (quantity <= 0) return null;
          if (quantity > 0) return `${quantity} x ${translatedServiceType}`;
        }
      }
      // If no quantity field exists, display translated service type
      return translatedServiceType;
    }
    return String(serviceData);
  }

  // Collect all unique service codes from all flights in this SKU
  const allServiceCodes = sku.services
    .flatMap((segmentService: any) => Array.isArray(segmentService.services) ? segmentService.services : [])
    .filter(Boolean);
  const uniqueServiceCodes = Array.from(new Set(allServiceCodes));

  // Format and translate each service
  const translatedServices = uniqueServiceCodes
    .map(code => typeof code === 'string' ? formatService(servicesObj[code], code) : null)
    .filter(Boolean) as string[];

  return translatedServices;
}

/**
 * Function to improve amenities text formatting
 */
export const formatAmenityText = (amenityStrings: string[]): string => {
  if (!amenityStrings || amenityStrings.length === 0) return '';
  
  // Combine all strings and improve formatting
  let combinedText = amenityStrings.join(' ').trim();
  
  // Replace common technical terms with more user-friendly language
  combinedText = combinedText
    // Fix capitalization and technical terms
    .replace(/FOOD_AVAILABLE/g, 'Food available')
    .replace(/NON_ALCOHOLIC/g, 'Non-alcoholic beverages')
    .replace(/ALCOHOLIC/g, 'Alcoholic beverages')
    .replace(/FULL wifi coverage/g, 'Full WiFi coverage')
    .replace(/wifi coverage/g, 'WiFi coverage')
    .replace(/INCHES/g, 'inches')
    .replace(/NORMAL/g, 'normal')
    .replace(/FULL_FLAT/g, 'full-flat')
    
    // Improve grammar and sentence structure
    .replace(/power type option is not provided non-chargeable/g, 'Power outlets are not available')
    .replace(/power type option is not provided chargeable/g, 'Power outlets are not available')
    .replace(/power type option is provided non-chargeable/g, 'Free power outlets available')
    .replace(/power type option is provided chargeable/g, 'Power outlets available (charges may apply)')
    
    // Clean up redundant text
    .replace(/\s+/g, ' ')
    .trim();
    
  // Capitalize first letter
  return combinedText.charAt(0).toUpperCase() + combinedText.slice(1);
};

/**
 * Process service data to extract meaningful information
 */
export const processServiceData = (serviceKey: string, flightSearchResponse: any): string[] => {
  if (!serviceKey || !flightSearchResponse) return [];
  
  const serviceData = flightSearchResponse?.dataLists?.services?.[serviceKey];
  if (!serviceData) return [];
  
  try {
    const serviceDescription = serviceData.serviceDescription;
    
    if (Array.isArray(serviceDescription) && serviceDescription.length > 0) {
      const baggage = serviceDescription[0];
      const descriptions: string[] = [];
      
      // Handle different baggage types
      if (baggage.baggageAllowances) {
        baggage.baggageAllowances.forEach((allowance: any) => {
          if (allowance.baggageCharacteristic) {
            allowance.baggageCharacteristic.forEach((char: any) => {
              if (char.characteristic === 'checked' && char.policyDetails) {
                const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
                if (weightPolicy) descriptions.push(`${weightPolicy.value}kg checked baggage`);
              } else if (char.characteristic === 'carryon' && char.policyDetails) {
                const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
                if (weightPolicy) descriptions.push(`${weightPolicy.value}kg carry-on`);
              } else if (char.characteristic === 'personal' && char.policyDetails) {
                const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
                if (weightPolicy) descriptions.push(`${weightPolicy.value}kg personal item`);
              }
            });
          }
        });
      }
      
      return descriptions;
    }
    
    // Handle other service types
    if (serviceData.serviceType) {
      const formattedServiceType = String(serviceData.serviceType)
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, l => l.toUpperCase());
      
      if (Array.isArray(serviceDescription) && serviceDescription.length > 0) {
        const quantity = serviceDescription[0].quantity;
        const weightUnit = serviceDescription[0].weightUnit;
        
        if (typeof quantity === 'number') {
          if (quantity <= 0) return [];
          
          const displayText = weightUnit ? 
            `${quantity}${weightUnit} ${formattedServiceType}` : 
            `${quantity} x ${formattedServiceType}`;
          
          return [displayText];
        }
      }
      
      return [formattedServiceType];
    }
    
    // Fallback: return any meaningful data
    const meaningfulData = Object.entries(serviceData)
      .filter(([key, value]) => {
        return key !== 'serviceCode' && 
               key !== 'serviceType' && 
               value !== null && 
               value !== undefined && 
               value !== '';
      })
      .map(([key, value]) => `${key}: ${value}`);
      
    return meaningfulData.length > 0 ? meaningfulData : [String(serviceData)];
    
  } catch (error) {
    console.warn('Error processing service data:', error);
    return [String(serviceData)];
  }
};
