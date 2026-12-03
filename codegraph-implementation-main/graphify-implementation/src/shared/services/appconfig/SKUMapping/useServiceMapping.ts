// useServices.ts - React hooks for hierarchical SKU management (Type → Category → SKU)
import { useQuery, useMutation } from '@apollo/client';
import {
  GET_SERVICES_DROPDOWN,
  GET_SERVICES_MAPPING,
  CREATE_SKU_TYPE,
  UPDATE_SKU_TYPE,
  DELETE_SKU_TYPE,
  CREATE_SKU_CATEGORY,
  UPDATE_SKU_CATEGORY,
  DELETE_SKU_CATEGORY,
  CREATE_SKU,
  UPDATE_SKU,
  DELETE_SKU,
  BULK_UPDATE_SKU_STATUS
} from './graphql';
import ServicesErrorHandler, { retryServiceOperation } from './servicesErrorHandler';
import {
  SkuTypeDropdown,
  SkuCategoryDropdown,
  SkuTypeResponse,
  SkuCategoryResponse,
  SkuResponse,
  ServicesDropDown,
  SkuTypeInput,
  SkuCategoryInput,
  SkuCategoryUpdateInput,
  SKUInput,
  SKUUpdateInput,
  CreateServiceHierarchyInput,
  OperationResult
} from './types';


