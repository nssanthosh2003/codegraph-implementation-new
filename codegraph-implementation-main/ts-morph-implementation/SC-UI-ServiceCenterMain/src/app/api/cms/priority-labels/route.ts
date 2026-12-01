import { NextRequest, NextResponse } from 'next/server'
import { HomeLabels } from '@/common/types/home-labels'

export async function GET(request: NextRequest) {
  try {
    const STRAPI_URL = process.env.STRAPI_URL
    
    if (!STRAPI_URL) {
      console.error('STRAPI_URL is not defined in environment variables')
      return NextResponse.json(
        { error: 'STRAPI configuration missing' },
        { status: 500 }
      )
    }
    
    const url = `${STRAPI_URL}/api/shared-finnairs`
    console.log('Fetching priority labels from URL:', url)
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store'
    })
    
    console.log('Priority labels response status:', response.status)
    console.log('Priority labels response ok:', response.ok)
    
    if (!response.ok) {
      console.error('Response not ok:', response.statusText)
      return NextResponse.json(
        { error: 'Failed to fetch priority labels' },
        { status: response.status }
      )
    }
    
    const data = await response.json()
    console.log('Raw priority labels API response:', JSON.stringify(data, null, 2))
    
    if (data.data && data.data.length > 0) {
      const item = data.data[0]
      console.log('First priority item:', JSON.stringify(item, null, 2))
      
      const homeLabels = item.sai
      
      if (homeLabels) {
        console.log('Priority labels found:', JSON.stringify(homeLabels, null, 2))
        return NextResponse.json(homeLabels as HomeLabels)
      } else {
        console.log('No sai field found in priority item')
        return NextResponse.json(null)
      }
    } else {
      console.log('No priority data found or empty data array')
      return NextResponse.json(null)
    }
    
  } catch (error) {
    console.error('Error fetching priority labels:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal server error'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}