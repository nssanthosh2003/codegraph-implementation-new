import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function GET(request: NextRequest) {
  try {
    const startTime = Date.now()
    // Get auth token from request cookies
    const session = await getToken({req:request})
      console.log("session", session)
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }
    
    // Get search panel data using GraphQL query
    const apiBaseUrl = process.env.API_BASE_URL
    const searchpanelEndpoint = process.env.SEARCHPANEL_API_URL
    const searchpanelApiUrl = `${apiBaseUrl}${searchpanelEndpoint}`
    const airlineCode = process.env.NEXT_PUBLIC_AIRLINECODE
    const trace = request.headers.get('x-trace-id')
    
    const query = `
  query GetSearchPanelData($airlinecode: String) {
    getSearchPanelData(airlinecode: $airlinecode) {
      warnings {
        code
        message
      }
      data {
             passengerConfig {
          passengerTypeCode
          passengerTypeName
          fieldGroup {
            groupName
            configuredFields {
              path
              fieldName
              fieldAlias
              ranking
              required
              config
              range {
                max
                min
              }
            }
          }
        }
        name
        airlinecode
        passengertypes {
        code
        name
        age_lower_bound
        age_upper_bound
        count
        is_seated
        can_travel_alone
        is_loyalty_required
        passengerAssociations
        fields {
          field_name
          visible
          required
          is_secure
        }
      }
        faretype {
          cffcode
          farename
          country {
            countrycode
            countryname
          }
        }
        frequentflyerprograms {
          companycode
          name
        }
        cabintypes {
          code
          name
          cffcode
        }
        ptcdiscountcodes {
          discountcode
          name
          passengertypes {
            code
            name
          }
        }
        promoCode {
          code
          description
          name
          passengertypes {
            code
            name
          }
        }
        countries {
          countrycode
          countryname
          extension
          phnolength
          cities {
            citycode
            cityname
            airports {
              airportcode
              airportname
            }
          }
        }
        apisfields {
          regulatoryApis_type
          fields {
            field_name
            visible
            required
          }
        }
      }
    }
  }
`;
    
    const apiResponse = await fetch(searchpanelApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': session.microsoftJWT,
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({
        query: query,
        variables: {
          airlinecode: airlineCode
        }
      })
    })

    trackApiEvent({
      intent: EVENT_INTENT.PRIME_BOOKING,
      eventName: AuditEventType.API_SEARCHPANEL_FETCHED,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: request.headers.get('x-trace-id') || '',
      success: apiResponse.ok,
      durationMs: Date.now() - startTime,
    })

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text()
      console.error('Search panel API error:', apiResponse.status, errorText)
      return NextResponse.json(
        { error: `Search panel API error: ${apiResponse.status}` },
        { status: apiResponse.status }
      )
    }

    const data = await apiResponse.json()
    const headersObj: Record<string, string> = {}
    apiResponse.headers.forEach((value, key) => {
      if(key != "content-length"){
        headersObj[key] = value
      }
    })
   
    return NextResponse.json(data, {
      headers: headersObj
    })
  } catch (error) {
    console.error('Search panel API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal server error'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query, variables } = body

    // Get auth token from request cookies
    const session = await getToken({req:request})
      console.log("session", session)
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }
    

    // Forward the GraphQL request to the external searchpanel API
    const apiBaseUrl = process.env.API_BASE_URL
    const searchpanelEndpoint = process.env.SEARCHPANEL_API_URL
    const searchpanelApiUrl = `${apiBaseUrl}${searchpanelEndpoint}`
    const trace = request.headers.get('x-trace-id')
    
    if (!searchpanelApiUrl) {
      throw new Error('SEARCHPANEL_API_URL environment variable is not configured')
    }
    
    const apiResponse = await fetch(searchpanelApiUrl, {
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

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text()
      console.error('SearchPanel API Error Response:', errorText)
      throw new Error(`SearchPanel API request failed with status ${apiResponse.status}: ${errorText}`)
    }

    const responseData = await apiResponse.json()
    // console.log(responseData)
    const headersObj: Record<string, string> = {}
    apiResponse.headers.forEach((value, key) => {
      if(key != "content-length"){
        headersObj[key] = value
      }
    })
    return NextResponse.json(responseData, { headers: headersObj })

  } catch (error) {
    console.error('SearchPanel API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal server error'
    return NextResponse.json(
      { errors: [{ message: errorMessage }] },
      { status: 500 }
    )
  }
}
