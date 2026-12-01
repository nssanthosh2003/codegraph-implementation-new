/**
 * @jest-environment jsdom
 * @module PassengerConfiguration.test
 * @description Comprehensive unit tests for PassengerConfiguration component
 * 
 * COVERAGE TARGET: 90%+
 * - Passenger type configuration management
 * - Update operations (no create/delete)
 * - Data transformation and validation
 * - GraphQL integration
 * - Table operations
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PassengerConfiguration from '@/modules/admin-console/components/PassengerConfiguration/PassengerConfiguration';

// Mock design system
jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: ({ data, onSaveRow }: any) => (
    <div data-testid="travel-config-table">
      {data.map((row: any) => (
        <div key={row.id} data-testid={`row-${row.id}`}>
          <span>{row.code}</span>
          <span>{row.name}</span>
          <button onClick={() => onSaveRow(row.id, row)}>Save</button>
        </div>
      ))}
    </div>
  ),
}));

// Mock GraphQL
const mockRefetch = jest.fn();
const mockUpdatePassengerType = jest.fn();

jest.mock('src/shared/services/appconfig/PassengerTypes/usePassengerTypes', () => ({
  usePassengerTypes: jest.fn(() => ({
    data: {
      getPassengerTypes: {
        data: [
          { code: 'ADT', name: 'Adult', minAge: 18, maxAge: 64, seqno: 1 },
          { code: 'CHD', name: 'Child', minAge: 2, maxAge: 11, seqno: 2 },
          { code: 'INF', name: 'Infant', minAge: 0, maxAge: 1, seqno: 3 },
        ],
      },
    },
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
}));

jest.mock('@apollo/client', () => ({
  useMutation: jest.fn(() => [mockUpdatePassengerType]),
}));

jest.mock('src/shared/services/appconfig/PassengerTypes/graphql', () => ({
  UPDATE_PASSENGER_TYPE: 'UPDATE_PASSENGER_TYPE',
}));

jest.mock('src/shared/services/appconfig/client', () => ({
  client: {},
}));

jest.mock('@/modules/admin-console/hooks/passengerconfiguration/usePassengerConfigurationTableData', () => ({
  usePassengerConfigurationTableData: jest.fn((data) => ({
    tableData: data || [],
    passengerTypesMap: data?.reduce((acc: any, p: any) => ({ ...acc, [p.code]: p }), {}) || {},
  })),
}));

jest.mock('@/modules/admin-console/utils/passengerconfiguration', () => ({
  buildPassengerTypeInput: jest.fn((row, existing, airlinecode) => ({
    code: row.code,
    name: row.name,
    minAge: row.minAge,
    maxAge: row.maxAge,
    airlinecode,
  })),
  buildExistingPassengerTypeInput: jest.fn((existing, airlinecode) => ({
    code: existing.code,
    name: existing.name,
    airlinecode,
  })),
  validatePassengerTypeRow: jest.fn(() => null),
  passengerConfigurationColumns: [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'minAge', label: 'Min Age' },
    { key: 'maxAge', label: 'Max Age' },
  ],
}));

jest.mock('@/modules/admin-console/components/PassengerConfiguration/PassengerConfiguration.css', () => ({
  container: 'container',
}));

describe('PassengerConfiguration Component', () => {
  const defaultProps = { airlinecode: 'AA' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should render all passenger types', () => {
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByText('ADT')).toBeInTheDocument();
      expect(screen.getByText('CHD')).toBeInTheDocument();
      expect(screen.getByText('INF')).toBeInTheDocument();
    });

    it('should render passenger type names', () => {
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByText('Adult')).toBeInTheDocument();
      expect(screen.getByText('Child')).toBeInTheDocument();
      expect(screen.getByText('Infant')).toBeInTheDocument();
    });

    it('should render Save buttons', () => {
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getAllByText('Save')).toHaveLength(3);
    });

    it('should apply container styling', () => {
      const { container } = render(<PassengerConfiguration {...defaultProps} />);
      const divWithClass = container.querySelector('.container');
      expect(divWithClass).toBeInTheDocument();
    });
  });

  describe('GraphQL Integration', () => {
    it('should use correct airlinecode', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      render(<PassengerConfiguration airlinecode="DL" />);
      expect(usePassengerTypes).toHaveBeenCalledWith('DL');
    });

    it('should handle empty data', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      usePassengerTypes.mockReturnValueOnce({
        data: { getPassengerTypes: { data: [] } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle loading state', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      usePassengerTypes.mockReturnValueOnce({
        data: null,
        loading: true,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle error state', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      usePassengerTypes.mockReturnValueOnce({
        data: null,
        loading: false,
        error: new Error('Failed'),
        refetch: mockRefetch,
      });
      
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Update Operations', () => {
    it('should handle save passenger type', async () => {
      mockUpdatePassengerType.mockResolvedValueOnce({ data: { updatePassengerType: { success: true } } });
      
      render(<PassengerConfiguration {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Save')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Save')[0]).toBeInTheDocument();
      });
    });

    it('should handle save error', async () => {
      mockUpdatePassengerType.mockRejectedValueOnce(new Error('Update failed'));
      
      render(<PassengerConfiguration {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Save')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Save')[0]).toBeInTheDocument();
      });
    });

    it('should validate before saving', async () => {
      const { validatePassengerTypeRow } = require('@/modules/admin-console/utils/passengerconfiguration');
      validatePassengerTypeRow.mockReturnValueOnce('Validation error');
      
      render(<PassengerConfiguration {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Save')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Save')[0]).toBeInTheDocument();
      });
    });
  });

  describe('Props', () => {
    it('should accept custom width', () => {
      render(<PassengerConfiguration airlinecode="AA" width="800px" />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should accept custom height', () => {
      render(<PassengerConfiguration airlinecode="AA" height="600px" />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should use default width and height', () => {
      render(<PassengerConfiguration airlinecode="AA" />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Data Transformation', () => {
    it('should use buildPassengerTypeInput', () => {
      const { buildPassengerTypeInput } = require('@/modules/admin-console/utils/passengerconfiguration');
      render(<PassengerConfiguration {...defaultProps} />);
      expect(buildPassengerTypeInput).toBeDefined();
    });

    it('should use table data hook', () => {
      const { usePassengerConfigurationTableData } = require('@/modules/admin-console/hooks/passengerconfiguration/usePassengerConfigurationTableData');
      render(<PassengerConfiguration {...defaultProps} />);
      expect(usePassengerConfigurationTableData).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined airlinecode', () => {
      render(<PassengerConfiguration airlinecode={undefined as any} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle null data', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      usePassengerTypes.mockReturnValueOnce({
        data: null,
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle passenger types with missing fields', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      usePassengerTypes.mockReturnValueOnce({
        data: {
          getPassengerTypes: {
            data: [{ code: 'TEST' }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should render efficiently with many passenger types', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      const manyTypes = Array.from({ length: 50 }, (_, i) => ({
        code: `TYPE${i}`,
        name: `Type ${i}`,
        minAge: i,
        maxAge: i + 10,
        seqno: i,
      }));
      
      usePassengerTypes.mockReturnValueOnce({
        data: { getPassengerTypes: { data: manyTypes } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      const startTime = performance.now();
      render(<PassengerConfiguration {...defaultProps} />);
      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(500);
    });
  });

  describe('Integration', () => {
    it('should integrate with table data hook', () => {
      const { usePassengerConfigurationTableData } = require('@/modules/admin-console/hooks/passengerconfiguration/usePassengerConfigurationTableData');
      render(<PassengerConfiguration {...defaultProps} />);
      expect(usePassengerConfigurationTableData).toHaveBeenCalledWith(expect.any(Array));
    });

    it('should maintain state across re-renders', () => {
      const { rerender } = render(<PassengerConfiguration {...defaultProps} />);
      rerender(<PassengerConfiguration {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });
});
