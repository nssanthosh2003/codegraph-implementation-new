/**
 * Resend Payment Link API Route
 * POST /api/payment-link/resend
 * Resends a payment link with updated details
 */
import { NextRequest, NextResponse } from 'next/server'
import { ServerTokenService } from '../../../../shared/services/token/serverTokenService'
import { getToken } from 'next-auth/jwt'

// GraphQL mutation for resending payment link
const RESEND_PAYMENT_LINK_MUTATION = `
  mutation ResendPaymentLink($input: ResendPaymentLinkRequest!) {
    resendPaymentLink(input: $input) {
      id
      orderId
      paymentLink
      status
      expires
      customerContactDetails {
        firstName
        lastName
        email
      }
      agentDetails {
        id
        name
      }
      comment
    }
  }
`

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    // Apollo Client sends GraphQL requests with variables nested
    const input = body.variables?.input || body.input

    if (!input?.paymentLinkId) {
      return NextResponse.json(
        { error: 'Payment Link ID is required' },
        { status: 400 }
      )
    }

    if (!input?.orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    // Get authentication token
    const session = await getToken({req:request})  
    if (!session?.microsoftJWT) {
      return NextResponse.json({ 
        errors: [{ message: 'Authentication required' }] 
      }, { status: 401 })
    }

    const trace = request.headers.get('x-trace-id')
    // Get API configuration from environment variables
    // const apiBaseUrl = process.env.API_BASE_URL
    const apiBaseUrl = process.env.API_BASE_URL
    const paymentLinkResendEndpoint = process.env.PAYMENT_API_URL
    const paymentLinkResendUrl = `${apiBaseUrl}${paymentLinkResendEndpoint}`

    const response = await fetch(paymentLinkResendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': session?.microsoftJWT,
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({
        query: RESEND_PAYMENT_LINK_MUTATION,
        variables: { input }
      })
    })

    const headerObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
    response.headers.forEach((value,key) => {
      if(headersNeeded.includes(key)){
        headerObj[key] = value
      }
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Resend payment link API error:', response.status, errorText)
      return NextResponse.json(
        errorText,
        { status: response.status, headers: headerObj }
      )
    }

    const data = await response.json()
    return NextResponse.json(data, {headers: headerObj})

  } catch (error) {
    console.error('Resend payment link route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
