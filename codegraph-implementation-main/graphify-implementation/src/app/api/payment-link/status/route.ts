/**
 * Payment Link Status API Route
 * GET /api/payment-link/status
 * Fetches payment status for a given order ID
 */
import { NextRequest, NextResponse } from "next/server";
import { ServerTokenService } from "../../../../shared/services/token/serverTokenService";
import { getToken } from "next-auth/jwt";

// GraphQL query for getting payment status
const GET_PAYMENT_STATUS_QUERY = `
  query GetPaymentStatus($orderId: String!, $orderCreatedAt: Int!) {
  getPaymentStatus(
    input: { orderId: $orderId, orderCreatedAt: $orderCreatedAt }
  ) {
    paymentStatuses {
      id
      orderId
      status
      paymentLink
      expires

      customerContactDetails {
        firstName
        lastName
        email
        phoneNumber
      }

      locale
      country
      documentIssuanceOfficeId

      agentDetails {
        id
        name
        email
      }

      eventHistory {
        status
        timestamp
      }

      comment

      paymentInfo {
        itemPayments {
          amount
          itemId
          paymentId
          surcharge
        }

        payments {
          amount
          approvalCode
          cardVendor
          currency
          paymentId
          paymentType
          referenceNumber
          surchargedAmount
        }
      }
    }
  }
}
`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Apollo Client sends GraphQL requests with variables nested
    const variables = body.variables || body;
    const { orderId, orderCreatedAt } = variables;

    if (!orderId) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 },
      );
    }

    if (!orderCreatedAt) {
      return NextResponse.json(
        { error: "Order created timestamp is required" },
        { status: 400 },
      );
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
    const apiBaseUrl = process.env.API_BASE_URL;
    const paymentLinkStatusEndpoint = process.env.PAYMENT_API_URL;
    const paymentLinkStatusUrl = `${apiBaseUrl}${paymentLinkStatusEndpoint}`;

    const response = await fetch(paymentLinkStatusUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: session.microsoftJWT,
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({
        query: GET_PAYMENT_STATUS_QUERY,
        variables: { orderId, orderCreatedAt },
      }),
    });


  
    const headerObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
    response.headers.forEach((value,key) => {
      if(headersNeeded.includes(key)){
        headerObj[key] = value
      }
    })

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Payment status API error:", response.status, errorText);
      return NextResponse.json(
        { error: `Failed to fetch payment status: ${response.status}` },
        { status: response.status , headers: headerObj},
      );
    }

    const data = await response.json();
    return NextResponse.json(data, {headers: headerObj});
  } catch (error) {
    console.error("Payment status route error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
