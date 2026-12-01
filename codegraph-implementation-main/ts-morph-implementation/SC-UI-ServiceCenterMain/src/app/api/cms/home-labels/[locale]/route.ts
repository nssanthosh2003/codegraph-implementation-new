import { NextRequest, NextResponse } from 'next/server'
import { HomeLabels } from '@/common/types/home-labels'

export async function GET(
  request: NextRequest,
  { params }: { params: { locale: string } }
) {
  try {
    const { locale } = params

    // Guard against mangled Salesforce path params being used as locale
    if (!/^[a-zA-Z]{2}(-[a-zA-Z]{2,})?$/.test(locale)) {
      return NextResponse.json(null, { status: 204 })
    }


    const STRAPI_URL = process.env.STRAPI_URL

    
    if (!STRAPI_URL) {
      console.error('STRAPI_URL is not defined in environment variables')
      return NextResponse.json(
        { error: 'STRAPI configuration missing' },
        { status: 500 }
      )
    }
    
    const url = `${STRAPI_URL}/api/homes?locale=${locale}`
    console.log('Fetching from URL:', url)
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store'
    })
    
    console.log('Response status:', response.status)
    console.log('Response ok:', response.ok)
    
    if (!response.ok) {
      console.error('Response not ok:', response.statusText)
      return NextResponse.json(
        { error: 'Failed to fetch home labels' },
        { status: response.status }
      )
    }
    
    const data = await response.json()
    // console.log('Raw API response:', JSON.stringify(data, null, 2))
    
    if (data.data && data.data.length > 0) {
      const item = data.data[0]
      // console.log('First item:', JSON.stringify(item, null, 2))
      
      const homeLabels = item.Home_labels
      
      if (homeLabels) {
        // console.log('Home labels found:', JSON.stringify(homeLabels, null, 2))
        return NextResponse.json(homeLabels as HomeLabels)
      } else {
        console.log('No Home_labels field found in item')
        return NextResponse.json(null)
      }
    } else {
      console.log('No data found or empty data array')
      return NextResponse.json(null)
    }
    
  } catch (error) {
    console.error('Error fetching home labels:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal server error'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}