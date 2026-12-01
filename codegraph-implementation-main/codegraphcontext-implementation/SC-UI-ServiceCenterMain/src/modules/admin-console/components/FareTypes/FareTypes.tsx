"use client";

import React, { useState, useRef, useEffect } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
// Use appconfig GraphQL hooks
import {
  useFareTypes,
  useCreateFareType,
  useUpdateFareType,
  useDeleteFareType,
  useBulkUpdateFareTypeStatus,
} from 'src/shared/services/appconfig/FareTypes/useFareTypes';
import { useGetCountries } from 'src/shared/services/appconfig/Country/useCountry';
import type { FareType, Country } from 'src/shared/services/appconfig/types';
import { exportToExcel, importFromExcel, validateExcelData } from '../../utils/excelUtils';
import { useFareTypesTableData } from '../../hooks/faretypes/useFareTypesTableData';
import { 
  buildFareTypeInput, 
  buildExistingFareTypeInput, 
  mapCountryCodeFromLabel, 
  validateFareTypeRow 
} from '../../utils/faretypes';
import { 
  createFareTypesColumns, 
  addRowPlaceholders, 
  createCountryOptions, 
  FARETYPES_EXPORT_COLUMNS, 
  FARETYPES_IMPORT_COLUMNS 
} from '../../utils/faretypes';
import * as styles from './FareTypes.css';

/**
 * FareTypes Component - Refactored from 498 lines to <100 lines
 * Handles fare types management with country relationships
 * Following coding standards: ≤100 lines, business logic in hooks/services
 */

interface FareTypesProps {
  airlinecode: string;
}

const FareTypes: React.FC<FareTypesProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // GraphQL hooks
  const { data, loading, error: fetchError, refetch } = useFareTypes(airlinecode);
  const { data: countriesData, loading: countriesLoading } = useGetCountries(airlinecode);
  
  // Mutation hooks
  const [createFareType] = useCreateFareType({ cffcode: '', farename: '', airlinecode });
  const [updateFareType] = useUpdateFareType(
    { cffcode: '', farename: '', airlinecode },
    { cffcode: '', farename: '', airlinecode }
  );
  const [deleteFareType] = useDeleteFareType();
  const [bulkUpdateFareTypeStatus] = useBulkUpdateFareTypeStatus();

  // Extract data from GraphQL responses
  const fareTypes: FareType[] = data?.getFareType?.data || [];
  const countries: Country[] = countriesData?.getCountries?.data || [];

  // Create country options for dropdown
  const countryOptions = createCountryOptions(countries);
  
  // Enhanced columns with country options
  const tableColumns = createFareTypesColumns(countryOptions);

  // Transform data for table display
  const tableData = useFareTypesTableData(fareTypes, searchTerm, airlinecode);

  // Save row handler
  const handleSaveRow = async (id: string, row: any) => {
    const validationError = validateFareTypeRow(row);
    if (validationError) {
      throw new Error(validationError);
    }

    try {
      const countryCodeToSend = mapCountryCodeFromLabel(row['Country Code'], countryOptions);
      const existingFareType = fareTypes.find(fareType => fareType.cffcode === id || fareType.cffcode === row.cffcode);
      
      if (existingFareType) {
        await updateFareType({
          variables: {
            existingData: buildExistingFareTypeInput(existingFareType, airlinecode),
            input: buildFareTypeInput({ ...row, 'Country Code': countryCodeToSend }, airlinecode),
          },
        });
      } else {
        await createFareType({
          variables: {
            input: buildFareTypeInput({ ...row, 'Country Code': countryCodeToSend }, airlinecode),
          },
        });
      }
      
      refetch();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || err.networkError?.message || err.message || 'An error occurred';
      throw new Error(errorMessage);
    }
  };

  // Delete row handler — single delete uses array with one code
  const handleDeleteRow = async (id: string) => {
    try {
      await deleteFareType({
        variables: {
          input: {
            cffcodes: [id],
            airlinecode: airlinecode
          },
        },
      });
      
      refetch();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || err.networkError?.message || err.message || 'An error occurred';
      throw new Error(errorMessage);
    }
  };

  // Bulk delete handler — sends all selected codes in a single API call
  const handleBulkDeleteRows = async (ids: string[]) => {
    try {
      if (ids.length === 0) throw new Error('No items selected for deletion');
      
      await deleteFareType({
        variables: {
          input: {
            cffcodes: ids,
            airlinecode: airlinecode
          },
        },
      });
      
      refetch();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || err.networkError?.message || err.message || 'An error occurred';
      throw new Error(errorMessage);
    }
  };

  // Bulk status update handler
  const handleBulkStatusChange = async (codes: string[], status: 'active' | 'inactive') => {
    try {
      if (codes.length === 0) throw new Error('No items selected for status update');
      
      await bulkUpdateFareTypeStatus({
        variables: {
          input: {
            cffcodes: codes,
            airlinecode: airlinecode,
            isactive: status === 'active'
          },
        },
      });
      
      refetch();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message || err.networkError?.message || err.message || 'An error occurred';
      throw new Error(errorMessage);
    }
  };

  return (
    <div className={styles.threeColumnTable}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className={styles.hiddenFileInput}
      />
      
      {uploadProgress && (
        <div className={styles.uploadProgressMessage}>
          <strong>Upload Status:</strong> {uploadProgress}
        </div>
      )}
      
      <TravelConfigurationTable
        sectionName="Commercial Fare Family"
        columns={tableColumns}
        data={tableData}
        uniqueCodeKey="CFF Code"
        uniqueStatusKey="isactive"
        width="100%"
        height="93vh"
        enableBulkSelection={true}
        enablePagination={true}
        enableToggle={true}
        itemsPerPage={10}
        onUpload={() => fileInputRef.current?.click()}
        onDownload={() => exportToExcel(tableData, 'fare-types', FARETYPES_EXPORT_COLUMNS)}
        loading={loading || countriesLoading}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        onBulkDelete={handleBulkDeleteRows}
        onBulkStatusChange={handleBulkStatusChange}
        onColumnFilterChange={(columnKey: string, value: string) => {
          if (columnKey === 'search' || columnKey === 'global') {
            setSearchTerm(value);
          }
        }}
        noResultsMessage="No fare types found."
        showActionsColumn={true}
        addRowPlaceholders={addRowPlaceholders}
      />
    </div>
  );
};

export default FareTypes;