import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now()
    console.log('🔄 Update Seat API Route - Received request:', JSON.stringify(body, null, 2))

    const { query, variables } = body

    // Check if this is an updateSeat query
    if (query && query.includes('updateSeat')) {
      // Get auth token from request cookies
      const session = await getToken({req:request})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

      // Forward the GraphQL request to the external update seat API
      const apiBaseUrl = process.env.API_BASE_URL
      const apiEndpoint = process.env.ADD_SEAT_AND_SERVICES_API_URL
      const apiUrl = `${apiBaseUrl}${apiEndpoint}`
      
      console.log('🎯 Calling update seat API:', apiUrl)
      console.log('📝 With variables:', JSON.stringify(variables, null, 2))
      
      // Validate environment variables
      if (!apiBaseUrl) {
        console.error('❌ API_BASE_URL environment variable is not configured')
        throw new Error('API_BASE_URL environment variable is not configured')
      }
      
      // Create AbortController for timeout handling
      const controller = new AbortController()
      const timeoutId = setTimeout(() => {
        controller.abort()
      }, 30000) // 30 second timeout

      const trace = request.headers.get('x-trace-id')

      const apiResponse = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': session.microsoftJWT,
          'X-Trace-Id': trace || ''
        },
        body: JSON.stringify({
          query,
          variables
        }),
        signal: controller.signal
      })

      // Clear timeout if request completes
      clearTimeout(timeoutId)

      if (!apiResponse.ok) {
        const errorText = await apiResponse.json()
        console.error('❌ Update Seat API Error Response:', errorText)
        trackApiEvent({
          intent: EVENT_INTENT.PRIME_BOOKING,
          eventName: AuditEventType.API_SEAT_UPDATED,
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
        eventName: AuditEventType.API_SEAT_UPDATED,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: true,
        durationMs: Date.now() - startTime,
      })
      
      console.log('✅ Update Seat API Success Response:', JSON.stringify(responseData, null, 2))
      return NextResponse.json(responseData,{ headers: headerObj })
    }

    // Handle other GraphQL queries here
    return NextResponse.json({ 
      errors: [{ message: 'Query not supported' }] 
    }, { status: 400 })

  } catch (error) {
    console.error('❌ Update Seat API Route Error:', error)
    
    // Handle JSON parse error
    if (error instanceof Error && error.message === 'Unexpected end of JSON input') {
      return NextResponse.json({ 
        errors: [{ message: 'Invalid request' }] 
      }, { status: 400 })
    }
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return NextResponse.json({ 
          errors: [{ message: 'API request timed out. Please try again later.' }] 
        }, { status: 504 })
      }
      
      if (error.message.includes('ECONNREFUSED') || error.message.includes('fetch failed')) {
        return NextResponse.json({ 
          errors: [{ message: 'Unable to connect to API server. Please check your connection.' }] 
        }, { status: 503 })
      }
      
      if (error.message.includes('UND_ERR_CONNECT_TIMEOUT')) {
        return NextResponse.json({ 
          errors: [{ message: 'Connection timeout. The API server may be experiencing issues.' }] 
        }, { status: 504 })
      }
    }
    
    return NextResponse.json({ 
      errors: [{ message: 'Failed to process Update Seat request', details: error instanceof Error ? error.message : 'Unknown error' }] 
    }, { status: 500 })
  }
}