import { useQuery, useMutation } from '@apollo/client';
import { GET_SERVICES_DROPDOWN, CREATE_SKU_TYPE, UPDATE_SKU_TYPE, DELETE_SKU_TYPE } from './graphql';

export interface SKUTypeInput {
  id?: number;
  oldName?: string;
  newName?: string;
  name?: string;
  capping?: number;
  level?: string;
}

export interface SkuTypeDropdown {
  id?: number;
  name: string;
  capping?: number;
  level?: string;
}

export interface SkuTypeResponse {
  id?: number;
  name?: string;
  capping?: number;
  level?: string;
}

export interface ServicesDropDown {
  skuTypes: SkuTypeDropdown[];
  skuCategories: any[];
}

// Get SKU Types from combined dropdown (like LocationTable pattern)
export function useGetSkuTypes() {
  const { data, loading, error, refetch } = useQuery<{ getServicesDropDown: ServicesDropDown }>(GET_SERVICES_DROPDOWN);
  
  return {
    data: { getSkuTypes: data?.getServicesDropDown?.skuTypes || [] },
    loading,
    error,
    refetch
  };
}

export function useCreateSkuType() {
  return useMutation<{ createSkuType: SkuTypeResponse }, { input: SKUTypeInput }>(
    CREATE_SKU_TYPE
  );
}

export function useUpdateSkuType() {
  return useMutation<{ updateSkuType: SkuTypeResponse }, { input: SKUTypeInput }>(
    UPDATE_SKU_TYPE
  );
}

export function useDeleteSkuType() {
  return useMutation<{ deleteSkuType: string }, { input: string }>(
    DELETE_SKU_TYPE
  );
}