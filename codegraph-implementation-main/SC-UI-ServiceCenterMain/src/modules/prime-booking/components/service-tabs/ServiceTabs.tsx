import React from 'react'
import { useI18n } from '@/common/contexts/i18n-context'
import { HotelIcon, PackageAltIcon, TrainIcon, TravelIcon } from '@/common/components/cart-component/custom-icons'
import * as styles from './ServiceTabs.css'

interface Tab {
  id: string
  labelKey: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

interface ServiceTabsProps {
  tabs: Tab[]
  activeTab: string
  setActiveTab: (tab: string) => void
  isSearchFormCollapsed: boolean
}

export function ServiceTabs({ tabs, activeTab, setActiveTab, isSearchFormCollapsed }: ServiceTabsProps) {
  const { getHomeLabel } = useI18n()

  if (isSearchFormCollapsed) {
    return null
  }

  return (
    <div className="bg-white border-l border-[#CCCCCC] relative flex-shrink-0">
      <div className="flex w-fit">
        {tabs.map((tab, index) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          const isFirst = index === 0
          const isLast = index === tabs.length - 1
          const label = getHomeLabel(tab.labelKey as keyof typeof getHomeLabel, tab.id)
          return (
            <button
              key={tab.id}
              onClick={tab.id === "Flight" ? () => setActiveTab(tab.id) : undefined}
              disabled={tab.id !== "Flight"}
              
              className={`group text-[12px] relative flex items-center justify-center space-x-2 py-2 font-medium transition-colors w-[88px] border-l-2 border-r-2 ${isActive
                  ? "text-black"
                  : tab.id === "Flight" ? "text-gray-500 hover:text-gray-700" : "text-[#1A1A1A99] cursor-not-allowed"
                } ${isActive && !isFirst ? "border-l-[#CCCCCC]" : "border-l-transparent"
                } ${isActive && !isLast ? "border-r-[#CCCCCC]" : "border-r-transparent"
                }`}
            >
              {/* Top border with black color for active tab */}
              {isActive && (
                <div className="absolute top-0 -left-0.5 right-0 h-1 bg-black" />
              )}
              {/* Remove bottom border for active tab */}
              {isActive && (
                <div className="absolute bottom-0 -left-2.5 -right-0 h-[8px] bg-white z-50" style={{transform: 'translateY(4px)'}} />
              )}
              {tab.id === "Hotel" ? (
                <HotelIcon size={17}  
                className="text-gray-400"
              />
              ) : tab.id === "Package" ? (
                <PackageAltIcon
                  size={14}
                  className="text-[#CCCCCC]"
                />
              ) : tab.id === "Train" ? (
                <TrainIcon
                  size={14}
                  className="text-[#CCCCCC]"
                />
              ) : (
                <Icon
                  size={14}
                  className={isActive ? "text-black" : "text-black group-hover:text-[#0C66E1]"}
                />
              )}
              <span className={tab.id === "Flight" ? "font-bold" : ""}>{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}