import { useQuery, useMutation } from '@apollo/client';
import { GET_SERVICES_DROPDOWN, CREATE_SKU_CATEGORY, UPDATE_SKU_CATEGORY, DELETE_SKU_CATEGORY } from './graphql';

export interface SKUCategoryInput {
  skuType: string;
  skuCategories: {
    name: string;
    ranking?: number;
  }[];
}

export interface SKUCategoryUpdateInput {
  name: string;
  ranking?: number;
  skuTypeName: string;
}

export interface SkuCategoryDropdown {
  name: string;
  skuTypeName: string;
  ranking?: number;
}

export interface SkuCategoryResponse {
  name: string;
  ranking?: number;
  sku_type_id: number;
}

export interface ServicesDropDown {
  skuTypes: any[];
  skuCategories: SkuCategoryDropdown[];
}

// Get SKU Categories from combined dropdown (like LocationTable pattern)
export function useGetSkuCategories() {
  const { data, loading, error, refetch } = useQuery<{ getServicesDropDown: ServicesDropDown }>(GET_SERVICES_DROPDOWN);
  
  return {
    data: { getSkuCategories: data?.getServicesDropDown?.skuCategories || [] },
    loading,
    error,
    refetch
  };
}

export function useCreateSkuCategory() {
  return useMutation<{ createSkucategory: SkuCategoryResponse[] }, { input: SKUCategoryInput }>(
    CREATE_SKU_CATEGORY
  );
}

export function useUpdateSkuCategory() {
  return useMutation<{ updateSkucategory: SkuCategoryResponse[] }, { input: SKUCategoryUpdateInput }>(
    UPDATE_SKU_CATEGORY
  );
}

export function useDeleteSkuCategory() {
  return useMutation<{ deleteSkuCategory: string }, { input: string }>(
    DELETE_SKU_CATEGORY
  );
}