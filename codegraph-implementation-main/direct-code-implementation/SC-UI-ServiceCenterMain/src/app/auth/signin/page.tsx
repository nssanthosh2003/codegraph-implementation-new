import { getAuthMode } from "@/common/types/auth"
import { OIDCAutoRedirect } from "./OIDCAutoRedirect"
import { SignInForm } from "./SignInForm"

interface SignInPageProps {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>
}

const ROLE_OPTIONS: string[] = JSON.parse(process.env.NEXT_PUBLIC_ROLE_OPTIONS || '[]')

/**
 * Sign-In Page (Server Component)
 * 
 * Decides at the server level whether to:
 * - Immediately redirect to OIDC (no page load needed)
 * - Show the simple-auth form
 * - Show error + retry option
 */
export default async function SignIn({ searchParams }: SignInPageProps) {
  const params = await searchParams
  const error = params.error ?? null
  const callbackUrl = params.callbackUrl ?? "/"
  const authMode = getAuthMode()

  // OIDC mode: always stay in OIDC flow.
  // - no error: auto redirect
  // - error: show retry button for OIDC only
  if (authMode === 'oidc') {
    return <OIDCAutoRedirect callbackUrl={callbackUrl} error={error} />
  }

  // Simple mode only
  return <SignInForm callbackUrl={callbackUrl} error={error} />
}