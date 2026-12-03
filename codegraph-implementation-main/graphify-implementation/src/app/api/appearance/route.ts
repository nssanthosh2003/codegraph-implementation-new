import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function GET(request: NextRequest) {
  try {
    const startTime = Date.now()
    // const body = await request.json()
    // let { query, variables } = body

    const airlineCode = process.env.NEXT_PUBLIC_AIRLINECODE
    const query = `
    query GetActiveAppearance($airlinecode: String!) {
        getActiveAppearance(airlinecode: $airlinecode) {
            data {
                airline {
                    name
                    airlinecode
                }
                themeName
                configuration
            }
            warnings {
                code
                message
            }
        }
    }
`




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
        variables:{
          airlinecode: airlineCode
        }
      })
    })

    trackApiEvent({
      intent: EVENT_INTENT.PRIME_BOOKING,
      eventName: AuditEventType.API_APPEARANCE_FETCHED,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: request.headers.get('x-trace-id') || '',
      success: apiResponse.ok,
      durationMs: Date.now() - startTime,
    })

    if (!apiResponse.ok) {
      const errorText = await apiResponse.json()
      console.error('AppConfig API Error:', errorText)
      return NextResponse.json(errorText);
    }

    const responseData = await apiResponse.json()
    // Forward all headers from the upstream API response
    const headersObj: Record<string, string> = {}
    apiResponse.headers.forEach((value, key) => {
      if(key != "content-length"){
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