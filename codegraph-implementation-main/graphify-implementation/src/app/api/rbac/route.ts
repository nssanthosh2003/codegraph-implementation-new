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
    const rolePermissionsEndpoint = process.env.ROLE_PERMISSIONS_API_URL;
    const rbacApiUrl =  `${apiBaseUrl}${rolePermissionsEndpoint}`
    const trace = request.headers.get('x-trace-id')
    
    const apiResponse = await fetch(rbacApiUrl, {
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
    })

    trackApiEvent({
      intent: EVENT_INTENT.RBAC_FETCH,
      eventName: AuditEventType.API_RBAC_FETCHED,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: request.headers.get('x-trace-id') || '',
      success: apiResponse.ok,
      durationMs: Date.now() - startTime,
    })

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text()
      console.error('RBAC API Error:', errorText)
      throw new Error(`API request failed with status ${apiResponse.status}: ${errorText}`)
    }

    const responseData = await apiResponse.json()
    return NextResponse.json(responseData)

  } catch (error) {
    console.error('RBAC API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : `Failed to fetch rbac data: ${error}`
    return NextResponse.json({ 
      errors: [{ message: errorMessage }] 
    }, { status: 500 })
  }
}