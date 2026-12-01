import { useMemo } from 'react'

export interface StatusIndicatorData {
  primaryContact: {
    phone: string
    email: string
    address: string
  }
  showBookingComplete: boolean
  cardClass: string
}

interface UseStatusIndicatorProps {
  primaryContact: {
    phone: string
    email: string
    address: string
  }
  hasOrderConfirmation: boolean
  isOrderComplete: boolean
}

export function useStatusIndicator({
  primaryContact,
  hasOrderConfirmation,
  isOrderComplete
}: UseStatusIndicatorProps): StatusIndicatorData {
  return useMemo(() => {
    const showBookingComplete = hasOrderConfirmation && isOrderComplete
    
    // Dynamic styling based on completion state
    const cardClass = showBookingComplete 
      ? 'completed-booking-card' 
      : 'active-booking-card'

    return {
      primaryContact,
      showBookingComplete,
      cardClass
    }
  }, [primaryContact, hasOrderConfirmation, isOrderComplete])
}