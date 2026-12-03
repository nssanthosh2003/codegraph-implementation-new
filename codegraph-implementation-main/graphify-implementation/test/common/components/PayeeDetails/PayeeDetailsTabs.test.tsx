/**
 * PayeeDetailsTabs Component Tests
 * Test suite for passenger tab selection UI
 */
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PayeeDetailsTabs } from '@/common/components/PayeeDetails/PayeeDetailsTabs'
import type { PassengerTabItem } from '@/common/components/PayeeDetails/types'

describe('PayeeDetailsTabs', () => {
  const mockOnTabSelect = jest.fn()

  const mockTabs: PassengerTabItem[] = [
    {
      id: 'ADT-1',
      firstName: 'John',
      lastName: 'Doe',
      displayName: 'John Doe',
      isOther: false
    },
    {
      id: 'ADT-2',
      firstName: 'Jane',
      lastName: 'Smith',
      displayName: 'Jane Smith',
      isOther: false
    },
    {
      id: 'CHD-1',
      firstName: 'Emily',
      lastName: 'Doe',
      displayName: 'Emily Doe',
      isOther: false
    }
  ]

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('renders all passenger tabs', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      expect(screen.getByText('Emily Doe')).toBeInTheDocument()
    })

    it('renders correct number of tabs', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tabs = screen.getAllByRole('tab')
      expect(tabs).toHaveLength(3)
    })

    it('renders empty state with no tabs', () => {
      render(<PayeeDetailsTabs tabs={[]} selectedTabId="" onTabSelect={mockOnTabSelect} />)

      const tabs = screen.queryAllByRole('tab')
      expect(tabs).toHaveLength(0)
    })

    it('renders single tab correctly', () => {
      const singleTab: PassengerTabItem[] = [
        {
          id: 'ADT-1',
          firstName: 'John',
          lastName: 'Doe',
          displayName: 'John Doe',
          isOther: false
        }
      ]

      render(<PayeeDetailsTabs tabs={singleTab} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getAllByRole('tab')).toHaveLength(1)
    })
  })

  describe('Tab Selection', () => {
    it('marks the selected tab as selected', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab1 = screen.getByText('John Doe').closest('button')
      expect(tab1).toHaveAttribute('aria-selected', 'true')
    })

    it('marks non-selected tabs as not selected', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab2 = screen.getByText('Jane Smith').closest('button')
      const tab3 = screen.getByText('Emily Doe').closest('button')

      expect(tab2).toHaveAttribute('aria-selected', 'false')
      expect(tab3).toHaveAttribute('aria-selected', 'false')
    })

    it('calls onTabSelect when tab is clicked', async () => {
      const user = userEvent.setup()
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab2 = screen.getByText('Jane Smith')
      await user.click(tab2)

      expect(mockOnTabSelect).toHaveBeenCalledWith('ADT-2')
      expect(mockOnTabSelect).toHaveBeenCalledTimes(1)
    })

    it('calls onTabSelect with correct ID for each tab', async () => {
      const user = userEvent.setup()
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      await user.click(screen.getByText('Jane Smith'))
      expect(mockOnTabSelect).toHaveBeenCalledWith('ADT-2')

      await user.click(screen.getByText('Emily Doe'))
      expect(mockOnTabSelect).toHaveBeenCalledWith('CHD-1')
    })

    it('can reselect already selected tab', async () => {
      const user = userEvent.setup()
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab1 = screen.getByText('John Doe')
      await user.click(tab1)

      expect(mockOnTabSelect).toHaveBeenCalledWith('ADT-1')
    })
  })

  describe('Keyboard Navigation', () => {
    it('allows keyboard navigation with Enter key', async () => {
      const user = userEvent.setup()
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab2 = screen.getByText('Jane Smith')
      tab2.focus()
      await user.keyboard('{Enter}')

      expect(mockOnTabSelect).toHaveBeenCalledWith('ADT-2')
    })

    it('allows keyboard navigation with Space key', async () => {
      const user = userEvent.setup()
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab2 = screen.getByText('Jane Smith')
      tab2.focus()
      await user.keyboard(' ')

      expect(mockOnTabSelect).toHaveBeenCalledWith('ADT-2')
    })

    it('can focus on tabs', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab1 = screen.getByText('John Doe')
      tab1.focus()

      expect(tab1).toHaveFocus()
    })
  })

  describe('Accessibility', () => {
    it('has proper role="tablist" on container', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tablist = screen.getByRole('tablist')
      expect(tablist).toBeInTheDocument()
      expect(tablist).toHaveAttribute('aria-label', 'Select payee')
    })

    it('has proper role="tab" on each tab button', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tabs = screen.getAllByRole('tab')
      expect(tabs).toHaveLength(3)
      tabs.forEach((tab) => {
        expect(tab).toHaveAttribute('role', 'tab')
      })
    })

    it('has correct aria-controls attribute', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab1 = screen.getByText('John Doe').closest('button')
      expect(tab1).toHaveAttribute('aria-controls', 'payee-panel-ADT-1')
    })

    it('has correct id attribute for each tab', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab1 = screen.getByText('John Doe').closest('button')
      const tab2 = screen.getByText('Jane Smith').closest('button')

      expect(tab1).toHaveAttribute('id', 'payee-tab-ADT-1')
      expect(tab2).toHaveAttribute('id', 'payee-tab-ADT-2')
    })

    it('uses button type for tabs', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tabs = screen.getAllByRole('tab')
      tabs.forEach((tab) => {
        expect(tab).toHaveAttribute('type', 'button')
      })
    })
  })

  describe('Tab Display Names', () => {
    it('displays full names correctly', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })

    it('displays single name correctly', () => {
      const singleNameTabs: PassengerTabItem[] = [
        {
          id: 'ADT-1',
          firstName: 'Madonna',
          lastName: '',
          displayName: 'Madonna',
          isOther: false
        }
      ]

      render(<PayeeDetailsTabs tabs={singleNameTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(screen.getByText('Madonna')).toBeInTheDocument()
    })

    it('displays fallback name when name is missing', () => {
      const fallbackTabs: PassengerTabItem[] = [
        {
          id: 'ADT-1',
          firstName: '',
          lastName: '',
          displayName: 'Passenger',
          isOther: false
        }
      ]

      render(<PayeeDetailsTabs tabs={fallbackTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(screen.getByText('Passenger')).toBeInTheDocument()
    })
  })

  describe('Others Tab', () => {
    it('renders "Others" tab when isOther is true', () => {
      const tabsWithOthers: PassengerTabItem[] = [
        ...mockTabs,
        {
          id: 'OTHERS',
          firstName: '',
          lastName: '',
          displayName: 'Others',
          isOther: true
        }
      ]

      render(<PayeeDetailsTabs tabs={tabsWithOthers} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(screen.getByText('Others')).toBeInTheDocument()
    })

    it('applies special styling to Others tab', () => {
      const tabsWithOthers: PassengerTabItem[] = [
        ...mockTabs,
        {
          id: 'OTHERS',
          firstName: '',
          lastName: '',
          displayName: 'Others',
          isOther: true
        }
      ]

      render(<PayeeDetailsTabs tabs={tabsWithOthers} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const othersTab = screen.getByText('Others').closest('button')
      expect(othersTab).toHaveClass(expect.stringContaining('tabOthers'))
    })

    it('can select Others tab', async () => {
      const user = userEvent.setup()
      const tabsWithOthers: PassengerTabItem[] = [
        ...mockTabs,
        {
          id: 'OTHERS',
          firstName: '',
          lastName: '',
          displayName: 'Others',
          isOther: true
        }
      ]

      render(<PayeeDetailsTabs tabs={tabsWithOthers} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      await user.click(screen.getByText('Others'))
      expect(mockOnTabSelect).toHaveBeenCalledWith('OTHERS')
    })
  })

  describe('Visual States', () => {
    it('applies selected styling to active tab', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab1 = screen.getByText('John Doe').closest('button')
      expect(tab1).toHaveClass(expect.stringContaining('tabSelected'))
    })

    it('does not apply selected styling to inactive tabs', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      const tab2 = screen.getByText('Jane Smith').closest('button')
      expect(tab2).not.toHaveClass(expect.stringContaining('tabSelected'))
    })

    it('updates selected styling when selection changes', () => {
      const { rerender } = render(
        <PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />
      )

      const tab1 = screen.getByText('John Doe').closest('button')
      expect(tab1).toHaveClass(expect.stringContaining('tabSelected'))

      rerender(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-2" onTabSelect={mockOnTabSelect} />)

      const tab2 = screen.getByText('Jane Smith').closest('button')
      expect(tab2).toHaveClass(expect.stringContaining('tabSelected'))
      expect(tab1).not.toHaveClass(expect.stringContaining('tabSelected'))
    })
  })

  describe('Edge Cases', () => {
    it('handles empty selectedTabId', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="" onTabSelect={mockOnTabSelect} />)

      const tabs = screen.getAllByRole('tab')
      tabs.forEach((tab) => {
        expect(tab).toHaveAttribute('aria-selected', 'false')
      })
    })

    it('handles non-existent selectedTabId', () => {
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="NON-EXISTENT" onTabSelect={mockOnTabSelect} />)

      const tabs = screen.getAllByRole('tab')
      tabs.forEach((tab) => {
        expect(tab).toHaveAttribute('aria-selected', 'false')
      })
    })

    it('handles very long display names', () => {
      const longNameTabs: PassengerTabItem[] = [
        {
          id: 'ADT-1',
          firstName: 'VeryLongFirstNameThatExceedsNormalLength',
          lastName: 'VeryLongLastNameThatExceedsNormalLength',
          displayName: 'VeryLongFirstNameThatExceedsNormalLength VeryLongLastNameThatExceedsNormalLength',
          isOther: false
        }
      ]

      render(<PayeeDetailsTabs tabs={longNameTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(
        screen.getByText('VeryLongFirstNameThatExceedsNormalLength VeryLongLastNameThatExceedsNormalLength')
      ).toBeInTheDocument()
    })

    it('handles special characters in names', () => {
      const specialCharTabs: PassengerTabItem[] = [
        {
          id: 'ADT-1',
          firstName: "O'Brien",
          lastName: 'Müller-Schmidt',
          displayName: "O'Brien Müller-Schmidt",
          isOther: false
        }
      ]

      render(<PayeeDetailsTabs tabs={specialCharTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      expect(screen.getByText("O'Brien Müller-Schmidt")).toBeInTheDocument()
    })

    it('handles rapid tab switching', async () => {
      const user = userEvent.setup()
      render(<PayeeDetailsTabs tabs={mockTabs} selectedTabId="ADT-1" onTabSelect={mockOnTabSelect} />)

      await user.click(screen.getByText('Jane Smith'))
      await user.click(screen.getByText('Emily Doe'))
      await user.click(screen.getByText('John Doe'))

      expect(mockOnTabSelect).toHaveBeenCalledTimes(3)
      expect(mockOnTabSelect).toHaveBeenNthCalledWith(1, 'ADT-2')
      expect(mockOnTabSelect).toHaveBeenNthCalledWith(2, 'CHD-1')
      expect(mockOnTabSelect).toHaveBeenNthCalledWith(3, 'ADT-1')
    })
  })

  describe('Performance', () => {
    it('renders large number of tabs efficiently', () => {
      const manyTabs: PassengerTabItem[] = Array.from({ length: 50 }, (_, i) => ({
        id: `ADT-${i}`,
        firstName: `Passenger${i}`,
        lastName: `Last${i}`,
        displayName: `Passenger${i} Last${i}`,
        isOther: false
      }))

      render(<PayeeDetailsTabs tabs={manyTabs} selectedTabId="ADT-0" onTabSelect={mockOnTabSelect} />)

      const tabs = screen.getAllByRole('tab')
      expect(tabs).toHaveLength(50)
    })
  })
})
