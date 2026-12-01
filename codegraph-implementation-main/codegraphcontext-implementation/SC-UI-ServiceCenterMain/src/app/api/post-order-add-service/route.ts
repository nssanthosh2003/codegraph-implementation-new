import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { buildProxyRequestHeaders, createProxyJsonResponse } from '../_lib/amaClientFactsProxy';
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents';
import { trackApiEvent } from '../audit/serverAudit';

async function readProxyErrorBody(response: Response) {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  const text = await response.text();
  return { errors: [{ message: text || `Request failed with status ${response.status}` }] };
}


export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const startTime = Date.now();
    const { query, variables } = body;

    // Check if this is an addPostOrderServices mutation
    if (query && query.includes('addPostOrderServices')) {
      // Get auth token from request cookies
      const session = await getToken({ req: request });

      if (!session?.microsoftJWT) {
        return NextResponse.json(
          {
            errors: [{ message: 'Authentication required' }],
          },
          { status: 401 }
        );
      }

      // Forward the GraphQL request to the external add services API
      const apiBaseUrl = process.env.API_BASE_URL;
      const addSeatEndpoint = process.env.ADD_SEAT_AND_SERVICES_API_URL;
      const addServicesApiUrl = `${apiBaseUrl}${addSeatEndpoint}`;
      const trace = request.headers.get('x-trace-id');

      console.log('🔧 Post Order Add Service API Configuration:', {
        apiBaseUrl,
        addSeatEndpoint,
        addServicesApiUrl,
        hasToken: !!session.microsoftJWT,
        orderId: variables?.input?.orderId,
        hasClientFactToken: !!variables?.input?.clientFactToken,
      });

      if (!addServicesApiUrl || addServicesApiUrl.includes('undefined')) {
        console.error('❌ Environment variables:', {
          API_BASE_URL: process.env.API_BASE_URL,
          ADD_SEAT_AND_SERVICES_API_URL: process.env.ADD_SEAT_AND_SERVICES_API_URL,
        });
        throw new Error('ADD_SEAT_AND_SERVICES_API_URL environment variable is not configured');
      }

      const apiResponse = await fetch(addServicesApiUrl, {
        method: 'POST',
        headers: buildProxyRequestHeaders(request, session.microsoftJWT),
        body: JSON.stringify({
          query,
          variables,
        }),
      });

      trackApiEvent({
        intent: EVENT_INTENT.MANAGE_ORDER,
        eventName: AuditEventType.API_MANAGE_ORDER_SERVICE_ADDED,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: true,
        durationMs: Date.now() - startTime,
      });

      if (!apiResponse.ok) {
        const errorBody = await readProxyErrorBody(apiResponse);
        console.error('Post Order Add Services API Error Response:', errorBody);
        return createProxyJsonResponse(errorBody, apiResponse, apiResponse.status);
      }

      const responseData = await apiResponse.json();
      return createProxyJsonResponse(responseData, apiResponse);
    }

    // Handle other GraphQL mutations here
    return NextResponse.json(
      {
        errors: [{ message: 'Mutation not supported' }],
      },
      { status: 400 }
    );
  } catch (error) {
    console.error('Post Order Add Services GraphQL API error:', error);
    const errorMessage =
      error instanceof Error && error.message === 'Unexpected end of JSON input'
        ? 'Invalid request'
        : `Failed to process post order add services request ${error}`;
    return NextResponse.json(
      {
        errors: [{ message: errorMessage }],
      },
      { status: 500 }
    );
  }
}
