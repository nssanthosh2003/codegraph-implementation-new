/**
 * Test utilities for admin-console module
 * Custom render functions with providers and common test setup
 */

import React from 'react'
import { render, RenderOptions } from '@testing-library/react'

/**
 * Custom render function that wraps components with necessary providers
 * Currently no global providers needed for admin-console (no Zustand stores)
 * Can be extended if providers are added in the future
 */
export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    return <>{children}</>
  }

  return render(ui, { wrapper: Wrapper, ...options })
}

/**
 * Re-export everything from React Testing Library
 */
export * from '@testing-library/react'
export { renderWithProviders as render }
