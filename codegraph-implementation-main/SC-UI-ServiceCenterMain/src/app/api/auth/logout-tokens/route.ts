import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { getEndSessionEndpoint } from "@/common/lib/auth"

/**
 * Returns the tokens and CLP logout URL needed for federated logout.
 * Fetches end_session_endpoint from OIDC well-known configuration.
 * Called by the client-side signout page before submitting the form to CLP.
 *
 * Security:
 * - POST-only to prevent caching and CSRF via <img>/<script> tags
 * - Validates Origin header to ensure same-origin requests only
 * - Requires valid NextAuth session
 * - Response includes no-store headers to prevent caching
 */
export async function POST(request: NextRequest) {
  try {
    // Validate same-origin request
    const origin = request.headers.get("origin")
    const trace = request.headers.get('x-trace-id')
    const expectedOrigin = new URL(process.env.NEXTAUTH_URL || request.nextUrl.origin).origin

    if (origin && origin !== expectedOrigin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const token = await getToken({ req: request })

    if (!token?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'No session' }] 
        }, { status: 401 })
      }
    if (!token) {
      return NextResponse.json({ error: "No session" }, { status: 401 })
    }
    
    const accessToken = token.accessToken as string | undefined
    const idToken = token.idToken as string | undefined
    const wellKnownUrl = (token.wellKnownUrl as string) || ""
    const authMode = token.authMode as string | undefined

    // Revoke Microsoft JWT via BFF logout endpoint
    const microsoftJWT = token.microsoftJWT as string | undefined
    if (microsoftJWT) {
      try {
        const logoutEndpoint = `${process.env.API_BASE_URL}${process.env.TOKEN_LOGOUT_API_URL || "/logout"}`
        console.log("🔑 Revoking Microsoft JWT via BFF:", logoutEndpoint)

        const bffLogoutResponse = await fetch(logoutEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${microsoftJWT}`,
            'X-Trace-Id': trace || ''
          },
          body:JSON.stringify({
            "token": microsoftJWT
          })
        })

        if (!bffLogoutResponse.ok) {
          console.error("⚠️ BFF logout failed:", bffLogoutResponse.status)
        } else {
          console.log("✅ Microsoft JWT revoked successfully")
        }
      } catch (err) {
        console.error("⚠️ BFF logout error (non-blocking):", err)
      }
    }

    if (authMode === "simple" || !wellKnownUrl || !accessToken || !idToken) {
      return NextResponse.json({ authMode: "simple" })
    }

    

    // Fetch end_session_endpoint from OIDC well-known configuration
    const logoutUrl = await getEndSessionEndpoint(wellKnownUrl)

    if (!logoutUrl) {
      return NextResponse.json({ error: "end_session_endpoint not found" }, { status: 500 })
    }

    const postLogoutRedirectUri =
      `${(process.env.NEXTAUTH_URL || request.nextUrl.origin).replace(/\/$/, "")}/auth/signin`

    const response = NextResponse.json({
      authMode: "oidc",
      logoutUrl,
      accessToken,
      idToken,
      postLogoutRedirectUri,
    })

    // Prevent caching of sensitive token data
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate")
    response.headers.set("Pragma", "no-cache")

    return response
  } catch (error) {
    console.error("❌ Error fetching logout tokens:", error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Failed to get tokens'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
