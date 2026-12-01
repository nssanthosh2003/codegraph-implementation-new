import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { buildProxyRequestHeaders, createProxyJsonResponse } from '../_lib/amaClientFactsProxy'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents';
import { trackApiEvent } from '../audit/serverAudit';

async function readProxyErrorBody(response: Response) {
  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  return { errors: [{ message: text || `Request failed with status ${response.status}` }] }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now();
    const { query, variables } = body

    // Check if this is a getSeatMapByOrderId query
    if (query && query.includes('getSeatMapByOrderId')) {
      // Get auth token from request cookies
      const session = await getToken({ req: request })

      if (!session?.microsoftJWT) {
        return NextResponse.json({
          errors: [{ message: 'Authentication required' }]
        }, { status: 401 })
      }

      const trace = request.headers.get('x-trace-id')

      // Forward the GraphQL request to the external seat map API
      const apiBaseUrl = process.env.API_BASE_URL
      const seatMapEndpoint = process.env.SEATMAP_API_URL
      const seatMapApiUrl = `${apiBaseUrl}${seatMapEndpoint}`

      if (!seatMapApiUrl) {
        throw new Error('SEATMAP_API_URL environment variable is not configured')
      }

      const apiResponse = await fetch(seatMapApiUrl, {
        method: 'POST',
        headers: buildProxyRequestHeaders(request, session.microsoftJWT),
        body: JSON.stringify({
          query,
          variables
        })
      })

      trackApiEvent({
        intent: EVENT_INTENT.MANAGE_ORDER,
        eventName: AuditEventType.API_MANAGE_ORDER_SEATMAP_RETRIEVED,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: apiResponse.ok,
        durationMs: Date.now() - startTime,
      });

      const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date', 'ama-request-id', 'x-trace-id']
      apiResponse.headers.forEach((value, key) => {
        if (headersNeeded.includes(key)) {
          headerObj[key] = value
        }
      })


      if (!apiResponse.ok) {
        const errorBody = await readProxyErrorBody(apiResponse)
        console.error('Post seat map API Error Response:', errorBody)
        return createProxyJsonResponse(errorBody, apiResponse, apiResponse.status)
      }

      const responseData = await apiResponse.json()
      return createProxyJsonResponse(responseData, apiResponse)
    }

    // Handle other GraphQL queries here
    return NextResponse.json({
      errors: [{ message: 'Query not supported' }]
    }, { status: 400 })

  } catch (error) {
    console.error('Post seat map GraphQL API error:', error)
    return NextResponse.json({
      errors: [{ message: 'Unable to process post seat map request' }]
    }, { status: 500 })
  }
}
