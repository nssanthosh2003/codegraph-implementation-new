"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import * as styles from './SKUMapping.css';
import { useSKUMappingData } from '../../hooks/SKUMapping';
import { useBulkUpdateSkuStatus } from 'src/shared/services/appconfig/SKUMapping/useServiceMapping';
import { usePassengerTypes } from 'src/shared/services/appconfig/PassengerTypes/usePassengerTypes';
import { exportToExcel } from '../../utils/excelUtils';
import { 
  skuMappingColumns,
  addRowPlaceholders,
  hierarchyConfig,
  hierarchicalFields,
  dynamicFields
} from '../../utils/SKUMapping';
import { trimOnEditCellRenderer, passengerTypeCodesDisplayRenderer } from './cellRenderers';

interface SKUMappingProps {
  airlinecode: string;
}

const SKUMapping: React.FC<SKUMappingProps> = ({ airlinecode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const remountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tableRenderKey, setTableRenderKey] = useState(0);

  // GraphQL hook for bulk status update
  const [bulkUpdateSkuStatus] = useBulkUpdateSkuStatus();
  
  // Fetch passenger types data
  const { data: passengerTypesData } = usePassengerTypes(airlinecode);
  const passengerTypes = passengerTypesData?.getPassengerTypes?.data || [];
  
  // Create passenger type options for multiselect (use code as both value and label)
  const passengerTypeOptions = passengerTypes.map((type: any) => ({
    value: type.code,
    label: type.code  // Show code instead of name
  }));

  const {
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
  } = useSKUMappingData({ airlinecode });

  // Check for API errors (graceful error handling like LocationTable)
  const hasApiErrors = !!(queryError || typesError || categoriesError);
  const isLoading = loading || typesLoading || categoriesLoading || isCreating;

  // unit_capping is now handled inside the sku_type hierarchicalInputs offcanvas.
  // Hide it from the main form to avoid duplicate display.
  const computedDynamicFields = dynamicFields.map(field => {
    if (field.key === 'unit_capping') {
      return {
        ...field,
        required: false,
        visible: () => false,
      };
    }
    return field;
  });

  // Add cell renderer to columns (dynamic like LocationTable)
  const columns = skuMappingColumns.map(col => ({
    ...col,
    cellRenderer: ['code', 'description'].includes(col.key) ? trimOnEditCellRenderer :
                  col.key === 'passengerTypeCodes' ? passengerTypeCodesDisplayRenderer :
                  undefined,
    options: col.key === 'sku_type' ? skuTypeOptions : 
             col.key === 'sku_category' ? skuCategoryOptions : 
             col.key === 'passengerTypeCodes' ? passengerTypeOptions :
             col.options
  })) as any[];

  const handleSaveHierarchyEntityWithRemount = useCallback(async (
    fieldKey: string,
    newData: any,
    oldData: any,
  ) => {
    await handleSaveHierarchyEntity(fieldKey, newData, oldData);
    // Let the design-system success toast render first, then remount to refresh body rows.
    if (remountTimerRef.current) {
      clearTimeout(remountTimerRef.current);
    }
    remountTimerRef.current = setTimeout(() => {
      setTableRenderKey((prev) => prev + 1);
      remountTimerRef.current = null;
    }, 2000);
  }, [handleSaveHierarchyEntity]);

  // Bulk status update handler
  const handleBulkStatusChange = async (codes: string[], status: 'active' | 'inactive') => {
    try {
      if (codes.length === 0) throw new Error('No items selected for status update');
      
      await bulkUpdateSkuStatus({
        variables: {
          codes: codes,
          isEnabled: status === 'active' ? 'Y' : 'N'
        },
      });
      
      refetchAllData();
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || error.networkError?.message || error.message || 'Bulk status update failed';
      throw new Error(errorMessage);
    }
  };

  const tableUpdateOptionsHandler: ((fieldKey: string, newOption: { value: string; label: string }) => void) | undefined =
    hasApiErrors
      ? undefined
      : (handleUpdateOptions as unknown as ((fieldKey: string, newOption: { value: string; label: string }) => void));

  // Intercept download button clicks to handle multiselect array export
  useEffect(() => {
    const handleDownloadClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Check if the clicked element or its parent is the Download button
      const downloadButton = target.closest('button');
      if (downloadButton && downloadButton.textContent?.includes('Download')) {
        e.preventDefault();
        e.stopPropagation();
        
        // Custom export logic with array-to-string conversion
        if (skuData.length === 0) {
          // ...existing code...
          return;
        }

        try {
          // Transform data for export - convert arrays to comma-separated strings
          const exportData = skuData.map(row => {
            const exportRow: any = {};
            columns.forEach(column => {
              const value = row[column.key];
              
              // Special handling for multiselect fields (arrays)
              if (column.type === 'multiselect' && Array.isArray(value)) {
                exportRow[column.label] = value.join(', ');
              }
              // Handle toggle fields
              else if (column.type === 'toggle') {
                exportRow[column.label] = value === true ? 'true' : 'false';
              }
              // Regular fields
              else {
                exportRow[column.label] = value !== null && value !== undefined ? value : '';
              }
            });
            return exportRow;
          });

          // Use ExcelJS via excelUtils for export
          const excelColumns = columns.map(col => ({
            key: col.label,
            header: col.label
          }));
          
          exportToExcel(exportData, 'sku-mapping-data', excelColumns);
          
          // ...existing code...
        } catch (error) {
          // ...existing code...
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      // Add capture phase listener to intercept before the design system's handler
      container.addEventListener('click', handleDownloadClick, true);
      
      return () => {
        container.removeEventListener('click', handleDownloadClick, true);
      };
    }
  }, [skuData, columns]);

  useEffect(() => {
    return () => {
      if (remountTimerRef.current) {
        clearTimeout(remountTimerRef.current);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.container}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
      {uploadProgress && (
        <div className={styles.uploadStatus}>
          <strong>Status:</strong> {uploadProgress}
        </div>
      )}
      <TravelConfigurationTable
        key={`skumapping-${tableRenderKey}`}
        sectionName="SKU Mapping"
        sectionType="skumapping"
        columns={columns}
        data={hasApiErrors ? [] : skuData}
        uniqueCodeKey="code"
        uniqueStatusKey="is_enabled"
        hierarchyConfig={hierarchyConfig}
        hierarchicalFields={hierarchicalFields}
        dynamicFields={computedDynamicFields}
        width="100%"
        height="93vh"
        enablePagination={true}
        enableToggle={true}
        itemsPerPage={10}
        loading={isLoading}
        onSaveRow={hasApiErrors ? undefined : handleSaveRow}
        onSaveHierarchyEntity={hasApiErrors ? undefined : handleSaveHierarchyEntityWithRemount}
        onDeleteRow={hasApiErrors ? undefined : handleDeleteRow}
        onBulkDelete={hasApiErrors ? undefined : handleBulkDeleteRows}
        onBulkStatusChange={hasApiErrors ? undefined : handleBulkStatusChange}
        onUpdateOptions={tableUpdateOptionsHandler}
        onColumnFilterChange={handleColumnFilterChange}
        noResultsMessage={hasApiErrors ? 
          `No data available due to API issues. Please check your connection and try again.` : 
          "No SKUs found."
        }
        showActionsColumn={!hasApiErrors}
        addRowPlaceholders={hasApiErrors ? {} : {
          ...addRowPlaceholders,
          passengerTypeCodes: 'Select passengers'
        }}
        exportConfig={columns.map(col => ({
          key: col.key,
          header: col.label
        }))}
      />
    </div>
  );
};

export default SKUMapping;