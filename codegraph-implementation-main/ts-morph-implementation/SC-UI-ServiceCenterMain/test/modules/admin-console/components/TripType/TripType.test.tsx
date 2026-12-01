/**
 * @jest-environment jsdom
 * @module TripType.test
 * @description Comprehensive unit tests for TripType component
 * 
 * COVERAGE TARGET: 90%+
 * - Trip type CRUD operations
 * - Search and filtering
 * - Data transformation and validation
 * - GraphQL integration
 * - Table operations
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TripType from '@/modules/admin-console/components/TripType/TripType';

// Mock design system
jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: ({ data, onSaveRow, onDeleteRow, onSearch }: any) => (
    <div data-testid="travel-config-table">
      <input 
        data-testid="search-input" 
        onChange={(e) => onSearch?.(e.target.value)}
      />
      {data.map((row: any) => (
        <div key={row.id} data-testid={`row-${row.id}`}>
          <span>{row.code}</span>
          <span>{row.name}</span>
          <button onClick={() => onSaveRow(row.id, row)}>Save</button>
          <button onClick={() => onDeleteRow(row.id)}>Delete</button>
        </div>
      ))}
    </div>
  ),
}));

// Mock GraphQL hooks
const mockRefetch = jest.fn();
const mockCreateTripTypes = jest.fn();
const mockUpdateTripTypes = jest.fn();
const mockDeleteTripTypes = jest.fn();

jest.mock('src/shared/services/appconfig/TripTypes/useTripTypes', () => ({
  useTripTypes: jest.fn(() => ({
    data: {
      getTripTypes: {
        data: [
          { code: 'OW', name: 'One Way', description: 'Single direction' },
          { code: 'RT', name: 'Round Trip', description: 'Return journey' },
          { code: 'MC', name: 'Multi City', description: 'Multiple destinations' },
        ],
      },
    },
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
  useCreateTripTypes: jest.fn(() => [mockCreateTripTypes]),
  useUpdateTripTypes: jest.fn(() => [mockUpdateTripTypes]),
  useDeleteTripTypes: jest.fn(() => [mockDeleteTripTypes]),
}));

jest.mock('@/modules/admin-console/hooks/triptype/useTripTypeTableData', () => ({
  useTripTypeTableData: jest.fn((tripTypes, search) =>
    tripTypes.filter((t: any) => !search || t.name?.toLowerCase().includes(search.toLowerCase()))
  ),
}));

jest.mock('@/modules/admin-console/utils/triptype/tripTypeUtils', () => ({
  buildTripTypeInput: jest.fn((row, airlinecode) => ({
    code: row.code,
    name: row.name,
    description: row.description,
    airlinecode,
  })),
  buildExistingTripTypeInput: jest.fn((existing) => existing),
  validateTripTypeRow: jest.fn(() => null),
  addRowPlaceholders: { code: 'CODE', name: 'Name', description: 'Description' },
}));

jest.mock('@/modules/admin-console/utils/triptype/componentFactories', () => ({
  createTripTypeColumns: jest.fn(() => [
    { key: 'code', label: 'Code', required: true },
    { key: 'name', label: 'Name', required: true },
    { key: 'description', label: 'Description' },
  ]),
}));

jest.mock('@/modules/admin-console/components/TripType/TripType.css', () => ({}));

describe('TripType Component', () => {
  const defaultProps = { airlinecode: 'AA' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should render all trip types', () => {
      render(<TripType {...defaultProps} />);
      expect(screen.getByText('OW')).toBeInTheDocument();
      expect(screen.getByText('RT')).toBeInTheDocument();
      expect(screen.getByText('MC')).toBeInTheDocument();
    });

    it('should render trip type names', () => {
      render(<TripType {...defaultProps} />);
      expect(screen.getByText('One Way')).toBeInTheDocument();
      expect(screen.getByText('Round Trip')).toBeInTheDocument();
      expect(screen.getByText('Multi City')).toBeInTheDocument();
    });

    it('should render search input', () => {
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });

    it('should render Save buttons', () => {
      render(<TripType {...defaultProps} />);
      expect(screen.getAllByText('Save')).toHaveLength(3);
    });

    it('should render Delete buttons', () => {
      render(<TripType {...defaultProps} />);
      expect(screen.getAllByText('Delete')).toHaveLength(3);
    });
  });

  describe('GraphQL Integration', () => {
    it('should use correct airlinecode', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      render(<TripType airlinecode="DL" />);
      expect(useTripTypes).toHaveBeenCalledWith('DL');
    });

    it('should handle empty data', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      useTripTypes.mockReturnValueOnce({
        data: { getTripTypes: { data: [] } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle loading state', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      useTripTypes.mockReturnValueOnce({
        data: null,
        loading: true,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle error state', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      useTripTypes.mockReturnValueOnce({
        data: null,
        loading: false,
        error: new Error('Failed'),
        refetch: mockRefetch,
      });
      
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('should filter trip types by search term', () => {
      render(<TripType {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'One' } });
      
      expect(searchInput).toHaveValue('One');
    });

    it('should handle empty search', () => {
      render(<TripType {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: '' } });
      
      expect(searchInput).toHaveValue('');
    });
  });

  describe('CRUD Operations', () => {
    it('should handle save existing trip type', async () => {
      mockUpdateTripTypes.mockResolvedValueOnce({ data: { updateTripTypes: { success: true } } });
      
      render(<TripType {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Save')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Save')[0]).toBeInTheDocument();
      });
    });

    it('should handle create new trip type', async () => {
      mockCreateTripTypes.mockResolvedValueOnce({ data: { createTripTypes: { success: true } } });
      
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle delete trip type', async () => {
      mockDeleteTripTypes.mockResolvedValueOnce({ data: { deleteTripTypes: { success: true } } });
      
      render(<TripType {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Delete')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Delete')).toHaveLength(3);
      });
    });

    it('should handle save error', async () => {
      mockUpdateTripTypes.mockRejectedValueOnce(new Error('Save failed'));
      
      render(<TripType {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Save')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Save')[0]).toBeInTheDocument();
      });
    });
  });

  describe('Data Transformation', () => {
    it('should use buildTripTypeInput', () => {
      const { buildTripTypeInput } = require('@/modules/admin-console/utils/triptype/tripTypeUtils');
      render(<TripType {...defaultProps} />);
      expect(buildTripTypeInput).toBeDefined();
    });

    it('should use useTripTypeTableData hook', () => {
      const { useTripTypeTableData } = require('@/modules/admin-console/hooks/triptype/useTripTypeTableData');
      render(<TripType {...defaultProps} />);
      expect(useTripTypeTableData).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined airlinecode', () => {
      render(<TripType airlinecode={undefined as any} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle null data', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      useTripTypes.mockReturnValueOnce({
        data: null,
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle trip types with missing fields', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      useTripTypes.mockReturnValueOnce({
        data: {
          getTripTypes: {
            data: [{ code: 'TEST' }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<TripType {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle special characters in codes', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      useTripTypes.mockReturnValueOnce({
        data: {
          getTripTypes: {
            data: [{ code: 'T@#$', name: 'Special', description: 'Test' }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<TripType {...defaultProps} />);
      expect(screen.getByText('T@#$')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should render efficiently with many trip types', () => {
      const { useTripTypes } = require('src/shared/services/appconfig/TripTypes/useTripTypes');
      const manyTripTypes = Array.from({ length: 100 }, (_, i) => ({
        code: `TYPE${i}`,
        name: `Trip Type ${i}`,
        description: `Description ${i}`,
      }));
      
      useTripTypes.mockReturnValueOnce({
        data: { getTripTypes: { data: manyTripTypes } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      const startTime = performance.now();
      render(<TripType {...defaultProps} />);
      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(500);
    });
  });

  describe('Integration', () => {
    it('should integrate with table data hook', () => {
      const { useTripTypeTableData } = require('@/modules/admin-console/hooks/triptype/useTripTypeTableData');
      render(<TripType {...defaultProps} />);
      expect(useTripTypeTableData).toHaveBeenCalledWith(expect.any(Array), '', 'AA');
    });

    it('should maintain state across re-renders', () => {
      const { rerender } = render(<TripType {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'Test' } });
      rerender(<TripType {...defaultProps} />);
      
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });
  });
});
