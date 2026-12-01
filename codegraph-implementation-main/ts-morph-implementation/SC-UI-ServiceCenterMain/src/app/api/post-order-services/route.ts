import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { buildProxyRequestHeaders, createProxyJsonResponse } from '../_lib/amaClientFactsProxy';
import { trackApiEvent } from '../audit/serverAudit';
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents';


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
    const servicesEndpoint = process.env.SERVICES_API_URL;
    const servicesApiUrl = `${apiBaseUrl}${servicesEndpoint}`;

    if (!servicesApiUrl || servicesApiUrl.includes('undefined')) {
      throw new Error('SERVICES_API_URL environment variable is not configured');
    }

    const apiResponse = await fetch(servicesApiUrl, {
      method: 'POST',
      headers: buildProxyRequestHeaders(request, session.microsoftJWT),
      body: JSON.stringify({ query, variables }),
    });
    const headerObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date', 'ama-request-id', 'x-trace-id']
    apiResponse.headers.forEach((value, key) => {
      if (headersNeeded.includes(key)) {
        headerObj[key] = value
      }
    })

    trackApiEvent({
      intent: EVENT_INTENT.MANAGE_ORDER,
      eventName: AuditEventType.API_MANAGE_ORDER_SERVICES_CATALOG,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: request.headers.get('x-trace-id') || '',
      success: apiResponse.ok,
      durationMs: Date.now() - startTime,
    });

    if (!apiResponse.ok) {
      const errorBody = await readProxyErrorBody(apiResponse);
      return createProxyJsonResponse(errorBody, apiResponse, apiResponse.status);
    }

    const responseData = await apiResponse.json();
    return createProxyJsonResponse(responseData, apiResponse);

  } catch (error) {
    console.error('Post order services API error:', error);
    return NextResponse.json(
      { errors: [{ message: `Failed to process post order services request: ${error}` }] },
      { status: 500 }
    );
  }
}
