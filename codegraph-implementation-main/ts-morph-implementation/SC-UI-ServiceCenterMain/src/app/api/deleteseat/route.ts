import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now()
    const { query, variables } = body

    // Check if this is a deleteSeatMap or updateSeat mutation
    if (query && (query.includes('deleteSeatMap') || query.includes('updateSeat'))) {
      // Get auth token from request cookies
      const session = await getToken({req:request})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

      // Forward the GraphQL request to the external seat services API
      const apiBaseUrl = process.env.API_BASE_URL
      const seatServicesEndpoint = process.env.ADD_SEAT_AND_SERVICES_API_URL
      const seatServicesApiUrl = `${apiBaseUrl}${seatServicesEndpoint}`
      const trace = request.headers.get('x-trace-id')
      
      if (!apiBaseUrl) {
        throw new Error('API_BASE_URL environment variable is not configured')
      }
      
      const apiResponse = await fetch(seatServicesApiUrl, {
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
        console.error('Seat services API Error Response:', errorText)
        trackApiEvent({
          intent: EVENT_INTENT.PRIME_BOOKING,
          eventName: AuditEventType.API_SEAT_DELETED,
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
      eventName: AuditEventType.API_SEAT_DELETED,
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
      return NextResponse.json(responseData,{ headers: headerObj })    }

    // Handle other GraphQL queries here
    return NextResponse.json({ 
      errors: [{ message: 'Query not supported' }] 
    }, { status: 400 })

  } catch (error) {
    console.error('Seat services GraphQL API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Failed to process seat services request'
    return NextResponse.json({ 
      errors: [{ message: errorMessage }] 
    }, { status: 500 })
  }
}