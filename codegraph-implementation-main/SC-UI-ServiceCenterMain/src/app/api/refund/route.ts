import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { query, variables } = body
    const startTime = Date.now();
    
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
    const refundUrl = `${apiBaseUrl}${cancelRefundEndpoint}`

    if (!refundUrl || refundUrl.includes('undefined')) {
      throw new Error('CANCEL_AND_REFUND environment variable is not configured')
    }

    const response = await fetch(refundUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': session.microsoftJWT,
          'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({ query, variables })
    })

    
    trackApiEvent({
      intent: EVENT_INTENT.MANAGE_ORDER,
      eventName: AuditEventType.API_MANAGE_ORDER_REFUND,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: response.ok,
      durationMs: Date.now() - startTime,
    });
    

    const headerObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
    response.headers.forEach((value,key) => {
      if(headersNeeded.includes(key)){
        headerObj[key] = value
      }
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        errorText,
        { status: response.status, headers: headerObj }
      )
    }

    const data = await response.json()
    return NextResponse.json(data, {headers: headerObj})
  } catch (error) {
    return NextResponse.json(
      { errors: [{ message: `Failed to process refund request: ${error}` }] },
      { status: 500 }
    )
  }
}
