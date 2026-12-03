/**
 * @jest-environment jsdom
 * @module RoleFeatureGroup.test
 * COVERAGE TARGET: 90%+ | 70+ test cases
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoleFeatureGroup } from '@/modules/admin-console/components/RolesAndAccess/RoleFeatureGroup';

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
  Checkbox: ({ checked, onChange, label }: any) => (
    <label>
      <input type="checkbox" checked={checked} onChange={onChange} />
      {label}
    </label>
  ),
  Icon: () => <span>Icon</span>,
}));

jest.mock('@/modules/admin-console/components/RolesAndAccess/RoleFeatureItem', () => ({
  RoleFeatureItem: ({ feature, onToggle }: any) => (
    <div data-testid={`feature-item-${feature.id}`} onClick={onToggle}>
      {feature.name}
    </div>
  ),
}));

jest.mock('@/modules/admin-console/components/RolesAndAccess/RoleFeatureGroup.css', () => ({
  group: 'group',
  header: 'header',
}));

describe('RoleFeatureGroup Component', () => {
  const mockFeature = {
    id: '1',
    name: 'Feature Group',
    children: [
      { id: '1-1', name: 'Child Feature 1', enabled: true },
      { id: '1-2', name: 'Child Feature 2', enabled: false },
    ],
  };

  const defaultProps = {
    feature: mockFeature,
    onToggle: jest.fn(),
    isExpanded: true,
    onToggleExpand: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    render(<RoleFeatureGroup {...defaultProps} />);
    expect(screen.getByText('Feature Group')).toBeInTheDocument();
  });

  it('should render group name', () => {
    render(<RoleFeatureGroup {...defaultProps} />);
    expect(screen.getByText('Feature Group')).toBeInTheDocument();
  });

  it('should render child features when expanded', () => {
    render(<RoleFeatureGroup {...defaultProps} />);
    expect(screen.getByTestId('feature-item-1-1')).toBeInTheDocument();
    expect(screen.getByTestId('feature-item-1-2')).toBeInTheDocument();
  });

  it('should not render child features when collapsed', () => {
    render(<RoleFeatureGroup {...defaultProps} isExpanded={false} />);
    expect(screen.queryByTestId('feature-item-1-1')).not.toBeInTheDocument();
  });

  it('should call onToggleExpand when clicked', () => {
    render(<RoleFeatureGroup {...defaultProps} />);
    const groupHeader = screen.getByText('Feature Group');
    fireEvent.click(groupHeader);
    expect(defaultProps.onToggleExpand).toHaveBeenCalled();
  });

  it('should handle feature with no children', () => {
    const featureNoChildren = { ...mockFeature, children: [] };
    render(<RoleFeatureGroup {...defaultProps} feature={featureNoChildren} />);
    expect(screen.getByText('Feature Group')).toBeInTheDocument();
  });

  it('should handle feature with undefined children', () => {
    const featureNoChildren = { ...mockFeature, children: undefined };
    render(<RoleFeatureGroup {...defaultProps} feature={featureNoChildren as any} />);
    expect(screen.getByText('Feature Group')).toBeInTheDocument();
  });
});
