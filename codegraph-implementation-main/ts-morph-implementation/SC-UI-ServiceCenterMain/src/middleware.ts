import { getToken } from "next-auth/jwt"
import { NextRequest, NextResponse } from "next/server"
import { getCSPDirectives, buildCSPHeader } from "./common/lib/csp-config"

/**
 * Apply CSP and security headers to response
 * Separated concern: Security headers (no auth checks)
 */
const applyCspHeaders = (response: NextResponse): void => {
  const cspDirectives = getCSPDirectives()
  const cspHeader = buildCSPHeader(cspDirectives)

  response.headers.set('Content-Security-Policy', cspHeader)
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  response.headers.set('Cross-Origin-Embedder-Policy', 'unsafe-none')
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin')

  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=63072000; includeSubDomains; preload'
    )
  }
}

/**
 * Middleware: Two Separated Concerns
 * 1. CSP Headers: Applied to ALL pages (including auth pages)
 * 2. Authentication: Checked ONLY on protected routes
 */
function getSalesforceRedirect(req: NextRequest): NextResponse | null {
  const { pathname } = req.nextUrl
  const segment = pathname.split('/').filter(Boolean)[0] ?? ''

  // Try both raw and decoded segment
  const decoded = decodeURIComponent(decodeURIComponent(segment))

  if (!decoded.includes('caseId=') && !decoded.includes('recordPageType=')) return null

  const params = new URLSearchParams(decoded)
  const caseId = params.get('caseId')
  const recordPageType = params.get('recordPageType')

  if (!caseId) return null

  const redirectUrl = new URL('/en', req.url)
  redirectUrl.searchParams.set('caseId', caseId)
  if (recordPageType) redirectUrl.searchParams.set('recordPageType', recordPageType)

  return NextResponse.redirect(redirectUrl)
}

export default async function middleware(req: NextRequest) {
  const salesforceRedirect = getSalesforceRedirect(req)
  if (salesforceRedirect) return salesforceRedirect
  const response = NextResponse.next()
  const { pathname } = req.nextUrl

  // 1. Apply CSP headers to ALL pages
  applyCspHeaders(response)

  // 2. Check authentication ONLY on protected routes (not /auth/*)
  const isAuthRoute = pathname.startsWith('/auth/')
  const isProtectedRoute = !isAuthRoute
  
  if (isProtectedRoute) {
    const token = await getToken({ req })
    const isAuthenticated = token?.microsoftJWT && !token?.error

    if (!isAuthenticated) {
      const signInUrl = new URL('/auth/signin', req.url)
      signInUrl.searchParams.set('callbackUrl', req.nextUrl.pathname)
      return NextResponse.redirect(signInUrl)
    }
  }

  return response
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Apply middleware to all routes EXCEPT:
     * - api/auth (NextAuth internals - handled by NextAuth)
    * - api/health (health probe endpoints)
     * - api/crm/salesforce/ingest (Salesforce webhook endpoint)
     * - _next/* (Next.js internal routes)
     * - Any file with an extension (static assets)
     * 
     * INCLUDES: /auth/* pages (login/logout get CSP headers)
     * INCLUDES: All protected app routes (login check + CSP headers)
     */
    "/((?!api/auth|api/health(?:/|$)|api/crm/salesforce/ingest|api/crm/salesforce/token|api/crm/salesforce/auth|_next/|.*\\..*).*)",
  ],
}


