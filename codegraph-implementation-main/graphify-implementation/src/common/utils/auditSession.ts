let auditSessionId = ''

/** Source of truth is session.auditSessionId (minted at sign-in); AuditTrailProvider keeps this in sync. */
export function setAuditSessionId(id?: string | null): void {
  auditSessionId = id || ''
}

export function getAuditSessionId(): string {
  return auditSessionId
}

export function clearAuditSessionId(): void {
  auditSessionId = ''
}
