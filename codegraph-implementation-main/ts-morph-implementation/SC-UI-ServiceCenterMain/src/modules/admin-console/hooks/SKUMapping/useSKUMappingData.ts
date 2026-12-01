import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  useGetServiceMapping,
  useCreateSku,
  useUpdateSku,
  useDeleteSku,
  useServicesDropdown,
  useUpdateSkuCategory,
} from 'src/shared/services/appconfig/SKUMapping/useServiceMapping';
import {
  GET_SERVICES_MAPPING,
  GET_SERVICES_DROPDOWN,
} from 'src/shared/services/appconfig/SKUMapping/graphql';
import {
  GET_SERVICES_DROPDOWN as GET_SERVICES_DROPDOWN_SKUTYPE,
} from 'src/shared/services/appconfig/SKUType/graphql';
import { useGetSkuTypes, useCreateSkuType, useUpdateSkuType } from 'src/shared/services/appconfig/SKUType/useSkuType';
import { useGetSkuCategories, useCreateSkuCategory } from 'src/shared/services/appconfig/SKUCategory/useSkuCategory';
import {
  transformSKUsToTableData,
  createSKUTypeOptions,
  createSKUCategoryOptions,
} from '../../utils/SKUMapping';
import { findExistingSKU } from '../../utils/SKUMapping/skuMappingInputBuilders';
import {
  saveSKURow,
  updateSKUOptions,
  downloadSKUData,
} from './skuMappingHandlers';

export interface UseSKUMappingDataProps {
  airlinecode: string;
}

export interface UseSKUMappingDataReturn {
  // Data
  skuData: any[];
  skuTypeOptions: any[];
  skuCategoryOptions: any[];
  
  // Loading states
  loading: boolean;
  typesLoading: boolean;
  categoriesLoading: boolean;
  isCreating: boolean;
  uploadProgress: string | null;
  
  // Error states
  queryError: any;
  typesError: any;
  categoriesError: any;
  
  // Search functionality
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  
  // File upload refs
  fileInputRef: React.RefObject<HTMLInputElement>;
  
  // Hierarchy management
  hierarchyData: any;
  setHierarchyData: (data: any) => void;
  
  // Actions
  handleSaveRow: (id: string, row: any, hierarchyDataFromTable?: any) => Promise<void>;
  handleSaveHierarchyEntity: (fieldKey: string, newData: any, oldData: any) => Promise<void>;
  handleDeleteRow: (id: string) => Promise<void>;
  handleBulkDeleteRows: (ids: string[]) => Promise<void>;
  handleUpdateOptions: (fieldKey: string, newOptions: any[]) => Promise<void>;
  handleUpload: () => void;
  handleDownload: () => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleColumnFilterChange: (columnKey: string, value: string) => void;
  refetchAllData: () => void;
}

