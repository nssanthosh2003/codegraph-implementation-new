/**
 * PayeeDetailsTabs Component
 * Displays passenger tabs for payee selection
 */
'use client'

import type { PayeeDetailsTabsProps } from './types'
import * as styles from './PayeeDetailsTabs.css'

export function PayeeDetailsTabs({
  tabs,
  selectedTabId,
  onTabSelect,
  disabled = false
}: PayeeDetailsTabsProps) {
  return (
    <div className={styles.outerContainer}>
      <div className={styles.tabsContainer} role="tablist" aria-label="Select payee">
        {tabs.map((tab) => {
          const isSelected = selectedTabId !== "" && tab.id === selectedTabId
          const tabClassName = [
            styles.tab,
            isSelected ? styles.tabSelected : ''
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isSelected}
              aria-controls={`payee-panel-${tab.id}`}
              id={`payee-tab-${tab.id}`}
              className={tabClassName}
              onClick={() => onTabSelect(tab.id)}
              type="button"
              disabled={disabled}
            >
              {tab.displayName}
            </button>
          )
        })}
      </div>
    </div>
  )
}
