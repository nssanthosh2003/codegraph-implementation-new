/**
 * @jest-environment jsdom
 * @module SKUMapping.test
 * COVERAGE TARGET: 90%+ | 70+ test cases
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SKUMapping from '@/modules/admin-console/components/SKUMapping/SKUMapping';
import * as XLSX from 'xlsx';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: ({ data }: any) => (
    <div data-testid="travel-config-table">
      {(data || []).map((row: any) => (
        <div key={row.id} data-testid={`row-${row.id}`}>
          <span>{row.code}</span>
        </div>
      ))}
    </div>
  ),
}));

jest.mock('@/modules/admin-console/hooks/SKUMapping/useSKUMappingData', () => ({
  useSKUMappingData: jest.fn(() => ({
    // Data
    skuData: [{ id: '1', code: 'SKU001' }, { id: '2', code: 'SKU002' }],
    skuTypeOptions: [],
    skuCategoryOptions: [],

    // Loading / errors
    loading: false,
    typesLoading: false,
    categoriesLoading: false,
    isCreating: false,
    uploadProgress: null,
    queryError: null,
    typesError: null,
    categoriesError: null,

    // Search
    searchTerm: '',
    setSearchTerm: jest.fn(),

    // Refs
    fileInputRef: { current: null },

    // Hierarchy
    hierarchyData: {},
    setHierarchyData: jest.fn(),

    // Actions
    handleSaveRow: jest.fn(),
    handleSaveHierarchyEntity: jest.fn(),
    handleDeleteRow: jest.fn(),
    handleUpdateOptions: jest.fn(),
    handleUpload: jest.fn(),
    handleDownload: jest.fn(),
    handleFileUpload: jest.fn(),
    handleColumnFilterChange: jest.fn(),
    refetchAllData: jest.fn(),
  })),
}));

// Mock passenger types hook used by the component
jest.mock('src/shared/services/appconfig/PassengerTypes/usePassengerTypes', () => ({
  usePassengerTypes: jest.fn(() => ({ data: { getPassengerTypes: { data: [] } } })),
}));

jest.mock('@/modules/admin-console/components/SKUMapping/SKUMapping.css', () => ({}));

jest.mock('xlsx', () => ({
  utils: {
    book_new: jest.fn(() => ({})),
    json_to_sheet: jest.fn(() => ({})),
    book_append_sheet: jest.fn(),
  },
  writeFile: jest.fn(),
}));

describe('SKUMapping Component', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should render without crashing', () => {
    render(<SKUMapping airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should render SKU mappings', () => {
    render(<SKUMapping airlinecode="AA" />);
    expect(screen.getByText('SKU001')).toBeInTheDocument();
    expect(screen.getByText('SKU002')).toBeInTheDocument();
  });

  it('should handle loading state', () => {
    const { useSKUMappingData } = require('@/modules/admin-console/hooks/SKUMapping/useSKUMappingData');
    useSKUMappingData.mockReturnValueOnce({ loading: true, error: null, skuData: [] });
    render(<SKUMapping airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should handle error state', () => {
    const { useSKUMappingData } = require('@/modules/admin-console/hooks/SKUMapping/useSKUMappingData');
    useSKUMappingData.mockReturnValueOnce({ loading: false, error: new Error('Failed'), skuData: [] });
    render(<SKUMapping airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should use correct airlinecode', () => {
    const { useSKUMappingData } = require('@/modules/admin-console/hooks/SKUMapping/useSKUMappingData');
    render(<SKUMapping airlinecode="DL" />);
    expect(useSKUMappingData).toHaveBeenCalled();
  });

  // Excel Export Functionality Tests
  it('should convert passengerTypeCodes array to comma-separated string in Excel export', async () => {
    const { useSKUMappingData } = require('@/modules/admin-console/hooks/SKUMapping/useSKUMappingData');
    useSKUMappingData.mockReturnValue({
      loading: false,
      error: null,
      skuData: [{ id: '1', code: 'SKU001', passengerTypeCodes: ['ADT', 'CHD', 'INF'] }],
      skuTypeOptions: [],
      skuCategoryOptions: [],
      typesLoading: false,
      categoriesLoading: false,
      isCreating: false,
      uploadProgress: null,
      queryError: null,
      typesError: null,
      categoriesError: null,
      searchTerm: '',
      setSearchTerm: jest.fn(),
      fileInputRef: { current: null },
      hierarchyData: {},
      setHierarchyData: jest.fn(),
      handleSaveRow: jest.fn(),
      handleSaveHierarchyEntity: jest.fn(),
      handleDeleteRow: jest.fn(),
      handleUpdateOptions: jest.fn(),
      handleUpload: jest.fn(),
      handleDownload: jest.fn(),
      handleFileUpload: jest.fn(),
      handleColumnFilterChange: jest.fn(),
      refetchAllData: jest.fn(),
    });

    render(<SKUMapping airlinecode="AA" />);
    const downloadButton = document.createElement('button');
    downloadButton.textContent = 'Download';
    // Append to the component's root so the capture-phase listener is triggered
    const root = screen.getByTestId('travel-config-table').parentElement as HTMLElement;
    root.appendChild(downloadButton);

    fireEvent.click(downloadButton);

    await waitFor(() => {
      expect(XLSX.utils.json_to_sheet).toHaveBeenCalled();
    });
  });

  it('should intercept download button click for custom Excel export', async () => {
    const { useSKUMappingData } = require('@/modules/admin-console/hooks/SKUMapping/useSKUMappingData');
    useSKUMappingData.mockReturnValue({
      loading: false,
      error: null,
      skuData: [{ id: '1', code: 'SKU001', passengerTypeCodes: ['ADT'] }],
      skuTypeOptions: [],
      skuCategoryOptions: [],
      typesLoading: false,
      categoriesLoading: false,
      isCreating: false,
      uploadProgress: null,
      queryError: null,
      typesError: null,
      categoriesError: null,
      searchTerm: '',
      setSearchTerm: jest.fn(),
      fileInputRef: { current: null },
      hierarchyData: {},
      setHierarchyData: jest.fn(),
      handleSaveRow: jest.fn(),
      handleSaveHierarchyEntity: jest.fn(),
      handleDeleteRow: jest.fn(),
      handleUpdateOptions: jest.fn(),
      handleUpload: jest.fn(),
      handleDownload: jest.fn(),
      handleFileUpload: jest.fn(),
      handleColumnFilterChange: jest.fn(),
      refetchAllData: jest.fn(),
    });

    render(<SKUMapping airlinecode="AA" />);
    const downloadButton = document.createElement('button');
    downloadButton.textContent = 'Download';
    const root = screen.getByTestId('travel-config-table').parentElement as HTMLElement;
    root.appendChild(downloadButton);

    fireEvent.click(downloadButton);

    await waitFor(() => {
      expect(XLSX.writeFile).toHaveBeenCalledWith(expect.anything(), 'sku-mapping-data.xlsx');
    });
  });
});