// DROPDOWN QUERIES
export function useServicesDropdown() {
  return useQuery<{ getServicesDropDown: ServicesDropDown }>(GET_SERVICES_DROPDOWN, {
    errorPolicy: 'all',
    notifyOnNetworkStatusChange: true,
    fetchPolicy: 'cache-and-network',
    onError: (error) => {
      console.error('Services dropdown query error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useGetServiceMapping() {
  return useQuery<{ getServicesMapping: SkuResponse[] }>(GET_SERVICES_MAPPING, {
    errorPolicy: 'all',
    notifyOnNetworkStatusChange: true,
    fetchPolicy: 'cache-and-network',
    onError: (error) => {
      console.error('Services mapping query error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

// SKU TYPE HOOKS
export function useCreateSkuType() {
  return useMutation<{ createSkuType: SkuTypeResponse }, { input: SkuTypeInput }>(CREATE_SKU_TYPE, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Create SKU Type error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useUpdateSkuType() {
  return useMutation<{ updateSkuType: SkuTypeResponse }, { input: SkuTypeInput }>(UPDATE_SKU_TYPE, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Update SKU Type error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useDeleteSkuType() {
  return useMutation<{ deleteSkuType: string }, { input: string }>(DELETE_SKU_TYPE, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Delete SKU Type error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

// SKU CATEGORY HOOKS
export function useCreateSkuCategory() {
  return useMutation<{ createSkucategory: SkuCategoryResponse[] }, { input: SkuCategoryInput }>(CREATE_SKU_CATEGORY, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Create SKU Category error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useUpdateSkuCategory() {
  return useMutation<{ updateSkucategory: SkuCategoryResponse[] }, { input: SkuCategoryUpdateInput }>(UPDATE_SKU_CATEGORY, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Update SKU Category error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useDeleteSkuCategory() {
  return useMutation<{ deleteSkuCategory: string }, { input: string }>(DELETE_SKU_CATEGORY, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Delete SKU Category error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

// SKU HOOKS
export function useCreateSku() {
  return useMutation<{ createSku: SkuResponse[] }, { input: SKUInput }>(CREATE_SKU, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Create SKU error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useUpdateSku() {
  return useMutation<{ updateSku: SkuResponse[] }, { input: SKUUpdateInput }>(UPDATE_SKU, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Update SKU error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useDeleteSku() {
  return useMutation<{ deleteSku: string }, { input: string }>(DELETE_SKU, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Delete SKU error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

export function useBulkUpdateSkuStatus() {
  return useMutation(BULK_UPDATE_SKU_STATUS, {
    errorPolicy: 'all',
    onError: (error) => {
      console.error('Bulk Update SKU Status error:', ServicesErrorHandler.handleGraphQLError(error));
    }
  });
}

// HIERARCHICAL CREATION HOOK WITH RETRY LOGIC
export function useCreateServiceHierarchy() {
  const [createSkuType] = useCreateSkuType();
  const [createSkuCategory] = useCreateSkuCategory();
  const [createSku] = useCreateSku();

  const createHierarchy = async (input: CreateServiceHierarchyInput): Promise<OperationResult<{
    type: SkuTypeResponse;
    category: SkuCategoryResponse[];
    skus: SkuResponse[];
  }>> => {
    try {
      // Step 1: Create SKU Type first (with retry)
      console.log('Creating SKU Type:', input.skuType);
      const typeResult = await retryServiceOperation(
        async () => {
          const result = await createSkuType({
            variables: { input: input.skuType }
          });
          if (!result.data?.createSkuType) {
            throw new Error('SKU Type creation returned no data');
          }
          return result;
        },
        3,
        'Create SKU Type'
      );

      // Wait a moment between operations to avoid rapid-fire requests
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 2: Create SKU Category (depends on Type, with retry)
      console.log('Creating SKU Category:', input.skuCategory);
      const categoryResult = await retryServiceOperation(
        async () => {
          const result = await createSkuCategory({
            variables: {
              input: {
                skuType: input.skuType.name, // Link to the type we just created
                skuCategories: [input.skuCategory]
              }
            }
          });
          if (!result.data?.createSkucategory) {
            throw new Error('SKU Category creation returned no data');
          }
          return result;
        },
        3,
        'Create SKU Category'
      );

      // Wait a moment between operations
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 3: Create SKUs (depends on Category, with retry)
      console.log('Creating SKUs:', input.skuDetails);
      const skuResult = await retryServiceOperation(
        async () => {
          const result = await createSku({
            variables: {
              input: {
                skuCategory: input.skuCategory.name, // Link to the category we just created
                skuDetails: input.skuDetails
              }
            }
          });
          if (!result.data?.createSku) {
            throw new Error('SKU creation returned no data');
          }
          return result;
        },
        3,
        'Create SKU'
      );

      return {
        success: true,
        data: {
          type: typeResult.data.createSkuType,
          category: categoryResult.data.createSkucategory,
          skus: skuResult.data.createSku
        }
      };

    } catch (error: any) {
      console.error('Error in createHierarchy:', error);
      const errorInfo = ServicesErrorHandler.handleGraphQLError(error);
      
      return {
        success: false,
        error: errorInfo
      };
    }
  };

  return { createHierarchy };
}

// UTILITY HOOKS FOR CHECKING DEPENDENCIES
export function useCheckSkuTypExists() {
  const { data: dropdownData } = useServicesDropdown();
  
  const checkTypeExists = (typeName: string): boolean => {
    return dropdownData?.getServicesDropDown.skuTypes.some(type => type.name === typeName) || false;
  };

  const getAllTypes = (): SkuTypeDropdown[] => {
    return dropdownData?.getServicesDropDown.skuTypes || [];
  };

  return { checkTypeExists, getAllTypes };
}

export function useCheckSkuCategoryExists() {
  const { data: dropdownData } = useServicesDropdown();
  
  const checkCategoryExists = (categoryName: string): boolean => {
    return dropdownData?.getServicesDropDown.skuCategories.some(cat => cat.name === categoryName) || false;
  };

  const getCategoriesByType = (typeName: string): SkuCategoryDropdown[] => {
    return dropdownData?.getServicesDropDown.skuCategories.filter(cat => cat.skuTypeName === typeName) || [];
  };

  const getAllCategories = (): SkuCategoryDropdown[] => {
    return dropdownData?.getServicesDropDown.skuCategories || [];
  };

  return { checkCategoryExists, getCategoriesByType, getAllCategories };
}

// SAFE OPERATION HOOKS WITH VALIDATION
export function useSafeCreateSkuType() {
  const [createSkuType] = useCreateSkuType();
  const { checkTypeExists } = useCheckSkuTypExists();

  const safeCreateType = async (input: SkuTypeInput): Promise<OperationResult<SkuTypeResponse>> => {
    try {
      // Validation
      if (!input.name || input.name.trim().length === 0) {
        throw new Error('SKU Type name is required');
      }

      if (checkTypeExists(input.name)) {
        throw new Error(`SKU Type "${input.name}" already exists`);
      }

      const result = await retryServiceOperation(
        async () => {
          const response = await createSkuType({ variables: { input } });
          if (!response.data?.createSkuType) {
            throw new Error('Create SKU Type returned no data');
          }
          return response.data.createSkuType;
        },
        3,
        'Safe Create SKU Type'
      );

      return { success: true, data: result };

    } catch (error: any) {
      const errorInfo = ServicesErrorHandler.handleGraphQLError(error);
      return { success: false, error: errorInfo };
    }
  };

  return { safeCreateType };
}

export function useSafeCreateSkuCategory() {
  const [createSkuCategory] = useCreateSkuCategory();
  const { checkCategoryExists } = useCheckSkuCategoryExists();
  const { checkTypeExists } = useCheckSkuTypExists();

  const safeCreateCategory = async (input: SkuCategoryInput): Promise<OperationResult<SkuCategoryResponse[]>> => {
    try {
      // Validation
      if (!input.skuType || input.skuType.trim().length === 0) {
        throw new Error('SKU Type is required for category creation');
      }

      if (!checkTypeExists(input.skuType)) {
        throw new Error(`SKU Type "${input.skuType}" does not exist. Please create it first.`);
      }

      for (const category of input.skuCategories) {
        if (!category.name || category.name.trim().length === 0) {
          throw new Error('Category name is required');
        }

        if (checkCategoryExists(category.name)) {
          throw new Error(`SKU Category "${category.name}" already exists`);
        }
      }

      const result = await retryServiceOperation(
        async () => {
          const response = await createSkuCategory({ variables: { input } });
          if (!response.data?.createSkucategory) {
            throw new Error('Create SKU Category returned no data');
          }
          return response.data.createSkucategory;
        },
        3,
        'Safe Create SKU Category'
      );

      return { success: true, data: result };

    } catch (error: any) {
      const errorInfo = ServicesErrorHandler.handleGraphQLError(error);
      return { success: false, error: errorInfo };
    }
  };

  return { safeCreateCategory };
}

// LEGACY COMPATIBILITY - Keep existing hook names for backward compatibility
export const useServicesMapping = useGetServiceMapping;
