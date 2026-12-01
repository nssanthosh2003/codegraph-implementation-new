import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

async function getAuthToken() {
  try {
    // Get token credentials from environment variables
    const tokenRequestData = {
      client_id: process.env.TOKEN_CLIENT_ID || "",
      client_secret: process.env.TOKEN_CLIENT_SECRET || "",
      grant_type: process.env.TOKEN_GRANT_TYPE || "client_credentials",
      scope: process.env.TOKEN_SCOPE || ""
    }

    // Validate that all required environment variables are present
    if (!tokenRequestData.client_id || !tokenRequestData.client_secret || !tokenRequestData.scope) {
      throw new Error('Missing required token environment variables')
    }

    const apiBaseUrl = process.env.API_BASE_URL
    const tokenEndpoint = process.env.TOKEN_API_URL
    const tokenApiUrl = `${apiBaseUrl}${tokenEndpoint}`
    // const tokenApiUrl = `http://localhost:7070/token`
    if (!tokenApiUrl) {
      throw new Error('TOKEN_API_URL environment variable is not configured')
    }
    
    const tokenResponse = await fetch(tokenApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tokenRequestData),
    })
    
    if (!tokenResponse.ok) {
      throw new Error(`Failed to get auth token: ${tokenResponse.status}`)
    }
    
    // Extract the AuthToken from the Set-Cookie header
    const setCookieHeader = tokenResponse.headers.get('set-cookie')
    let authToken = ''
    
    if (setCookieHeader) {
      const authTokenMatch = setCookieHeader.match(/AuthToken=([^;]+)/)
      if (authTokenMatch) {
        authToken = authTokenMatch[1]
      }
    }

    if (!authToken) {
      throw new Error('AuthToken not found in response')
    }

    return authToken
  } catch (error) {
    console.error('Token fetch error:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now()
    const { query, variables } = body

    // Check if this is an InitateCheckout mutation
    if (query && query.includes('InitateCheckout')) {
      // Get auth token from request cookies
      const session = await getToken({req:request})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

      // Forward the GraphQL request to the external checkout initiate API
      const apiBaseUrl = process.env.API_BASE_URL
      const checkoutEndpoint = process.env.CHECKOUT_INITIATE_API_URL
      const checkoutApiUrl = `${apiBaseUrl}${checkoutEndpoint}`
      const trace = request.headers.get('x-trace-id')
      
      if (!checkoutApiUrl) {
        throw new Error('CHECKOUT_INITIATE_API_URL environment variable is not configured')
      }
      const apiResponse = await fetch(checkoutApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': session.microsoftJWT,
          'X-Trace-Id': trace || ''
        },
        body: JSON.stringify({
          query,
          variables
        })
      })

      if (!apiResponse.ok) {
        const errorText = await apiResponse.json()
        console.error('Checkout API Error Response:', errorText)
        trackApiEvent({
          intent: EVENT_INTENT.PRIME_BOOKING,
          eventName: AuditEventType.API_CHECKOUT_INITIATED,
          userName: session?.user?.name || '',
          userEmail: session?.user?.email || '',
          userId: (session as any)?.user?.id || '',
          traceId: request.headers.get('x-trace-id') || '',
          success: false,
          durationMs: Date.now() - startTime,
        })
        const headerObj: Record<string, string> = {}
        const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
        apiResponse.headers.forEach((value,key) => {
          if(headersNeeded.includes(key)){
            headerObj[key] = value
          }
        })
        return NextResponse.json( 
          errorText 
        , { status: apiResponse.status, headers: headerObj })
      }

      const responseData = await apiResponse.json()
      trackApiEvent({
        intent: EVENT_INTENT.PRIME_BOOKING,
        eventName: AuditEventType.API_CHECKOUT_INITIATED,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: true,
        durationMs: Date.now() - startTime,
      })
      
       const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      apiResponse.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headerObj[key] = value
        }
      })
      return NextResponse.json(responseData,{ headers: headerObj })
    }

    // Handle other GraphQL mutations here
    return NextResponse.json({ 
      errors: [{ message: 'Mutation not supported' }] 
    }, { status: 400 })

  } catch (error) {
    console.error('Checkout GraphQL API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Failed to process checkout request'
    return NextResponse.json({ 
      errors: [{ message: errorMessage }] 
    }, { status: 500 })
  }
}
