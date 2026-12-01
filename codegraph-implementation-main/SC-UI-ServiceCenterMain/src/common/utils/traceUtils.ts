// src/utils/traceUtils.ts
// Utility for generating and managing trace IDs for Application Insights

import { EVENT_INTENT } from '@/common/constants/auditEvents';
import { getAuditSessionId } from './auditSession';

const TRACE_ID_KEY = 'app-trace-id';
const TRACE_INTENT_KEY = 'app-trace-intent';

function generateUUID(): string {
  // Simple UUID v4 generator
  // (Not cryptographically secure, but sufficient for tracing)
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0,
      v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateTraceId(): string {
  // Check if we're in browser environment
  if (typeof window === 'undefined') {
    // Server-side: generate new trace ID for each request
    return generateUUID();
  }

  // Client-side: reuse existing trace ID for the session
  let traceId = sessionStorage.getItem(TRACE_ID_KEY);
  
  if (!traceId) {
    traceId = generateUUID();
    sessionStorage.setItem(TRACE_ID_KEY, traceId);
  }  
  
  return traceId;
}

export function resetTraceId(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(TRACE_ID_KEY);
  }
}

export function clearTraceState(): void {
  resetTraceId();
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(TRACE_INTENT_KEY);
  }
}

export function getTraceIntent(): EVENT_INTENT | undefined {
  if (typeof window === 'undefined') return undefined;
  return (sessionStorage.getItem(TRACE_INTENT_KEY) as EVENT_INTENT | null) ?? undefined;
}

// The app is a single route; intent comes from the admin path or the active feature.
export function resolveTraceIntent(pathname: string, currentFeature: string): EVENT_INTENT {
  if (/(^|\/)admin-panel(\/|$)/.test(pathname)) return EVENT_INTENT.ADMIN;
  return currentFeature === 'manageOrder' ? EVENT_INTENT.MANAGE_ORDER : EVENT_INTENT.PRIME_BOOKING;
}

/** Rotates the trace ID when the intent differs from the previous one. Returns true if rotated. */
export function setTraceIntent(intent: EVENT_INTENT): boolean {
  if (typeof window === 'undefined') return false;

  const previous = sessionStorage.getItem(TRACE_INTENT_KEY);
  sessionStorage.setItem(TRACE_INTENT_KEY, intent);

  if (previous && previous !== intent) {
    resetTraceId();
    return true;
  }
  return false;
}

// Helper function to add trace ID to request headers
export function addTraceIdToHeaders(headers: Record<string, string> = {}): Record<string, string> {
  return {
    ...headers,
    'x-trace-id': getOrCreateTraceId(),
    'x-session-id': getAuditSessionId(),
  };
}

// Legacy function for backward compatibility
export function generateTraceId(): string {
  return getOrCreateTraceId();
}
