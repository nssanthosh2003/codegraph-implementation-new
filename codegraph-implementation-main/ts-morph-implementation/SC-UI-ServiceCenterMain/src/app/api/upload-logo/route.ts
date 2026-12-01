import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(request: NextRequest) {
  try {
    const startTime = Date.now()
    const formData = await request.formData();
    const logoFile = formData.get('logoFile');
    const airlineCode = formData.get('airlineCode');

    if (!logoFile || !airlineCode) {
      return NextResponse.json(
        { error: 'Missing logoFile or airlineCode' },
        { status: 400 }
      );
    }

    // Check that logoFile is a real File/Blob
    if (
      typeof (logoFile as any).arrayBuffer !== 'function' ||
      typeof (logoFile as any).name !== 'string' ||
      !(logoFile instanceof Blob)
    ) {
      return NextResponse.json(
        { error: 'Invalid file upload: logoFile is not a valid file.' },
        { status: 400 }
      );
    }

    const LOGO_FILENAME_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,100}\.(png|jpe?g|svg)$/i;
    if (!LOGO_FILENAME_RE.test((logoFile as any).name)) {
      return NextResponse.json(
        { error: 'Invalid file format.' },
        { status: 400 }
      );
    }

    const query = `
        mutation FileUpload($file: Upload!, $airlineCode: String!) {
            fileUpload(file: $file, airlineCode: $airlineCode) {
                filename
                mimetype
                encoding 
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
    // const appConfigApiUrl =  `http://localhost:7071/appConfig`;
    
    const operations = JSON.stringify({
      query,
      variables: { file: null, airlineCode },
    })
    const map = JSON.stringify({
      0: ['variables.file'],
    })

    const uploadFormData = new FormData()
    uploadFormData.append('operations', operations)
    uploadFormData.append('map', map)
    uploadFormData.append('0', logoFile)

    const apiResponse = await fetch(appConfigApiUrl, {
      method: 'POST',
      headers: {
        'Authorization': session.microsoftJWT,
        'x-airline-code': 'test',
      },
      body: uploadFormData,
    })

    trackApiEvent({
      intent: EVENT_INTENT.UPLOAD_LOGO,
      eventName: AuditEventType.API_LOGO_UPLOADED,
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
    return NextResponse.json({ 
      errors: [{ message: `Failed to fetch appconfig data: ${error}` }] 
    }, { status: 500 })
  }
}