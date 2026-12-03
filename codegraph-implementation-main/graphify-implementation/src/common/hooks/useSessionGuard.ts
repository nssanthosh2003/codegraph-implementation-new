import { useSession } from 'next-auth/react'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Hook to guard routes that require authentication
 * Redirects to sign-in if user is not authenticated when using NextAuth OIDC
 */
export function useSessionGuard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    // Only redirect if we're sure the user is not authenticated
    // (not loading and no session)
    if (status === 'unauthenticated') {
      // Redirect to NextAuth sign-in page
      router.push('/auth/signin')
    }
  }, [status, router, session])

  return {
    session,
    status,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    isUnauthenticated: status === 'unauthenticated'
  }
}

/**
 * Hook variant that only checks session without redirecting
 * Useful for components that need session info but shouldn't force login
 */
export function useSessionCheck() {
  const { data: session, status } = useSession()

  return {
    session,
    status,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    isUnauthenticated: status === 'unauthenticated',
    user: session?.user,
    accessToken: session?.accessToken
  }
}