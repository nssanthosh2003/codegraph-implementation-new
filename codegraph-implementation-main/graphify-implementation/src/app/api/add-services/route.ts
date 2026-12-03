import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const startTime = Date.now()
    const { query, variables } = body;

    // Check if this is an addSeat mutation
    if (query && query.includes('addService')) {
      // Get auth token from request cookies
      const session = await getToken({req:request})
            
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

      // Forward the GraphQL request to the external add seat API
      const apiBaseUrl = process.env.API_BASE_URL;
      const addSeatEndpoint = process.env.ADD_SEAT_AND_SERVICES_API_URL;
      const addServicesApiUrl = `${apiBaseUrl}${addSeatEndpoint}`;
      const trace = request.headers.get('x-trace-id')
      
      console.log('🔧 API Configuration:', {
        apiBaseUrl,
        addSeatEndpoint,
        addServicesApiUrl,
        hasToken: !!session.microsoftJWT
      });
      
      if (!addServicesApiUrl || addServicesApiUrl.includes('undefined')) {
        console.error('❌ Environment variables:', {
          API_BASE_URL: process.env.API_BASE_URL,
          ADD_SEAT_AND_SERVICES_API_URL: process.env.ADD_SEAT_AND_SERVICES_API_URL
        });
        throw new Error('ADD_SEAT_AND_SERVICES_API_URL environment variable is not configured');
      }
      
      const apiResponse = await fetch(addServicesApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': session.microsoftJWT,
          'X-Trace-Id': trace || ''
        },
        body: JSON.stringify({
          query,
          variables
        })
      });

      if (!apiResponse.ok) {
        const errorText = await apiResponse.json();
        console.error('Add services API Error Response:', errorText);
        trackApiEvent({
          intent: EVENT_INTENT.PRIME_BOOKING,
          eventName: AuditEventType.API_SERVICE_ADDED,
          userName: session?.user?.name || '',
          userEmail: session?.user?.email || '',
          userId: (session as any)?.user?.id || '',
          traceId: request.headers.get('x-trace-id') || '',
          success: false,
          durationMs: Date.now() - startTime,
        })
        const headerObj: Record<string, string> = {}
        const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
        apiResponse.headers.forEach((value,key) => {
          if(headersNeeded.includes(key)){
            headerObj[key] = value
          }
        })
        return NextResponse.json( 
          errorText 
        , { status: apiResponse.status, headers: headerObj })
      }

      const responseData = await apiResponse.json();
      trackApiEvent({
        intent: EVENT_INTENT.PRIME_BOOKING,
        eventName: AuditEventType.API_SERVICE_ADDED,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: true,
        durationMs: Date.now() - startTime,
      })
            const headerObj: Record<string, string> = {}
      const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      apiResponse.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headerObj[key] = value
        }
      })
      return NextResponse.json(responseData,{ headers: headerObj })
    }

    // Handle other GraphQL mutations here
    return NextResponse.json({ 
      errors: [{ message: 'Mutation not supported' }] 
    }, { status: 400 });

  } catch (error) {
    console.error('Add services GraphQL API error:', error);
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : `Failed to process add services request ${error}`
    return NextResponse.json({ 
      errors: [{ message: errorMessage }] 
    }, { status: 500 });
  }
}