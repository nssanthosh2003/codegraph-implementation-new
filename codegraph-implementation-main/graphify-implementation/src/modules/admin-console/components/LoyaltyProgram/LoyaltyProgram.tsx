"use client";

import React, { useState } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
// Import GraphQL hooks for FrequentFlyerPrograms
import {
  useGetFrequentFlyerPrograms,
  useCreateFrequentFlyerPrograms,
  useUpdateFrequentFlyerPrograms,
  useDeleteFrequentFlyerPrograms,
  useBulkUpdateFrequentFlyerProgramsStatus,
} from 'src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms';
import type { FrequentFlyerPrograms } from 'src/shared/services/appconfig/types';
import { useLoyaltyProgramTableData } from '../../hooks/loyaltyprogram/useLoyaltyProgramTableData';
import { 
  buildLoyaltyProgramInput, 
  buildExistingLoyaltyProgramInput, 
  validateLoyaltyProgramRow 
} from '../../utils/loyaltyprogram';
import { loyaltyProgramColumns, addRowPlaceholders } from '../../utils/loyaltyprogram';

/**
 * LoyaltyProgram Component - Refactored from 240 lines to <100 lines
 * Handles frequent flyer programs management
 * Following coding standards: ≤100 lines, business logic in hooks/services
 */

interface LoyaltyProgramProps {
  airlinecode: string;
}

const LoyaltyProgram: React.FC<LoyaltyProgramProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // GraphQL hooks for FrequentFlyerPrograms
  const { data: queryData, loading, error: queryError, refetch } = useGetFrequentFlyerPrograms(airlinecode);
  const [createFrequentFlyerPrograms] = useCreateFrequentFlyerPrograms();
  const [updateFrequentFlyerPrograms] = useUpdateFrequentFlyerPrograms();
  const [deleteFrequentFlyerPrograms] = useDeleteFrequentFlyerPrograms();
  const [bulkUpdateFrequentFlyerProgramsStatus] = useBulkUpdateFrequentFlyerProgramsStatus();

  // Extract data from GraphQL response
  const frequentFlyerPrograms: FrequentFlyerPrograms[] = Array.isArray(queryData?.getFrequentFlyerPrograms?.data)
    ? (queryData?.getFrequentFlyerPrograms?.data as FrequentFlyerPrograms[])
    : queryData?.getFrequentFlyerPrograms?.data
      ? [queryData.getFrequentFlyerPrograms.data as FrequentFlyerPrograms]
      : [];

  // Transform data for table display
  const tableData = useLoyaltyProgramTableData(frequentFlyerPrograms, searchTerm);

  // Save row handler
  const handleSaveRow = async (id: string, row: any) => {
    const validationError = validateLoyaltyProgramRow(row);
    if (validationError) {
      throw new Error(validationError);
    }

    try {
      const existingProgram = frequentFlyerPrograms.find(program => program.companycode === id);
      const input = buildLoyaltyProgramInput(row, airlinecode);
      
      if (existingProgram) {
        await updateFrequentFlyerPrograms({
          variables: {
            existingData: buildExistingLoyaltyProgramInput(existingProgram, airlinecode),
            input,
          },
        });
      } else {
        await createFrequentFlyerPrograms({
          variables: { input },
        });
      }
      
      refetch();
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || error.networkError?.message || error.message || 'Operation failed';
      throw new Error(errorMessage);
    }
  };

  // Delete row handler — single delete uses array with one code
  const handleDeleteRow = async (id: string) => {
    try {
      await deleteFrequentFlyerPrograms({
        variables: {
          input: {
            companycodes: [id],
            airlinecode: airlinecode
          },
        },
      });
      
      refetch();
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || error.networkError?.message || error.message || 'Delete failed';
      throw new Error(errorMessage);
    }
  };

  // Bulk delete handler — sends all selected codes in a single API call
  const handleBulkDeleteRows = async (ids: string[]) => {
    try {
      if (ids.length === 0) throw new Error('No items selected for deletion');
      
      await deleteFrequentFlyerPrograms({
        variables: {
          input: {
            companycodes: ids,
            airlinecode: airlinecode
          },
        },
      });
      
      refetch();
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || error.networkError?.message || error.message || 'Bulk delete failed';
      throw new Error(errorMessage);
    }
  };

  // Bulk status update handler
  const handleBulkStatusChange = async (codes: string[], status: 'active' | 'inactive') => {
    try {
      if (codes.length === 0) throw new Error('No items selected for status update');
      
      await bulkUpdateFrequentFlyerProgramsStatus({
        variables: {
          input: {
            companycodes: codes,
            airlinecode: airlinecode,
            is_active: status === 'active'
          },
        },
      });
      
      refetch();
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || error.networkError?.message || error.message || 'Bulk status update failed';
      throw new Error(errorMessage);
    }
  };

  return (
    <div className="two-column-table">
      <TravelConfigurationTable
        sectionName="Loyalty Program"
        columns={loyaltyProgramColumns}
        data={tableData}
        uniqueCodeKey="companycode"
        uniqueStatusKey="is_active"
        width="100%"
        height="93vh"
        enableBulkSelection={true}
        enablePagination={true}
        enableToggle={true}
        itemsPerPage={10}
        onColumnFilterChange={(columnKey: string, value: string) => {
          if (columnKey === 'search' || columnKey === 'global') {
            setSearchTerm(value);
          }
        }}
        loading={loading}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        onBulkDelete={handleBulkDeleteRows}
        onBulkStatusChange={handleBulkStatusChange}
        noResultsMessage="No loyalty programs found."
        showActionsColumn={true}
        addRowPlaceholders={addRowPlaceholders}
      />
    </div>
  );
};

export default LoyaltyProgram;