"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"
import * as styles from './page.css'
import { getPermissionOptions, PermissionOption } from './permissionOptions'

interface Provider {
  id: string
  name: string
  type: string
  signinUrl: string
  callbackUrl: string
}

const PERMISSION_OPTIONS = getPermissionOptions(
  process.env.NEXT_PUBLIC_PERMISSION_OPTIONS,
)

interface SignInFormProps {
  callbackUrl: string
  error: string | null
}

/**
 * Sign-In Form for simple-auth mode or when an error occurred.
 */
export function SignInForm({ callbackUrl, error }: SignInFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [office, setOffice] = useState('')
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [emailError, setEmailError] = useState('')

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      setEmailError('')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    setEmailError(emailRegex.test(value) ? '' : 'Please enter a valid email address')
  }

  // const isFormValid = name.trim() && email.trim() && office.trim() && selectedPermissions.length > 0 && !emailError
  const isFormValid = name.trim() && email.trim() && office.trim() && !emailError

  const togglePermission = (permission: PermissionOption) => {
    const childValues = permission.children.map((child) => child.value)
    setSelectedPermissions((current) => current.includes(permission.value)
      ? current.filter((value) => value !== permission.value && !childValues.includes(value))
      : [...current, permission.value])
  }

  const toggleChildPermission = (parent: PermissionOption, child: string) => {
    setSelectedPermissions((current) => {
      if (current.includes(child)) {
        return current.filter((value) => value !== child)
      }

      return current.includes(parent.value)
        ? [...current, child]
        : [...current, parent.value, child]
    })
  }

  const handleSimpleAuthSignIn = () => {
    signIn('simple-auth', {
      callbackUrl,
      name: name.trim(),
      email: email.trim(),
      office: office.trim(),
      role: selectedPermissions.join(','),
      // role: "NSCUI_PRIME_BOOKING@NSCUI,NSCUI_SERVICING@NSCUI,NSCUI_OFFER_INFLUENCING@NSCUI_PRME,NSCUI_OFFER_MIMICING@NSCUI_PRME,NSCUI_FORCE_BOOKING@NSCUI_PRME,NSCUI_PERFORM_REFUND@NSCUI_SRVC,NSCUI_EXTERNAL_LINK@NSCUI,NSCUI_NEVIO_COCKPIT@NSCUI_EXTR,NSCUI_NEVIO_TCS_ADMIN_UI",
      permissions: JSON.stringify(selectedPermissions),
    })
  }

  const getErrorMessage = (errorCode: string) => {
    switch (errorCode) {
      case "Configuration":
        return "There is a problem with the server configuration."
      case "AccessDenied":
        return "Access denied. You do not have permission to sign in."
      case "Verification":
        return "The verification token has expired or has already been used."
      case "OAuthCallback":
        return "There was an issue with the authentication process. Please try signing in again."
      default:
        return "An error occurred during sign in."
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            Sign in to Amadeus Nevio
          </h2>
          <p className={styles.subtitle}>
            Service Center Authentication
          </p>
        </div>

        {error && (
          <div className={styles.errorBanner}>
            <div className={styles.errorText}>
              <strong>Error:</strong> {getErrorMessage(error)}
            </div>
          </div>
        )}

        <div className={styles.providerSection}>
          <div className={styles.formSection}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="simple-auth-name">
                Name <span className={styles.requiredMarker}>*</span>
              </label>
              <input
                id="simple-auth-name"
                type="text"
                className={styles.inputField}
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-label="Name"
                required
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="simple-auth-email">
                Email <span className={styles.requiredMarker}>*</span>
              </label>
              <input
                id="simple-auth-email"
                type="email"
                className={styles.inputField}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  validateEmail(e.target.value)
                }}
                onBlur={(e) => validateEmail(e.target.value)}
                aria-label="Email"
                aria-invalid={!!emailError}
                required
              />
              {emailError && (
                <span className={styles.errorText} role="alert">{emailError}</span>
              )}
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="simple-auth-office">
                Office <span className={styles.requiredMarker}>*</span>
              </label>
              <input
                id="simple-auth-office"
                type="text"
                className={styles.inputField}
                placeholder="Enter your office ID"
                value={office}
                onChange={(e) => setOffice(e.target.value)}
                aria-label="Office"
                required
              />
            </div>
                        
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>
                Permissions <span className={styles.requiredMarker}>*</span>
              </span>
              <div className={styles.permissionList} role="group" aria-label="Permissions">
                {PERMISSION_OPTIONS.map((permission: PermissionOption) => (
                  <div className={styles.permissionGroup} key={permission.value}>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(permission.value)}
                        onChange={() => togglePermission(permission)}
                      />
                      {permission.label}
                    </label>
                    {permission.children.map((child) => (
                      <label className={styles.childCheckboxLabel} key={child.value}>
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(child.value)}
                          onChange={() => toggleChildPermission(permission, child.value)}
                        />
                        {child.label}
                      </label>
                    ))}
                  </div>
                ))}
                {PERMISSION_OPTIONS.length === 0 && (
                  <span className={styles.errorText} role="alert">
                    No permissions are configured for simple authentication.
                  </span>
                )}
              </div>
            </div> 
           
            <button
              onClick={handleSimpleAuthSignIn}
              className={styles.primaryButton}
              disabled={!isFormValid}
            >
              Sign in with Simple Auth
            </button>
          </div>

          {error && (
            <button
              onClick={() => signIn("amadeus-oidc", { callbackUrl })}
              className={styles.primaryButton}
            >
              Retry with Amadeus OIDC
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
