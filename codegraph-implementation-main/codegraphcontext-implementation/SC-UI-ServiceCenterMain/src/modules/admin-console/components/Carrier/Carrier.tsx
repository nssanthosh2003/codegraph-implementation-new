"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
// Use appconfig GraphQL hooks (same as Cabin pattern)
import {
  useCarriers,
  useCreateCarrier,
  useUpdateCarrier,
  useDeleteCarrier,
} from 'src/shared/services/appconfig/Carrier/useCarrier';
import type { Airline } from 'src/shared/services/appconfig/types';
import { exportToExcel, importFromExcel, validateExcelData } from '../../utils/excelUtils';


interface CarrierProps {
  airlinecode: string;
}

const Carrier: React.FC<CarrierProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Table configuration - show both name and airlinecode
  const tableColumns = [
    { key: 'name', header: 'Carrier Name', searchable: true, filterable: true, width: '50%', editable: true, required: true },
    { key: 'airlinecode', header: 'Airline Code', searchable: true, filterable: true, width: '50%', editable: true, required: true },
  ];

  const addRowPlaceholders = {
    name: 'Add Carrier Name',
    airlinecode: 'Add Airline Code',
  };

  // Use appconfig GraphQL hooks (same as Cabin pattern)
  const { data, loading, error: fetchError, refetch } = useCarriers();
  const [createCarrier] = useCreateCarrier();
  const [updateCarrier] = useUpdateCarrier();
  const [deleteCarrier] = useDeleteCarrier();
  
  // State management (same as Cabin pattern)
  const [error, setError] = useState("");
  
  // Handle GraphQL fetch errors
  useEffect(() => {
    if (fetchError) {
      const errorMessage = fetchError.graphQLErrors?.[0]?.message || 
                          fetchError.networkError?.message || 
                          fetchError.message || 
                          'Failed to load carriers';
      setError(errorMessage);
    } else {
      setError("");
    }
  }, [fetchError]);
  
  // Get carriers from GraphQL response
  const carriers: Airline[] = data?.getAirlines?.data || [];

  // Transform data for table display
  const tableData = useMemo(() => {
    // Filter carriers based on search term
    const filteredCarriers = searchTerm 
      ? carriers.filter(carrier => 
          carrier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          carrier.airlinecode.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : carriers;
      
    return filteredCarriers.map((carrier, index) => ({
      id: `${carrier.name}-${index}`, // Use name-index as unique identifier for table
      name: carrier.name,
      airlinecode: carrier.airlinecode,
    }));
  }, [carriers, searchTerm]);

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
      // Import data from Excel using both columns
      const importedData = await importFromExcel(file, [
        { key: 'name', header: 'Carrier Name', required: true },
        { key: 'airlinecode', header: 'Airline Code', required: true }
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
        name: validationFunction,
        airlinecode: validationFunction,
      };
      
      // Validate data using simple rules
      const { valid, invalid } = validateExcelData(importedData, [
        { key: 'name', header: 'Carrier Name', required: true },
        { key: 'airlinecode', header: 'Airline Code', required: true }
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

      setUploadProgress(`Creating ${valid.length} carriers...`);
      
      // Create carriers individually using direct GraphQL calls
      let successCount = 0;
      let errorCount = 0;
      
      for (const item of valid) {
        try {
          await createCarrier({
            variables: {
              input: {
                name: item.name,
                airlinecode: item.airlinecode,
              },
            },
          });
          successCount++;
        } catch (err) {
          console.error(`Failed to create carrier ${item.name}:`, err);
          errorCount++;
        }
      }
      
      if (errorCount === 0) {
        setUploadProgress(`Successfully created ${successCount} carriers`);
      } else {
        setUploadProgress(`Created ${successCount} carriers, ${errorCount} failed`);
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
      exportToExcel(tableData, 'carriers', [
        { key: 'name', header: 'Carrier Name' },
        { key: 'airlinecode', header: 'Airline Code' }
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
      
      // Delete each carrier individually using direct GraphQL calls
      for (const id of ids) {
        // Extract carrier name from the id format "name-index"
        const carrierName = id.split('-').slice(0, -1).join('-');
        const carrierToDelete = carriers.find(carrier => carrier.name === carrierName);
        if (carrierToDelete) {
          await deleteCarrier({
            variables: {
              airlinecode: carrierToDelete.airlinecode,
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
      console.error('Error bulk deleting carriers:', err);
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
      
      // Extract carrier name from the id format "name-index" for existing carriers
      const carrierName = id.includes('-') ? id.split('-').slice(0, -1).join('-') : '';
      const existingCarrier = carriers.find(carrier => carrier.name === carrierName || carrier.name === row.name);
      
      if (existingCarrier && carrierName) {
        // Update existing carrier - use original airlinecode to identify record
        await updateCarrier({
          variables: {
            airlinecode: existingCarrier.airlinecode, // Use original airlinecode to find record
            input: {
              name: row.name,
              airlinecode: row.airlinecode, // New airlinecode from form
            },
          },
        });
      } else {
        // Create new carrier (same as Cabin pattern)
        await createCarrier({
          variables: {
            input: {
              name: row.name,
              airlinecode: row.airlinecode,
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
      console.error('Error saving carrier:', err);
    }
  };

  const handleDeleteRow = async (id: string) => {
    try {
      setError("");
      
      // Extract carrier name from the id format "name-index"
      const carrierName = id.split('-').slice(0, -1).join('-');
      const carrierToDelete = carriers.find(carrier => carrier.name === carrierName);
      if (!carrierToDelete) {
        setError('Carrier not found');
        return;
      }
      
      // Delete carrier
      await deleteCarrier({
        variables: {
          airlinecode: carrierToDelete.airlinecode,
        },
      });
      
      refetch(); // Refresh data
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || 
                          err.networkError?.message || 
                          err.message || 
                          'An error occurred';
      setError(errorMessage);
      console.error('Error deleting carrier:', err);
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
        sectionName="Carrier"
        columns={tableColumns}
        data={tableData}
        width="884px"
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
        noResultsMessage="No carriers found."
        showActionsColumn={true}
        addRowPlaceholders={addRowPlaceholders}
      />
    </div>
  );
};

export default Carrier;