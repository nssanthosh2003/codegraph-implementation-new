import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { buildProxyRequestHeaders, createProxyJsonResponse } from '../_lib/amaClientFactsProxy'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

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

    if (!query) {
      return NextResponse.json(
        { errors: [{ message: 'Missing GraphQL query' }] },
        { status: 400 }
      )
    }

    const session = await getToken({ req })

    if (!session?.microsoftJWT) {
      return NextResponse.json(
        { errors: [{ message: 'Authentication required' }] },
        { status: 401 }
      )
    }

    const trace = req.headers.get('x-trace-id')

    const apiBaseUrl = process.env.API_BASE_URL
    const cancelRefundEndpoint = process.env.CANCEL_AND_REFUND
    const refundEligibilitiesUrl = `${apiBaseUrl}${cancelRefundEndpoint}`

    if (!refundEligibilitiesUrl || refundEligibilitiesUrl.includes('undefined')) {
      throw new Error('CANCEL_AND_REFUND environment variable is not configured')
    }

    const response = await fetch(refundEligibilitiesUrl, {
      method: 'POST',
      headers: buildProxyRequestHeaders(req, session.microsoftJWT),
      body: JSON.stringify({ query, variables })
    })

    trackApiEvent({
      intent: EVENT_INTENT.MANAGE_ORDER,
      eventName: AuditEventType.API_MANAGE_ORDER_REFUND_ELIGIBILITIES,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: response.ok,
      durationMs: Date.now() - startTime,
    });

    const headerObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date', 'ama-request-id', 'x-trace-id']
    response.headers.forEach((value, key) => {
      if (headersNeeded.includes(key)) {
        headerObj[key] = value
      }
    })


    if (!response.ok) {
      const errorBody = await readProxyErrorBody(response)
      return createProxyJsonResponse(errorBody, response, response.status)
    }

    const data = await response.json()
    return createProxyJsonResponse(data, response)
  } catch (error) {
    return NextResponse.json(
      { errors: [{ message: `Failed to process refund eligibilities request: ${error}` }] },
      { status: 500 }
    )
  }
}
