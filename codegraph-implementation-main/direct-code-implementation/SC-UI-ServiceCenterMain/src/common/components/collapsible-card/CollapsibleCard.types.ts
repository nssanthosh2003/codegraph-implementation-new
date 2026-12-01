import type { ReactNode } from 'react'

export interface CollapsibleCardProps {
  title: ReactNode
  isOpen: boolean
  onToggle: () => void
  children: ReactNode
  disabled?: boolean
  isActive?: boolean
  headerContent?: ReactNode
  collapsedContent?: ReactNode
  isLoading?: boolean
  loadingComponent?: ReactNode
  isCompleted?: boolean
  isFlightsSection?: boolean
   isOrderConfirmation:boolean
  isPassengerDetails:boolean
}