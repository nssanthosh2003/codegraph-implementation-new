/**
 * Create Payment Link API Route
 * POST /api/payment-link/create
 * Creates a new payment link for an order
 */
import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

// GraphQL mutation for creating payment link
const CREATE_PAYMENT_LINK_MUTATION = `
  mutation CreatePaymentLink($input: CreatePaymentLinkRequest!) {
    createPaymentLink(input: $input) {
      id
      orderId
      locale
      country
      comment
      customerContactDetails {
        firstName
        lastName
        email
        phoneNumber
      }
      agentDetails {
        id
        name
        email
      }
      status
      expires
      documentIssuanceOfficeId
      deliveryChannel
      eventHistory {
        status
        timestamp
      }
      paymentLink
    }
  }
`

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Create payment link - received body:', JSON.stringify(body, null, 2))
    const session = await getToken({req:request})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }
    
    // Apollo Client sends GraphQL requests with variables nested
    const input = body.variables?.input || body.input

    if (!input?.orderId) {
      console.error('Create payment link - missing orderId. Body:', JSON.stringify(body, null, 2))
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    if (!input?.customerContactDetails?.email) {
      console.error('Create payment link - missing email. Input:', JSON.stringify(input, null, 2))
      return NextResponse.json(
        { error: 'Customer email is required' },
        { status: 400 }
      )
    }


    // Get API configuration from environment variables
    const apiBaseUrl = process.env.API_BASE_URL
    const paymentLinkCreateEndpoint = process.env.PAYMENT_API_URL
    const paymentLinkCreateUrl = `${apiBaseUrl}${paymentLinkCreateEndpoint}`

    console.log('Create payment link - sending to API:', JSON.stringify({ query: 'mutation...', variables: { input } }, null, 2))
    const trace = request.headers.get('x-trace-id')
    const startTime = Date.now();
      
    const response = await fetch(paymentLinkCreateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': session.microsoftJWT,
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({
        query: CREATE_PAYMENT_LINK_MUTATION,
        variables: { input }
      })
    })

    
    trackApiEvent({
      intent: EVENT_INTENT.PRIME_BOOKING,
      eventName: AuditEventType.API_PAYMENT_LINK_CREATE,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: request.headers.get('x-trace-id') || '',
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
      console.error('Create payment link API error:', response.status, errorText)
      return NextResponse.json(
        errorText,
        { status: response.status, headers: headerObj }
      )
    }

    const data = await response.json()
    return NextResponse.json(data,{ headers: headerObj })

  } catch (error) {
    console.error('Create payment link route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
