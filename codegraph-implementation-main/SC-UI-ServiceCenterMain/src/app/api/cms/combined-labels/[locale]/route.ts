import { NextRequest, NextResponse } from 'next/server'
import { HomeLabels } from '@/common/types/home-labels'

export async function GET(
  request: NextRequest,
  { params }: { params: { locale: string } }
) {
  try {
    const { locale } = params
    
    console.log('fetchCombinedLabels called with locale:', locale)
    
    // Get the base URL for internal API calls
    const protocol = request.nextUrl.protocol
    const host = request.headers.get('host')
    const baseUrl = `${protocol}//${host}`
    
    // Make parallel requests to our own API endpoints
    const [homeLabelsResponse, priorityLabelsResponse] = await Promise.all([
      fetch(`${baseUrl}/api/cms/home-labels/${locale}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store'
      }),
      fetch(`${baseUrl}/api/cms/priority-labels`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store'
      })
    ])
    
    let homeLabels: HomeLabels | null = null
    let priorityLabels: HomeLabels | null = null
    
    // Process home labels response
    if (homeLabelsResponse.ok) {
      const homeData = await homeLabelsResponse.json()
      homeLabels = homeData?.error ? null : homeData
    } else {
      console.warn('Failed to fetch home labels:', homeLabelsResponse.status)
    }
    
    // Process priority labels response
    if (priorityLabelsResponse.ok) {
      const priorityData = await priorityLabelsResponse.json()
      priorityLabels = priorityData?.error ? null : priorityData
    } else {
      console.warn('Failed to fetch priority labels:', priorityLabelsResponse.status)
    }
    
    console.log('priorityLabels:', priorityLabels)
    
    // If both failed, return error
    if (!homeLabels && !priorityLabels) {
      return NextResponse.json(
        { error: 'Failed to fetch any labels' },
        { status: 500 }
      )
    }
    
    // Combine the labels with priority labels taking precedence
    const resultLabels: any = {}
    
    // Add home labels first
    if (homeLabels) {
      Object.assign(resultLabels, homeLabels)
    }
    
    // Override with shared-finnair labels (takes precedence)
    if (priorityLabels) {
      Object.assign(resultLabels, priorityLabels)
    }
    
    console.log('resultLabels', resultLabels)
    
    return NextResponse.json(resultLabels)
    
  } catch (error) {
    console.error('Error fetching combined labels:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal server error'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}