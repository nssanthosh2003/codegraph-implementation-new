"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useParams } from 'next/navigation'
import {  fetchHomeLabels, fetchCombinedLabels} from '@/shared/services/internationalization'
import { type HomeLabels } from '@/common/types/home-labels'

interface I18nContextType {
  labels: HomeLabels | null
  currentLocale: string
  getHomeLabel: (key: keyof HomeLabels, fallback?: string) => string
  changeLanguage: (locale: string) => Promise<void>
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export function I18nProvider({ children, initialLocale }: { children: ReactNode, initialLocale: string }) {
  const params = useParams()
  const rawLocale = typeof params?.locale === 'string' ? params.locale : initialLocale
    // Guard against Salesforce passing query params as path segment (e.g. "token=...&recordLocator=...")
  const routeLocale = /^[a-zA-Z]{2}(-[a-zA-Z]{2,})?$/.test(rawLocale) ? rawLocale : initialLocale
  
  const [labels, setLabels] = useState<HomeLabels | null>(null)
  const [currentLocale, setCurrentLocale] = useState<string>(routeLocale)
  const [mounted, setMounted] = useState(false)

  const loadLabels = async (locale: string = 'en') => {
    const data = await fetchHomeLabels(locale)
    setLabels(data)
    setCurrentLocale(locale)
  }

  const getHomeLabel = (key: keyof HomeLabels, fallback?: string): string => {
    const value = labels?.[key] || fallback || key
    return value
  }

  const changeLanguage = async (locale: string) => {
    await loadLabels(locale)
  }

  // Load labels on mount and when route locale changes
  useEffect(() => {
    setMounted(true)
    loadLabels(routeLocale)
  }, [routeLocale])

  // Prevent hydration mismatch by not rendering dynamic content until mounted
  if (!mounted) {
    return (
      <I18nContext.Provider value={{ 
        labels: null, 
        currentLocale: routeLocale, 
        getHomeLabel: (key: keyof HomeLabels, fallback?: string) => fallback || key, 
        changeLanguage 
      }}>
        {children}
      </I18nContext.Provider>
    )
  }

  return (
    <I18nContext.Provider value={{ 
      labels, 
      currentLocale, 
      getHomeLabel, 
      changeLanguage 
    }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}
