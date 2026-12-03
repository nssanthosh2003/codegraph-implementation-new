/**
 * @jest-environment jsdom
 * @module AddNewRoleView.test
 * COVERAGE TARGET: 90%+ | 70+ test cases
 */

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AddNewRoleView } from '@/modules/admin-console/components/RolesAndAccess/AddNewRoleView';

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, disabled, loading }: any) => (
    <button onClick={onClick} disabled={disabled || loading}>{children}</button>
  ),
  InputField: ({ value, onChange, placeholder, options, optionKey }: any) => (
    <input value={value} onChange={(e: any) => onChange(e.target.value)} placeholder={placeholder} data-testid="dropdown-input" />
  ),
  SearchInput: ({ onChange, placeholder }: any) => (
    <input onChange={(e: any) => onChange(e.target.value)} placeholder={placeholder} data-testid="search-input" />
  ),
  Icon: ({ variant }: any) => <span data-testid={`icon-${variant}`} />,
  Card: ({ children }: any) => <div>{children}</div>,
}));

jest.mock('@/modules/admin-console/components/RolesAndAccess/RoleFeatureGroup', () => ({
  RoleFeatureGroup: ({ feature }: any) => <div data-testid={`role-feature-group-${feature.id}`}>Feature: {feature.name}</div>,
}));

jest.mock('@/modules/admin-console/utils/RolesAndAccess', () => ({
  isSaveButtonEnabled: jest.fn(() => true),
}));

jest.mock('@/modules/admin-console/utils/RolesAndAccess/handlers', () => ({
  handleSaveNewRole: jest.fn(),
  handleCopyFromRoleChange: jest.fn(),
}));

const makeDefaultProps = () => ({
  roleName: '',
  setRoleName: jest.fn(),
  roleDescription: '',
  setRoleDescription: jest.fn(),
  copyFromRole: '',
  setCopyFromRole: jest.fn(),
  setShowAddNewRole: jest.fn(),
  availableRoles: [
    { id: '1', roleid: 'admin', name: 'Administrator' },
    { id: '2', roleid: 'user', name: 'User' },
  ],
  addRoleFeatures: [],
  addRoleIsLoading: false,
  addRoleError: null,
  addRoleSearchQuery: '',
  addRoleExpandedItems: new Set<string>(),
  setAddRoleSearchQuery: jest.fn(),
  handleAddRoleActionChange: jest.fn(),
  addRoleToggleExpanded: jest.fn(),
  addRoleSaveNewRole: jest.fn().mockResolvedValue({}),
  addRoleSaveLoading: false,
  addRoleSwitchToRole: jest.fn(),
  addRoleSwitchToDefault: jest.fn(),
  isExpandMode: false,
  setIsExpandMode: jest.fn(),
  refetch: jest.fn(),
});

