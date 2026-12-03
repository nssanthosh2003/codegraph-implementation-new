import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../../../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const startTime = Date.now()
    const { query, variables } = body

    if (!query) {
      return new NextResponse('Bad Request: Missing GraphQL query', { status: 400 })
    }

    const session = await getToken({ req })

    if (!session?.microsoftJWT) {
      return new NextResponse('Unauthorized ', { status: 401 })
    }

    const customerInfoUrl = `${process.env.API_BASE_URL}${process.env.SALESFORCE_CUSTOMER_INFO_API_URL}`

    if (customerInfoUrl.includes('undefined')) {
      throw new Error('SALESFORCE_CUSTOMER_INFO_API_URL environment variable is not configured')
    }

    const trace = req.headers.get('x-trace-id')

    const response = await fetch(customerInfoUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': session.microsoftJWT,
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({ query, variables })
    })

    trackApiEvent({
      intent: EVENT_INTENT.CRM_RECORDS,
      eventName: AuditEventType.API_CRM_CUSTOMER_INFO,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: response.ok,
      durationMs: Date.now() - startTime,
    })

    const headersNeeded = ['ama-request-date', 'ama-request-id', 'x-trace-id']
    const headerObj: Record<string, string> = {}
    response.headers.forEach((value, key) => {
      if (headersNeeded.includes(key)) headerObj[key] = value
    })

    if (!response.ok) {
      const errorBody = await response.json()
      return NextResponse.json(errorBody, { status: response.status, headers: headerObj })
    }

    const data = await response.json()
    return NextResponse.json(data, { headers: headerObj })
  } catch (error) {
    console.error('❌ Customer Info API - Error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input'
      ? 'Invalid request'
      : 'Internal Server Error'
    return new NextResponse(errorMessage, { status: 500 })
  }
}
