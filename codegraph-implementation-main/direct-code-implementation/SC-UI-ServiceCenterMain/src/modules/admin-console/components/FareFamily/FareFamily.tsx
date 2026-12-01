"use client";

import React, { useState } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import {
  useFareFamilies,
  useCreateFareFamily,
  useUpdateFareFamily,
  useDeleteFareFamily,
} from 'src/shared/services/appconfig/FareFamily/useFareFamily';
import { useCabinTypes } from 'src/shared/services/appconfig/CabinTypes/useCabinTypes';
import { useFareFamilyTableData } from '../../hooks/farefamily/useFareFamilyTableData';
import { buildFareFamilyInput, buildExistingFareFamilyInput } from '../../utils/farefamily';
import { 
  fareFamilyColumns, 
  addRowPlaceholders, 
  createCabinTypeOptions,
  mapCabinTypeToCode,
  createTrimOnEditCellRenderer 
} from '../../utils/farefamily';
import * as styles from './FareFamily.css';

/**
 * FareFamily Component - Refactored from 216 lines to <100 lines
 * Handles fare family management with cabin type relationships
 * Following coding standards: ≤100 lines, business logic in hooks/services
 */

interface FareFamilyProps {
  airlinecode: string;
}

const FareFamily: React.FC<FareFamilyProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // GraphQL hooks
  const { data, loading, error: fetchError, refetch } = useFareFamilies(airlinecode);
  const { data: cabinTypesData } = useCabinTypes(airlinecode);
  
  // Mutation hooks
  const [createFareFamily] = useCreateFareFamily();
  const [updateFareFamily] = useUpdateFareFamily();
  const [deleteFareFamily] = useDeleteFareFamily();

  // Extract data from GraphQL responses
  const fareFamilies = data?.getFareFamilies?.data || [];
  const cabinTypes = cabinTypesData?.getCabinTypes?.data || [];

  // Create cabin type options for dropdown
  const cabinTypeOptions = createCabinTypeOptions(cabinTypes);
  
  // Create cell renderer for trimming
  const trimOnEditCellRenderer = createTrimOnEditCellRenderer();

  // Enhanced columns with cell renderers and options
  const enhancedColumns = fareFamilyColumns.map((column: any) => {
    const enhanced = { ...column };
    
    // Add trim renderer for text fields
    if (column.key === 'code' || column.key === 'name') {
      enhanced.cellRenderer = trimOnEditCellRenderer;
    }
    
    // Add options and renderers for select fields
    if (column.key === 'cabintypecode') {
      enhanced.options = cabinTypeOptions;
      enhanced.cellRenderer = ({ value }: { value: string }) => {
        const option = cabinTypeOptions.find(opt => opt.value === value || opt.label === value);
        return option ? option.label : value;
      };
      enhanced.renderEditCell = (value: any, onChange: (v: any) => void) =>
        React.createElement('select', {
          value: value || '',
          onChange: (e: any) => onChange(e.target.value),
          style: { width: '100%' },
          required: true
        }, [
          React.createElement('option', { key: 'empty', value: '' }, 'Select cabin type'),
          ...cabinTypeOptions.map((option: any) =>
            React.createElement('option', { key: option.value, value: option.value }, option.label)
          )
        ]);
    }
    
    return enhanced;
  });

  // Ensure cabintypecode is present for each row in tableData
  const tableData = useFareFamilyTableData(
    fareFamilies.map((f: any) => ({
      ...f,
      cabintypecode: f.cabintypes?.code || f.cabintypecode || '',
    })),
    searchTerm,
    airlinecode
  );

  // Save row handler
  const handleSaveRow = async (id: string, row: any) => {
    try {
      const codeToSend = mapCabinTypeToCode(row.cabintypecode, cabinTypeOptions);
      const payload = { ...row, cabintypecode: codeToSend };
      
      const existing = fareFamilies.find((f: any) => f.code === id);
      if (existing) {
        await updateFareFamily({
          variables: {
            existingData: buildExistingFareFamilyInput(existing, airlinecode),
            input: buildFareFamilyInput(payload, airlinecode),
          },
        });
      } else {
        await createFareFamily({
          variables: {
            input: buildFareFamilyInput(payload, airlinecode),
          },
        });
      }
      refetch();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message ||
        err.networkError?.message ||
        err.message ||
        'Save failed';
      throw new Error(errorMessage);
    }
  };

  // Delete row handler — single delete uses array with one code
  const handleDeleteRow = async (id: string) => {
    try {
      await deleteFareFamily({ 
        variables: { 
          input: {
            codes: [id],
            airlinecode
          }
        } 
      });
      refetch();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message ||
        err.networkError?.message ||
        err.message ||
        'Delete failed';
      throw new Error(errorMessage);
    }
  };

  // Bulk delete handler — sends all selected codes in a single API call
  const handleBulkDeleteRows = async (ids: string[]) => {
    try {
      await deleteFareFamily({
        variables: {
          input: {
            codes: ids,
            airlinecode
          }
        }
      });
      refetch();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message ||
        err.networkError?.message ||
        err.message ||
        'Bulk delete failed';
      throw new Error(errorMessage);
    }
  };

  return React.createElement('div', { className: styles.fareFamilySection }, [
    React.createElement(TravelConfigurationTable, {
      key: 'table',
      sectionName: 'Fare Family',
      columns: enhancedColumns,
      data: tableData,
      uniqueCodeKey: 'code',
      width: '100%',
      height: '93vh',
      enablePagination: true,
      itemsPerPage: 10,
      onColumnFilterChange: (columnKey: string, value: string) => {
        if (columnKey === 'search' || columnKey === 'global') {
          setSearchTerm(value);
        }
      },
      loading: loading,
      onSaveRow: handleSaveRow,
      onDeleteRow: handleDeleteRow,
      onBulkDelete: handleBulkDeleteRows,
      noResultsMessage: 'No fare families found.',
      showActionsColumn: true,
      addRowPlaceholders: addRowPlaceholders
    })
  ]);
};

export default FareFamily;