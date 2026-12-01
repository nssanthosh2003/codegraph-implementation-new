import { useState } from 'react';
import { ServiceCatalogueService } from '@/shared/services/serviceCatalogue';
import { Response } from '@/shared/services/serviceCatalogue/api.models';

export interface ServiceCatalogueUtilsProps {
  checkoutId?: string;
  flightIds?: string[];
  passengerIds?: string[];
}

export interface ServiceCatalogueState {
  serviceCatalogueData: Response | null;
  isLoading: boolean;
  error: string | null;
  hasData: boolean;
}

/**
 * Validate and clean API response data to prevent normalization issues
 * @param apiData - Raw API response data
 * @returns Cleaned response data or null if invalid
 */
export function validateAndCleanAPIResponse(apiData: any): Response | null {
  try {
    if (!apiData || !apiData.connections) {
      console.warn('⚠️ Invalid API response structure');
      return null;
    }

    // Check for Apollo Client normalization issues (__ref properties)
    const hasReferences = JSON.stringify(apiData).includes('__ref');
    if (hasReferences) {
      console.error('❌ Apollo Client normalization issue detected: SKUs contain __ref instead of actual data');
      
      // Attempt to resolve references if possible
      const cleanedData = resolveApolloReferences(apiData);
      if (cleanedData) {
        return cleanedData;
      }
      
      return null;
    }

    return apiData as Response;
  } catch (error) {
    console.error('❌ Error validating API response:', error);
    return null;
  }
}

/**
 * Attempt to resolve Apollo Client __ref issues
 * @param data - Data potentially containing __ref properties
 * @returns Cleaned data or null if resolution fails
 */
function resolveApolloReferences(data: any): Response | null {
  try {
    // For now, return null to force fallback behavior
    // TODO: Implement reference resolution if needed
    console.warn('🔄 Reference resolution not implemented, falling back to no-cache fetch');
    return null;
  } catch (error) {
    console.error('❌ Failed to resolve Apollo references:', error);
    return null;
  }
}
/**
 * Fetch service catalogue data from API with normalization issue prevention
 * @param props - Service catalogue input parameters
 * @returns Promise with service catalogue response
 */
export async function fetchServiceCatalogueData(
  props: ServiceCatalogueUtilsProps
): Promise<{ data: Response | null; error: string | null }> {
  try {
    const catalogueInput = {
      checkoutId: props.checkoutId || ''
    };

    const response = await ServiceCatalogueService.fetchServicesCatalogue(catalogueInput);
    
    // ✅ Check for GraphQL errors first
    if (response.errors && response.errors.length > 0) {
      const apiError = response.errors[0]?.message || response.errors[0]?.code || 'GraphQL API error';
      console.error('❌ GraphQL Error:', apiError);
      return { data: null, error: apiError };
    }
    
    if (response.data) {
      // ✅ Validate and clean the response data
      const cleanedData = validateAndCleanAPIResponse(response.data);
      if (!cleanedData) {
        return { data: null, error: 'API returned invalid data structure or normalization issues detected' };
      }
      return { data: cleanedData, error: null };
    } else {
      return { data: null, error: 'No service catalogue data received from API' };
    }
  } catch (error) {
    let errorMessage = 'Network request failed';
    
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else if (error && typeof error === 'object') {
      errorMessage = (error as any).message || (error as any).error || 'Request failed';
    }
    
    return { 
      data: null, 
      error: errorMessage
    };
  }
}

/**
 * Hook for managing service catalogue state with API integration
 * Stores actual API response data in models without fallback dependencies
 * @param props - Service catalogue input parameters with checkoutId from one-shot-cart
 * @returns Service catalogue state and utilities with proper API response storage
 */
export function useServiceCatalogueData(
  props: ServiceCatalogueUtilsProps
) {
  const [state, setState] = useState<ServiceCatalogueState>({
    serviceCatalogueData: null,
    isLoading: false,
    error: null,
    hasData: false
  });

  const fetchServiceCatalogueFromAPI = async () => {
    if (!props.checkoutId || props.checkoutId.trim() === '') {
      setState(prev => ({ 
        ...prev, 
        serviceCatalogueData: null,
        error: 'CheckoutId is required to fetch service catalogue data',
        hasData: false
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const apiResponse = await fetchServiceCatalogueData(props);
     
      setState({
        serviceCatalogueData: apiResponse.data,
        isLoading: false,
        error: apiResponse.error,
        hasData: apiResponse.data !== null
      });
    } catch (error) {
      console.error('❌ Service catalogue fetch failed:', error);
      setState({
        serviceCatalogueData: null,
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        hasData: false
      });
    }
  };

  return {
    ...state,
    fetchServiceCatalogueFromAPI
  };
}

/**
 * Get service catalogue data stored in models
 * @param state - Current service catalogue state
 * @returns Service catalogue data or null if not available
 */
export function getStoredServiceCatalogueData(state: ServiceCatalogueState): Response | null {
  return state.serviceCatalogueData;
}

/**
 * Check if service catalogue data is available in models
 * @param state - Current service catalogue state 
 * @returns Boolean indicating if valid data is stored
 */
export function hasValidServiceCatalogueData(state: ServiceCatalogueState): boolean {
  return state.hasData && state.serviceCatalogueData !== null;
}

// Export all utilities
export default {
  fetchServiceCatalogueData,
  useServiceCatalogueData,
  getStoredServiceCatalogueData,
  hasValidServiceCatalogueData
};