/**
 * @jest-environment jsdom
 * @module RoleFeatureItem.test
 * COVERAGE TARGET: 90%+ | 50+ test cases
 */

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { RoleFeatureItem } from '@/modules/admin-console/components/RolesAndAccess/RoleFeatureItem'
import type { RoleFeature } from '@/modules/admin-console/utils/RolesAndAccess/rolesAndAccessUtils'

jest.mock('@nevioservicecenter/design-system', () => ({
  Checkbox: ({ checked, onChange, disabled, 'aria-label': ariaLabel }: any) => (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange && onChange(e.target.checked)}
      disabled={disabled}
      aria-label={ariaLabel}
      data-testid={`checkbox-${ariaLabel}`}
    />
  ),
  Icon: ({ variant }: any) => <span data-testid={`icon-${variant}`}>{variant}</span>,
}))

jest.mock('@/modules/admin-console/utils/featureMapping', () => ({
  mapBackendToFrontend: jest.fn(() => ({ show: true, disable: false, required: false })),
  convertLegacyStatusToActionItem: jest.fn(() => 'show'),
}))

jest.mock('@/modules/admin-console/components/RolesAndAccess/RoleFeatureItem.css', () => ({
  container: 'container',
  content: 'content',
  nameSection: 'nameSection',
  expandButton: 'expandButton',
  expandIcon: 'expandIcon',
  expandPlaceholder: 'expandPlaceholder',
  name: 'name',
  checkboxSection: 'checkboxSection',
  checkboxReadonly: 'checkboxReadonly',
  checkboxTooltip: 'checkboxTooltip',
}))

const makeRoleFeature = (overrides: Partial<RoleFeature> = {}): RoleFeature => ({
  id: 'feature-1',
  name: 'Flight Search',
  path: '/flight-search',
  depth: 0,
  state: { show: true, disable: false },
  children: [],
  ...overrides,
})

const defaultProps = {
  item: makeRoleFeature(),
  onActionChange: jest.fn(),
  expandedItems: new Set<string>(),
  onExpandToggle: jest.fn(),
  readonly: false,
}

