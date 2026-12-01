/**
 * Audit Trail Service
 * Integrates with Azure App Insights via @nevioservicecenter/logger
 * Tracks user actions for billing and usage analytics
 *
 * No database required - all data stored in App Insights
 */

import { AuditEventType, AuditEventData } from '@/common/constants/auditEvents'
import { useGlobalStore } from '@/common/store/globalStore'
import { addTraceIdToHeaders, resolveTraceIntent, setTraceIntent } from '@/common/utils/traceUtils'

/**
 * Client-side audit service (NO server imports here)
 * This runs in the browser and sends telemetry to backend APIs
 */
class AuditTrailService {
  private sessionId: string
  private userId: string | null = null
  private initialized = false

  constructor() {
    this.sessionId = this.generateSessionId()
  }

  /**
   * Initialize audit service with user info
   * Call this after authentication is complete
   */
  initialize(userId: string) {
    this.userId = userId
    this.initialized = true
    this.trackEvent(AuditEventType.USER_LOGIN, { userId })
  }

  /**
   * Track an audit event via backend API
   * The backend will send it to App Insights using the logger package
   */
  async trackEvent(eventType: AuditEventType, metadata?: Record<string, unknown>) {
    if (!this.initialized) {
      console.warn('[AuditTrail] Service not initialized. Call initialize() first.')
      return
    }

    const eventData: AuditEventData = {
      eventType,
      userId: this.userId || 'anonymous',
      sessionId: this.sessionId,
      timestamp: Date.now(),
      metadata,
    }

    try {
      const intent = resolveTraceIntent(window.location.pathname, useGlobalStore.getState().currentFeature)
      setTraceIntent(intent)
      await fetch('/api/audit/track', {
        method: 'POST',
        headers: addTraceIdToHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ ...eventData, intent }),
      })
    } catch (error) {
      console.error('[AuditTrail] Failed to track event:', error)
      // Don't throw - audit tracking should not break user experience
    }
  }

  /**
   * Track operation with duration (for performance metrics)
   */
  async trackOperation<T>(
    eventType: AuditEventType,
    operation: () => Promise<T>,
    metadata?: Record<string, unknown>
  ): Promise<T> {
    const startTime = performance.now()
    let success = false
    let errorCode: string | undefined

    try {
      const result = await operation()
      success = true
      return result
    } catch (error) {
      errorCode = error instanceof Error ? error.message : 'UNKNOWN_ERROR'
      throw error
    } finally {
      const duration = performance.now() - startTime
      await this.trackEvent(eventType, {
        ...metadata,
        duration: Math.round(duration),
        success,
        errorCode,
      })
    }
  }

  /**
   * Track user logout
   */
  async logout() {
    await this.trackEvent(AuditEventType.USER_LOGOUT, { userId: this.userId })
    this.userId = null
    this.sessionId = this.generateSessionId()
  }

  /**
   * Track session timeout
   */
  async sessionTimeout() {
    await this.trackEvent(AuditEventType.USER_SESSION_TIMEOUT, { userId: this.userId })
    this.logout()
  }

  /**
   * Get current session ID (useful for correlating with logs)
   */
  getSessionId(): string {
    return this.sessionId
  }

  /**
   * Get current user ID
   */
  getUserId(): string | null {
    return this.userId
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}

// Export singleton instance
export const auditService = new AuditTrailService()

// Also export for testing
export { AuditTrailService }
