import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now()
    const { query, variables } = body

    // Check if this is an addSeatServices or deleteSeatServices query
    if (query && (query.includes('addSeatServices') || query.includes('deleteSeatServices'))) {
      // Get auth token from request cookies
      const session = await getToken({req:request})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

      // Forward the GraphQL request to the external add seats and services API
      const apiBaseUrl = process.env.API_BASE_URL
      const apiEndpoint = process.env.ADD_SEAT_AND_SERVICES_API_URL
      const apiUrl = `${apiBaseUrl}${apiEndpoint}`
      const trace = request.headers.get('x-trace-id')
      
      // 🔍 === API ROUTING DEBUG LOG ===
      console.log('🔍 === ADD SEAT AND SERVICES API ROUTE DEBUG ===')
      console.log('🌐 API_BASE_URL:', apiBaseUrl)
      console.log('🔗 ADD_SEAT_AND_SERVICES_API_URL:', apiEndpoint)
      console.log('🎯 Final API URL:', apiUrl)
      console.log('📋 Request body keys:', Object.keys(body))
      console.log('📊 GraphQL query:', query?.substring(0, 100) + '...')
      console.log('🔍 === END API ROUTE DEBUG ===')
      
      // Validate environment variables
      if (!apiBaseUrl) {
        console.error('❌ API_BASE_URL environment variable is not configured')
        throw new Error('API_BASE_URL environment variable is not configured')
      }
      
      if (!apiEndpoint) {
        console.error('❌ ADD_SEAT_AND_SERVICES_API_URL environment variable is not configured')
        throw new Error('ADD_SEAT_AND_SERVICES_API_URL environment variable is not configured')
      }
      
      try {
        const testResponse = await fetch(apiBaseUrl, { 
          method: 'HEAD',
          signal: AbortSignal.timeout(5000) // 5 second timeout for connectivity test
        })
      } catch (connError) {
        console.warn('⚠️ Base URL connectivity test failed:', connError)
      }
      
      // Create AbortController for timeout handling
      const controller = new AbortController()
      const timeoutId = setTimeout(() => {
        controller.abort()
      }, 30000) // 30 second timeout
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
        console.error('Add Seats And Services API Error Response:', errorText)
        trackApiEvent({
          intent: EVENT_INTENT.PRIME_BOOKING,
          eventName: AuditEventType.API_SEAT_AND_SERVICES_ADDED,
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
        eventName: AuditEventType.API_SEAT_AND_SERVICES_ADDED,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: true,
        durationMs: Date.now() - startTime,
      })
      const hasTopLevelErrors = responseData.errors && responseData.errors.length > 0;
      const nestedErrors = responseData.data?.addSeatServices?.errors;
      const hasNestedErrors = Array.isArray(nestedErrors) && nestedErrors.length > 0;

      if (hasTopLevelErrors || hasNestedErrors) {
        console.error('GraphQL errors:', hasTopLevelErrors ? responseData.errors : nestedErrors);
        return NextResponse.json(responseData, { status: 400 });
      }
      return NextResponse.json(responseData, { status: 200 , headers:headerObj});
    }

    // Handle other GraphQL queries here
    return NextResponse.json({ 
      errors: [{ message: 'Query not supported' }] 
    }, { status: 400 })

  } catch (error) {
    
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
      errors: [{ message: 'Failed to process Add Seats And Services request' }] 
    }, { status: 500 })
  }
}