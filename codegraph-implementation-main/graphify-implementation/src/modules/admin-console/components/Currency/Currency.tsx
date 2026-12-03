"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import * as styles from './Currency.css';
// Use appconfig GraphQL hooks (same as Cabin pattern)
import {
  useCurrencies,
  useCreateCurrency,
  useUpdateCurrency,
  useDeleteCurrency,
} from 'src/shared/services/appconfig/Currency/useCurrency';
import { useGetCountries } from 'src/shared/services/appconfig/Country/useCountry';
import type { Currency, Country } from 'src/shared/services/appconfig/types';
import { exportToExcel, importFromExcel, validateExcelData } from '../../utils/excelUtils';


interface CurrencyProps {
  airlinecode: string;
}


const Currency: React.FC<CurrencyProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use appconfig GraphQL hooks (same as Cabin pattern)
  const { data, loading, error: fetchError, refetch } = useCurrencies(airlinecode);
  const { data: countriesData, loading: countriesLoading, error: countriesError } = useGetCountries(airlinecode);
  const [createCurrency] = useCreateCurrency();
  const [updateCurrency] = useUpdateCurrency();
  const [deleteCurrency] = useDeleteCurrency();
  
  // State management (same as Cabin pattern)
  const [error, setError] = useState("");

  // Get countries for dropdown
  const countries: Country[] = countriesData?.getCountries?.data || [];
  
  // Prepare country options for dropdown (format: "Country Name (countrycode)")
  const countryOptions = useMemo(() => {
    const options = countries.map(country => ({
      value: country.countrycode,
      label: `${country.countryname} (${country.countrycode})`
    }));
    return options;
  }, [countries]);

  // Table configuration with select dropdown for countrycode
  const tableColumns = [
    { key: 'currencycode', header: 'Currency Code', searchable: true, filterable: true, width: '30%', editable: true, required: true },
    { key: 'currencyname', header: 'Currency Name', searchable: true, filterable: true, width: '40%', editable: true, required: true },
    { 
      key: 'countrycode', 
      header: 'Country Code', 
      type: 'select',
      searchable: true, 
      filterable: true,
      width: '30%', 
      editable: true, 
      required: true,
      placeholder: 'Select Country Code',
      options: countryOptions,
      className: styles.dropdownMenu
    },
  ];

  const addRowPlaceholders = {
    currencycode: 'Add Currency Code',
    currencyname: 'Add Currency Name',
    countrycode: 'Select Country Code',
  };

  // Handle GraphQL fetch errors
  useEffect(() => {
    if (fetchError) {
      const errorMessage = fetchError.graphQLErrors?.[0]?.message || 
                          fetchError.networkError?.message || 
                          fetchError.message || 
                          'Failed to load currencies';
      setError(errorMessage);
    } else if (countriesError) {
      const errorMessage = countriesError.graphQLErrors?.[0]?.message || 
                          countriesError.networkError?.message || 
                          countriesError.message || 
                          'Failed to load countries';
      setError(errorMessage);
    } else {
      setError("");
    }
  }, [fetchError, countriesError]);
  
  // Get currencies from GraphQL response
  const currencies: Currency[] = data?.getCurrencies?.data || [];

  // Transform data for table display
  const tableData = useMemo(() => {
    // Filter currencies based on search term (same as Cabin pattern)
    const filteredCurrencies = searchTerm 
      ? currencies.filter(currency => 
          currency.currencycode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          currency.currencyname.toLowerCase().includes(searchTerm.toLowerCase()) ||
          currency.country.countrycode.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : currencies;
    
    // Sort currencies alphabetically by currencycode for consistent ordering
    const sortedCurrencies = [...filteredCurrencies].sort((a, b) => a.currencycode.localeCompare(b.currencycode));
      
    return sortedCurrencies.map(currency => ({
      id: currency.currencycode, // Use currencycode as ID for simpler lookup
      currencycode: currency.currencycode,
      currencyname: currency.currencyname,
      countrycode: currency.country.countrycode,
      airline: currency.airline?.name || airlinecode,
    }));
  }, [currencies, searchTerm]);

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
      // Import data from Excel
      const importedData = await importFromExcel(file, [
        { key: 'currencycode', header: 'Currency Code', required: true },
        { key: 'currencyname', header: 'Currency Name', required: true },
        { key: 'countrycode', header: 'Country Code', required: true }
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
        currencycode: validationFunction,
        currencyname: validationFunction,
        countrycode: validationFunction,
      };
      
      // Validate data
      const { valid, invalid } = validateExcelData(importedData, [
        { key: 'currencycode', header: 'Currency Code', required: true },
        { key: 'currencyname', header: 'Currency Name', required: true },
        { key: 'countrycode', header: 'Country Code', required: true }
      ], validationObject);

      if (invalid.length > 0) {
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

      setUploadProgress(`Creating ${valid.length} currencies...`);
      
      // Create currencies one by one (same pattern as Cabin)
      let successCount = 0;
      let errorCount = 0;
      
      for (const item of valid) {
        try {
          await createCurrency({
            variables: {
              input: {
                currencycode: item.currencycode,
                currencyname: item.currencyname,
                countrycode: item.countrycode,
                airlinecode: airlinecode,
              },
            },
          });
          successCount++;
        } catch (err) {
          console.error(`Failed to create currency ${item.currencycode}:`, err);
          errorCount++;
        }
      }
      
      if (errorCount === 0) {
        setUploadProgress(`Successfully created ${successCount} currencies`);
      } else {
        setUploadProgress(`Created ${successCount} currencies, ${errorCount} failed`);
      }
      
      refetch(); // Refresh data
      
    } catch (error) {
      console.error('Upload error:', error);
      setUploadProgress(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setTimeout(() => setUploadProgress(null), 5000);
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
      exportToExcel(tableData, 'currencies', [
        { key: 'currencycode', header: 'Currency Code' },
        { key: 'currencyname', header: 'Currency Name' },
        { key: 'countrycode', header: 'Country Code' }
      ]);
    } catch (error) {
      console.error('Download error:', error);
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
      
      // Delete each currency individually using direct GraphQL calls
      for (const id of ids) {
        const currencyToDelete = currencies.find(currency => currency.currencycode === id);
        if (currencyToDelete) {
          await deleteCurrency({
            variables: {
              input: {
                currencycode: currencyToDelete.currencycode,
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
      console.error('Error bulk deleting currencies:', err);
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
      
      // Find existing currency
      const existingCurrency = currencies.find(currency => currency.currencycode === id || currency.currencycode === row.currencycode);
      
      if (existingCurrency) {
        // Update existing currency (same as Cabin pattern)
        await updateCurrency({
          variables: {
            existingData: {
              currencycode: existingCurrency.currencycode,
              currencyname: existingCurrency.currencyname,
              countrycode: existingCurrency.country.countrycode,
              airlinecode: airlinecode,
            },
            input: {
              currencycode: row.currencycode,
              currencyname: row.currencyname,
              countrycode: row.countrycode,
              airlinecode: airlinecode,
            },
          },
        });
      } else {
        // Create new currency (same as Cabin pattern)
        await createCurrency({
          variables: {
            input: {
              currencycode: row.currencycode,
              currencyname: row.currencyname,
              countrycode: row.countrycode,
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
      console.error('Error saving currency:', err);
    }
  };

  const handleDeleteRow = async (id: string) => {
    try {
      setError("");
      
      // Find currency to delete
      const currencyToDelete = currencies.find(currency => currency.currencycode === id);
      if (!currencyToDelete) {
        setError('Currency not found');
        return;
      }
      
      // Delete currency (same as Cabin pattern)
      await deleteCurrency({
        variables: {
          input: {
            currencycode: currencyToDelete.currencycode,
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
      console.error('Error deleting currency:', err);
    }
  };

  const handleDeleteMultipleRows = async (ids: string[]) => {
    await handleBulkDelete(ids);
  };

  return (
    <div className={styles.threeColumnTable}>
      {/* Hidden file input for Excel upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileUpload}
        className={styles.hiddenFileInput}
      />
      
      {error && (
        <div className={styles.errorMessage}>
          <strong>Error:</strong> {error}
          <button 
            onClick={() => setError('')}
            className={styles.errorCloseButton}
          >
            ✕
          </button>
        </div>
      )}
      
      {uploadProgress && (
        <div className={styles.uploadProgressMessage}>
          <strong>Upload Status:</strong> {uploadProgress}
        </div>
      )}
      
      <TravelConfigurationTable
        sectionName="Currency"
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
        loading={loading || countriesLoading}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        onDeleteMultipleRows={handleDeleteMultipleRows}
        noResultsMessage="No currencies found."
        showActionsColumn={true}
        addRowPlaceholders={addRowPlaceholders}
      />
    </div>
  );
};

export default Currency;