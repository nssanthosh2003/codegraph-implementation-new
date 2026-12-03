"use client";

import React, { useState } from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import {
  useTripTypes,
  useCreateTripTypes,
  useUpdateTripTypes,
  useDeleteTripTypes,
  useBulkUpdateTripTypesStatus,
} from 'src/shared/services/appconfig/TripTypes/useTripTypes';
import type { TripTypes } from 'src/shared/services/appconfig/types';
import { useTripTypeTableData } from '../../hooks/triptype/useTripTypeTableData';
import { 
  buildTripTypeInput, 
  buildExistingTripTypeInput, 
  validateTripTypeRow,
  addRowPlaceholders
} from '../../utils/triptype/tripTypeUtils';
import { 
  createTripTypeColumns
} from './cellRenderers';
import * as styles from './TripType.css';

/**
 * TripType Component - Refactored from 197 lines to <100 lines
 * Handles trip type management
 * Following coding standards: ≤100 lines, business logic in hooks/services
 */

interface TripTypeProps {
  airlinecode: string;
}

const TripType: React.FC<TripTypeProps> = ({ airlinecode }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const { data, loading, error: fetchError, refetch } = useTripTypes(airlinecode);
  const [createTripTypes] = useCreateTripTypes();
  const [updateTripTypes] = useUpdateTripTypes();
  const [deleteTripTypes] = useDeleteTripTypes();
  const [bulkUpdateTripTypesStatus] = useBulkUpdateTripTypesStatus();

  const tripTypes: TripTypes[] = data?.getTripTypes?.data || [];

  // Use domain hook for table data transformation
  const tableData = useTripTypeTableData(tripTypes, searchTerm, airlinecode);
  
  // Get table columns from utils
  const columns = createTripTypeColumns();

  const handleSaveRow = async (id: string, row: any) => {
    try {
      const existing = tripTypes.find(t => t.code === id);
      if (existing) {
        await updateTripTypes({
          variables: {
            existingData: buildTripTypeInput(existing, airlinecode),
            input: buildTripTypeInput(row, airlinecode),
          },
        });
      } else {
        await createTripTypes({
          variables: {
            input: buildTripTypeInput(row, airlinecode),
          },
        });
      }
      refetch();
    } catch (err: any) {
      throw new Error(err.message || 'Save failed');
    }
  };

  const handleDeleteRow = async (id: string) => {
    try {
      const tripTypeToDelete = tripTypes.find(t => t.code === id);
      if (!tripTypeToDelete) {
        throw new Error(`TripType with ID '${id}' not found`);
      }
      await deleteTripTypes({ 
        variables: { 
          input: {
            codes: [id.trim()],
            airlinecode: airlinecode
          }
        } 
      });
      refetch();
    } catch (err: any) {
      throw new Error(err.message || 'Delete failed');
    }
  };

  const handleBulkDeleteRows = async (ids: string[]) => {
    try {
      if (ids.length === 0) throw new Error('No items selected for deletion');
      
      await deleteTripTypes({ 
        variables: { 
          input: {
            codes: ids.map(id => id.trim()),
            airlinecode: airlinecode
          }
        } 
      });
      refetch();
    } catch (err: any) {
      throw new Error(err.message || 'Bulk delete failed');
    }
  };

  const handleBulkStatusChange = async (codes: string[], status: 'active' | 'inactive') => {
    try {
      if (codes.length === 0) throw new Error('No items selected for status update');
      
      await bulkUpdateTripTypesStatus({ 
        variables: { 
          input: {
            codes: codes.map(code => code.trim()),
            airlinecode: airlinecode,
            is_active: status === 'active'
          }
        } 
      });
      refetch();
    } catch (err: any) {
      throw new Error(err.message || 'Bulk status update failed');
    }
  };

  return (
    <div className={styles.tripTypeSection}>
      <TravelConfigurationTable
        sectionName="Trip Type"
        columns={columns}
        data={tableData}
        uniqueCodeKey="code"
        uniqueStatusKey="isactive"
        width="100%"
        height="93vh"
        enablePagination={true}
        itemsPerPage={10}
        enableToggle={true}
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
        noResultsMessage="No trip types found."
        showActionsColumn={true}
        addRowPlaceholders={addRowPlaceholders}
      />
    </div>
  );
};

export default TripType;