export function useSKUMappingData({ airlinecode }: UseSKUMappingDataProps): UseSKUMappingDataReturn {
  const [searchTerm, setSearchTerm] = useState('');
  const [hierarchyData, setHierarchyData] = useState({});
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hierarchyDataRef = useRef<any>({});
  const skuTypesRef = useRef<any[]>([]);  // always holds latest skuTypes, even mid-save before React re-renders
  const editingContextRef = useRef<{ row: any; skuTypes: any[]; skuCategories: any[] }>({ row: null, skuTypes: [], skuCategories: [] });
  const resolvedTypeNameRef = useRef<string | null>(null);

  // GraphQL hooks - Three queries like LocationTable pattern
  const { data, loading, error: queryError, refetch } = useGetServiceMapping();
  const { data: typesData, loading: typesLoading, error: typesError, refetch: refetchTypes } = useGetSkuTypes();
  const { data: categoriesData, loading: categoriesLoading, error: categoriesError, refetch: refetchCategories } = useGetSkuCategories();

  // Mutation hooks
  const [createSku] = useCreateSku();
  const [updateSku] = useUpdateSku();
  const [deleteSku] = useDeleteSku();
  const [createSkuTypeService] = useCreateSkuType();
  const [createSkuCategoryService] = useCreateSkuCategory();
  const [updateSkuType] = useUpdateSkuType();
  const [updateSkuCategory] = useUpdateSkuCategory();

  // skuTypes must be declared before skuData so the level lookup works in transformSKUsToTableData
  const skuTypes = typesData?.getSkuTypes || [];
  skuTypesRef.current = skuTypes; // keep ref in sync on every render
  const skuCategories = categoriesData?.getSkuCategories || [];

  // Transform data using service — pass skuTypes so type_level is resolved from the correct source
  const skuData = useMemo(() => {
    const skus = data?.getServicesMapping || [];
    return transformSKUsToTableData(skus, searchTerm, skuTypes);
  }, [data, searchTerm, skuTypes]);
  
  const skuTypeOptions = useMemo(() => {
    return createSKUTypeOptions(skuTypes);
  }, [skuTypes]);

  const skuCategoryOptions = useMemo(() => {
    return createSKUCategoryOptions(skuCategories);
  }, [skuCategories]);

  // Refetch all data function
  const refetchAllData = () => {
    refetch();
    refetchTypes();
    refetchCategories();
  };

  // Error handling (graceful like other sections)
  useEffect(() => {
    if (queryError) {
      // Don't throw - let component show "No data available" gracefully
    }
  }, [queryError]);

  // Save row handler
  const handleSaveRow = async (id: string, row: any, hierarchyDataFromTable?: any) => {
    // Guard: if sku_type is purely numeric, the offcanvas mapped the unit_capping value into
    // the type name field (design system initialization bug with hierarchicalInputs).
    // Block the save and ask the user to re-enter.
    if (row.sku_type && /^\d+(\.\d+)?$/.test(String(row.sku_type).trim())) {
      throw new Error(
        `Type name "${row.sku_type}" is invalid — it appears a numeric value was captured instead of the type name. Please close the form, reopen it, and re-enter the Type Name.`
      );
    }

    // Validate: service_capping must not exceed unit_capping.
    //
    // Key distinction: Detect if user EXPLICITLY provided unit_capping (via pencil edit or hierarchical form)
    // vs just SELECTED existing type from dropdown (unit_capping is hidden/undefined).
    // This prevents using Math.min(0, loadedUnitCap)=0 when user just selects type.
    const serviceCapping = Number(row.service_capping ?? 0);
    const existingType = skuTypesRef.current.find((t: any) => t.name === row.sku_type);

    let resolvedUnitCapping: number;
    if (existingType) {
      const loadedUnitCap = Number(existingType.capping ?? 0);
      resolvedUnitCapping = loadedUnitCap;
      
    } else {
      // NEW type being created: Apply auto-fix logic if unit_capping exceeds what's needed
      const providedUnitCap = Number(row.unit_capping ?? 0);
      resolvedUnitCapping = providedUnitCap;
      
      
      if (providedUnitCap > 0) {
        
      }
    }

    // Guard: unit_capping=0 with service_capping>0 is always invalid
    if (resolvedUnitCapping === 0 && serviceCapping > 0) {
      throw new Error(
        `Unit Capping is 0 for type "${row.sku_type || ''}"—cannot set Service Capping (${serviceCapping}) > 0. ` +
        `Edit the type to set Unit Capping > 0.`
      );
    }

    // Strict validation: service_capping MUST NOT exceed unit_capping
    // This applies to BOTH existing and NEW types
    if (serviceCapping > resolvedUnitCapping) {
      throw new Error(
        `Service Capping (${serviceCapping}) cannot exceed Unit Capping (${resolvedUnitCapping})${row.sku_type ? ` for type "${row.sku_type}"` : ''}. ` +
        `Please increase Unit Capping or decrease Service Capping.`
      );
    }

    editingContextRef.current = { row, skuTypes, skuCategories };
    resolvedTypeNameRef.current = null;
    return saveSKURow(id, row, hierarchyDataFromTable, {
      skuData, skuTypes, skuCategories, hierarchyData, hierarchyDataRef,
      setIsCreating, createSku, updateSku, createSkuTypeService, createSkuCategoryService,
      refetchAllData,
    });
  };

  // Hierarchy entity save handler (offcanvas pencil edit for sku_type / sku_category)
  const handleSaveHierarchyEntity = useCallback(async (fieldKey: string, newData: any, oldData: any) => {
    if (fieldKey === 'sku_type') {
      const originalName = oldData?.sku_type ?? editingContextRef.current.row?.sku_type ?? newData.sku_type;
      const skuTypesSnapshot = editingContextRef.current.skuTypes;
      const existingType = skuTypesSnapshot.find((t: any) => t.name === originalName);
      
      // capping comes from the offcanvas hierarchicalInput field (fieldKey: "unit_capping")
      const parsedCapping = Number(newData?.unit_capping ?? existingType?.capping ?? 0);
      const capping = Number.isFinite(parsedCapping) ? Math.trunc(parsedCapping) : 0;
      const level = newData?.type_level || existingType?.level || 'Bound';
      const targetName = newData?.sku_type ?? originalName;
      const nameChanged = targetName !== originalName;

      // Validation: Check if lowering capping would violate existing SKU service_cappings
      if (existingType && capping < Number(existingType.capping ?? 0)) {
        const skuRowsWithThisType = skuData.filter((sku: any) => sku.sku_type === originalName);
        const violatingSkus = skuRowsWithThisType.filter((sku: any) => {
          const skuServiceCap = Number(sku.service_capping ?? 0);
          return skuServiceCap > capping;
        });
        
        if (violatingSkus.length > 0) {
          const violationDetails = violatingSkus
            .map((sku: any) => `${sku.code} (service_capping: ${sku.service_capping})`)
            .join(', ');
          throw new Error(
            `Cannot lower Unit Capping to ${capping}: SKU(s) would violate this limit—${violationDetails}. ` +
            `Either increase Unit Capping or lower those SKU service_cappings.`
          );
        }
      }

      // IMPORTANT: Also validate the CURRENT row's service_capping against new unit_capping
      // If user is editing both type unit_capping AND SKU service_capping together
      const currentRow = editingContextRef.current.row;
      if (currentRow && currentRow.sku_type === originalName) {
        const currentServiceCap = Number(currentRow.service_capping ?? 0);
        if (currentServiceCap > capping) {
          throw new Error(
            `Service Capping (${currentServiceCap}) cannot exceed Unit Capping (${capping}) for type "${originalName}". ` +
            `Please lower Service Capping or increase Unit Capping.`
          );
        }
      }

      // Build input: always call UpdateSkuType, include newName only if name changed
      let input: any = { capping, level };
      if (typeof existingType?.id === 'number') {
        input.id = existingType.id;
      } else {
        input.oldName = originalName;
      }
      if (nameChanged) {
        input.newName = targetName;
      }

      const typeResult = await updateSkuType({
        variables: { input },
        refetchQueries: [
          { query: GET_SERVICES_MAPPING },
          { query: GET_SERVICES_DROPDOWN },
          { query: GET_SERVICES_DROPDOWN_SKUTYPE }, // refetch the SKUType-scoped query so useGetSkuTypes updates
        ],
        awaitRefetchQueries: true,
      });

      resolvedTypeNameRef.current = typeResult?.data?.updateSkuType?.name ?? targetName ?? originalName;

      // Immediately update skuTypesRef with the mutation response so handleSaveRow
      // validation can use the new capping/level even before React re-renders.
      const updatedType = typeResult?.data?.updateSkuType;
      if (updatedType) {
        skuTypesRef.current = skuTypesRef.current.map((t: any) =>
          t.id === updatedType.id || t.name === originalName
            ? { ...t, capping: updatedType.capping, level: updatedType.level, name: updatedType.name }
            : t
        );
      }

      // Explicitly refetch all data to ensure UI updates
      await refetchAllData();
    } else if (fieldKey === 'sku_category') {
      const originalName = oldData?.sku_category ?? editingContextRef.current.row?.sku_category ?? newData.sku_category;
      const skuTypeName = resolvedTypeNameRef.current ?? editingContextRef.current.row?.sku_type ?? '';
      const skuCategoriesSnapshot = editingContextRef.current.skuCategories;
      const existingCategory = skuCategoriesSnapshot.find((c: any) => c.name === originalName);
      await updateSkuCategory({
        variables: {
          input: {
            name: originalName,
            newName: newData.sku_category,
            ranking: existingCategory?.ranking ?? 0,
            skuType: skuTypeName,
          },
        },
        refetchQueries: [
          { query: GET_SERVICES_MAPPING },
          { query: GET_SERVICES_DROPDOWN },
        ],
        awaitRefetchQueries: true,
      });
      
      // Explicitly refetch all data to ensure UI updates
      await refetchAllData();
    }
  }, [updateSkuType, updateSkuCategory, refetchAllData]);

  // Delete row handler — single delete uses array with one code
  const handleDeleteRow = async (id: string) => {
    // Find existing SKU using same method as update
    const skuToDelete = findExistingSKU(skuData, id);
    
    if (!skuToDelete) {
      throw new Error(`SKU with ID '${id}' not found`);
    }

    try {
      const result = await deleteSku({
        variables: {
          input: [skuToDelete.code] as any,
        },
      });

      refetchAllData();
    } catch (err: any) {
      throw new Error(err?.message || 'Failed to delete SKU. Please try again.');
    }
  };

  // Bulk delete handler — sends all selected codes in a single API call
  const handleBulkDeleteRows = async (ids: string[]) => {
    try {
      if (ids.length === 0) throw new Error('No items selected for deletion');
      
      // ids are already codes (from uniqueCodeKey: 'code')
      const result = await deleteSku({
        variables: {
          input: ids as any,
        },
      });

      refetchAllData();
    } catch (err: any) {
      throw new Error(err?.message || 'Failed to delete SKUs. Please try again.');
    }
  };

  // Handle dynamic options updates for new entries
  const handleUpdateOptions = async (fieldKey: string, newOptions: any[]) => {
    return updateSKUOptions(fieldKey, newOptions, {
      hierarchyData, hierarchyDataRef, setHierarchyData,
      createSkuTypeService, createSkuCategoryService, refetchAllData,
    });
  };

  // Upload/download handlers (like old code)
  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    // Implement Excel import logic as needed - placeholder for now
    setUploadProgress('Upload not implemented');
    setTimeout(() => setUploadProgress(null), 3000);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    downloadSKUData({ skuData, setUploadProgress });
  };

  // Filter handler (like old code)
  const handleColumnFilterChange = (columnKey: string, value: string) => {
    if (columnKey === 'search' || columnKey === 'global') {
      setSearchTerm(value);
    }
  };

  return {
    // Data
    skuData,
    skuTypeOptions,
    skuCategoryOptions,
    
    // Loading states
    loading,
    typesLoading,
    categoriesLoading,
    isCreating,
    uploadProgress,
    
    // Error states
    queryError,
    typesError,
    categoriesError,
    
    // Search functionality
    searchTerm,
    setSearchTerm,
    
    // File upload refs
    fileInputRef,
    
    // Hierarchy management
    hierarchyData,
    setHierarchyData,
    
    // Actions
    handleSaveRow,
    handleSaveHierarchyEntity,
    handleDeleteRow,
    handleBulkDeleteRows,
    handleUpdateOptions,
    handleUpload,
    handleDownload,
    handleFileUpload,
    handleColumnFilterChange,
    refetchAllData,
  };
}