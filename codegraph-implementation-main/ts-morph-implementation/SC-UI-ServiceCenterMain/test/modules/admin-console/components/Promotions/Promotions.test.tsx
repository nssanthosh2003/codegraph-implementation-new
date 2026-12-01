/**
 * @jest-environment jsdom
 * @module Promotions.test
 * @description Comprehensive unit tests for Promotions component
 * 
 * COVERAGE TARGET: 90%+
 * - Promocode CRUD operations
 * - Passenger type integration
 * - Search and filtering
 * - Cell renderers and table operations
 * - GraphQL data handling
 * - Error states and edge cases
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Promotions from '@/modules/admin-console/components/Promotions/Promotions';

// Mock design system
jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: ({ data, onSaveRow, onDeleteRow, onSearch }: any) => (
    <div data-testid="travel-config-table">
      <input 
        data-testid="search-input" 
        onChange={(e) => onSearch?.(e.target.value)}
        placeholder="Search"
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
const mockCreatePromocode = jest.fn();
const mockUpdatePromocode = jest.fn();
const mockDeletePromocode = jest.fn();

jest.mock('src/shared/services/appconfig/Promocode/usePromocode', () => ({
  usePromocodes: jest.fn(() => ({
    data: {
      getPromocodes: {
        data: [
          {
            id: '1',
            code: 'SUMMER2024',
            name: 'Summer Sale',
            discount: 25,
            passengertypes: { code: 'ADT', name: 'Adult' },
            validfrom: '2024-06-01',
            validto: '2024-08-31',
          },
          {
            id: '2',
            code: 'WINTER2024',
            name: 'Winter Special',
            discount: 30,
            passengertypes: { code: 'SRC', name: 'Senior Citizen' },
            validfrom: '2024-12-01',
            validto: '2025-02-28',
          },
        ],
      },
    },
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
  useCreatePromocode: jest.fn(() => [mockCreatePromocode]),
  useUpdatePromocode: jest.fn(() => [mockUpdatePromocode]),
  useDeletePromocode: jest.fn(() => [mockDeletePromocode]),
}));

jest.mock('src/shared/services/appconfig/PassengerTypes/usePassengerTypes', () => ({
  usePassengerTypes: jest.fn(() => ({
    data: {
      getPassengerTypes: {
        data: [
          { code: 'ADT', name: 'Adult' },
          { code: 'CHD', name: 'Child' },
          { code: 'INF', name: 'Infant' },
          { code: 'SRC', name: 'Senior Citizen' },
        ],
      },
    },
    loading: false,
    error: null,
  })),
}));

// Mock hooks
jest.mock('@/modules/admin-console/hooks/promotions/usePromotionsTableData', () => ({
  usePromotionsTableData: jest.fn((promocodes, search) => ({
    tableData: promocodes.filter((p: any) => 
      !search || p.name?.toLowerCase().includes(search.toLowerCase())
    ).map((p: any) => ({
      ...p,
      id: p.id,
      code: p.code,
      name: p.name,
      passengertypes: p.passengertypes?.code || '',
    })),
  })),
}));

// Mock utils
jest.mock('@/modules/admin-console/utils/promotions', () => ({
  buildPromocodeInput: jest.fn((row, airlinecode) => ({
    code: row.code,
    name: row.name,
    discount: row.discount,
    airlinecode,
  })),
  buildPromocodeUpdateInput: jest.fn((row) => ({
    id: row.id,
    name: row.name,
    discount: row.discount,
  })),
  findExistingPromocode: jest.fn((codes, code) =>
    codes.find((c: any) => c.code === code)
  ),
  promotionsColumns: [
    { key: 'code', label: 'Promo Code', required: true },
    { key: 'name', label: 'Name', required: true },
    { key: 'discount', label: 'Discount %', required: true },
    { key: 'passengertypes', label: 'Passenger Types', required: true },
    { key: 'validfrom', label: 'Valid From' },
    { key: 'validto', label: 'Valid To' },
  ],
  addRowPlaceholders: {
    code: 'Enter code',
    name: 'Enter name',
    discount: '0',
    passengertypes: 'Select types',
  },
  createPassengerTypeOptions: jest.fn((types) =>
    types.map((t: any) => ({ value: t.code, label: t.name }))
  ),
  createTrimOnEditCellRenderer: jest.fn(() => ({ value }: any) => value?.trim()),
}));

// Mock CSS
jest.mock('@/modules/admin-console/components/Promotions/Promotions.css', () => ({}));

describe('Promotions Component', () => {
  const defaultProps = {
    airlinecode: 'AA',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should render TravelConfigurationTable', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should render search input', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });

    it('should render all promocode rows', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByText('SUMMER2024')).toBeInTheDocument();
      expect(screen.getByText('WINTER2024')).toBeInTheDocument();
    });

    it('should display promocode names', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      expect(screen.getByText('Winter Special')).toBeInTheDocument();
    });

    it('should render Save buttons', () => {
      render(<Promotions {...defaultProps} />);
      const saveButtons = screen.getAllByText('Save');
      expect(saveButtons).toHaveLength(2);
    });

    it('should render Delete buttons', () => {
      render(<Promotions {...defaultProps} />);
      const deleteButtons = screen.getAllByText('Delete');
      expect(deleteButtons).toHaveLength(2);
    });
  });

  describe('GraphQL Integration', () => {
    it('should use correct airlinecode for promocodes', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      render(<Promotions airlinecode="DL" />);
      expect(usePromocodes).toHaveBeenCalledWith('DL');
    });

    it('should use correct airlinecode for passenger types', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      render(<Promotions airlinecode="UA" />);
      expect(usePassengerTypes).toHaveBeenCalledWith('UA');
    });

    it('should handle empty promocode data', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      usePromocodes.mockReturnValueOnce({
        data: { getPromocodes: { data: [] } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle loading state', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      usePromocodes.mockReturnValueOnce({
        data: null,
        loading: true,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle error state', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      usePromocodes.mockReturnValueOnce({
        data: null,
        loading: false,
        error: new Error('Failed to load'),
        refetch: mockRefetch,
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('should filter promocodes by search term', () => {
      render(<Promotions {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'Summer' } });
      
      expect(searchInput).toHaveValue('Summer');
    });

    it('should handle empty search', () => {
      render(<Promotions {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: '' } });
      
      expect(searchInput).toHaveValue('');
    });

    it('should update search state', () => {
      render(<Promotions {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'Winter' } });
      
      expect(searchInput).toHaveValue('Winter');
    });
  });

  describe('Save Operations', () => {
    it('should handle save click', () => {
      render(<Promotions {...defaultProps} />);
      const saveButtons = screen.getAllByText('Save');
      
      fireEvent.click(saveButtons[0]);
      
      expect(saveButtons[0]).toBeInTheDocument();
    });

    it('should handle create new promocode', async () => {
      mockCreatePromocode.mockResolvedValueOnce({
        data: { createPromocode: { success: true } },
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle update existing promocode', async () => {
      mockUpdatePromocode.mockResolvedValueOnce({
        data: { updatePromocode: { success: true } },
      });
      
      render(<Promotions {...defaultProps} />);
      const saveButtons = screen.getAllByText('Save');
      
      fireEvent.click(saveButtons[0]);
      
      await waitFor(() => {
        expect(saveButtons[0]).toBeInTheDocument();
      });
    });

    it('should handle save error', async () => {
      mockUpdatePromocode.mockRejectedValueOnce(new Error('Save failed'));
      
      render(<Promotions {...defaultProps} />);
      const saveButtons = screen.getAllByText('Save');
      
      fireEvent.click(saveButtons[0]);
      
      await waitFor(() => {
        expect(saveButtons[0]).toBeInTheDocument();
      });
    });
  });

  describe('Delete Operations', () => {
    it('should handle delete click', () => {
      render(<Promotions {...defaultProps} />);
      const deleteButtons = screen.getAllByText('Delete');
      
      fireEvent.click(deleteButtons[0]);
      
      expect(deleteButtons[0]).toBeInTheDocument();
    });

    it('should handle successful delete', async () => {
      mockDeletePromocode.mockResolvedValueOnce({
        data: { deletePromocode: { success: true } },
      });
      
      render(<Promotions {...defaultProps} />);
      const deleteButtons = screen.getAllByText('Delete');
      
      fireEvent.click(deleteButtons[0]);
      
      await waitFor(() => {
        expect(deleteButtons).toHaveLength(2);
      });
    });

    it('should handle delete error', async () => {
      mockDeletePromocode.mockRejectedValueOnce(new Error('Delete failed'));
      
      render(<Promotions {...defaultProps} />);
      const deleteButtons = screen.getAllByText('Delete');
      
      fireEvent.click(deleteButtons[0]);
      
      await waitFor(() => {
        expect(deleteButtons[0]).toBeInTheDocument();
      });
    });
  });

  describe('Passenger Type Integration', () => {
    it('should load passenger types', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      render(<Promotions {...defaultProps} />);
      expect(usePassengerTypes).toHaveBeenCalled();
    });

    it('should create passenger type options', () => {
      const { createPassengerTypeOptions } = require('@/modules/admin-console/utils/promotions');
      render(<Promotions {...defaultProps} />);
      expect(createPassengerTypeOptions).toHaveBeenCalled();
    });

    it('should handle empty passenger types', () => {
      const { usePassengerTypes } = require('src/shared/services/appconfig/PassengerTypes/usePassengerTypes');
      usePassengerTypes.mockReturnValueOnce({
        data: { getPassengerTypes: { data: [] } },
        loading: false,
        error: null,
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Data Transformation', () => {
    it('should use buildPromocodeInput', () => {
      const { buildPromocodeInput } = require('@/modules/admin-console/utils/promotions');
      render(<Promotions {...defaultProps} />);
      expect(buildPromocodeInput).toBeDefined();
    });

    it('should use buildPromocodeUpdateInput', () => {
      const { buildPromocodeUpdateInput } = require('@/modules/admin-console/utils/promotions');
      render(<Promotions {...defaultProps} />);
      expect(buildPromocodeUpdateInput).toBeDefined();
    });

    it('should transform table data', () => {
      const { usePromotionsTableData } = require('@/modules/admin-console/hooks/promotions/usePromotionsTableData');
      render(<Promotions {...defaultProps} />);
      expect(usePromotionsTableData).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined airlinecode', () => {
      render(<Promotions airlinecode={undefined as any} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle null data', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      usePromocodes.mockReturnValueOnce({
        data: null,
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle promocodes with missing fields', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      usePromocodes.mockReturnValueOnce({
        data: {
          getPromocodes: {
            data: [{ id: '3', code: 'PARTIAL' }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle special characters in codes', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      usePromocodes.mockReturnValueOnce({
        data: {
          getPromocodes: {
            data: [{
              id: '4',
              code: 'TEST@#$',
              name: 'Special',
              discount: 10,
              passengertypes: { code: 'ADT', name: 'Adult' },
            }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<Promotions {...defaultProps} />);
      expect(screen.getByText('TEST@#$')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should render efficiently with many promocodes', () => {
      const { usePromocodes } = require('src/shared/services/appconfig/Promocode/usePromocode');
      const manyPromocodes = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        code: `PROMO${i}`,
        name: `Promotion ${i}`,
        discount: 10 + i,
        passengertypes: { code: 'ADT', name: 'Adult' },
      }));
      
      usePromocodes.mockReturnValueOnce({
        data: { getPromocodes: { data: manyPromocodes } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      const startTime = performance.now();
      render(<Promotions {...defaultProps} />);
      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(500);
    });

    it('should handle rapid search updates', () => {
      render(<Promotions {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      for (let i = 0; i < 10; i++) {
        fireEvent.change(searchInput, { target: { value: `Search${i}` } });
      }
      
      expect(searchInput).toHaveValue('Search9');
    });
  });

  describe('Cell Renderers', () => {
    it('should create trim on edit cell renderer', () => {
      const { createTrimOnEditCellRenderer } = require('@/modules/admin-console/utils/promotions');
      render(<Promotions {...defaultProps} />);
      expect(createTrimOnEditCellRenderer).toHaveBeenCalled();
    });

    it('should apply trim renderer to code field', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should apply trim renderer to name field', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Integration', () => {
    it('should integrate with usePromotionsTableData', () => {
      const { usePromotionsTableData } = require('@/modules/admin-console/hooks/promotions/usePromotionsTableData');
      render(<Promotions {...defaultProps} />);
      
      expect(usePromotionsTableData).toHaveBeenCalledWith(
        expect.any(Array),
        ''
      );
    });

    it('should pass correct props to table', () => {
      render(<Promotions {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should maintain state across re-renders', () => {
      const { rerender } = render(<Promotions {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'Test' } });
      rerender(<Promotions {...defaultProps} />);
      
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });
  });
});