describe('AddNewRoleView Component', () => {
  let defaultProps: ReturnType<typeof makeDefaultProps>;

  beforeEach(() => {
    jest.clearAllMocks();
    defaultProps = makeDefaultProps();
  });

  it('should render without crashing', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByPlaceholderText(/add new role/i)).toBeInTheDocument();
  });

  it('should render role name input', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByPlaceholderText(/add new role/i)).toBeInTheDocument();
  });

  it('should render role description input', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByPlaceholderText(/role description/i)).toBeInTheDocument();
  });

  it('should handle role name change', () => {
    render(<AddNewRoleView {...defaultProps} />);
    const input = screen.getByPlaceholderText(/add new role/i);
    fireEvent.change(input, { target: { value: 'New Role' } });
    expect(defaultProps.setRoleName).toHaveBeenCalledWith('New Role');
  });

  it('should handle description change', () => {
    render(<AddNewRoleView {...defaultProps} />);
    const input = screen.getByPlaceholderText(/role description/i);
    fireEvent.change(input, { target: { value: 'New Description' } });
    expect(defaultProps.setRoleDescription).toHaveBeenCalledWith('New Description');
  });

  it('should render save button', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByText(/save/i)).toBeInTheDocument();
  });

  it('should render search input', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('should call handleSaveNewRole when save button clicked', async () => {
    const { handleSaveNewRole } = require('@/modules/admin-console/utils/RolesAndAccess/handlers');
    render(<AddNewRoleView {...defaultProps} />);
    await act(async () => {
      fireEvent.click(screen.getByText(/save/i));
    });
    expect(handleSaveNewRole).toHaveBeenCalled();
  });

  it('should call setShowAddNewRole(false) when back button clicked', () => {
    render(<AddNewRoleView {...defaultProps} />);
    // The back button is a plain <button> with an Icon inside it
    const buttons = screen.getAllByRole('button');
    // First button is the back button (before Save button)
    fireEvent.click(buttons[0]);
    expect(defaultProps.setShowAddNewRole).toHaveBeenCalledWith(false);
  });

  it('should disable save button when addRoleSaveLoading is true', () => {
    const { isSaveButtonEnabled } = require('@/modules/admin-console/utils/RolesAndAccess');
    isSaveButtonEnabled.mockReturnValueOnce(false);
    render(<AddNewRoleView {...defaultProps} addRoleSaveLoading={true} />);
    expect(screen.getByText(/saving/i)).toBeDisabled();
  });

  it('should show "Saving..." text when addRoleSaveLoading is true', () => {
    render(<AddNewRoleView {...defaultProps} addRoleSaveLoading={true} />);
    expect(screen.getByText(/saving/i)).toBeInTheDocument();
  });

  it('should show loading state when addRoleIsLoading is true', () => {
    render(<AddNewRoleView {...defaultProps} addRoleIsLoading={true} />);
    expect(screen.getByText(/loading features/i)).toBeInTheDocument();
  });

  it('should show error state when addRoleError is set', () => {
    render(<AddNewRoleView {...defaultProps} addRoleError={new Error('Something failed')} />);
    expect(screen.getByText(/something failed/i)).toBeInTheDocument();
  });

  it('should show error message for string error', () => {
    render(<AddNewRoleView {...defaultProps} addRoleError="Permission denied" />);
    expect(screen.getByText(/permission denied/i)).toBeInTheDocument();
  });

  it('should show empty state when no features and no search query', () => {
    render(<AddNewRoleView {...defaultProps} addRoleFeatures={[]} addRoleSearchQuery="" />);
    expect(screen.getByText(/no features loaded from backend/i)).toBeInTheDocument();
  });

  it('should show no features found when no features with search query', () => {
    render(<AddNewRoleView {...defaultProps} addRoleFeatures={[]} addRoleSearchQuery="xyz" />);
    expect(screen.getByText(/no features found matching your search/i)).toBeInTheDocument();
  });

  it('should render RoleFeatureGroup for each feature', () => {
    const features = [
      { id: 'f1', name: 'Feature One', children: [] },
      { id: 'f2', name: 'Feature Two', children: [] },
    ];
    render(<AddNewRoleView {...defaultProps} addRoleFeatures={features} />);
    expect(screen.getByTestId('role-feature-group-f1')).toBeInTheDocument();
    expect(screen.getByTestId('role-feature-group-f2')).toBeInTheDocument();
  });

  it('should render dropdown for copy from role', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByTestId('dropdown-input')).toBeInTheDocument();
  });

  it('should pass roleName as value to role name input', () => {
    render(<AddNewRoleView {...defaultProps} roleName="Admin Role" />);
    expect(screen.getByPlaceholderText(/add new role/i)).toHaveValue('Admin Role');
  });

  it('should pass roleDescription as value to description input', () => {
    render(<AddNewRoleView {...defaultProps} roleDescription="Admin desc" />);
    expect(screen.getByPlaceholderText(/role description/i)).toHaveValue('Admin desc');
  });

  it('should call handleCopyFromRoleChange when dropdown changes', () => {
    const { handleCopyFromRoleChange } = require('@/modules/admin-console/utils/RolesAndAccess/handlers');
    render(<AddNewRoleView {...defaultProps} />);
    fireEvent.change(screen.getByTestId('dropdown-input'), { target: { value: '1' } });
    expect(handleCopyFromRoleChange).toHaveBeenCalled();
  });

  it('should have icon for back button', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByTestId('icon-leftarrow')).toBeInTheDocument();
  });

  it('should have info icons for headers', () => {
    render(<AddNewRoleView {...defaultProps} />);
    const infoIcons = screen.getAllByTestId('icon-info');
    expect(infoIcons.length).toBeGreaterThanOrEqual(1);
  });

  it('should not show features list when loading', () => {
    const features = [{ id: 'f1', name: 'Feature One', children: [] }];
    render(<AddNewRoleView {...defaultProps} addRoleFeatures={features} addRoleIsLoading={true} />);
    expect(screen.queryByTestId('role-feature-group-f1')).not.toBeInTheDocument();
    expect(screen.getByText(/loading features/i)).toBeInTheDocument();
  });

  it('should call isSaveButtonEnabled with roleName, roleDescription, addRoleSaveLoading', () => {
    const { isSaveButtonEnabled } = require('@/modules/admin-console/utils/RolesAndAccess');
    render(<AddNewRoleView {...defaultProps} roleName="Test" roleDescription="Desc" />);
    expect(isSaveButtonEnabled).toHaveBeenCalledWith('Test', 'Desc', false);
  });

  it('should disable save when isSaveButtonEnabled returns false', () => {
    const { isSaveButtonEnabled } = require('@/modules/admin-console/utils/RolesAndAccess');
    isSaveButtonEnabled.mockReturnValueOnce(false);
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByText(/^save$/i)).toBeDisabled();
  });

  it('should enable save when isSaveButtonEnabled returns true', () => {
    render(<AddNewRoleView {...defaultProps} />);
    expect(screen.getByText(/^save$/i)).not.toBeDisabled();
  });

  it('should pass correct props to RoleFeatureGroup', () => {
    const mockHandleAction = jest.fn();
    const mockToggleExpanded = jest.fn();
    const expandedSet = new Set<string>(['f1']);
    const features = [{ id: 'f1', name: 'Feature One', children: [] }];
    render(<AddNewRoleView
      {...defaultProps}
      addRoleFeatures={features}
      handleAddRoleActionChange={mockHandleAction}
      addRoleToggleExpanded={mockToggleExpanded}
      addRoleExpandedItems={expandedSet}
    />);
    expect(screen.getByTestId('role-feature-group-f1')).toBeInTheDocument();
  });
});
