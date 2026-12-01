"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
// Use appconfig GraphQL hooks (same as admin-panel)
import {
  useCabinTypes,
  useCreateCabinTypes,
  useUpdateCabinTypes,
  useDeleteCabinTypes,
} from 'src/shared/services/appconfig/CabinTypes/useCabinTypes';
import type { CabinTypes } from 'src/shared/services/appconfig/types';
import { exportToExcel, importFromExcel, validateExcelData } from '../../utils/excelUtils';


interface CabinProps {
  airlinecode: string;
}

const Cabin: React.FC<CabinProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fallback configuration (removing column configuration to fix duplicate API calls)
  const tableColumns = [
    { key: 'code', label: 'Code', searchable: true, filterable: true, width: '40%', editable: true, required: true },
    { key: 'name', label: 'Name', searchable: true, filterable: true, width: '60%', editable: true, required: true },
  ];

  const addRowPlaceholders = {
    code: 'Add Code',
    name: 'Add Name',
  };

  // Use appconfig GraphQL hooks (same as admin-panel)
  const { data, loading, error: fetchError, refetch } = useCabinTypes(airlinecode);
  const [createCabinTypes] = useCreateCabinTypes();
  const [updateCabinTypes] = useUpdateCabinTypes();
  const [deleteCabinTypes] = useDeleteCabinTypes();
  
  // State management (same as admin-panel)
  const [error, setError] = useState("");
  
  // Handle GraphQL fetch errors
  useEffect(() => {
    if (fetchError) {
      const errorMessage = fetchError.graphQLErrors?.[0]?.message || 
                          fetchError.networkError?.message || 
                          fetchError.message || 
                          'Failed to load cabin types';
      setError(errorMessage);
    } else {
      setError("");
    }
  }, [fetchError]);
  
  // Get cabin types from GraphQL response
  const cabinTypes: CabinTypes[] = data?.getCabinTypes?.data || [];

  // Transform data for table display
  const tableData = useMemo(() => {
    // Filter cabins based on search term (same as admin-panel pattern)
    const filteredCabins = searchTerm 
      ? cabinTypes.filter(cabin => 
          cabin.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          cabin.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : cabinTypes;
      
    return filteredCabins.map(cabin => ({
      id: cabin.code, // Use code as ID for simpler lookup
      code: cabin.code,
      name: cabin.name,
      airline: cabin.airline?.name || airlinecode,
    }));
  }, [cabinTypes, searchTerm]);

  // Callbacks
  const handleUpload = () => {
    // Trigger file input click
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadProgress('Reading Excel file...');
    
    try {
      // Import data from Excel using fallback columns
      const importedData = await importFromExcel(file, [
        { key: 'code', header: 'Code', required: true },
        { key: 'name', header: 'Name', required: true }
      ]);
      
      setUploadProgress('Validating data...');
      
      // Simple validation function
      const validationFunction = (key: string, value: any) => {
        if (!value || value.toString().trim() === '') {
          return `${key} is required`;
        }
        return null;
      };
      
      const validationObject = {
        code: validationFunction,
        name: validationFunction,
      };
      
      // Validate data using simple rules
      const { valid, invalid } = validateExcelData(importedData, [
        { key: 'code', header: 'Code', required: true },
        { key: 'name', header: 'Name', required: true }
      ], validationObject);

      if (invalid.length > 0) {
        console.warn('Invalid rows found:', invalid);
        const errorMessage = `${invalid.length} invalid rows found. First error: ${invalid[0].errors.join(', ')}`;
        setUploadProgress(errorMessage);
        setTimeout(() => setUploadProgress(null), 5000);
        return;
      }

      if (valid.length === 0) {
        setUploadProgress('No valid data found in Excel file');
        setTimeout(() => setUploadProgress(null), 3000);
        return;
      }

      setUploadProgress(`Creating ${valid.length} cabin types...`);
      
      // Create cabin types individually using direct GraphQL calls
      let successCount = 0;
      let errorCount = 0;
      
      for (const item of valid) {
        try {
          await createCabinTypes({
            variables: {
              input: {
                code: item.code,
                name: item.name,
                airlinecode: airlinecode,
              },
            },
          });
          successCount++;
        } catch (err) {
          console.error(`Failed to create cabin ${item.code}:`, err);
          errorCount++;
        }
      }
      
      if (errorCount === 0) {
        setUploadProgress(`Successfully created ${successCount} cabin types`);
      } else {
        setUploadProgress(`Created ${successCount} cabin types, ${errorCount} failed`);
      }
      
      refetch(); // Refresh data
      
    } catch (error) {
      console.error('Upload error:', error);
      setUploadProgress(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      // Clear progress after 5 seconds
      setTimeout(() => setUploadProgress(null), 5000);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleUploadComplete = (newData: any[]) => {
    // This is handled by handleFileUpload above
  };

  const handleDownload = () => {
    if (tableData.length === 0) return;
    
    try {
      exportToExcel(tableData, 'cabin_types', [
        { key: 'code', header: 'Code' },
        { key: 'name', header: 'Name' }
      ]);
    } catch (error) {
      console.error('Download error:', error);
      // You could set an error state here if needed
    }
  };

  const handleAdd = async () => {
    // The table component handles inline addition
  };

  const handleEdit = (id: string) => {
    // The table component handles inline editing
  };

  const handleDelete = async (id: string) => {
    // Delegate to handleDeleteRow which has the proper GraphQL implementation
    await handleDeleteRow(id);
  };

  const handleBulkDelete = async (ids: string[]) => {
    try {
      setError("");
      
      // Delete each cabin individually using direct GraphQL calls
      for (const id of ids) {
        const cabinToDelete = cabinTypes.find(cabin => cabin.code === id);
        if (cabinToDelete) {
          await deleteCabinTypes({
            variables: {
              input: {
                code: cabinToDelete.code,
                name: cabinToDelete.name,
                airlinecode: airlinecode,
              },
            },
          });
        }
      }
      
      refetch(); // Refresh data
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || 
                          err.networkError?.message || 
                          err.message || 
                          'An error occurred';
      setError(errorMessage);
      console.error('Error bulk deleting cabin types:', err);
    }
  };

  const handleColumnFilterChange = (columnKey: string, value: string) => {
    if (columnKey === 'search' || columnKey === 'global') {
      setSearchTerm(value);
    }
  };

  const handleSaveRow = async (id: string, row: any) => {
    try {
      setError("");
      
      // Find existing cabin
      const existingCabin = cabinTypes.find(cabin => cabin.code === id || cabin.code === row.code);
      
      if (existingCabin) {
        // Update existing cabin (same as admin-panel)
        await updateCabinTypes({
          variables: {
            existingData: {
              code: existingCabin.code,
              name: existingCabin.name,
              airlinecode: airlinecode,
            },
            input: {
              code: row.code,
              name: row.name,
              airlinecode: airlinecode,
            },
          },
        });
      } else {
        // Create new cabin (same as admin-panel)
        await createCabinTypes({
          variables: {
            input: {
              code: row.code,
              name: row.name,
              airlinecode: airlinecode,
            },
          },
        });
      }
      
      refetch(); // Refresh data
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || 
                          err.networkError?.message || 
                          err.message || 
                          'An error occurred';
      setError(errorMessage);
      console.error('Error saving cabin type:', err);
    }
  };

  const handleDeleteRow = async (id: string) => {
    try {
      setError("");
      
      // Find cabin to delete
      const cabinToDelete = cabinTypes.find(cabin => cabin.code === id);
      if (!cabinToDelete) {
        setError('Cabin not found');
        return;
      }
      
      // Delete cabin (same as admin-panel)
      await deleteCabinTypes({
        variables: {
          input: {
            code: cabinToDelete.code,
            name: cabinToDelete.name,
            airlinecode: airlinecode,
          },
        },
      });
      
      refetch(); // Refresh data
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || 
                          err.networkError?.message || 
                          err.message || 
                          'An error occurred';
      setError(errorMessage);
      console.error('Error deleting cabin type:', err);
    }
  };

  const handleDeleteMultipleRows = async (ids: string[]) => {
    await handleBulkDelete(ids);
  };

  return (
    <div className="two-column-table">
      {/* Hidden file input for Excel upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
      
      {error && (
        <div style={{ 
          color: 'red', 
          backgroundColor: '#ffebee', 
          padding: '12px', 
          borderRadius: '4px', 
          marginBottom: '16px',
          border: '1px solid #ffcdd2' 
        }}>
          <strong>Error:</strong> {error}
          <button 
            onClick={() => setError('')}
            style={{
              marginLeft: '8px',
              padding: '4px 8px',
              backgroundColor: 'transparent',
              border: '1px solid #d32f2f',
              borderRadius: '2px',
              color: '#d32f2f',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>
      )}
      
      {uploadProgress && (
        <div style={{ 
          color: '#1976d2', 
          backgroundColor: '#e3f2fd', 
          padding: '12px', 
          borderRadius: '4px', 
          marginBottom: '16px',
          border: '1px solid #bbdefb' 
        }}>
          <strong>Upload Status:</strong> {uploadProgress}
        </div>
      )}
      
      <TravelConfigurationTable
        sectionName="Cabin"
        columns={tableColumns}
        data={tableData}
        width="69vw"
        height="93vh"
        enableBulkSelection={true}
        enablePagination={true}
        itemsPerPage={10}
        onUpload={handleUpload}
        onUploadComplete={handleUploadComplete}
        onDownload={handleDownload}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
        onColumnFilterChange={handleColumnFilterChange}
        loading={loading}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        onDeleteMultipleRows={handleDeleteMultipleRows}
        noResultsMessage="No cabin types found."
        showActionsColumn={true}
        addRowPlaceholders={addRowPlaceholders}
      />
    </div>
  );
};

export default Cabin;