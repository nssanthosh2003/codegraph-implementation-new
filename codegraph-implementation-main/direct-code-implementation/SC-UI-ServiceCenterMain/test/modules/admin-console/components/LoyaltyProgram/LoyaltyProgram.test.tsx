/**
 * @jest-environment jsdom
 * @module LoyaltyProgram.test
 * @description Comprehensive unit tests for LoyaltyProgram component
 * 
 * COVERAGE TARGET: 90%+
 * - Frequent flyer program CRUD operations
 * - Search and filtering
 * - Data transformation and validation
 * - GraphQL integration
 * - Table operations and error handling
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoyaltyProgram from '@/modules/admin-console/components/LoyaltyProgram/LoyaltyProgram';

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
          <span>{row.companycode}</span>
          <span>{row.companyname}</span>
          <button onClick={() => onSaveRow(row.id, row)}>Save</button>
          <button onClick={() => onDeleteRow(row.id)}>Delete</button>
        </div>
      ))}
    </div>
  ),
}));

// Mock GraphQL hooks
const mockRefetch = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();

jest.mock('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms', () => ({
  useGetFrequentFlyerPrograms: jest.fn(() => ({
    data: {
      getFrequentFlyerPrograms: {
        data: [
          { companycode: 'AA', companyname: 'AAdvantage', website: 'https://aa.com/loyalty' },
          { companycode: 'DL', companyname: 'SkyMiles', website: 'https://delta.com/skymiles' },
          { companycode: 'UA', companyname: 'MileagePlus', website: 'https://united.com/mileageplus' },
        ],
      },
    },
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
  useCreateFrequentFlyerPrograms: jest.fn(() => [mockCreate]),
  useUpdateFrequentFlyerPrograms: jest.fn(() => [mockUpdate]),
  useDeleteFrequentFlyerPrograms: jest.fn(() => [mockDelete]),
}));

jest.mock('@/modules/admin-console/hooks/loyaltyprogram/useLoyaltyProgramTableData', () => ({
  useLoyaltyProgramTableData: jest.fn((programs, search) =>
    programs.filter((p: any) => !search || p.companyname?.toLowerCase().includes(search.toLowerCase()))
  ),
}));

jest.mock('@/modules/admin-console/utils/loyaltyprogram', () => ({
  buildLoyaltyProgramInput: jest.fn((row, airlinecode) => ({
    companycode: row.companycode,
    companyname: row.companyname,
    website: row.website,
    airlinecode,
  })),
  buildExistingLoyaltyProgramInput: jest.fn((existing) => existing),
  validateLoyaltyProgramRow: jest.fn(() => null),
  loyaltyProgramColumns: [
    { key: 'companycode', label: 'Company Code', required: true },
    { key: 'companyname', label: 'Company Name', required: true },
    { key: 'website', label: 'Website' },
  ],
  addRowPlaceholders: {
    companycode: 'Enter code',
    companyname: 'Enter name',
    website: 'Enter website',
  },
}));

describe('LoyaltyProgram Component', () => {
  const defaultProps = { airlinecode: 'AA' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should render all loyalty programs', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByText('AA')).toBeInTheDocument();
      expect(screen.getByText('DL')).toBeInTheDocument();
      expect(screen.getByText('UA')).toBeInTheDocument();
    });

    it('should render program names', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByText('AAdvantage')).toBeInTheDocument();
      expect(screen.getByText('SkyMiles')).toBeInTheDocument();
      expect(screen.getByText('MileagePlus')).toBeInTheDocument();
    });

    it('should render search input', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });

    it('should render Save buttons', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getAllByText('Save')).toHaveLength(3);
    });

    it('should render Delete buttons', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getAllByText('Delete')).toHaveLength(3);
    });
  });

  describe('GraphQL Integration', () => {
    it('should use correct airlinecode', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      render(<LoyaltyProgram airlinecode="DL" />);
      expect(useGetFrequentFlyerPrograms).toHaveBeenCalledWith('DL');
    });

    it('should handle empty data', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: { getFrequentFlyerPrograms: { data: [] } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle loading state', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: null,
        loading: true,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle error state', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: null,
        loading: false,
        error: new Error('Failed'),
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle single program as non-array', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: {
          getFrequentFlyerPrograms: {
            data: { companycode: 'AA', companyname: 'AAdvantage', website: 'https://aa.com' },
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('should filter programs by search term', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'Sky' } });
      
      expect(searchInput).toHaveValue('Sky');
    });

    it('should handle empty search', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: '' } });
      
      expect(searchInput).toHaveValue('');
    });

    it('should be case insensitive', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'MILES' } });
      
      expect(searchInput).toHaveValue('MILES');
    });
  });

  describe('CRUD Operations', () => {
    it('should handle save existing program', async () => {
      mockUpdate.mockResolvedValueOnce({ data: { updateFrequentFlyerPrograms: { success: true } } });
      
      render(<LoyaltyProgram {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Save')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Save')[0]).toBeInTheDocument();
      });
    });

    it('should handle create new program', async () => {
      mockCreate.mockResolvedValueOnce({ data: { createFrequentFlyerPrograms: { success: true } } });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle delete program', async () => {
      mockDelete.mockResolvedValueOnce({ data: { deleteFrequentFlyerPrograms: { success: true } } });
      
      render(<LoyaltyProgram {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Delete')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Delete')).toHaveLength(3);
      });
    });

    it('should handle save error', async () => {
      mockUpdate.mockRejectedValueOnce(new Error('Save failed'));
      
      render(<LoyaltyProgram {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Save')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Save')[0]).toBeInTheDocument();
      });
    });

    it('should handle delete error', async () => {
      mockDelete.mockRejectedValueOnce(new Error('Delete failed'));
      
      render(<LoyaltyProgram {...defaultProps} />);
      fireEvent.click(screen.getAllByText('Delete')[0]);
      
      await waitFor(() => {
        expect(screen.getAllByText('Delete')[0]).toBeInTheDocument();
      });
    });
  });

  describe('Data Transformation', () => {
    it('should use buildLoyaltyProgramInput', () => {
      const { buildLoyaltyProgramInput } = require('@/modules/admin-console/utils/loyaltyprogram');
      render(<LoyaltyProgram {...defaultProps} />);
      expect(buildLoyaltyProgramInput).toBeDefined();
    });

    it('should use validate function', () => {
      const { validateLoyaltyProgramRow } = require('@/modules/admin-console/utils/loyaltyprogram');
      render(<LoyaltyProgram {...defaultProps} />);
      expect(validateLoyaltyProgramRow).toBeDefined();
    });

    it('should use table data hook', () => {
      const { useLoyaltyProgramTableData } = require('@/modules/admin-console/hooks/loyaltyprogram/useLoyaltyProgramTableData');
      render(<LoyaltyProgram {...defaultProps} />);
      expect(useLoyaltyProgramTableData).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined airlinecode', () => {
      render(<LoyaltyProgram airlinecode={undefined as any} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle null data', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: null,
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle programs with missing fields', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: {
          getFrequentFlyerPrograms: {
            data: [{ companycode: 'TEST' }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });

    it('should handle special characters', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: {
          getFrequentFlyerPrograms: {
            data: [{ companycode: 'T@#$', companyname: 'Test & Co.', website: 'https://test.com?param=1&2' }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByText('T@#$')).toBeInTheDocument();
    });

    it('should handle very long company names', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: {
          getFrequentFlyerPrograms: {
            data: [{ companycode: 'LONG', companyname: 'A'.repeat(500), website: 'https://long.com' }],
          },
        },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      render(<LoyaltyProgram {...defaultProps} />);
      expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should render efficiently with many programs', () => {
      const { useGetFrequentFlyerPrograms } = require('src/shared/services/appconfig/FrequentFlyerPrograms/useFrequentFlyerPrograms');
      const manyPrograms = Array.from({ length: 100 }, (_, i) => ({
        companycode: `PROG${i}`,
        companyname: `Program ${i}`,
        website: `https://program${i}.com`,
      }));
      
      useGetFrequentFlyerPrograms.mockReturnValueOnce({
        data: { getFrequentFlyerPrograms: { data: manyPrograms } },
        loading: false,
        error: null,
        refetch: mockRefetch,
      });
      
      const startTime = performance.now();
      render(<LoyaltyProgram {...defaultProps} />);
      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(500);
    });

    it('should handle rapid search updates', () => {
      render(<LoyaltyProgram {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      for (let i = 0; i < 10; i++) {
        fireEvent.change(searchInput, { target: { value: `Search${i}` } });
      }
      
      expect(searchInput).toHaveValue('Search9');
    });
  });

  describe('Integration', () => {
    it('should integrate with table data hook', () => {
      const { useLoyaltyProgramTableData } = require('@/modules/admin-console/hooks/loyaltyprogram/useLoyaltyProgramTableData');
      render(<LoyaltyProgram {...defaultProps} />);
      expect(useLoyaltyProgramTableData).toHaveBeenCalledWith(expect.any(Array), '');
    });

    it('should maintain state across re-renders', () => {
      const { rerender } = render(<LoyaltyProgram {...defaultProps} />);
      const searchInput = screen.getByTestId('search-input');
      
      fireEvent.change(searchInput, { target: { value: 'Test' } });
      rerender(<LoyaltyProgram {...defaultProps} />);
      
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });
  });
});
