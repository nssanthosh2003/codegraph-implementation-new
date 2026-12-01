import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT, SERVER_EVENTS } from '@/common/constants/auditEvents'

async function readProxyErrorBody(response: Response) {
  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  return { errors: [{ message: text || `Request failed with status ${response.status}` }] }
}



export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const startTime = Date.now();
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
      
    if (session?.error) {

      return NextResponse.json({ 
        errors: [{ message: 'Session expired. Please sign in again.' }] 
      }, { status: 401 })
    }

    if (!session?.microsoftJWT) {
      return NextResponse.json({ 
        errors: [{ message: 'Authentication required - Microsoft JWT not available' }] 
      }, { status: 401 })
    }

    const authToken = session.microsoftJWT
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

    // Get API configuration from environment variables
    const apiBaseUrl = process.env.API_BASE_URL
    const orderRetrieveEndpoint = process.env.ORDER_RETRIEVE_API_URL
    const orderRetrieveUrl = `${apiBaseUrl}${orderRetrieveEndpoint}`
    const trace = req.headers.get('x-trace-id')
    
    if (!orderRetrieveUrl || orderRetrieveUrl.includes('undefined')) {
      console.error('❌ Environment variables:', {
        API_BASE_URL: process.env.API_BASE_URL,
        ORDER_RETRIEVE_API_URL: process.env.ORDER_RETRIEVE_API_URL
      })
      throw new Error('ORDER_RETRIEVE_API_URL environment variable is not configured')
    }

    console.log('=== ORDER RETRIEVE PROXY ===') 
    console.log('Proxying GraphQL request to:', orderRetrieveUrl)

    // Forward the GraphQL request to the external API
    const response = await fetch(orderRetrieveUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authToken,
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({
        query,
        variables
      })
    })

    trackApiEvent({
      intent: EVENT_INTENT.MANAGE_ORDER,
      eventName: AuditEventType.API_MANAGE_ORDER_RETRIEVE,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: response.ok,
      durationMs: Date.now() - startTime,
    });
    
    if (!response.ok) {
      const errorText = await readProxyErrorBody(response)
      console.error('Order retrieve API error:', response.status, response.statusText)
      console.error('Error response:', errorText)
      const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date', 'ama-request-id', 'x-trace-id']
      response.headers.forEach((value, key) => {
        if (headersNeeded.includes(key)) {
          headerObj[key] = value
        }
      })
      return NextResponse.json(errorText, { status: response.status, headers: headerObj })
    }

    const data = await response.json()
    const headerObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date', 'ama-request-id', 'x-trace-id']
    response.headers.forEach((value, key) => {
      if (headersNeeded.includes(key)) {
        headerObj[key] = value
      }
    })
    return NextResponse.json(data, { headers: headerObj })
  } catch (error) {
    console.error('Order retrieve GraphQL API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : `Failed to process order retrieve request: ${error}`
    return NextResponse.json(
      { errors: [{ message: errorMessage }] },
      { status: 500 }
    )
  }
}