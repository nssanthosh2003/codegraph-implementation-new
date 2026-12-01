/**
 * Server-Side Audit Tracker
 * 
 * Fire-and-forget tracking utility for API routes.
 * Sends events to Azure App Insights via @nevioservicecenter/logger.
 * Never blocks the API response - tracking failures are silently logged.
 */

import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'
import { headers } from 'next/headers'
import { initAppInsights, telemetry } from '@nevioservicecenter/logger'

let appInsightsInitialized = false

function ensureInitialized() {
  if (!appInsightsInitialized) {
    try {
      initAppInsights()
      appInsightsInitialized = true
    } catch (error) {
      console.warn('[ServerAudit] Failed to initialize App Insights:', error)
    }
  }
}

/** Reads x-session-id from the current route-handler request; empty outside a request scope. */
function getRequestSessionId(): string {
  try {
    return headers().get('x-session-id') || ''
  } catch {
    return ''
  }
}

function getRequestTraceId(): string {
  try {
    return headers().get('x-trace-id') || ''
  } catch {
    return ''
  }
}

export interface ServerAuditEvent {
  intent?: EVENT_INTENT
  eventName: AuditEventType
  userName?: string
  userEmail?: string
  userId?: string
  traceId?: string
  success: boolean
  durationMs?: number
  sessionId?: string
  metadata?: Record<string, string | number | boolean>
  details?: string
}

/**
 * Track an API event (fire-and-forget).
 * Call this after the external API response is received.
 * 
 * @example
 * ```ts
 * const start = Date.now()
 * const response = await fetch(externalApi, ...)
 * trackApiEvent({
 *   intent: EVENT_INTENT.PRIME_BOOKING,
 *   eventName: 'API_FLIGHT_SEARCH',
 *   userId: session?.user?.name,
 *   traceId: request.headers.get('x-trace-id'),
 *   sessionId: getAuditSessionId(),
 *   success: response.ok,
 *   durationMs: Date.now() - start,
 *   metadata: { origin: 'LHR', destination: 'HEL' }
 * })
 * ```
 */
export function trackApiEvent(event: ServerAuditEvent): void {
  try {
    ensureInitialized()

    const properties: Record<string, string> = {
      userName: event.userName || 'system',
      userEmail: event.userEmail || '',
      userId: event.userId || '',
      traceId: event.traceId || getRequestTraceId(),
      sessionId: event.sessionId || getRequestSessionId(),
      success: String(event.success),
      timestamp: new Date().toISOString(),
      intent: event.intent || '',
      details: event.details || ''
    }

    // Add metadata as string properties
    if (event.metadata) {
      for (const [key, value] of Object.entries(event.metadata)) {
        properties[key] = String(value)
      }
    }

    const measurements: Record<string, number> = {}
    if (event.durationMs !== undefined) {
      measurements.durationMs = event.durationMs
    }

    telemetry.trackEvent({
      name: event.eventName,
      properties,
      measurements,
    })
  } catch (error) {
    // Never throw - audit should not break API responses
    console.warn('[ServerAudit] Tracking failed:', error)
  }
}