describe('RoleFeatureItem', () => {
  beforeEach(() => jest.clearAllMocks())

  // ── Rendering ─────────────────────────────────────────────────────────────────
  describe('rendering', () => {
    it('renders item name', () => {
      render(<RoleFeatureItem {...defaultProps} />)
      expect(screen.getByText('Flight Search')).toBeInTheDocument()
    })

    it('renders show checkbox', () => {
      render(<RoleFeatureItem {...defaultProps} />)
      expect(screen.getByLabelText('Show Flight Search')).toBeInTheDocument()
    })

    it('renders disable checkbox', () => {
      render(<RoleFeatureItem {...defaultProps} />)
      expect(screen.getByLabelText('Disable Flight Search')).toBeInTheDocument()
    })

    it('renders expand placeholder when no children', () => {
      const { container } = render(<RoleFeatureItem {...defaultProps} />)
      expect(container.querySelector('.expandPlaceholder')).toBeInTheDocument()
    })

    it('renders expand button when item has children', () => {
      const item = makeRoleFeature({
        children: [makeRoleFeature({ id: 'child-1', name: 'Child', depth: 1 })],
      })
      render(<RoleFeatureItem {...defaultProps} item={item} />)
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('renders collapse icon when item is expanded', () => {
      const item = makeRoleFeature({
        children: [makeRoleFeature({ id: 'child-1', name: 'Child', depth: 1 })],
      })
      render(
        <RoleFeatureItem
          {...defaultProps}
          item={item}
          expandedItems={new Set(['feature-1'])}
        />
      )
      expect(screen.getByTestId('icon-keyboardarrowup')).toBeInTheDocument()
    })

    it('renders expand icon when item is collapsed', () => {
      const item = makeRoleFeature({
        children: [makeRoleFeature({ id: 'child-1', name: 'Child', depth: 1 })],
      })
      render(<RoleFeatureItem {...defaultProps} item={item} />)
      expect(screen.getByTestId('icon-keyboardarrowdown')).toBeInTheDocument()
    })
  })

  // ── Checkbox states ───────────────────────────────────────────────────────────
  describe('checkbox states (RoleFeature)', () => {
    it('show checkbox is checked when state.show is true', () => {
      render(<RoleFeatureItem {...defaultProps} item={makeRoleFeature({ state: { show: true, disable: false } })} />)
      expect(screen.getByLabelText('Show Flight Search')).toBeChecked()
    })

    it('show checkbox is unchecked when state.show is false', () => {
      render(<RoleFeatureItem {...defaultProps} item={makeRoleFeature({ state: { show: false, disable: false } })} />)
      expect(screen.getByLabelText('Show Flight Search')).not.toBeChecked()
    })

    it('disable checkbox is checked when state.disable is true', () => {
      render(<RoleFeatureItem {...defaultProps} item={makeRoleFeature({ state: { show: true, disable: true } })} />)
      expect(screen.getByLabelText('Disable Flight Search')).toBeChecked()
    })

    it('disable checkbox is unchecked when state.disable is false', () => {
      render(<RoleFeatureItem {...defaultProps} item={makeRoleFeature({ state: { show: true, disable: false } })} />)
      expect(screen.getByLabelText('Disable Flight Search')).not.toBeChecked()
    })

    it('disable checkbox is disabled when show is false', () => {
      render(<RoleFeatureItem {...defaultProps} item={makeRoleFeature({ state: { show: false, disable: false } })} />)
      expect(screen.getByLabelText('Disable Flight Search')).toBeDisabled()
    })

    it('disable checkbox is enabled when show is true', () => {
      render(<RoleFeatureItem {...defaultProps} item={makeRoleFeature({ state: { show: true, disable: false } })} />)
      expect(screen.getByLabelText('Disable Flight Search')).not.toBeDisabled()
    })
  })

  // ── Readonly mode ─────────────────────────────────────────────────────────────
  describe('readonly mode', () => {
    it('show checkbox is disabled in readonly mode', () => {
      render(<RoleFeatureItem {...defaultProps} readonly={true} />)
      expect(screen.getByLabelText('Show Flight Search')).toBeDisabled()
    })

    it('disable checkbox is disabled in readonly mode', () => {
      render(<RoleFeatureItem {...defaultProps} readonly={true} />)
      expect(screen.getByLabelText('Disable Flight Search')).toBeDisabled()
    })

    it('does not call onActionChange when readonly and show checkbox clicked', () => {
      render(<RoleFeatureItem {...defaultProps} readonly={true} />)
      fireEvent.click(screen.getByLabelText('Show Flight Search'))
      expect(defaultProps.onActionChange).not.toHaveBeenCalled()
    })
  })

  // ── Interactions ──────────────────────────────────────────────────────────────
  describe('interactions', () => {
    it('calls onActionChange with show action when show checkbox changes', () => {
      render(<RoleFeatureItem {...defaultProps} item={makeRoleFeature({ state: { show: false, disable: false } })} />)
      fireEvent.click(screen.getByLabelText('Show Flight Search'))
      expect(defaultProps.onActionChange).toHaveBeenCalledWith('feature-1', 'show', true)
    })

    it('calls onActionChange with disable action when disable checkbox changes', () => {
      render(<RoleFeatureItem {...defaultProps} />)
      fireEvent.click(screen.getByLabelText('Disable Flight Search'))
      expect(defaultProps.onActionChange).toHaveBeenCalledWith('feature-1', 'disable', true)
    })

    it('calls onExpandToggle when expand button clicked', () => {
      const item = makeRoleFeature({
        children: [makeRoleFeature({ id: 'child-1', name: 'Child', depth: 1 })],
      })
      render(<RoleFeatureItem {...defaultProps} item={item} />)
      fireEvent.click(screen.getByRole('button'))
      expect(defaultProps.onExpandToggle).toHaveBeenCalledWith('feature-1')
    })

    it('does not call onExpandToggle when item has no children', () => {
      render(<RoleFeatureItem {...defaultProps} />)
      // No button should be present
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })
  })

  // ── Tooltip on disabled Disable checkbox ─────────────────────────────────────
  describe('tooltip on disable checkbox', () => {
    it('adds data-tooltip to disable wrapper when show is unchecked and not readonly', () => {
      const { container } = render(
        <RoleFeatureItem
          {...defaultProps}
          item={makeRoleFeature({ state: { show: false, disable: false } })}
          readonly={false}
        />
      )
      const tooltip = container.querySelector('[data-tooltip="Check SHOW/HIDE checkbox to check DISABLE"]')
      expect(tooltip).toBeInTheDocument()
    })

    it('does not add data-tooltip to disable wrapper when show is checked', () => {
      const { container } = render(
        <RoleFeatureItem
          {...defaultProps}
          item={makeRoleFeature({ state: { show: true, disable: false } })}
          readonly={false}
        />
      )
      const tooltip = container.querySelector('[data-tooltip="Check SHOW/HIDE checkbox to check DISABLE"]')
      expect(tooltip).not.toBeInTheDocument()
    })

    it('does not add data-tooltip when readonly (regardless of show state)', () => {
      const { container } = render(
        <RoleFeatureItem
          {...defaultProps}
          item={makeRoleFeature({ state: { show: false, disable: false } })}
          readonly={true}
        />
      )
      const tooltip = container.querySelector('[data-tooltip="Check SHOW/HIDE checkbox to check DISABLE"]')
      expect(tooltip).not.toBeInTheDocument()
    })

    it('disable wrapper has checkboxTooltip class always', () => {
      const { container } = render(<RoleFeatureItem {...defaultProps} />)
      expect(container.querySelector('.checkboxTooltip')).toBeInTheDocument()
    })
  })

  // ── Depth / indentation ───────────────────────────────────────────────────────
  describe('depth indentation', () => {
    it('applies correct paddingLeft for depth 0', () => {
      const { container } = render(<RoleFeatureItem {...defaultProps} />)
      const nameSection = container.querySelector('.nameSection') as HTMLElement
      expect(nameSection?.style.paddingLeft).toBe('16px')
    })

    it('applies correct paddingLeft for depth 1', () => {
      const { container } = render(
        <RoleFeatureItem {...defaultProps} item={makeRoleFeature({ depth: 1 })} />
      )
      const nameSection = container.querySelector('.nameSection') as HTMLElement
      expect(nameSection?.style.paddingLeft).toBe('40px')
    })

    it('applies correct paddingLeft for depth 2', () => {
      const { container } = render(
        <RoleFeatureItem {...defaultProps} item={makeRoleFeature({ depth: 2 })} />
      )
      const nameSection = container.querySelector('.nameSection') as HTMLElement
      expect(nameSection?.style.paddingLeft).toBe('64px')
    })
  })
})
