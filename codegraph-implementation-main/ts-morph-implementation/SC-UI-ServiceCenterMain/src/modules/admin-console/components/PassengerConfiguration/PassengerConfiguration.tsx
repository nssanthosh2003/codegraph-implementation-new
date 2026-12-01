"use client";

import React from 'react';
import { TravelConfigurationTable } from '@nevioservicecenter/design-system';
import { usePassengerTypes } from 'src/shared/services/appconfig/PassengerTypes/usePassengerTypes';
import { useMutation } from '@apollo/client';
import { UPDATE_PASSENGER_TYPE } from 'src/shared/services/appconfig/PassengerTypes/graphql';
import { client } from 'src/shared/services/appconfig/client';
import { usePassengerConfigurationTableData } from '../../hooks/passengerconfiguration/usePassengerConfigurationTableData';
import { passengerConfigurationColumns } from '../../utils/passengerconfiguration';
import { 
  buildPassengerTypeInput, 
  buildExistingPassengerTypeInput, 
  validatePassengerTypeRow 
} from '../../utils/passengerconfiguration';
import * as styles from './PassengerConfiguration.css';

interface PassengerConfigurationProps {
  airlinecode: string;
  width?: string | number;
  height?: string | number;
}

const PassengerConfiguration: React.FC<PassengerConfigurationProps> = ({ airlinecode, width = '100%', height = '100vh' }) => {
  const { data, loading, error, refetch } = usePassengerTypes(airlinecode);
  const [updatePassengerType] = useMutation(UPDATE_PASSENGER_TYPE, { client });

  // Transform data using extracted hook
  const { tableData, passengerTypesMap } = usePassengerConfigurationTableData(
    data?.getPassengerTypes?.data
  );

  const handleSaveRow = async (id: string, row: any) => {
    const existingPassenger = passengerTypesMap[id];
    if (!existingPassenger) {
      throw new Error('Passenger type not found.');
    }

    // Validate row data
    const validationError = validatePassengerTypeRow(row);
    if (validationError) {
      throw new Error(validationError);
    }

    // Build inputs using service functions
    const existingData = buildExistingPassengerTypeInput(existingPassenger, airlinecode);
    const input = buildPassengerTypeInput(row, existingPassenger, airlinecode);

    try {
      await updatePassengerType({ variables: { existingData, input } });
      await refetch();
    } catch (err) {
      throw new Error('Failed to update passenger type. Please try again.');
    }
  };

  return (
    <div className={styles.container}>
      <TravelConfigurationTable
        sectionName="PassengerConfiguration"
        height="93vh"
        width="100%"
        enableToggle={true}
        data={tableData}
        columns={passengerConfigurationColumns}
        title="Passenger Types Configuration"
        loading={loading}
        onSaveRow={handleSaveRow}
        actions={{ edit: handleSaveRow }}
        showEditButton={true}
        showAddButton={false}
        showDeleteButton={false}
        showUploadExcelButton={false}
        disableBulkDelete={true}
      />
    </div>
  );
};

export default PassengerConfiguration;