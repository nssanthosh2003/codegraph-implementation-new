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

    if (!query) {
      return NextResponse.json(
        { errors: [{ message: 'Missing GraphQL query' }] },
        { status: 400 }
      );
    }

    const session = await getToken({ req: request });

    if (!session?.microsoftJWT) {
      return NextResponse.json(
        { errors: [{ message: 'Authentication required' }] },
        { status: 401 }
      );
    }
    const trace = request.headers.get('x-trace-id')

    const apiBaseUrl = process.env.API_BASE_URL;
    const addSeatEndpoint = process.env.ADD_SEAT_AND_SERVICES_API_URL;
    const apiUrl = `${apiBaseUrl}${addSeatEndpoint}`;

    if (!apiUrl || apiUrl.includes('undefined')) {
      throw new Error('ADD_SEAT_AND_SERVICES_API_URL environment variable is not configured');
    }

    const apiResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: buildProxyRequestHeaders(request, session.microsoftJWT),
      body: JSON.stringify({ query, variables }),
    });

    trackApiEvent({
      intent: EVENT_INTENT.MANAGE_ORDER,
      eventName: AuditEventType.API_MANAGE_ORDER_SEAT_ADDED,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: request.headers.get('x-trace-id') || '',
      success: apiResponse.ok,
      durationMs: Date.now() - startTime,
    });

    const headerObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
    apiResponse.headers.forEach((value,key) => {
      if(headersNeeded.includes(key)){
        headerObj[key] = value
      }
    })


    if (!apiResponse.ok) {
      const errorBody = await readProxyErrorBody(apiResponse);
      return createProxyJsonResponse(errorBody, apiResponse, apiResponse.status);
    }

    const responseData = await apiResponse.json();
    return createProxyJsonResponse(responseData, apiResponse);

  } catch (error) {
    console.error('Post order seat API error:', error);
    return NextResponse.json(
      { errors: [{ message: `Failed to process post order seat request: ${error}` }] },
      { status: 500 }
    );
  }
}
