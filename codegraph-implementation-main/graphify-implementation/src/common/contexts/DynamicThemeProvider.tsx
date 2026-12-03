'use client'

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { assignInlineVars } from '@vanilla-extract/dynamic'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { getActiveAppearance } from '@/shared/services/appconfig/Appearance/useAppearance'
import { transformDbConfigToThemeAssignments, DbAppearanceConfiguration } from '@/common/utils/themeUtils'
import { ThemeLoader } from '@/common/components/cart-component/ThemeLoader'
import { getBrandLogo } from '@/common/utils/logoUrl'
import { appearanceService } from '@/shared/services/Appearance/AppearanceService'

interface DynamicThemeContextType {
  themeAssignments: Record<string, string>
  logoUrl: string | null
  isLoading: boolean
  error: string | null
}

const DynamicThemeContext = createContext<DynamicThemeContextType>({
  themeAssignments: {},
  logoUrl: null,
  isLoading: true,
  error: null
})

export const useDynamicTheme = () => useContext(DynamicThemeContext)

interface DynamicThemeProviderProps {
  children: ReactNode
}

export function DynamicThemeProvider({ children }: DynamicThemeProviderProps) {
  const [themeAssignments, setThemeAssignments] = useState<Record<string, string>>({})
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAndApplyTheme() {
      try {
        // Get airline code from environment variable
        const airlineCode = process.env.NEXT_PUBLIC_AIRLINECODE;

        if (!airlineCode) {
          console.warn('AIRLINECODE not found in environment variables, using default theme')
          setTheme(themeVars)
          setIsLoading(false)
          return
        }

        // Fetch active appearance from database
        const response = await appearanceService.getActiveAppearance()
        if (response?.data?.getActiveAppearance?.data?.configuration) {
          const dbConfig = response.data.getActiveAppearance.data.configuration as DbAppearanceConfiguration
          
          // Transform database configuration to theme assignments
          const assignments = transformDbConfigToThemeAssignments(dbConfig)
          
          setThemeAssignments(assignments)
        } else {
          // Use empty assignments if no configuration found
          setThemeAssignments({})
        }

        const fetchedLogoUrl = await getBrandLogo(airlineCode)
        
        setLogoUrl(fetchedLogoUrl)
        
      } catch (err) {
        // Silent fallback to default theme on error
        console.error('Failed to fetch theme configuration:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setIsLoading(false)
      }
    }

    fetchAndApplyTheme()
  }, []) // Only run on initial mount

  // Apply theme variables using assignInlineVars with direct assignments
  const themeStyle = assignInlineVars(themeAssignments)

  const contextValue: DynamicThemeContextType = {
    themeAssignments,
    logoUrl,
    isLoading,
    error
  }

  // Show loading state while theme is being fetched
  if (isLoading) {
    return <ThemeLoader />
  }

  return (
    <DynamicThemeContext.Provider value={contextValue}>
      <div style={themeStyle}>
        {children}
      </div>
    </DynamicThemeContext.Provider>
  )
}