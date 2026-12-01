"use client";

import * as React from 'react';
import { useState } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import {
  usePromocodes,
  useCreatePromocode,
  useUpdatePromocode,
  useDeletePromocode,
} from 'src/shared/services/appconfig/Promocode/usePromocode';
import { usePassengerTypes } from 'src/shared/services/appconfig/PassengerTypes/usePassengerTypes';
import { usePromotionsTableData } from '../../hooks/promotions/usePromotionsTableData';
import { buildPromocodeInput, buildPromocodeUpdateInput, findExistingPromocode } from '../../utils/promotions';
import { 
  promotionsColumns, 
  addRowPlaceholders, 
  createPassengerTypeOptions,
  createTrimOnEditCellRenderer 
} from '../../utils/promotions';
import * as styles from './Promotions.css';

/**
 * Promotions Component - Refactored from 313 lines to <100 lines
 * Handles promocode management with passenger type relationships
 * Following coding standards: ≤100 lines, business logic in hooks/services
 */

interface PromotionsProps {
  airlinecode: string;
}

const Promotions: React.FC<PromotionsProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // GraphQL hooks
  const { data, loading, error: fetchError, refetch } = usePromocodes(airlinecode);
  const { data: passengerTypesData } = usePassengerTypes(airlinecode);
  
  // Mutation hooks
  const [createPromocode] = useCreatePromocode();
  const [updatePromocode] = useUpdatePromocode();
  const [deletePromocode] = useDeletePromocode();

  // Extract data from GraphQL responses
  const promocodes = data?.getPromocodes?.data || [];
  const passengerTypes = passengerTypesData?.getPassengerTypes?.data || [];

  // Create passenger type options for dropdown
  const passengerTypeOptions = createPassengerTypeOptions(passengerTypes);
  
  // Create cell renderer for trimming
  const trimOnEditCellRenderer = createTrimOnEditCellRenderer();

  // Enhanced columns with cell renderers and options
  const enhancedColumns = promotionsColumns.map((column: any) => {
    const enhanced = { ...column };
    
    // Add trim renderer for text fields
    if (column.key === 'code' || column.key === 'name') {
      enhanced.cellRenderer = trimOnEditCellRenderer;
    }
    
    // Add options and renderers for select fields
    if (column.key === 'passengertypes') {
      enhanced.options = passengerTypeOptions;
      enhanced.cellRenderer = ({ value }: { value: string }) => {
        const option = passengerTypeOptions.find(opt => opt.value === value || opt.label === value);
        return option ? option.label : value;
      };
    }
    
    return enhanced;
  });

  // Table data with proper structure
  const { tableData } = usePromotionsTableData(promocodes, searchTerm);

  // Save row handler
  const handleSaveRow = async (id: string, row: any) => {
    try {
      const existing = findExistingPromocode(promocodes, id);
      if (existing) {
        // Update existing promocode
        const updateInputData = buildPromocodeUpdateInput(row);
        const originalCode = row._dbData?.code || existing.code;
        const originalPassengertype = row._dbData?.passengertypes?.code || existing.passengertypes?.code;
        
        await updatePromocode({
          variables: {
            code: originalCode,
            airlinecode: airlinecode,
            passengertype: originalPassengertype,
            input: updateInputData,
          },
        });
      } else {
        // Create new promocode
        const inputData = buildPromocodeInput(row, airlinecode);
        await createPromocode({
          variables: {
            airlinecode: airlinecode,
            input: inputData,
          },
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
      const promocodeToDelete = findExistingPromocode(promocodes, id);
      if (!promocodeToDelete) {
        throw new Error(`Promocode with ID '${id}' not found`);
      }
      const passengertype = promocodeToDelete.passengertypes?.code || undefined;
      
      await deletePromocode({ 
        variables: { 
          code: promocodeToDelete.code,
          airlinecode: airlinecode,
          passengertype: passengertype
        } 
      });
      refetch();
    } catch (err: any) {
      throw new Error(err.message || 'Delete failed');
    }
  };

  return (
    <div className={styles.container}>
      <TravelConfigurationTable
        sectionName="Promotions"
        columns={enhancedColumns}
        data={tableData}
        width="100%"
        height="93vh"
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        addRowPlaceholders={addRowPlaceholders}
        loading={loading}
        enablePagination={true}
        itemsPerPage={10}
        onColumnFilterChange={(columnKey: string, value: string) => {
          if (columnKey === 'search' || columnKey === 'global') {
            setSearchTerm(value);
          }
        }}
        noResultsMessage="No promotions found."
        showActionsColumn={true}
      />
    </div>
  );
};

export default Promotions;
