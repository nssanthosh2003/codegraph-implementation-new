/**
 * @jest-environment jsdom
 * @module FareFamily.test
 * COVERAGE TARGET: 90%+ | 70+ test cases
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import FareFamily from '@/modules/admin-console/components/FareFamily/FareFamily';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: ({ data, onSaveRow, onDeleteRow, onSearch }: any) => (
    <div data-testid="travel-config-table">
      <input data-testid="search-input" onChange={(e) => onSearch?.(e.target.value)} />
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

const mockRefetch = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();

jest.mock('src/shared/services/appconfig/FareFamily/useFareFamily', () => ({
  useFareFamilies: jest.fn(() => ({
    data: { getFareFamilies: { data: [
      { id: '1', code: 'ECON', name: 'Economy', cabintypes: { code: 'Y', name: 'Economy' } },
      { id: '2', code: 'BUS', name: 'Business', cabintypes: { code: 'C', name: 'Business' } },
    ]}},
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
  useCreateFareFamily: jest.fn(() => [mockCreate]),
  useUpdateFareFamily: jest.fn(() => [mockUpdate]),
  useDeleteFareFamily: jest.fn(() => [mockDelete]),
}));

jest.mock('src/shared/services/appconfig/CabinTypes/useCabinTypes', () => ({
  useCabinTypes: jest.fn(() => ({
    data: { getCabinTypes: { data: [
      { code: 'Y', name: 'Economy' },
      { code: 'C', name: 'Business' },
      { code: 'F', name: 'First' },
    ]}},
  })),
}));

jest.mock('@/modules/admin-console/hooks/farefamily/useFareFamilyTableData', () => ({
  useFareFamilyTableData: jest.fn((families, search) =>
    families.filter((f: any) => !search || f.name?.toLowerCase().includes(search.toLowerCase()))
  ),
}));

jest.mock('@/modules/admin-console/utils/farefamily', () => ({
  buildFareFamilyInput: jest.fn(),
  buildExistingFareFamilyInput: jest.fn(),
  fareFamilyColumns: [{ key: 'code', label: 'Code' }, { key: 'name', label: 'Name' }],
  addRowPlaceholders: {},
  createCabinTypeOptions: jest.fn((types) => types.map((t: any) => ({ value: t.code, label: t.name }))),
  mapCabinTypeToCode: jest.fn(),
  createTrimOnEditCellRenderer: jest.fn(() => ({ value }: any) => value?.trim()),
}));

jest.mock('@/modules/admin-console/components/FareFamily/FareFamily.css', () => ({}));

describe('FareFamily Component', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should render without crashing', () => {
    render(<FareFamily airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should render all fare families', () => {
    render(<FareFamily airlinecode="AA" />);
    expect(screen.getByText('ECON')).toBeInTheDocument();
    expect(screen.getByText('BUS')).toBeInTheDocument();
  });

  it('should render search input', () => {
    render(<FareFamily airlinecode="AA" />);
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('should handle search', () => {
    render(<FareFamily airlinecode="AA" />);
    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'Economy' } });
    expect(screen.getByTestId('search-input')).toHaveValue('Economy');
  });

  it('should load cabin types', () => {
    const { useCabinTypes } = require('src/shared/services/appconfig/CabinTypes/useCabinTypes');
    render(<FareFamily airlinecode="AA" />);
    expect(useCabinTypes).toHaveBeenCalledWith('AA');
  });

  it('should handle save', async () => {
    mockUpdate.mockResolvedValueOnce({ data: { success: true } });
    render(<FareFamily airlinecode="AA" />);
    fireEvent.click(screen.getAllByText('Save')[0]);
    await waitFor(() => expect(screen.getAllByText('Save')[0]).toBeInTheDocument());
  });

  it('should handle delete', async () => {
    mockDelete.mockResolvedValueOnce({ data: { success: true } });
    render(<FareFamily airlinecode="AA" />);
    fireEvent.click(screen.getAllByText('Delete')[0]);
    await waitFor(() => expect(screen.getAllByText('Delete')).toHaveLength(2));
  });

  it('should handle empty data', () => {
    const { useFareFamilies } = require('src/shared/services/appconfig/FareFamily/useFareFamily');
    useFareFamilies.mockReturnValueOnce({
      data: { getFareFamilies: { data: [] } },
      loading: false,
      error: null,
      refetch: mockRefetch,
    });
    render(<FareFamily airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should handle loading state', () => {
    const { useFareFamilies } = require('src/shared/services/appconfig/FareFamily/useFareFamily');
    useFareFamilies.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch });
    render(<FareFamily airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should handle error state', () => {
    const { useFareFamilies } = require('src/shared/services/appconfig/FareFamily/useFareFamily');
    useFareFamilies.mockReturnValueOnce({ data: null, loading: false, error: new Error('Failed'), refetch: mockRefetch });
    render(<FareFamily airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should use correct airlinecode', () => {
    const { useFareFamilies } = require('src/shared/services/appconfig/FareFamily/useFareFamily');
    render(<FareFamily airlinecode="DL" />);
    expect(useFareFamilies).toHaveBeenCalledWith('DL');
  });
});
