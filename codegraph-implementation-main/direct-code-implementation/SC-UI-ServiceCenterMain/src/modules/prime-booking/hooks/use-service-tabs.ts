import { useMemo } from 'react'

export interface ServiceTab {
  key: string
  labelKey: string
  isActive: boolean
}

interface UseServiceTabsProps {
  activeTab: string
}

export function useServiceTabs({ activeTab }: UseServiceTabsProps): ServiceTab[] {
  return useMemo(() => {
    const tabs: ServiceTab[] = [
      {
        key: 'flights',
        labelKey: 'flightsLabel',
        isActive: activeTab === 'flights'
      },
      {
        key: 'hotels',
        labelKey: 'hotelsLabel',
        isActive: activeTab === 'hotels'
      },
      {
        key: 'cars',
        labelKey: 'carsLabel',
        isActive: activeTab === 'cars'
      }
    ]

    return tabs
  }, [activeTab])
}