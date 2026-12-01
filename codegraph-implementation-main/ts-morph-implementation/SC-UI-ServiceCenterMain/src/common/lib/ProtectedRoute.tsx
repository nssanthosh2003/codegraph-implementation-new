'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { LoadingSpinner } from '@/common/components/ui/loading-spinner'

/**
 * Page-level guard.
 * Session refresh is handled globally by SessionRefreshGate in layout.
 */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const wasAuthenticated = useRef(false)

  // NextAuth temporarily reports `loading` while update({ requestScope })
  // refreshes the session. Keep the current page mounted during that
  // background refresh so forms and Manage Order search state are preserved.
  if (status === 'authenticated') {
    wasAuthenticated.current = true
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  const isBackgroundRefresh = status === 'loading' && wasAuthenticated.current

  if ((!isBackgroundRefresh && status !== 'authenticated') || (session as any)?.error) {
    return <LoadingSpinner size="md" text="Verifying session..." />
  }

  return <>{children}</>
}