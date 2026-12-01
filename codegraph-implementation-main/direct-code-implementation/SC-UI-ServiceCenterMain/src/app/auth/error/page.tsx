"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Suspense } from "react"
import * as styles from './page.css'

/**
 * Authentication Error Page Content
 * Displays authentication errors with helpful messages
 */
function AuthErrorContent() {
  const searchParams = useSearchParams()
  const error = searchParams.get("error")

  const getErrorDetails = (error: string | null) => {
    switch (error) {
      case "Configuration":
        return {
          title: "Server Configuration Error",
          description: "There is a problem with the authentication server configuration. Please contact your administrator.",
          action: "Contact Support"
        }
      case "AccessDenied":
        return {
          title: "Access Denied",
          description: "You do not have permission to access this application. Please contact your administrator if you believe this is an error.",
          action: "Contact Support"
        }
      case "Verification":
        return {
          title: "Token Verification Failed",
          description: "The verification token has expired or has already been used. Please try signing in again.",
          action: "Try Again"
        }
      case "Default":
      case "Signin":
      case "OAuthSignin":
      case "OAuthCallback":
      case "OAuthCreateAccount":
      case "EmailCreateAccount":
      case "Callback":
      case "OAuthAccountNotLinked":
      case "EmailSignin":
      case "CredentialsSignin":
        return {
          title: "Authentication Error",
          description: "An error occurred during the authentication process. Please try signing in again.",
          action: "Try Again"
        }
      case "SessionRequired":
        return {
          title: "Session Required", 
          description: "You must be signed in to access this page.",
          action: "Sign In"
        }
      default:
        return {
          title: "Unknown Error",
          description: "An unexpected error occurred. Please try again or contact support if the problem persists.",
          action: "Try Again"
        }
    }
  }

  const errorDetails = getErrorDetails(error)

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.iconContainer}>
            {/* Error Icon */}
            <svg className={styles.iconContainer} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className={styles.title}>
            {errorDetails.title}
          </h2>
          <p className={styles.subtitle}>
            Amadeus Nevio Service Center
          </p>
        </div>

        <div className={styles.errorDescription}>
          <div className={styles.errorText}>
            {errorDetails.description}
          </div>
        </div>

        {error && (
          <div className={styles.errorCode}>
            <p className={styles.errorCodeText}>
              <strong>Error Code:</strong> {error}
            </p>
          </div>
        )}

        <div className={styles.buttonGroup}>
          <Link
            href="/auth/signin"
            className={styles.primaryButton}
          >
            {errorDetails.action}
          </Link>
          
          <Link
            href="/"
            className={styles.secondaryButton}
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

/**
 * Authentication Error Page
 * Displays authentication errors with helpful messages wrapped in Suspense
 */
export default function AuthError() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthErrorContent />
    </Suspense>
  )
}
            