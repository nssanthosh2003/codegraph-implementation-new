'use client';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
// Use appconfig GraphQL hooks (same as proven pattern)
import {
  useWaiverReasons,
  useCreateWaiverReasons,
  useUpdateWaiverReasons,
  useDeleteWaiverReasons,
} from 'src/shared/services/appconfig/WaiverReasons/useWaiverReasons';
import type { WaiverReasons } from 'src/shared/services/appconfig/types';
import { exportToExcel, importFromExcel, validateExcelData } from '../../utils/excelUtils';


interface WaiverProps {
  airlinecode: string;
}

const Waiver: React.FC<WaiverProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fallback configuration
  const tableColumns = [
    { key: 'code', header: 'Code', label: 'Code', searchable: true, filterable: true, width: '40%', editable: true, required: true },
    { key: 'reason', header: 'Reason', label: 'Reason', searchable: true, filterable: true, width: '60%', editable: true, required: true },
  ];

  const addRowPlaceholders = {
    code: 'Add Code',
    reason: 'Add Reason',
  };

  // Use appconfig GraphQL hooks (same as proven pattern)
  const { data, loading, error: fetchError, refetch } = useWaiverReasons(airlinecode);
  const [createWaiverReasons] = useCreateWaiverReasons();
  const [updateWaiverReasons] = useUpdateWaiverReasons();
  const [deleteWaiverReasons] = useDeleteWaiverReasons();
  
  // State management (same as proven pattern)
  const [error, setError] = useState("");
  
  // Handle GraphQL fetch errors
  useEffect(() => {
    if (fetchError) {
      const errorMessage = fetchError.graphQLErrors?.[0]?.message || 
                          fetchError.networkError?.message || 
                          fetchError.message || 
                          'Failed to load waiver reasons';
      setError(errorMessage);
    } else {
      setError("");
    }
  }, [fetchError]);
  
  // Get waiver reasons from GraphQL response
  const waiverReasons: WaiverReasons[] = data?.getWaiverReasons?.data || [];

  // Transform data for table display
  const tableData = useMemo(() => {
    // Sort alphabetically by code for consistency
    const sortedWaiverReasons = [...waiverReasons].sort((a, b) => a.code.localeCompare(b.code));
    
    // Filter waiver reasons based on search term (same as proven pattern)
    const filteredWaiverReasons = searchTerm 
      ? sortedWaiverReasons.filter(waiverReason => 
          waiverReason.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          waiverReason.reason.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : sortedWaiverReasons;
      
    return filteredWaiverReasons.map(waiverReason => ({
      id: waiverReason.code, // Use code as ID for simpler lookup
      code: waiverReason.code,
      reason: waiverReason.reason,
      airline: waiverReason.airlinecode || airlinecode,
    }));
  }, [waiverReasons, searchTerm]);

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
        { key: 'reason', header: 'Reason', required: true }
      ]);
      
      setUploadProgress('Validating data...');
      
      // Simple validation function
      const validationFunction = (value: any) => {
        if (!value || value.toString().trim() === '') {
          return 'This field is required';
        }
        return null;
      };
      
      const validationObject = {
        code: validationFunction,
        reason: validationFunction,
      };
      
      // Validate data using simple rules
      const { valid, invalid } = validateExcelData(importedData, [
        { key: 'code', header: 'Code', required: true },
        { key: 'reason', header: 'Reason', required: true }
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

      setUploadProgress(`Processing ${valid.length} valid waiver reasons...`);

      // Create each waiver reason individually (same as proven pattern bulk creation)
      let successCount = 0;
      for (const row of valid) {
        try {
          await createWaiverReasons({
            variables: {
              input: {
                code: row.code || '',
                reason: row.reason || '',
                airlinecode: airlinecode
              }
            }
          });
          successCount++;
        } catch (error) {
          console.error(`Error creating waiver reason ${row.code}:`, error);
        }
      }
      
      setUploadProgress(`Successfully imported ${successCount} waiver reasons!`);
      setTimeout(() => setUploadProgress(null), 3000);
      
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload Excel file';
      setUploadProgress(`Error: ${errorMessage}`);
      setTimeout(() => setUploadProgress(null), 5000);
    }
  };

  const handleUploadComplete = (newData: any[]) => {
    // This is handled by handleFileUpload above
  };

  const handleDownload = () => {
    if (tableData.length === 0) return;
    
    try {
      exportToExcel(tableData, 'waiver_reasons', [
        { key: 'code', header: 'Code' },
        { key: 'reason', header: 'Reason' }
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
    await handleDeleteRow(id);
  };

  const handleBulkDelete = async (ids: string[]) => {
    try {
      setError("");
      
      // Delete each waiver reason individually using direct GraphQL calls (same as proven pattern)
      for (const id of ids) {
        const waiverReasonToDelete = waiverReasons.find(waiverReason => waiverReason.code === id);
        if (waiverReasonToDelete) {
          await deleteWaiverReasons({
            variables: {
              input: {
                code: waiverReasonToDelete.code,
                reason: waiverReasonToDelete.reason,
                airlinecode: airlinecode,
              },
            },
          });
        }
      }
      
      // Single controlled refetch after all deletes complete
      setTimeout(() => {
        refetch();
      }, 100);
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || 
                          err.networkError?.message || 
                          err.message || 
                          'An error occurred';
      setError(errorMessage);
      console.error('Error bulk deleting waiver reasons:', err);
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
      
      // Find existing waiver reason
      const existingWaiverReason = waiverReasons.find(waiverReason => waiverReason.code === id || waiverReason.code === row.code);
      
      if (existingWaiverReason) {
        // Update existing waiver reason (same as proven pattern)
        await updateWaiverReasons({
          variables: {
            existingData: {
              code: existingWaiverReason.code,
              reason: existingWaiverReason.reason,
              airlinecode: airlinecode,
            },
            input: {
              code: row.code,
              reason: row.reason,
              airlinecode: airlinecode,
            },
          },
        });
      } else {
        // Create new waiver reason (same as proven pattern)
        await createWaiverReasons({
          variables: {
            input: {
              code: row.code,
              reason: row.reason,
              airlinecode: airlinecode,
            },
          },
        });
      }
      
      // Delayed refetch to avoid race condition with temporary row cleanup
      setTimeout(() => {
        refetch();
      }, 100);
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || 
                          err.networkError?.message || 
                          err.message || 
                          'An error occurred';
      setError(errorMessage);
      console.error('Error saving waiver reason:', err);
    }
  };

  const handleDeleteRow = async (id: string) => {
    try {
      setError("");
      
      // Find waiver reason to delete
      const waiverReasonToDelete = waiverReasons.find(waiverReason => waiverReason.code === id);
      if (!waiverReasonToDelete) {
        setError('Waiver reason not found');
        return;
      }
      
      // Delete waiver reason (same as proven pattern)
      await deleteWaiverReasons({
        variables: {
          input: {
            code: waiverReasonToDelete.code,
            reason: waiverReasonToDelete.reason,
            airlinecode: airlinecode,
          },
        },
      });
      
      // Delayed refetch to avoid race condition
      setTimeout(() => {
        refetch();
      }, 100);
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || 
                          err.networkError?.message || 
                          err.message || 
                          'An error occurred';
      setError(errorMessage);
      console.error('Error deleting waiver reason:', err);
    }
  };

  const handleDeleteMultipleRows = async (ids: string[]) => {
    await handleBulkDelete(ids);
  };

  const clearError = () => {
    setError("");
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
      
      {/* Error banner */}
      {error && (
        <div style={{ 
          color: 'red', 
          backgroundColor: '#ffebee', 
          padding: '12px', 
          borderRadius: '4px', 
          marginBottom: '16px',
          border: '1px solid #f44336' 
        }}>
          <strong>Error:</strong> {error}
          <button 
            onClick={clearError} 
            style={{ 
              marginLeft: '12px', 
              padding: '4px 8px', 
              backgroundColor: 'transparent', 
              border: '1px solid #f44336', 
              borderRadius: '4px', 
              color: '#f44336',
              cursor: 'pointer' 
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Upload progress banner */}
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
        sectionName="Waiver"
        columns={tableColumns}
        data={tableData}
        loading={loading}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        addRowPlaceholders={addRowPlaceholders}
         width="884px"
      height="93vh"
      />
    </div>
  );
};

export default Waiver;