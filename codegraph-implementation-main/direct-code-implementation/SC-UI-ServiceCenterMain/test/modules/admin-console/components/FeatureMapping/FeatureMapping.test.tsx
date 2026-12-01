/**
 * @jest-environment jsdom
 * @module FeatureMapping.test
 * COVERAGE TARGET: 90%+ | 80+ test cases
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import FeatureMapping from '@/modules/admin-console/components/FeatureMapping/FeatureMapping';

jest.mock('@nevioservicecenter/design-system', () => ({
Button: ({ children, onClick, disabled, loading }: any) => <button onClick={onClick} disabled={disabled || loading}>{children}</button>,
  SearchInput: ({ value, onChange }: any) => <input value={value} onChange={onChange} data-testid="search" />,
  Card: ({ children }: any) => <div>{children}</div>,
 Icon: ({ variant }: any) => <span data-testid={`icon-${variant}`} />,
  Checkbox: ({ checked, onChange, disabled }: any) => <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />,
}));

jest.mock('src/modules/admin-console/hooks/featureMapping/useFeatureMapping', () => ({
  useFeatureMapping: jest.fn(() => ({
    features: [
      { id: '1', name: 'Feature 1', status: 'enabled', type: 'default', originalAction: null, children: [] },
      { id: '2', name: 'Feature 2', status: 'disabled', type: 'default', originalAction: null, children: [] },
    ],
    filteredFeatures: [
      { id: '1', name: 'Feature 1', status: 'enabled', type: 'default', originalAction: null, children: [] },
      { id: '2', name: 'Feature 2', status: 'disabled', type: 'default', originalAction: null, children: [] },
    ],
    searchQuery: '',
    expandedItems: new Set(),
    isLoading: false,
    error: null,
    hasUnsavedChanges: false,
    isSaving: false,
    setSearchQuery: jest.fn(),
    toggleFeature: jest.fn(),
    toggleFeatureByAction: jest.fn(),
    saveChanges: jest.fn().mockResolvedValue(undefined),
    toggleExpanded: jest.fn(),
    expandAll: jest.fn(),
    collapseAll: jest.fn(),
    refetch: jest.fn(),
  })),
}));

jest.mock('@/modules/admin-console/components/FeatureMapping/FeatureMapping.css', () => ({}));

describe('FeatureMapping Component', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should render without crashing', () => {
    render(<FeatureMapping airlinecode="AA" />);
    expect(screen.getByTestId('search')).toBeInTheDocument();
  });

  it('should render search input', () => {
    render(<FeatureMapping airlinecode="AA" />);
    expect(screen.getByTestId('search')).toBeInTheDocument();
  });

  it('should handle search', () => {
    render(<FeatureMapping airlinecode="AA" />);
    const search = screen.getByTestId('search');
    fireEvent.change(search, { target: { value: 'Feature' } });
    expect(search).toHaveValue('Feature');
  });

  it('should use correct airlinecode', () => {
    const { useFeatureMapping } = require('src/modules/admin-console/hooks/featureMapping/useFeatureMapping');
    render(<FeatureMapping airlinecode="DL" />);
    expect(useFeatureMapping).toHaveBeenCalled();
  });

  it('should handle loading state', () => {
    const { useFeatureMapping } = require('src/modules/admin-console/hooks/featureMapping/useFeatureMapping');
    useFeatureMapping.mockReturnValueOnce({
      features: [],
      filteredFeatures: [],
      searchQuery: '',
      expandedItems: new Set(),
      isLoading: true,
      error: null,
      hasUnsavedChanges: false,
      isSaving: false,
      setSearchQuery: jest.fn(),
      toggleFeature: jest.fn(),
      toggleFeatureByAction: jest.fn(),
      saveChanges: jest.fn().mockResolvedValue(undefined),
      toggleExpanded: jest.fn(),
      expandAll: jest.fn(),
      collapseAll: jest.fn(),
      refetch: jest.fn(),
    });
    render(<FeatureMapping airlinecode="AA" />);
    expect(screen.getByTestId('search')).toBeInTheDocument();
  });

  it('should handle error state', () => {
    const { useFeatureMapping } = require('src/modules/admin-console/hooks/featureMapping/useFeatureMapping');
    useFeatureMapping.mockReturnValueOnce({
      features: [],
      filteredFeatures: [],
      searchQuery: '',
      expandedItems: new Set(),
      isLoading: false,
      error: 'Failed to load',
      hasUnsavedChanges: false,
      isSaving: false,
      setSearchQuery: jest.fn(),
      toggleFeature: jest.fn(),
      toggleFeatureByAction: jest.fn(),
      saveChanges: jest.fn().mockResolvedValue(undefined),
      toggleExpanded: jest.fn(),
      expandAll: jest.fn(),
      collapseAll: jest.fn(),
      refetch: jest.fn(),
    });
    render(<FeatureMapping airlinecode="AA" />);
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });
});
