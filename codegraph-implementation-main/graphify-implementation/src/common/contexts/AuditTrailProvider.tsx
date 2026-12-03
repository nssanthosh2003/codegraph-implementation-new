'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { getAuditSessionId, setAuditSessionId, clearAuditSessionId } from '@/common/utils/auditSession'
import { useGlobalStore } from '@/common/store/globalStore'
import { addTraceIdToHeaders, clearTraceState, resolveTraceIntent, setTraceIntent } from '@/common/utils/traceUtils'

/**
 * AuditTrailProvider - Hybrid Observer-Based Tracking
 * 
 * Single 'use client' component that handles ALL client-side tracking:
 * 1. Section Visibility: MutationObserver + IntersectionObserver for data-track-view
 * 2. Click Tracking: Event delegation for data-track-click
 * 3. Session Init: Tracks USER_LOGIN on session establishment
 * 
 * Usage in components (no imports needed):
 *   <div data-track-view="flight_search">...</div>
 *   <button data-track-click="confirm_booking" data-track-order="ABC123">...</button>
 */
export function AuditTrailProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const currentFeature = useGlobalStore((state) => state.currentFeature)
  const sessionTracked = useRef(false)
  const trackedViews = useRef<Set<string>>(new Set())
  const observerRef = useRef<IntersectionObserver | null>(null)
  const mutationObserverRef = useRef<MutationObserver | null>(null)

  // Set during render so child effects and requests see it before any effect runs
  if (session?.auditSessionId) setAuditSessionId(session.auditSessionId)

  // Send event to audit API (fire-and-forget)
  const sendEvent = useCallback((eventName: string, metadata?: Record<string, string>) => {
    const userName = session?.user?.name || 'anonymous'
    const userEmail = session?.user?.email || ''
    const userId = (session as any)?.user?.id || ''
    const intent = resolveTraceIntent(window.location.pathname, useGlobalStore.getState().currentFeature)
    setTraceIntent(intent)
    fetch('/api/audit/track', {
      method: 'POST',
      headers: addTraceIdToHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        eventType: eventName,
        intent,
        userName,
        userEmail,
        userId,
        sessionId: getAuditSessionId(),
        timestamp: Date.now(),
        metadata,
      }),
    }).catch(() => {
      // Silent fail - audit should never break UX
    })
  }, [session?.user?.name, session?.user?.email, session])

  // Rotate the trace ID whenever the intent changes (admin route or create/manage feature)
  useEffect(() => {
    if (status === 'authenticated') {
      setTraceIntent(resolveTraceIntent(pathname || '', currentFeature))
    }
  }, [pathname, currentFeature, status])

  // Reset login tracking so the next sign-in emits USER_LOGIN again
  useEffect(() => {
    if (status === 'unauthenticated') {
      clearAuditSessionId()
      clearTraceState()
      sessionTracked.current = false
    }
  }, [status])

  // Track session login
  useEffect(() => {
    if (session?.user && !sessionTracked.current) {
      sessionTracked.current = true
      sendEvent('USER_LOGIN', {
        userId: session.user.id || session.user.email || 'anonymous',
      })
    }
  }, [session, sendEvent])

  // Click delegation - listens for data-track-click anywhere in DOM
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('[data-track-click]')
      if (!target) return

      const eventName = target.getAttribute('data-track-click') || 'CLICK'
      const metadata: Record<string, string> = {}

      // Collect all data-track-* attributes as metadata
      Array.from(target.attributes).forEach((attr) => {
        if (attr.name.startsWith('data-track-') && attr.name !== 'data-track-click') {
          const key = attr.name.replace('data-track-', '')
          metadata[key] = attr.value
        }
      })

      sendEvent(`UI_CLICK_${eventName.toUpperCase()}`, metadata)
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [sendEvent])

  // Section visibility tracking - IntersectionObserver
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const viewName = entry.target.getAttribute('data-track-view')
            if (viewName && !trackedViews.current.has(viewName)) {
              trackedViews.current.add(viewName)
              sendEvent(`UI_VIEW_${viewName.toUpperCase()}`)
            }
          } else {
            // When element leaves viewport/becomes hidden, allow re-tracking
            const viewName = entry.target.getAttribute('data-track-view')
            if (viewName) {
              trackedViews.current.delete(viewName)
            }
          }
        })
      },
      { threshold: 0.3 } // Fires when 30% visible
    )

    // Observe existing elements
    document.querySelectorAll('[data-track-view]').forEach((el) => {
      observerRef.current?.observe(el)
    })

    // MutationObserver to watch for new data-track-view elements added to DOM
    mutationObserverRef.current = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            // Check the node itself
            if (node.hasAttribute('data-track-view')) {
              observerRef.current?.observe(node)
            }
            // Check descendants
            node.querySelectorAll('[data-track-view]').forEach((el) => {
              observerRef.current?.observe(el)
            })
          }
        })
      })
    })

    mutationObserverRef.current.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      observerRef.current?.disconnect()
      mutationObserverRef.current?.disconnect()
    }
  }, [sendEvent])

  // Reset tracked views when user starts a new booking flow
  useEffect(() => {
    const handleReset = () => {
      trackedViews.current.clear()
    }
    window.addEventListener('audit-reset-views', handleReset)
    return () => window.removeEventListener('audit-reset-views', handleReset)
  }, [])

  return <>{children}</>
}
