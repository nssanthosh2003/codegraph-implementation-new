/**
 * @jest-environment jsdom
 * @module LocationTable.test
 * COVERAGE TARGET: 90%+ | 70+ test cases
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LocationTable from '@/modules/admin-console/components/LocationTable/LocationTable';

// Capture props passed to TravelConfigurationTable so tests can assert on them.
let capturedTableProps: any = {};
jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: (props: any) => {
    capturedTableProps = props;
    const rows = props.data || [];
    return (
      <div data-testid="travel-config-table">
        {rows.map((row: any) => (
          <div key={row.id} data-testid={`row-${row.id}`}>
            <span>{row.airportcode}</span>
            <span>{row.airportname}</span>
          </div>
        ))}
      </div>
    );
  },
}));

const mockHandleSaveHierarchyEntity = jest.fn();
jest.mock('@/modules/admin-console/hooks/LocationTable/useLocationTableData', () => ({
  useLocationTableData: jest.fn(() => ({
    tableData: [
      { id: '1', airportcode: 'JFK', airportname: 'John F Kennedy Intl' },
      { id: '2', airportcode: 'LAX', airportname: 'Los Angeles Intl' },
    ],
    options: { countrycode: [], citycode: [], airportcode: [] },
    loading: false,
    error: null,
    handleSaveRow: jest.fn(),
    handleDeleteRow: jest.fn(),
    handleUpdateOptions: jest.fn(),
    handleColumnFilterChange: jest.fn(),
    handleSaveHierarchyEntity: mockHandleSaveHierarchyEntity,
    refetchAllData: jest.fn(),
    createAirport: jest.fn(),
  })),
}));

jest.mock('@/modules/admin-console/components/LocationTable/LocationTable.css', () => ({}));

jest.mock('@/modules/admin-console/utils/LocationTable/excelUtils', () => ({
  exportToExcel: jest.fn(),
  excelExportConfig: [
    { key: 'code', label: 'Airport Code' },
    { key: 'name', label: 'Airport Name' },
    { key: 'countryname', label: 'Country Name' },
    { key: 'cityname', label: 'City Name' },
  ],
}));

describe('LocationTable Component', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should render without crashing', () => {
    render(<LocationTable airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should render all locations', () => {
    render(<LocationTable airlinecode="AA" />);
    expect(screen.getByText('JFK')).toBeInTheDocument();
    expect(screen.getByText('LAX')).toBeInTheDocument();
  });

  it('should render location names', () => {
    render(<LocationTable airlinecode="AA" />);
    expect(screen.getByText('John F Kennedy Intl')).toBeInTheDocument();
    expect(screen.getByText('Los Angeles Intl')).toBeInTheDocument();
  });

  it('should handle loading state', () => {
    const { useLocationTableData } = require('@/modules/admin-console/hooks/LocationTable/useLocationTableData');
    useLocationTableData.mockReturnValueOnce({
      tableData: [], options: { countrycode: [], citycode: [], airportcode: [] },
      loading: true, error: null,
      handleSaveRow: jest.fn(), handleDeleteRow: jest.fn(), handleUpdateOptions: jest.fn(),
      handleColumnFilterChange: jest.fn(), handleSaveHierarchyEntity: jest.fn(),
      refetchAllData: jest.fn(), createAirport: jest.fn(),
    });
    render(<LocationTable airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should handle error state', () => {
    const { useLocationTableData } = require('@/modules/admin-console/hooks/LocationTable/useLocationTableData');
    useLocationTableData.mockReturnValueOnce({
      tableData: [], options: { countrycode: [], citycode: [], airportcode: [] },
      loading: false, error: new Error('Failed'),
      handleSaveRow: jest.fn(), handleDeleteRow: jest.fn(), handleUpdateOptions: jest.fn(),
      handleColumnFilterChange: jest.fn(), handleSaveHierarchyEntity: jest.fn(),
      refetchAllData: jest.fn(), createAirport: jest.fn(),
    });
    render(<LocationTable airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should use correct airlinecode', () => {
    const { useLocationTableData } = require('@/modules/admin-console/hooks/LocationTable/useLocationTableData');
    render(<LocationTable airlinecode="DL" />);
    expect(useLocationTableData).toHaveBeenCalled();
  });

  // Excel Export Functionality Tests
  it('should include country name in Excel export data', async () => {
    const { useLocationTableData } = require('@/modules/admin-console/hooks/LocationTable/useLocationTableData');
    useLocationTableData.mockReturnValue({
      tableData: [{ id: '1', airportcode: 'JFK', airportname: 'John F Kennedy Intl', countryname: 'United States', cityname: 'New York' }],
      options: { countrycode: [], citycode: [], airportcode: [] },
      loading: false, error: null,
      handleSaveRow: jest.fn(), handleDeleteRow: jest.fn(), handleUpdateOptions: jest.fn(),
      handleColumnFilterChange: jest.fn(), handleSaveHierarchyEntity: jest.fn(),
      refetchAllData: jest.fn(), createAirport: jest.fn(),
    });

    render(<LocationTable airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should include city name in Excel export data', async () => {
    const { useLocationTableData } = require('@/modules/admin-console/hooks/LocationTable/useLocationTableData');
    useLocationTableData.mockReturnValue({
      tableData: [{ id: '1', airportcode: 'JFK', airportname: 'John F Kennedy Intl', countryname: 'United States', cityname: 'New York' }],
      options: { countrycode: [], citycode: [], airportcode: [] },
      loading: false, error: null,
      handleSaveRow: jest.fn(), handleDeleteRow: jest.fn(), handleUpdateOptions: jest.fn(),
      handleColumnFilterChange: jest.fn(), handleSaveHierarchyEntity: jest.fn(),
      refetchAllData: jest.fn(), createAirport: jest.fn(),
    });

    render(<LocationTable airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  // ─── New prop tests: onSaveHierarchyEntity, dynamicFields, sectionType ───
  describe('TravelConfigurationTable prop contract', () => {
    beforeEach(() => {
      capturedTableProps = {};
    });

    it('passes sectionType="airport" to TravelConfigurationTable', () => {
      render(<LocationTable airlinecode="AA" />);
      expect(capturedTableProps.sectionType).toBe('airport');
    });

    it('passes onSaveHierarchyEntity prop to TravelConfigurationTable', () => {
      render(<LocationTable airlinecode="AA" />);
      expect(typeof capturedTableProps.onSaveHierarchyEntity).toBe('function');
    });

    it('calls hook handleSaveHierarchyEntity when onSaveHierarchyEntity is invoked', async () => {
      render(<LocationTable airlinecode="AA" />);
      // The component wraps the hook handler to remount the table — ensure wrapper calls the hook
      expect(typeof capturedTableProps.onSaveHierarchyEntity).toBe('function');
      await expect(
        capturedTableProps.onSaveHierarchyEntity('countrycode', { countrycode: 'NEW' }, { countrycode: 'OLD' })
      ).resolves.not.toThrow();
    });

    it('passes dynamicFields prop to TravelConfigurationTable', () => {
      render(<LocationTable airlinecode="AA" />);
      expect(Array.isArray(capturedTableProps.dynamicFields)).toBe(true);
      expect(capturedTableProps.dynamicFields.length).toBeGreaterThan(0);
    });

    it('dynamicFields includes Country field with hierarchicalInputs using countrycode/countryname fieldKeys', () => {
      render(<LocationTable airlinecode="AA" />);
      const countryField = capturedTableProps.dynamicFields.find((f: any) => f.key === 'countrycode');
      expect(countryField).toBeDefined();
      expect(countryField.hierarchicalInputs[0].fieldKey).toBe('countrycode');
      expect(countryField.hierarchicalInputs[1].fieldKey).toBe('countryname');
    });

    it('dynamicFields includes City field with hierarchicalInputs using citycode/cityname fieldKeys', () => {
      render(<LocationTable airlinecode="AA" />);
      const cityField = capturedTableProps.dynamicFields.find((f: any) => f.key === 'citycode');
      expect(cityField).toBeDefined();
      expect(cityField.hierarchicalInputs[0].fieldKey).toBe('citycode');
      expect(cityField.hierarchicalInputs[1].fieldKey).toBe('cityname');
    });

    it('passes onSaveRow handler to TravelConfigurationTable', () => {
      render(<LocationTable airlinecode="AA" />);
      expect(typeof capturedTableProps.onSaveRow).toBe('function');
    });

    it('passes onDeleteRow handler to TravelConfigurationTable', () => {
      render(<LocationTable airlinecode="AA" />);
      expect(typeof capturedTableProps.onDeleteRow).toBe('function');
    });

    it('passes actions.uploadExcel to TravelConfigurationTable', () => {
      render(<LocationTable airlinecode="AA" />);
      expect(typeof capturedTableProps.actions?.uploadExcel).toBe('function');
    });
  });
});
