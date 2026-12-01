/**
 * Audit Trail API Endpoint
 * Receives audit events from client and logs to Azure App Insights
 * 
 * Endpoint: POST /api/audit/track
 * Body: { eventType, userId, sessionId, timestamp, metadata }
 * 
 * Integration with @nevioservicecenter/logger for App Insights tracking
 */

import { EVENT_INTENT } from '@/common/constants/auditEvents';
import { DependencyTelemetry } from '@nevioservicecenter/logger';
import { trackAudit, trackEvent } from '@nevioservicecenter/logger/dist/Logger/telemetry';
import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server'

// Import logger (only on server-side)
let telemetry: {
    trackDb: <T>(operationName: string, operationFn: () => Promise<T>) => Promise<T>;
    trackDependency: (telemetry: DependencyTelemetry) => void;
    trackEvent: typeof trackEvent;
    trackAudit: typeof trackAudit;
}| null = null

/**
 * Initialize App Insights telemetry on first call
 * The logger package must be imported and initialized ONCE before use
 */
async function initializeTelemetry() {
  if (telemetry) return telemetry

  try {
    // Dynamic import to avoid SSR issues
    const { initAppInsights, telemetry: tel } = await import('@nevioservicecenter/logger')
    
    // Initialize App Insights (safe to call multiple times)
    initAppInsights()
    
    telemetry = tel
    console.log('[Audit] App Insights telemetry initialized')
    return telemetry
  } catch (error) {
    console.error('[Audit] Failed to initialize App Insights:', error)
    return null
  }
}

/**
 * POST /api/audit/track
 * Track user actions to App Insights for billing
 */
export async function POST(request: NextRequest) {
  try {

    // Get auth token from request cookies
    const session = await getToken({req:request})
    const trace = request.headers.get('x-trace-id')

    
    if (!session?.microsoftJWT) {
      return NextResponse.json({ 
        errors: [{ message: 'Authentication required - Microsoft JWT not available' }] 
      }, { status: 401 })
    }

    // Get telemetry client
    const tel = await initializeTelemetry()
    if (!tel) {
      return NextResponse.json(
        { error: 'Telemetry service unavailable' },
        { status: 503 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { eventType, userName, userEmail, userId, sessionId, timestamp, metadata = {} } = body
    // Client-sent intent follows the active feature; fall back to event-name matching
    const intent = Object.values(EVENT_INTENT).includes(body.intent)
      ? (body.intent as EVENT_INTENT)
      : eventType.includes('ADMIN') ? EVENT_INTENT.ADMIN : eventType.includes('MANAGE_ORDER') ? EVENT_INTENT.MANAGE_ORDER : EVENT_INTENT.PRIME_BOOKING
    
    // Validate required fields
    if (!eventType) {
      return NextResponse.json(
        { error: 'Missing required fields: eventType' },
        { status: 400 }
      )
    }

    // Track custom event in App Insights
    // Format: customEvent with properties and measurements
    tel.trackEvent({
      name: eventType,
      properties: {
        intent: intent,
        userName: String(userName || ''),
        userEmail: String(userEmail || ''),
        userId: String(userId || ''),
        sessionId: String(sessionId),
        traceId: trace || '',
        ...metadata,
      },
      measurements: {
        timestamp: Number(timestamp),
        duration: metadata.duration ? Number(metadata.duration) : 0,
      },
    })

    // Also log for server-side visibility
    console.log(`[Audit] Event tracked: ${eventType}`, {
      userId,
      sessionId,
      metadata,
    })

    return NextResponse.json(
      { success: true, eventType, userId },
      { status: 200 }
    )
  } catch (error) {
    console.error('[Audit] Error tracking event:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/audit/session-info
 * Returns current session info for auditing
 * (Optional - useful for debugging)
 */
export async function GET(request: NextRequest) {
  try {
    // Get auth token from request cookies
    const session = await getToken({req:request})
    const trace = request.headers.get('x-trace-id')

    
    if (!session?.microsoftJWT) {
      return NextResponse.json({ 
        errors: [{ message: 'Authentication required - Microsoft JWT not available' }] 
      }, { status: 401 })
    }

    const sessionId = request.headers.get('x-session-id')
    const userId = request.headers.get('x-user-id')

    return NextResponse.json({
      sessionId: sessionId || 'unknown',
      userId: userId || 'anonymous',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to retrieve session info' },
      { status: 500 }
    )
  }
}
