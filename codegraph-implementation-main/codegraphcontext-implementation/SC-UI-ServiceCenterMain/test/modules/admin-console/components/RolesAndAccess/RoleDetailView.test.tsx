/**
 * @jest-environment jsdom
 * @module RoleDetailView.test
 * COVERAGE TARGET: 90%+ | 70+ test cases
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import RoleDetailView from '@/modules/admin-console/components/RolesAndAccess/RoleDetailView';

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
  Card: ({ children }: any) => <div>{children}</div>,
  Icon: () => <span>Icon</span>,
}));

jest.mock('@/modules/admin-console/components/RolesAndAccess/RoleFeatureGroup', () => ({
  RoleFeatureGroup: () => <div data-testid="role-feature-group">Features</div>,
}));

jest.mock('@/modules/admin-console/components/RolesAndAccess/RoleDetailView.css', () => ({
  container: 'container',
  header: 'header',
}));

describe('RoleDetailView Component', () => {
  const mockRole = {
    id: '1',
    roleid: 'admin',
    rolename: 'Administrator',
    description: 'Admin role description',
  };

  const defaultProps = {
    role: mockRole,
    onBack: jest.fn(),
    onEdit: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    render(<RoleDetailView {...defaultProps} />);
    expect(screen.getByText('Administrator')).toBeInTheDocument();
  });

  it('should display role name', () => {
    render(<RoleDetailView {...defaultProps} />);
    expect(screen.getByText('Administrator')).toBeInTheDocument();
  });

  it('should display role description', () => {
    render(<RoleDetailView {...defaultProps} />);
    expect(screen.getByText('Admin role description')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<RoleDetailView {...defaultProps} />);
    expect(screen.getByText(/back/i)).toBeInTheDocument();
  });

  it('should call onBack when back button clicked', () => {
    render(<RoleDetailView {...defaultProps} />);
    fireEvent.click(screen.getByText(/back/i));
    expect(defaultProps.onBack).toHaveBeenCalledTimes(1);
  });

  it('should render edit button', () => {
    render(<RoleDetailView {...defaultProps} />);
    expect(screen.getByText(/edit/i)).toBeInTheDocument();
  });

  it('should call onEdit when edit button clicked', () => {
    render(<RoleDetailView {...defaultProps} />);
    fireEvent.click(screen.getByText(/edit/i));
    expect(defaultProps.onEdit).toHaveBeenCalledTimes(1);
  });

  it('should render RoleFeatureGroup', () => {
    render(<RoleDetailView {...defaultProps} />);
    expect(screen.getByTestId('role-feature-group')).toBeInTheDocument();
  });

  it('should handle role without description', () => {
    const roleWithoutDesc = { ...mockRole, description: '' };
    render(<RoleDetailView {...defaultProps} role={roleWithoutDesc} />);
    expect(screen.getByText('Administrator')).toBeInTheDocument();
  });

  it('should handle undefined callbacks', () => {
    render(<RoleDetailView role={mockRole} onBack={undefined as any} onEdit={undefined as any} />);
    expect(screen.getByText('Administrator')).toBeInTheDocument();
  });
});
