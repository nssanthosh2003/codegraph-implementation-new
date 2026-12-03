import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now()
    const { query, variables } = body

    // Check if this is a getServicesCatalogue query
    if (query && query.includes('getServicesCatalogue')) {
      // Get auth token from request cookies
      const session = await getToken({req:request})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

      // Forward the GraphQL request to the external services catalogue API
      const apiBaseUrl = process.env.API_BASE_URL
      const servicesEndpoint = process.env.SERVICES_API_URL
      const servicesApiUrl = `${apiBaseUrl}${servicesEndpoint}`
      const trace = request.headers.get('x-trace-id')
      
      if (!servicesApiUrl) {
        throw new Error('SERVICES_API_URL environment variable is not configured')
      }
      
      const apiResponse = await fetch(servicesApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': session.microsoftJWT, // No Bearer prefix
          'X-Trace-Id': trace || ''
        },
        body: JSON.stringify({
          query,
          variables
        })
      })

      trackApiEvent({
        intent: EVENT_INTENT.PRIME_BOOKING,
        eventName: AuditEventType.API_SERVICES_CATALOG,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: apiResponse.ok,
        durationMs: Date.now() - startTime,
      })

      if (!apiResponse.ok) {
        const errorText = await apiResponse.json()
        console.error('Services catalogue API Error Response:', errorText)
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
      
      // Check for flight ID duplication in the raw response
      if (responseData?.data?.getServicesCatalogue?.connections) {
        responseData.data.getServicesCatalogue.connections.forEach((conn: any, index: number) => {
          conn.passengers?.forEach((passenger: any) => {
             passenger.segments?.forEach((segment: any, segIndex: number) => {
              })
          })
        })
       }
       return NextResponse.json(responseData,{headers:headerObj})
    }

    // Handle other GraphQL queries here
    return NextResponse.json({ 
      errors: [{ message: 'Query not supported' }] 
    }, { status: 400 })

  } catch (error) {
    console.error('Services catalogue GraphQL API error:', error)
    if (error instanceof Error) {
      const errorMessage = error.message === 'Unexpected end of JSON input' 
        ? 'Invalid request' 
        : error.message
      return NextResponse.json({
        errors: [{message: errorMessage}]
      }, { status: 503 })
    }
    return NextResponse.json({ 
      errors: [{ message: 'Unknown error'}] 
    }, { status: 500 })
  }
}