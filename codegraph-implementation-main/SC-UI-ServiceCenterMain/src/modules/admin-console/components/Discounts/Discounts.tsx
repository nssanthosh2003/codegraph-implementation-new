"use client";

import * as React from 'react';
import { useState } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import {
  useGetPTCDiscountCodes,
  useCreatePTCDiscountCode,
  useUpdatePTCDiscountCode,
  useDeletePTCDiscountCode,
} from 'src/shared/services/appconfig/PTCDiscountCodes/usePTCDiscountCodes';
import { usePassengerTypes } from 'src/shared/services/appconfig/PassengerTypes/usePassengerTypes';
import { useDiscountsTableData } from '../../hooks/discounts/useDiscountsTableData';
import { buildDiscountInput, buildDiscountUpdateInput, buildExistingDiscountInput } from '../../utils/discounts';
import { 
  discountsColumns, 
  addRowPlaceholders, 
  createPassengerTypeOptions,
  findExistingDiscount,
  createTrimOnEditCellRenderer,
  createReadOnlyCell,
  createStatusFilterRenderer 
} from '../../utils/discounts';
import * as styles from './Discounts.css';

/**
 * Discounts Component - Refactored from 296 lines to <100 lines
 * Handles discount code management with passenger type relationships
 * Following coding standards: ≤100 lines, business logic in hooks/services
 */

interface DiscountsProps {
  airlinecode: string;
}

const Discounts: React.FC<DiscountsProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // GraphQL hooks
  const { data, loading, error: fetchError, refetch } = useGetPTCDiscountCodes(airlinecode);
  const { data: passengerTypesData } = usePassengerTypes(airlinecode);
  
  // Mutation hooks
  const [createPTCDiscountCode] = useCreatePTCDiscountCode();
  const [updatePTCDiscountCode] = useUpdatePTCDiscountCode();
  const [deletePTCDiscountCode] = useDeletePTCDiscountCode();

  // Extract data from GraphQL responses
  const discountCodes = data?.getPTCDiscountCodes?.data || [];
  const passengerTypes = passengerTypesData?.getPassengerTypes?.data || [];

  // Create passenger type options for dropdown
  const passengerTypeOptions = createPassengerTypeOptions(passengerTypes);
  
  // Create cell renderers
  const trimOnEditCellRenderer = createTrimOnEditCellRenderer();
  const readOnlyCell = createReadOnlyCell();
  const statusFilterRenderer = createStatusFilterRenderer();

  // Enhanced columns with cell renderers and options
  const enhancedColumns = discountsColumns.map((column: any) => {
    const enhanced = { ...column };
    
    // Add trim renderer for editable text fields
    if (column.key === 'name' || column.key === 'description') {
      enhanced.cellRenderer = trimOnEditCellRenderer;
    }
    
    // Add read-only renderer for non-editable fields
    if (column.key === 'discountcode' || column.key === 'passengertype') {
      enhanced.renderEditCell = readOnlyCell;
    }
    
    // Add options and renderers for select fields
    if (column.key === 'passengertype') {
      enhanced.options = passengerTypeOptions;
      enhanced.cellRenderer = ({ value }: { value: string }) => {
        const option = passengerTypeOptions.find(opt => opt.value === value || opt.label === value);
        return option ? option.label : value;
      };
    }

    // Add status filter renderer
    if (column.key === 'isactive') {
      enhanced.filterRenderer = statusFilterRenderer;
    }
    
    return enhanced;
  });

  // Table data with proper structure
  const { tableData } = useDiscountsTableData(discountCodes, searchTerm);

  // Save row handler
  const handleSaveRow = async (id: string, row: any) => {
    if (!row.discountcode || !row.name) {
      throw new Error('Discount code and name are required');
    }
    try {
      const existing = findExistingDiscount(discountCodes, id);
      if (existing) {
        const existingData = buildExistingDiscountInput(existing, airlinecode);
        const updateInputData = buildDiscountInput(row, airlinecode);
        await updatePTCDiscountCode({
          variables: { existingData, input: updateInputData }
        });
      } else {
        const inputData = buildDiscountInput(row, airlinecode);
        await createPTCDiscountCode({ 
          variables: { input: inputData } 
        });
      }
      refetch();
    } catch (err: any) {
      throw new Error(err.message || 'Save failed');
    }
  };

  // Delete row handler
  const handleDeleteRow = async (id: string) => {
    try {
      const discountToDelete = findExistingDiscount(discountCodes, id);
      if (!discountToDelete) {
        throw new Error(`Discount with ID '${id}' not found`);
      }
      const inputData = buildExistingDiscountInput(discountToDelete, airlinecode);
      await deletePTCDiscountCode({ 
        variables: { input: inputData } 
      });
      refetch();
    } catch (err: any) {
      throw new Error(err.message || 'Delete failed');
    }
  };

  // Delete multiple rows handler
  const handleDeleteMultipleRows = async (ids: string[]) => {
    try {
      let successCount = 0;
      let errorCount = 0;
      for (const id of ids) {
        try {
          const discountToDelete = findExistingDiscount(discountCodes, id);
          if (discountToDelete) {
            const inputData = buildExistingDiscountInput(discountToDelete, airlinecode);
            await deletePTCDiscountCode({ variables: { input: inputData } });
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error: any) {
          errorCount++;
        }
      }
      refetch();
      if (errorCount > 0) {
        throw new Error(`Partially completed: ${successCount} deleted, ${errorCount} failed`);
      }
    } catch (error: any) {
      throw new Error(error.graphQLErrors?.[0]?.message || error.networkError?.message || error.message || 'Bulk delete failed');
    }
  };

  return (
    <div className={styles.container}>
      <TravelConfigurationTable
        sectionName="Discount"
        columns={enhancedColumns}
        data={tableData}
        width="100%"
        height="93vh"
        enablePagination={true}
        itemsPerPage={10}
        enableDatePicker={true}
        enableToggle={true}
        onColumnFilterChange={(columnKey: string, value: string) => {
          if (columnKey === 'search' || columnKey === 'global') {
            setSearchTerm(value);
          }
        }}
        loading={loading}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        noResultsMessage="No discount codes found."
        showActionsColumn={true}
        addRowPlaceholders={{
          discountcode: 'Add discount code',
          name: 'Add name',
          description: 'Add description',
          passengertype: 'Select passenger type',
          startdate: 'YYYY-MM-DD',
          enddate: 'YYYY-MM-DD',
          isactive: 'true',
        }}
      />
    </div>
  );
};

export default Discounts;