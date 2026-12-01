import { NextRequest, NextResponse } from 'next/server'
import { CreateCartResponse } from '@/shared/services/one-shot-cart/api.models'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

const API_BASE_URL = process.env.API_BASE_URL
const ONE_SHOT_CART_API_URL = process.env.ONE_SHOT_CART_API_URL
const CREATE_CART_API_URL = `${API_BASE_URL}${ONE_SHOT_CART_API_URL}`


export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const startTime = Date.now()
    const session = await getToken({req:request})
    const trace = request.headers.get('x-trace-id')
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }
    const { query, variables } = body;
    const response = await fetch(CREATE_CART_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': session.microsoftJWT,
        'Content-Type': 'application/json',
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      const errorPayload = await response.json();
      trackApiEvent({
        intent: EVENT_INTENT.PRIME_BOOKING,
        eventName: AuditEventType.API_CREATE_CART,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: false,
        durationMs: Date.now() - startTime,
      })
      const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      response.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headerObj[key] = value
        }
      })
      // Return the actual error message and details from the downstream API
      return NextResponse.json(
        { error: errorPayload.errors },
        { status: response.status, headers: headerObj }
      );
    }

    const data: CreateCartResponse = await response.json();
    trackApiEvent({
      intent: EVENT_INTENT.PRIME_BOOKING,
      eventName: AuditEventType.API_CREATE_CART,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: request.headers.get('x-trace-id') || '',
      success: true,
      durationMs: Date.now() - startTime,
    })
     const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      response.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headerObj[key] = value
        }
      })
    return NextResponse.json(data,{headers:headerObj});
  } catch (error: any) {
    // Return a serializable error object for the UI
    const errorMessage = error?.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : error?.message || 'Unknown error'
    return NextResponse.json(
      { error: { message: errorMessage } },
      { status: 500 }
    );
  }
}
