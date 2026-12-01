import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now()
    const { query, variables } = body

    // Check if this is a getOffers query
    if (query && query.includes('getOffers')) {
      // Get auth token from reques
      const session = await getToken({req:request})
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

      // Forward the GraphQL request to the external flight search API
      const apiBaseUrl = process.env.API_BASE_URL
      const flightEndpoint = process.env.FLIGHT_API_URL
      const flightApiUrl = `${apiBaseUrl}${flightEndpoint}`
      // const flightApiUrl = `http://localhost:7073/shop/flights`

      const trace = request.headers.get('x-trace-id')
      
      if (!flightApiUrl) {
        throw new Error('FLIGHT_API_URL environment variable is not configured')
      }
      const apiResponse = await fetch(flightApiUrl, {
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
        const errorText = await apiResponse.text()
        console.error('=== EXTERNAL API ERROR ===')
        console.error('Status:', apiResponse.status)
        console.error('Status Text:', apiResponse.statusText)
        console.error('Response:', errorText)
        console.error('API URL:', flightApiUrl)
        console.error('========================')
        trackApiEvent({
          intent: EVENT_INTENT.PRIME_BOOKING,
          eventName: AuditEventType.API_GRAPHQL_QUERY,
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
    const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      apiResponse.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headerObj[key] = value
        }
      })
      trackApiEvent({
        intent: EVENT_INTENT.PRIME_BOOKING,
        eventName: AuditEventType.API_GRAPHQL_QUERY,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: true,
        durationMs: Date.now() - startTime,
      })
      return NextResponse.json(responseData,{ headers: headerObj })
        }

    // Handle other GraphQL queries here
    return NextResponse.json({ 
      errors: [{ message: 'Query not supported' }] 
    }, { status: 400 })

  } catch (error) {
    console.error('=== GRAPHQL ROUTE ERROR ===')
    console.error('Error type:', typeof error)
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error')
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    console.error('========================')
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ 
      errors: [{ message: `Failed to fetch flight data: ${errorMessage}` }] 
    }, { status: 500 })
  }
}
