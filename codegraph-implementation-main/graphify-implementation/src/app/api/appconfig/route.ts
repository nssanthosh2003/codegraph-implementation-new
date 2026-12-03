import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const startTime = Date.now()
    let { query, variables } = body

    // Fix variables if they contain Next.js params objects
    if (variables && typeof variables === 'object') {
      Object.keys(variables).forEach(key => {
        const value = variables[key]
        if (value && typeof value === 'object' && 'params' in value && 'searchParams' in value) {
          // This is a Next.js params object, extract the actual value
          variables[key] = value.params?.[key] || ''
        }
      })
    }



    // Get auth token
    const session = await getToken({req:request})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

    // Forward the GraphQL request to the appconfig API
    const apiBaseUrl = process.env.API_BASE_URL;
    const appConfigEndpoint = process.env.APP_CONFIG_API_URL;
    const appConfigApiUrl =  `${apiBaseUrl}${appConfigEndpoint}`
    const trace = request.headers.get('x-trace-id')
    // const appConfigApiUrl =  `http://localhost:7071/appConfig`;
    
    const apiResponse = await fetch(appConfigApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': session.microsoftJWT,
        'x-airline-code': 'test',
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({
        query,
        variables
      })
    })


    if(query.includes("UpdateFeatureMappingActionUpdate")){
      trackApiEvent({
        intent: EVENT_INTENT.ADMIN,
        eventName: AuditEventType.API_APPCONFIG_UPDATE_FEATURE_MAPPING,
        details: JSON.stringify(variables),
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: apiResponse.ok,
        durationMs: Date.now() - startTime,
      });
    } else {
      trackApiEvent({
        intent: EVENT_INTENT.ADMIN_APPCONFIG,
        eventName:  AuditEventType.API_APPCONFIG_FETCHED,
        userName: session?.user?.name || '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: request.headers.get('x-trace-id') || '',
        success: apiResponse.ok,
        durationMs: Date.now() - startTime,
      })
    }

    if (!apiResponse.ok) {
      const errorText = await apiResponse.json()
      console.error('AppConfig API Error:', errorText)
      return NextResponse.json(errorText);
    }

    const responseData = await apiResponse.json()
    // Forward all headers from the upstream API response
    const headersObj: Record<string, string> = {}
    const headersNeeded = ['ama-request-date','ama-request-id','x-trace-id']
      apiResponse.headers.forEach((value,key) => {
        if(headersNeeded.includes(key)){
          headersObj[key] = value
        }
      })
    return NextResponse.json(responseData, { headers: headersObj })

  } catch (error) {
    console.error('AppConfig API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : `Failed to fetch appconfig data: ${error}`
    return NextResponse.json({ 
      errors: [{ message: errorMessage }] 
    }, { status: 500 })
  }
}