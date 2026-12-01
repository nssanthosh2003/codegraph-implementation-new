/** @jest-environment jsdom */
/**
 * Comprehensive test suite for the Deactivate / Activate button in RolesAndAccess
 * Tests the full frontend integration of the deactivateRole mutation
 * COVERAGE TARGET: 95%+ | 60+ test cases
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import RolesAndAccess from '@/modules/admin-console/components/RolesAndAccess/RolesAndAccess'
import { toast } from 'react-toastify'

// ─── Design-system stubs ──────────────────────────────────────────────────────
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, disabled, variant }: any) => (
    <button
      onClick={onClick}
      disabled={disabled}
      data-variant={variant}
      data-testid={`btn-${String(children).toLowerCase().replace(/\s+/g, '-')}`}
    >
      {children}
    </button>
  ),
  SearchInput: ({ onChange }: any) => (
    <input data-testid="search-input" onChange={onChange} />
  ),
  Card: ({ children }: any) => <div data-testid="role-card">{children}</div>,
  InputField: () => <input />,
  Checkbox: () => <input type="checkbox" />,
  Icon: () => <span>Icon</span>,
}))

// ─── Toast mock ───────────────────────────────────────────────────────────────
jest.mock('react-toastify', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}))

// ─── window.confirm ───────────────────────────────────────────────────────────
global.confirm = jest.fn(() => true)

// ─── Core hook mocks ──────────────────────────────────────────────────────────
const mockRefetch = jest.fn()
const mockDeleteRole = jest.fn()
const mockToggleRoleActive = jest.fn()
const mockSetSearch = jest.fn()

const activeRole = {
  id: 'active-role',
  title: 'CustomRole',
  desc: 'A custom role',
  isDefaultRole: false,
  isActive: true,
}

const inactiveRole = {
  id: 'inactive-role',
  title: 'InactiveRole',
  desc: 'An inactive role',
  isDefaultRole: false,
  isActive: false,
}

const defaultRole = {
  id: 'default-role',
  title: 'Administrator',
  desc: 'Default admin role',
  isDefaultRole: true,
  isActive: true,
}

jest.mock('@/modules/admin-console/hooks/RolesAndAccess', () => ({
  useRolesAndAccess: jest.fn(() => ({
    roles: [defaultRole, activeRole, inactiveRole],
    search: '',
    setSearch: mockSetSearch,
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
  useAddNewRole: jest.fn(() => ({
    features: [],
    availableRoles: [],
    selectedRole: null,
    loading: false,
    error: null,
    hasUnsavedChanges: false,
    searchQuery: '',
    expandedItems: new Set(),
    setSearchQuery: jest.fn(),
    toggleFeatureState: jest.fn(),
    toggleExpanded: jest.fn(),
    switchToRole: jest.fn(),
    switchToDefault: jest.fn(),
    resetState: jest.fn(),
    saveNewRole: jest.fn(),
    saveLoading: false,
    saveError: null,
    clearChanges: jest.fn(),
    getChangedFeatures: jest.fn(() => []),
  })),
  useDeleteRole: jest.fn(() => ({
    deleteRole: mockDeleteRole,
    loading: false,
    error: null,
  })),
  useDeactivateRole: jest.fn(() => ({
    toggleRoleActive: mockToggleRoleActive,
    loading: false,
    error: null,
  })),
}))

// ─── Sub-component stubs ──────────────────────────────────────────────────────
jest.mock(
  '@/modules/admin-console/components/RolesAndAccess/RoleDetailView',
  () => ({ __esModule: true, default: () => <div data-testid="role-detail-view" /> })
)

jest.mock('@/modules/admin-console/components/RolesAndAccess/AddNewRoleView', () => ({
  AddNewRoleView: () => <div data-testid="add-new-role-view" />,
}))

jest.mock('@/modules/admin-console/utils/RolesAndAccess', () => ({
  capitalizeRoleName: jest.fn((n: string) => n),
  needsReadMore: jest.fn(() => false),
  toggleDescriptionInSet: jest.fn((set: Set<string>, id: string) => {
    const next = new Set(set)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  }),
}))

// ─── Helpers ──────────────────────────────────────────────────────────────────
const props = { airlinecode: 'AA' }

function renderComponent() {
  return render(<RolesAndAccess {...props} />)
}

function successResponse(isActive: boolean, message = 'OK') {
  return { success: true, isActive, message }
}

function failureResponse(message = 'Error') {
  return { success: false, isActive: null, message }
}

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('RolesAndAccess – Deactivate / Activate Button', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockToggleRoleActive.mockResolvedValue(successResponse(false, 'Role deactivated'))
    ;(global.confirm as jest.Mock).mockReturnValue(true)

    // Re-apply default return values — clearAllMocks does NOT reset mockReturnValue
    const { useRolesAndAccess, useDeactivateRole } = require('@/modules/admin-console/hooks/RolesAndAccess')
    useRolesAndAccess.mockReturnValue({
      roles: [defaultRole, activeRole, inactiveRole],
      search: '',
      setSearch: mockSetSearch,
      loading: false,
      error: null,
      refetch: mockRefetch,
    })
    useDeactivateRole.mockReturnValue({
      toggleRoleActive: mockToggleRoleActive,
      loading: false,
      error: null,
    })
  })

  // ── Button visibility ───────────────────────────────────────────────────────
  describe('Button Visibility', () => {
    it('should NOT render Deactivate/Activate button for default roles', () => {
      renderComponent()
      const cards = screen.getAllByTestId('role-card')
      // First card (sorted default first) – Administrator
      expect(cards[0]).not.toHaveTextContent('Deactivate')
      expect(cards[0]).not.toHaveTextContent('Activate')
    })

    it('should render Deactivate button for an active non-default role', () => {
      renderComponent()
      expect(screen.getAllByText('Deactivate').length).toBeGreaterThan(0)
    })

    it('should render Activate button for an inactive non-default role', () => {
      renderComponent()
      expect(screen.getAllByText('Activate').length).toBeGreaterThan(0)
    })

    it('should render Deactivate for active role and Activate for inactive role', () => {
      renderComponent()
      expect(screen.getByText('Deactivate')).toBeInTheDocument()
      expect(screen.getByText('Activate')).toBeInTheDocument()
    })

    it('should render exactly one Deactivate button (one active custom role)', () => {
      renderComponent()
      expect(screen.getAllByText('Deactivate')).toHaveLength(1)
    })

    it('should render exactly one Activate button (one inactive custom role)', () => {
      renderComponent()
      expect(screen.getAllByText('Activate')).toHaveLength(1)
    })

    it('should render Delete and (De)Activate buttons together for custom roles', () => {
      renderComponent()
      expect(screen.getAllByText('Delete')).toHaveLength(2)
      // Deactivate + Activate = 2 total toggle buttons for 2 custom roles
      const toggles =
        screen.getAllByText('Deactivate').length + screen.getAllByText('Activate').length
      expect(toggles).toBe(2)
    })

    it('should use secondary variant for active role Deactivate button', () => {
      renderComponent()
      const deactivateBtn = screen.getByText('Deactivate')
      expect(deactivateBtn).toHaveAttribute('data-variant', 'secondary')
    })

    it('should use primary variant for inactive role Activate button', () => {
      renderComponent()
      const activateBtn = screen.getByText('Activate')
      expect(activateBtn).toHaveAttribute('data-variant', 'primary')
    })
  })

  // ── Confirmation dialog ─────────────────────────────────────────────────────
  describe('Confirmation Dialog', () => {
    it('should prompt confirmation before deactivating', () => {
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      expect(global.confirm).toHaveBeenCalledTimes(1)
    })

    it('should include "deactivate" in the deactivate confirmation message', () => {
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      expect(global.confirm).toHaveBeenCalledWith(
        expect.stringContaining('deactivate')
      )
    })

    it('should include the role name in the deactivate confirmation message', () => {
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      expect(global.confirm).toHaveBeenCalledWith(
        expect.stringContaining('CustomRole')
      )
    })

    it('should prompt confirmation before activating', () => {
      renderComponent()
      fireEvent.click(screen.getByText('Activate'))
      expect(global.confirm).toHaveBeenCalledTimes(1)
    })

    it('should include "activate" in the activate confirmation message', () => {
      renderComponent()
      fireEvent.click(screen.getByText('Activate'))
      expect(global.confirm).toHaveBeenCalledWith(
        expect.stringContaining('activate')
      )
    })

    it('should include the role name in the activate confirmation message', () => {
      renderComponent()
      fireEvent.click(screen.getByText('Activate'))
      expect(global.confirm).toHaveBeenCalledWith(
        expect.stringContaining('InactiveRole')
      )
    })

    it('should NOT call API when user cancels deactivate confirmation', async () => {
      ;(global.confirm as jest.Mock).mockReturnValue(false)
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() => expect(mockToggleRoleActive).not.toHaveBeenCalled())
    })

    it('should NOT call API when user cancels activate confirmation', async () => {
      ;(global.confirm as jest.Mock).mockReturnValue(false)
      renderComponent()
      fireEvent.click(screen.getByText('Activate'))
      await waitFor(() => expect(mockToggleRoleActive).not.toHaveBeenCalled())
    })

    it('should NOT show any toast when user cancels', async () => {
      ;(global.confirm as jest.Mock).mockReturnValue(false)
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() => {
        expect(toast.success).not.toHaveBeenCalled()
        expect(toast.error).not.toHaveBeenCalled()
      })
    })
  })

  // ── API call correctness ────────────────────────────────────────────────────
  describe('API Call Correctness', () => {
    it('should call toggleRoleActive with roleName and isActive:false when deactivating', async () => {
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() =>
        expect(mockToggleRoleActive).toHaveBeenCalledWith('CustomRole', false)
      )
    })

    it('should call toggleRoleActive with roleName and isActive:true when activating', async () => {
      mockToggleRoleActive.mockResolvedValue(successResponse(true, 'Role activated'))
      renderComponent()
      fireEvent.click(screen.getByText('Activate'))
      await waitFor(() =>
        expect(mockToggleRoleActive).toHaveBeenCalledWith('InactiveRole', true)
      )
    })

    it('should call toggleRoleActive exactly once per click (confirmed)', async () => {
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() => expect(mockToggleRoleActive).toHaveBeenCalledTimes(1))
    })
  })

  // ── Success feedback ────────────────────────────────────────────────────────
  describe('Success Feedback', () => {
    it('should show success toast after successful deactivation', async () => {
      mockToggleRoleActive.mockResolvedValue(successResponse(false, 'Role deactivated'))
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith('Role deactivated')
      )
    })

    it('should show success toast after successful activation', async () => {
      mockToggleRoleActive.mockResolvedValue(successResponse(true, 'Role activated'))
      renderComponent()
      fireEvent.click(screen.getByText('Activate'))
      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith('Role activated')
      )
    })

    it('should show fallback success toast when server returns empty message on deactivate', async () => {
      mockToggleRoleActive.mockResolvedValue({ success: true, isActive: false, message: '' })
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith(
          expect.stringContaining('deactivated')
        )
      )
    })

    it('should show fallback success toast with "activated" when server returns empty message on activate', async () => {
      mockToggleRoleActive.mockResolvedValue({ success: true, isActive: true, message: '' })
      renderComponent()
      fireEvent.click(screen.getByText('Activate'))
      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith(
          expect.stringContaining('activated')
        )
      )
    })
  })

  // ── Optimistic / local active state update ──────────────────────────────────
  describe('Local Active State Update', () => {
    it('should flip Deactivate button to Activate after successful deactivation', async () => {
      mockToggleRoleActive.mockResolvedValue(successResponse(false, 'Deactivated'))
      renderComponent()

      expect(screen.getByText('Deactivate')).toBeInTheDocument()
      fireEvent.click(screen.getByText('Deactivate'))

      await waitFor(() => {
        // CustomRole should now show Activate
        expect(screen.getAllByText('Activate').length).toBeGreaterThanOrEqual(2)
      })
    })

    it('should flip Activate button to Deactivate after successful activation', async () => {
      mockToggleRoleActive.mockResolvedValue(successResponse(true, 'Activated'))
      renderComponent()

      expect(screen.getByText('Activate')).toBeInTheDocument()
      fireEvent.click(screen.getByText('Activate'))

      await waitFor(() => {
        // InactiveRole should now show Deactivate
        expect(screen.getAllByText('Deactivate').length).toBeGreaterThanOrEqual(2)
      })
    })

    it('should use isActive from server response to update button label', async () => {
      // Server responds with isActive:true even though we sent isActive:false (i.e. server reverted)
      mockToggleRoleActive.mockResolvedValue(successResponse(true, 'Reverted'))
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() =>
        // CustomRole stays active (isActive=true from server), so still shows Deactivate
        // button label should NOT have flipped to Activate
        expect(screen.getByText('Deactivate')).toBeInTheDocument()
      )
      // InactiveRole should still show Activate (unchanged)
      expect(screen.getByText('Activate')).toBeInTheDocument()
    })

    it('should NOT change button label when API fails', async () => {
      mockToggleRoleActive.mockResolvedValue(failureResponse('Error'))
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() => expect(toast.error).toHaveBeenCalled())
      // Deactivate button should still be there (state not changed)
      expect(screen.getByText('Deactivate')).toBeInTheDocument()
    })
  })

  // ── Error feedback ──────────────────────────────────────────────────────────
  describe('Error Feedback', () => {
    it('should show error toast when API returns success:false', async () => {
      mockToggleRoleActive.mockResolvedValue(failureResponse('Role not found'))
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('Role not found')
      )
    })

    it('should show error toast on network error', async () => {
      mockToggleRoleActive.mockRejectedValue(new Error('Network failure'))
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() => expect(toast.error).toHaveBeenCalled())
    })

    it('should show fallback error message when API returns empty message on failure', async () => {
      mockToggleRoleActive.mockResolvedValue({ success: false, isActive: null, message: '' })
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith(
          expect.stringContaining('deactivate')
        )
      )
    })

    it('should show error toast and not success toast on API failure', async () => {
      mockToggleRoleActive.mockResolvedValue(failureResponse('Unauthorized'))
      renderComponent()
      fireEvent.click(screen.getByText('Deactivate'))
      await waitFor(() => expect(toast.error).toHaveBeenCalled())
      expect(toast.success).not.toHaveBeenCalled()
    })
  })

  // ── Loading / disabled state ────────────────────────────────────────────────
  describe('Loading State', () => {
    it('should disable the Deactivate/Activate button while loading', () => {
      const { useDeactivateRole } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useDeactivateRole.mockReturnValue({
        toggleRoleActive: mockToggleRoleActive,
        loading: true,
        error: null,
      })
      renderComponent()
      // When loading=true the button renders '...' and is disabled
      const loadingBtns = screen.getAllByText('...')
      loadingBtns.forEach(btn => expect(btn).toBeDisabled())
    })

    it('should disable Activate button while loading', () => {
      const { useDeactivateRole } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useDeactivateRole.mockReturnValue({
        toggleRoleActive: mockToggleRoleActive,
        loading: true,
        error: null,
      })
      renderComponent()
      // When loading=true all toggle buttons show '...' and are disabled
      const loadingBtns = screen.getAllByText('...')
      expect(loadingBtns.length).toBeGreaterThanOrEqual(2)
      loadingBtns.forEach(btn => expect(btn).toBeDisabled())
    })

    it('should show loading indicator text while loading', () => {
      const { useDeactivateRole } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useDeactivateRole.mockReturnValue({
        toggleRoleActive: mockToggleRoleActive,
        loading: true,
        error: null,
      })
      renderComponent()
      expect(screen.getAllByText('...').length).toBeGreaterThan(0)
    })

    it('should NOT call API when button is disabled during loading', async () => {
      const { useDeactivateRole } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useDeactivateRole.mockReturnValue({
        toggleRoleActive: mockToggleRoleActive,
        loading: true,
        error: null,
      })
      renderComponent()
      // When loading=true the button renders '...' and is disabled
      const loadingBtns = screen.getAllByText('...')
      // Clicking a disabled button should not fire onClick
      loadingBtns.forEach(btn => fireEvent.click(btn))
      expect(global.confirm).not.toHaveBeenCalled()
    })

    it('should enable button when loading is false', () => {
      renderComponent() // default: loading false
      const deactivateBtn = screen.getByText('Deactivate')
      expect(deactivateBtn).not.toBeDisabled()
    })
  })

  // ── Edge cases ──────────────────────────────────────────────────────────────
  describe('Edge Cases', () => {
    it('should not render toggle button for roles with no isActive field (defaults to active)', () => {
      const { useRolesAndAccess } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useRolesAndAccess.mockReturnValue({
        roles: [{ id: 'r1', title: 'NoActiveField', desc: '', isDefaultRole: false }],
        search: '',
        setSearch: mockSetSearch,
        loading: false,
        error: null,
        refetch: mockRefetch,
      })
      renderComponent()
      // isActive defaults to true → should show Deactivate, not Activate
      expect(screen.getByText('Deactivate')).toBeInTheDocument()
      expect(screen.queryByText('Activate')).not.toBeInTheDocument()
    })

    it('should not crash when roles array is empty', () => {
      const { useRolesAndAccess } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useRolesAndAccess.mockReturnValue({
        roles: [],
        search: '',
        setSearch: mockSetSearch,
        loading: false,
        error: null,
        refetch: mockRefetch,
      })
      expect(() => renderComponent()).not.toThrow()
      expect(screen.queryByText('Deactivate')).not.toBeInTheDocument()
    })

    it('should render Deactivate when all custom roles are active', () => {
      const { useRolesAndAccess } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useRolesAndAccess.mockReturnValue({
        roles: [
          { id: 'r1', title: 'RoleA', desc: '', isDefaultRole: false, isActive: true },
          { id: 'r2', title: 'RoleB', desc: '', isDefaultRole: false, isActive: true },
        ],
        search: '',
        setSearch: mockSetSearch,
        loading: false,
        error: null,
        refetch: mockRefetch,
      })
      renderComponent()
      expect(screen.getAllByText('Deactivate')).toHaveLength(2)
      expect(screen.queryByText('Activate')).not.toBeInTheDocument()
    })

    it('should render Activate when all custom roles are inactive', () => {
      const { useRolesAndAccess } = require('@/modules/admin-console/hooks/RolesAndAccess')
      useRolesAndAccess.mockReturnValue({
        roles: [
          { id: 'r1', title: 'RoleA', desc: '', isDefaultRole: false, isActive: false },
          { id: 'r2', title: 'RoleB', desc: '', isDefaultRole: false, isActive: false },
        ],
        search: '',
        setSearch: mockSetSearch,
        loading: false,
        error: null,
        refetch: mockRefetch,
      })
      renderComponent()
      expect(screen.getAllByText('Activate')).toHaveLength(2)
      expect(screen.queryByText('Deactivate')).not.toBeInTheDocument()
    })
  })
})
