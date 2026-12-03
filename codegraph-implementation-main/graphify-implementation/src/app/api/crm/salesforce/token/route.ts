import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    const tokenUrl = `${process.env.API_BASE_URL}${process.env.SALESFORCE_TOKEN_API_URL}`

    if (tokenUrl.includes('undefined')) {
      throw new Error('SALESFORCE_TOKEN_API_URL environment variable is not configured')
    }

    const trace = req.headers.get('x-trace-id')
    const auth = req.headers.get('authorization')

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Trace-Id': trace || '',
        'Authorization': auth || ''
      },
      body: JSON.stringify(body)
    })

    

    const headersNeeded = ['x-trace-id']
    const headerObj: Record<string, string> = {}
    response.headers.forEach((value, key) => {
      if (headersNeeded.includes(key)) headerObj[key] = value
    })

    if (!response.ok) {
      const errorBody = await response.json()
      return NextResponse.json(errorBody, { status: response.status, headers: headerObj })
    }

    const data = await response.json()
    return NextResponse.json(data, { headers: headerObj })
  } catch (error) {
    console.error('❌ Salesforce Token API - Error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input'
      ? 'Invalid request'
      : 'Internal Server Error'
    return new NextResponse(errorMessage, { status: 500 })
  }
}
