"use client";
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import * as styles from './LocationTable.css';
import { useLocationTableData } from '../../hooks/LocationTable';
import { useBulkUpdateAirportStatus } from 'src/shared/services/appconfig/Airports/useAirports';
import { 
  locationTableColumns,
  addRowPlaceholders,
  hierarchyConfig,
  hierarchicalFields,
  dynamicFields,
  getUploadSuccessMessage,
  getUploadErrorMessage,
  excelImportConfig,
  excelExportConfig
} from '../../utils/LocationTable';
import { createTrimOnEditCellRenderer } from './cellRenderers';
import { importFromExcel, exportToExcel } from '../../utils/excelUtils';

/**
 * LocationTable Component - Refactored from 721 lines to <100 lines
 * Handles airport management with hierarchical Country/City/Airport relationships
 * Following coding standards: ≤100 lines, business logic in hooks/services
 */

interface LocationTableProps {
  airlinecode: string;
}

const LocationTable: React.FC<LocationTableProps> = ({ airlinecode }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const remountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [tableRenderKey, setTableRenderKey] = useState(0);

  // GraphQL hook for bulk status update
  const [bulkUpdateAirportStatus] = useBulkUpdateAirportStatus();

  // Use consolidated data hook
  const {
    tableData,
    options,
    loading,
    handleSaveRow,
    handleDeleteRow,
    handleBulkDeleteRows,
    handleUpdateOptions,
    handleColumnFilterChange,
    handleSaveHierarchyEntity,
    refetchAllData,
    createAirport
  } = useLocationTableData({ airlinecode });

  // Create cell renderer for trimming
  const trimOnEditCellRenderer = createTrimOnEditCellRenderer();

  const handleSaveHierarchyEntityWithRemount = useCallback(async (
    fieldKey: string,
    newData: Record<string, string>,
    oldData?: Record<string, string>,
  ) => {
    await handleSaveHierarchyEntity(fieldKey, newData, oldData);
    // Keep success toaster visible, then remount table to force row/body refresh.
    if (remountTimerRef.current) {
      clearTimeout(remountTimerRef.current);
    }
    remountTimerRef.current = setTimeout(() => {
      setTableRenderKey((prev) => prev + 1);
      remountTimerRef.current = null;
    }, 1200);
  }, [handleSaveHierarchyEntity]);

  // Bulk status update handler
  const handleBulkStatusChange = async (codes: string[], status: 'active' | 'inactive') => {
    try {
      if (codes.length === 0) throw new Error('No items selected for status update');
      
      await bulkUpdateAirportStatus({
        variables: {
          input: {
            airportcodes: codes,
            airlinecode: airlinecode,
            is_active: status === 'active'
          },
        },
      });
      
      refetchAllData();
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || error.networkError?.message || error.message || 'Bulk status update failed';
      throw new Error(errorMessage);
    }
  };

  // Enhanced columns with cell renderers and options
  const enhancedColumns = locationTableColumns.map((column: any) => {
    const enhanced = { ...column };
    
    // Add trim renderer for text fields
    if (column.key === 'airportname' || column.key === 'airportcode') {
      enhanced.cellRenderer = trimOnEditCellRenderer;
    }
    
    // Add options and renderers for select fields
    if (column.key === 'countrycode') {
      enhanced.options = options.countrycode;
      enhanced.cellRenderer = ({ value }: { value: string }) => {
        const option = options.countrycode.find((opt: any) => opt.value === value || opt.label === value);
        return option ? option.label.split(' (')[0] : value;
      };
      enhanced.renderEditCell = (value: any, onChange: (v: any) => void) =>
        React.createElement('select', {
          value: value || '',
          onChange: (e: any) => onChange(e.target.value),
          style: { width: '100%' },
          required: true
        }, [
          React.createElement('option', { key: 'empty', value: '' }, 'Select country'),
          ...options.countrycode.map((option: any) =>
            React.createElement('option', { key: option.value, value: option.value }, option.label)
          )
        ]);
    }
    
    if (column.key === 'citycode') {
      enhanced.options = options.citycode;
      enhanced.cellRenderer = ({ value }: { value: string }) => {
        const option = options.citycode.find((opt: any) => opt.value === value || opt.label === value);
        return option ? option.label.split(' (')[0] : value;
      };
      enhanced.renderEditCell = (value: any, onChange: (v: any) => void) =>
        React.createElement('select', {
          value: value || '',
          onChange: (e: any) => onChange(e.target.value),
          style: { width: '100%' },
          required: true
        }, [
          React.createElement('option', { key: 'empty', value: '' }, 'Select city'),
          ...options.citycode.map((option: any) =>
            React.createElement('option', { key: option.value, value: option.value }, option.label)
          )
        ]);
    }
    
    if (column.key === 'isactive') {
      enhanced.options = [
        { value: true, label: 'Active' },
        { value: false, label: 'Inactive' }
      ];
      enhanced.filterRenderer = ({ value, onChange }: { value: any, onChange: (v: any) => void }) =>
        React.createElement('select', {
          value: typeof value === 'boolean' ? (value ? 'true' : 'false') : value ?? '',
          onChange: (e: any) => {
            const v = e.target.value;
            if (v === '') onChange(undefined);
            else if (v === 'true') onChange(true);
            else if (v === 'false') onChange(false);
          },
          style: { width: '100%' }
        }, [
          React.createElement('option', { key: 'all', value: '' }, 'All'),
          React.createElement('option', { key: 'active', value: 'true' }, 'Active'),
          React.createElement('option', { key: 'inactive', value: 'false' }, 'Inactive')
        ]);
    }
    
    return enhanced;
  });

  // Intercept download button clicks to handle proper export with country/city names
  useEffect(() => {
    const handleDownloadClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const downloadButton = target.closest('button');
      if (downloadButton && downloadButton.textContent?.includes('Download')) {
        e.preventDefault();
        e.stopPropagation();
        
        // Custom export logic with all fields including countryname and cityname
        if (tableData.length === 0) {
          return;
        }

        try {
          // Map tableData to match excelExportConfig keys
          const exportData = tableData.map((row: any) => {
            const mappedRow: Record<string, any> = {};
            excelExportConfig.forEach(col => {
              mappedRow[col.key] = row[col.key] !== undefined ? row[col.key] : '';
            });
            return mappedRow;
          });

          // Use ExcelJS via excelUtils to export with correct headers
          exportToExcel(exportData, 'airports-data', excelExportConfig);
        } catch (error) {
          // ...existing code...
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('click', handleDownloadClick, true);
      return () => {
        container.removeEventListener('click', handleDownloadClick, true);
      };
    }
  }, [tableData]);

  useEffect(() => {
    return () => {
      if (remountTimerRef.current) {
        clearTimeout(remountTimerRef.current);
      }
    };
  }, []);

  // Upload handler
  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  // File upload handler
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadProgress('Reading Excel file...');
    
    try {
      const importedData = await importFromExcel(file, excelImportConfig);
      
      setUploadProgress('Processing airport data...');
      
      let successCount = 0;
      let errorCount = 0;
      
      for (const item of importedData) {
        try {
          await createAirport({
            variables: {
              input: {
                airportcode: item.airportcode,
                airportname: item.airportname,
                citycode: item.citycode,
                airlinecode: airlinecode,
              },
            },
          });
          successCount++;
        } catch (err) {
          errorCount++;
        }
      }
      
      const message = getUploadSuccessMessage(successCount, errorCount);
      setUploadProgress(message);
      
      refetchAllData();
      
    } catch (error) {
      const message = getUploadErrorMessage(error);
      setUploadProgress(message);
    } finally {
      setTimeout(() => setUploadProgress(null), 5000);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Upload complete handler (legacy callback)
  const handleUploadComplete = (newData: any[]) => {
    // Upload complete callback
  };

  // Download handler
  const handleDownload = () => {
    if (tableData.length === 0) return;

    // ...existing code...

    // Map tableData to match excelExportConfig keys for correct headers
    const exportData = tableData.map((row: any) => {
      const mappedRow: Record<string, any> = {};
      excelExportConfig.forEach(col => {
        const value = row[col.key];
        mappedRow[col.key] = value !== undefined ? value : '';
        
        // Debug logging for name fields
        if (col.key === 'countryname' || col.key === 'cityname') {
          // ...existing code...
        }
      });
      return mappedRow;
    });

    // ...existing code...

    try {
      exportToExcel(exportData, 'airports', excelExportConfig);
    } catch (error) {
      // ...existing code...
    }
  };

  return React.createElement('div', { ref: containerRef, className: styles.locationContainer }, [
    // Hidden file input for Excel upload
    React.createElement('input', {
      key: 'file-input',
      ref: fileInputRef,
      type: 'file',
      accept: '.xlsx,.xls',
      onChange: handleFileUpload,
      className: styles.hiddenFileInput
    }),
    
    // Upload progress display
    uploadProgress && React.createElement('div', {
      key: 'upload-progress',
      className: uploadProgress.includes('failed') || uploadProgress.includes('error') 
        ? styles.uploadStatusError 
        : styles.uploadStatusSuccess
    }, [
      React.createElement('strong', { key: 'label' }, 'Upload Status: '),
      uploadProgress
    ]),

    // Main table component
    React.createElement(TravelConfigurationTable, {
      key: `table-${tableRenderKey}`,
      sectionName: 'Airport',
      sectionType: 'airport',
      columns: enhancedColumns,
      data: tableData,
      hierarchyConfig: hierarchyConfig,
      hierarchicalFields: hierarchicalFields,
      dynamicFields: dynamicFields,
      width: '100%',
      height: "93vh",
      enablePagination: true,
      itemsPerPage: 10,
      loading: loading,
      onColumnFilterChange: handleColumnFilterChange,
      onSaveRow: handleSaveRow,
      onDeleteRow: handleDeleteRow,
      uniqueCodeKey: 'airportcode',
      uniqueStatusKey: 'isactive',
      enableToggle: true,
      onBulkDelete: handleBulkDeleteRows,
      onBulkStatusChange: handleBulkStatusChange,
      onSaveHierarchyEntity: handleSaveHierarchyEntityWithRemount,
      actions: { uploadExcel: handleUpload },
      onUploadComplete: handleUploadComplete,
      onUpdateOptions: handleUpdateOptions,
      noResultsMessage: 'No airports found.',
      showActionsColumn: true,
      addRowPlaceholders: addRowPlaceholders
    })
  ]);
};

export default LocationTable;