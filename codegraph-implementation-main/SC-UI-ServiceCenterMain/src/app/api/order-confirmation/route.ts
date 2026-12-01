import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const startTime = Date.now()
    
    const { query, variables } = body
 
    // Validate GraphQL request structure
    if (!query) {
      return NextResponse.json(
        { errors: [{ message: 'Missing GraphQL query' }] },
        { status: 400 }
      )
    }
 
    // Get authentication token from request cookies
    const session = await getToken({req})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }
 
    // Get API configuration from environment variables
    const apiBaseUrl = process.env.API_BASE_URL
    const checkoutConfirmEndpoint = process.env.CHECKOUT_CONFIRM_API_URL
    const checkoutConfirmUrl = `${apiBaseUrl}${checkoutConfirmEndpoint}`
    const trace = req.headers.get('x-trace-id')
    
    if (!checkoutConfirmUrl || checkoutConfirmUrl.includes('undefined')) {
      console.error('❌ Environment variables:', {
        API_BASE_URL: process.env.API_BASE_URL,
        CHECKOUT_CONFIRM_API_URL: process.env.CHECKOUT_CONFIRM_API_URL
      })
      throw new Error('CHECKOUT_CONFIRM_API_URL environment variable is not configured')
    }
 
    // Forward the GraphQL request to the external API
    const response = await fetch(checkoutConfirmUrl, {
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

    trackApiEvent({
      intent: EVENT_INTENT.PRIME_BOOKING,
      eventName: AuditEventType.API_ORDER_CONFIRMED,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: response.ok,
      durationMs: Date.now() - startTime,
    })
 
    if (!response.ok) {
      const errorText = await response.json()
      console.error('Order confirmation API error:', response.status, response.statusText)
      console.error('Error response:', errorText)
      const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      response.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headerObj[key] = value
        }
      })
      return NextResponse.json( 
          errorText 
        , { status: response.status, headers: headerObj })
    }
 
    const data = await response.json()
     const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      response.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headerObj[key] = value
        }
      })
    return NextResponse.json(data,{headers:headerObj})
  } catch (error) {
    console.error('Order confirmation GraphQL API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : `Failed to process order confirmation request: ${error}`
    return NextResponse.json(
      { errors: [{ message: errorMessage }] },
      { status: 500 }
    )
  }
}