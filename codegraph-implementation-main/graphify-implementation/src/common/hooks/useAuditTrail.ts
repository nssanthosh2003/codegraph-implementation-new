/**
 * useAuditTrail Hook
 * Track user actions throughout the booking flow
 * Used in components to log events without server imports
 */

import { useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { auditService } from '@/common/services/auditService'
import { AuditEventType } from '@/common/constants/auditEvents'
import { useGlobalStore } from '@/common/store/globalStore'

/**
 * Hook to initialize audit trail on app load
 * Call this once in your root layout
 * Uses NextAuth session to get user ID
 */
export function useAuditTrailInit() {
  const { data: session } = useSession()

  useEffect(() => {
    // Initialize audit service when session is available
    if (session?.user?.id) {
      console.log('[AuditTrail] Initializing with user:', session.user.id)
      auditService.initialize(session.user.id)
    } else if (session && !session.user?.id) {
      // Session exists but no user ID - use email or a fallback
      const userId = session.user?.email || session.user?.name || 'anonymous'
      console.log('[AuditTrail] Initializing with fallback user:', userId)
      auditService.initialize(userId)
    }
  }, [session])

  // Cleanup on logout
  useEffect(() => {
    return () => {
      if (!session) {
        auditService.logout().catch(console.error)
      }
    }
  }, [session])
}

/**
 * Hook to track booking flow events
 * Usage: useAuditTrail() to get track function
 */
export function useAuditTrail() {
  const trackEvent = useCallback(
    (eventType: AuditEventType, metadata?: Record<string, unknown>) => {
      auditService.trackEvent(eventType, metadata).catch(console.error)
    },
    []
  )

  const trackOperation = useCallback(
    async <T,>(
      eventType: AuditEventType,
      operation: () => Promise<T>,
      metadata?: Record<string, unknown>
    ): Promise<T> => {
      return auditService.trackOperation(eventType, operation, metadata)
    },
    []
  )

  return { trackEvent, trackOperation }
}

/**
 * Hook to track flight search
 * Usage: useAuditTrailFlightSearch() in FlightSearchForm component
 */
export function useAuditTrailFlightSearch() {
  const { trackEvent } = useAuditTrail()

  const trackSearch = useCallback(
    (searchParams: Record<string, unknown>) => {
      // Fire-and-forget: don't wait for the tracking call
      trackEvent(AuditEventType.FLIGHT_SEARCH, {
        origin: searchParams.origin,
        destination: searchParams.destination,
        tripType: searchParams.tripType,
        passengers: searchParams.passengers,
      })
    },
    [trackEvent]
  )

  return { trackSearch }
}

/**
 * Hook to track booking operations
 * Usage: useAuditTrailBooking() in booking component
 */
export function useAuditTrailBooking() {
  const { trackEvent } = useAuditTrail()
  const { bookingStep, cartItems } = useGlobalStore()

  const trackBookingStep = useCallback(
    (step: string) => {
      trackEvent(AuditEventType.BOOKING_INITIATED, {
        step,
        itemCount: cartItems.length,
      })
    },
    [trackEvent, cartItems.length]
  )

  const trackFlightSelected = useCallback(
    (flightId: string, pricingInfo?: Record<string, unknown>) => {
      trackEvent(AuditEventType.FLIGHT_SELECTED, {
        flightId,
        ...pricingInfo,
      })
    },
    [trackEvent]
  )

  const trackSeatSelected = useCallback(
    (seatNumber: string, flightId: string) => {
      trackEvent(AuditEventType.SEAT_SELECTED, {
        seatNumber,
        flightId,
      })
    },
    [trackEvent]
  )

  const trackServiceAdded = useCallback(
    (serviceId: string, serviceType: string, price?: number) => {
      trackEvent(AuditEventType.SERVICE_ADDED, {
        serviceId,
        serviceType,
        price,
      })
    },
    [trackEvent]
  )

  const trackBookingCompleted = useCallback(
    (orderId: string, totalAmount?: number) => {
      trackEvent(AuditEventType.BOOKING_COMPLETED, {
        orderId,
        totalAmount,
        itemCount: cartItems.length,
      })
    },
    [trackEvent, cartItems.length]
  )

  return {
    trackBookingStep,
    trackFlightSelected,
    trackSeatSelected,
    trackServiceAdded,
    trackBookingCompleted,
  }
}

/**
 * Hook to track payment redirect to ARDWeb
 * Note: Actual payment is handled by Amadeus ARDWeb
 * We only track the redirect/initiation from our side
 */
export function useAuditTrailPayment() {
  const { trackEvent } = useAuditTrail()

  const trackPaymentRedirect = useCallback(
    (orderId: string, amount: number, currency: string) => {
      trackEvent(AuditEventType.PAYMENT_INITIATED, {
        orderId,
        amount,
        currency,
        redirectTarget: 'ARDWeb',
      })
    },
    [trackEvent]
  )

  return {
    trackPaymentRedirect,
  }
}

/**
 * Hook to track admin panel access
 */
export function useAuditTrailAdmin() {
  const { trackEvent } = useAuditTrail()

  const trackAdminPanelAccess = useCallback(
    (panelName: string) => {
      trackEvent(AuditEventType.ADMIN_PANEL_ACCESSED, {
        panelName,
      })
    },
    [trackEvent]
  )

  const trackConfigUpdate = useCallback(
    (configType: string, changes: Record<string, unknown>) => {
      trackEvent(AuditEventType.CONFIG_UPDATED, {
        configType,
        changes: JSON.stringify(changes),
      })
    },
    [trackEvent]
  )

  return {
    trackAdminPanelAccess,
    trackConfigUpdate,
  }
}
