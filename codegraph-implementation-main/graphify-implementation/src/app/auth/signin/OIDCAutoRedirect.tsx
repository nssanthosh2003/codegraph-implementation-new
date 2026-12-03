"use client"

import { signIn } from "next-auth/react"
import { useEffect } from "react"
import * as styles from './page.css'

interface OIDCAutoRedirectProps {
  callbackUrl: string
  error?: string | null
}

/**
 * Minimal client component that immediately triggers OIDC redirect.
 * No provider fetching needed — server already determined auth mode.
 */
export function OIDCAutoRedirect({ callbackUrl, error }: OIDCAutoRedirectProps) {
  useEffect(() => {
    if (error) {
      return
    }

    signIn("amadeus-oidc", { callbackUrl })
  }, [callbackUrl, error])

  const getErrorMessage = (errorCode: string) => {
    switch (errorCode) {
      case "Configuration":
        return "There is a problem with the server configuration."
      case "AccessDenied":
        return "Access denied. You do not have permission to sign in."
      case "Verification":
        return "The verification token has expired or has already been used."
      case "OAuthCallback":
        return "There was an issue with OIDC authentication. Please try again."
      default:
        return "An error occurred during OIDC sign in."
    }
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.errorBanner}>
            <div className={styles.errorText}>
              <strong>Error:</strong> {getErrorMessage(error)}
            </div>
          </div>
          <button
            onClick={() => signIn("amadeus-oidc", { callbackUrl })}
            className={styles.primaryButton}
          >
            Retry with Amadeus OIDC
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>Redirecting to authentication...</p>
        </div>
      </div>
    </div>
  )
}
