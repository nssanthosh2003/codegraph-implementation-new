'use client'

import { useEffect, useRef, useState } from 'react'
import { signOut } from 'next-auth/react'
import { clearSalesforceSession } from '@/common/components/CustomerInfo/useSalesforceCustomer'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { clearAuditSessionId } from '@/common/utils/auditSession'

interface LogoutTokens {
  authMode: string
  logoutUrl?: string
  accessToken?: string
  idToken?: string
  postLogoutRedirectUri?: string
}

/**
 * Client-side sign-out page.
 *
 * Flow:
 * 1. Fetches tokens from /api/auth/logout-tokens
 * 2. Calls NextAuth signOut() to clear local session (without redirect)
 * 3. Auto-submits form to CLP logout endpoint from the browser
 *    → CLP clears its SSO cookies and redirects to post_logout_redirect_uri
 *
 * For simple auth mode (no OIDC), just calls signOut() with redirect.
 */
export default function SignOutPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const [tokens, setTokens] = useState<LogoutTokens | null>(null)
  const [error, setError] = useState<string | null>(null)
  const hasStarted = useRef(false)

  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true

    async function performLogout() {
      // Clear Salesforce customer data from both store and sessionStorage
      useGlobalStore.getState().clearSalesforceData()
      clearSalesforceSession()
      clearAuditSessionId();
      try {
        // Step 1: Fetch tokens needed for CLP logout
        const response = await fetch('/api/auth/logout-tokens', { method: 'POST' })

        if (!response.ok) {
          // No session or error — just redirect to sign-in
          await signOut({ callbackUrl: '/auth/signin' })
          return
        }

        const data: LogoutTokens = await response.json()

        // Step 2: For simple auth, just clear local session and redirect
        if (data.authMode === 'simple' || !data.logoutUrl) {
          await signOut({ callbackUrl: '/auth/signin' })
          return
        }

        // Step 3: Clear local NextAuth session (no redirect, we handle it)
        await signOut({ redirect: false })

        // Step 4: Set tokens to render the form, then auto-submit to CLP
        setTokens(data)
      } catch (err) {
        console.error('Sign-out error:', err)
        setError('An error occurred during sign-out. Redirecting...')
        // Fallback: just clear local session
        await signOut({ callbackUrl: '/auth/signin' })
      }
    }

    performLogout()
  }, [])

  // Once tokens are set, auto-submit the form to CLP
  useEffect(() => {
    if (tokens?.logoutUrl && formRef.current) {
      formRef.current.submit()
    }
  }, [tokens])

  if (error) {
    return <p>{error}</p>
  }

  if (tokens?.logoutUrl) {
    return (
      <form
        ref={formRef}
        method="POST"
        action={tokens.logoutUrl}
      >
        <input type="hidden" name="bearer" value={tokens.accessToken} />
        <input type="hidden" name="id_token_hint" value={tokens.idToken} />
        <input type="hidden" name="post_logout_redirect_uri" value={tokens.postLogoutRedirectUri} />
        <input type="hidden" name="logout_scope" value="bearer refresh_token" />
        <noscript>
          <button type="submit">Click here to complete sign-out</button>
        </noscript>
      </form>
    )
  }

  return <p>Signing out, please wait...</p>
}
