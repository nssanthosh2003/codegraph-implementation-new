'use client'

import { LoadingSpinner } from '@/common/components/ui/loading-spinner'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useEffect, useRef, useState } from 'react'

interface SessionRefreshGateProps {
  children: React.ReactNode
}

/**
 * Global auth gate mounted at layout level.
 *
 * Ensures session refresh happens before downstream providers/components render,
 * so API calls do not run with stale tokens after idle.
 */
export default function SessionRefreshGate({ children }: SessionRefreshGateProps) {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [isReady, setIsReady] = useState(false)
  const refreshAttempted = useRef(false)

  useEffect(() => {
    if (status === 'loading') {
      return
    }

    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if ((session as any)?.error) {
      router.push('/auth/signin')
      return
    }

    if (!refreshAttempted.current) {
      refreshAttempted.current = true
      update()
        .finally(() => {
          setIsReady(true)
        })
      return
    }

    setIsReady(true)
  }, [status, session, router, update])

  if (!isReady) {
    return <LoadingSpinner size="md" text="Verifying session..." />
  }

  return <>{children}</>
}