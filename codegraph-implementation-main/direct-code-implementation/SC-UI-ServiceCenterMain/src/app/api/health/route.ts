import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const apiBaseUrl = process.env.HEALTHCHECK_BASE_URL || process.env.API_BASE_URL
  const healthcheckApiUrl = process.env.HEALTHCHECK_API_URL

  if (!apiBaseUrl || !healthcheckApiUrl) {
    return NextResponse.json(
      { error: 'API_BASE_URL or HEALTHCHECK_API_URL is not configured' },
      { status: 500 }
    )
  }

  try {
    const response = await fetch(`${apiBaseUrl}${healthcheckApiUrl}`, {
      method: 'GET',
      headers: {
        'X-Trace-Id': request.headers.get('x-trace-id') || '',
      },
      cache: 'no-store',
    })
    const data = await response.json()

    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    console.error('Healthcheck API error:', error)
    return NextResponse.json(
      { error: 'Unable to reach the healthcheck service' },
      { status: 502 }
    )
  }
}