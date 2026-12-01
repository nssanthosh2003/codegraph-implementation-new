import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { trackApiEvent } from '../audit/serverAudit'
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents'

export async function POST(req: NextRequest) {
  try {
    const { checkoutId, paymentData } = await req.json()
    const startTime = Date.now()

    if (!checkoutId) {
      return NextResponse.json(
        { error: 'Missing checkoutId' },
        { status: 400 }
      )
    }

    // Get authentication token
    const session = await getToken({req})
      
      if (!session?.microsoftJWT) {
        return NextResponse.json({ 
          errors: [{ message: 'Authentication required' }] 
        }, { status: 401 })
      }

    // Get API configuration from environment variables
    const apiBaseUrl = process.env.API_BASE_URL
    const paymentProcessEndpoint = process.env.PAYMENT_API_URL
    const paymentProcessUrl = `${apiBaseUrl}${paymentProcessEndpoint}`
    // GraphQL mutation for payment processing
    const paymentMutation = `
      mutation ProcessPayment($checkoutId: String!, $paymentMethod: String!, $amount: String!, $currency: String!) {
        ProcessPayment(PaymentRequest: {
          checkoutId: $checkoutId
          paymentMethod: $paymentMethod
          amount: $amount
          currency: $currency
        }) {
          success
          transactionId
          paymentStatus
          message
          orderId
        }
      }
    `
    const trace = req.headers.get('x-trace-id')
    const paymentResponse = await fetch(paymentProcessUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': session.microsoftJWT,
        'X-Trace-Id': trace || ''
      },
      body: JSON.stringify({
        query: paymentMutation,
        variables: {
          checkoutId: checkoutId,
          paymentMethod: paymentData.paymentMethod || 'CARD',
          amount: paymentData.amount || '0',
          currency: paymentData.currency || 'USD'
        }
      })
    })

    trackApiEvent({
      intent: EVENT_INTENT.PRIME_BOOKING,
      eventName: AuditEventType.API_PAYMENT_PROCESSED,
      userName: session?.user?.name || '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: paymentResponse.ok,
      durationMs: Date.now() - startTime,
    })

    if (!paymentResponse.ok) {
      console.error('Payment API error:', paymentResponse.status, paymentResponse.statusText)
      const errorText = await paymentResponse.text()
      console.error('Payment error response:', errorText)
      return NextResponse.json(
        { error: `Payment API error: ${paymentResponse.status}` },
        { status: paymentResponse.status }
      )
    }

    const paymentResult = await paymentResponse.json()
   
    // If payment is successful, proceed with order confirmation
    if (paymentResult.data?.ProcessPayment?.success) {
    
      // Call order confirmation API
      const orderConfirmEndpoint = process.env.CHECKOUT_CONFIRM_API_URL
      const orderConfirmUrl = `${apiBaseUrl}${orderConfirmEndpoint}`
      
      const confirmationMutation = `
        mutation ConfirmCheckout($checkoutID: String!) {
          ConfirmCheckout(CheckoutConfirmRequest: {   
            checkoutID: $checkoutID
          }) {
            id
            creationDateTime
            expirationDateTime
            paymentTimeLimit
            air {
              price {
                unitPrices {
                  travelerIds
                  flightIds
                  prices {
                    base {
                      value
                      currencyCode
                    }
                    total {
                      value
                      currencyCode
                    }
                    taxes {
                      value
                      currencyCode
                      code
                    }
                    totalTaxes {
                      value
                      currencyCode
                    }
                    totalRefundableTaxes {
                      value
                      currencyCode
                    }
                    fees {
                      value
                      currencyCode
                      nature
                    }
                    totalFees {
                      value
                      currencyCode
                    }
                  }
                }
                totalPrices {
                  base {
                    value
                    currencyCode
                  }
                  total {
                    value
                    currencyCode
                  }
                  totalTaxes {
                    value
                    currencyCode
                  }
                  totalRefundableTaxes {
                    value
                    currencyCode
                  }
                  totalFees {
                    value
                    currencyCode
                  }
                }
              }
              connections {
                originLocationCode
                destinationLocationCode
                flights {
                  id
                  cabin
                  bookingClass
                  statusCode
                  connectionTime
                  fareFamilyCode
                }
                duration
              }
            }
            passengers {
              passengerTypeCode
              id
              identityDetails {
                firstName
                lastName
                title
                nameType
                isPreferred
                dateOfBirth
                accompanyingTravelerId
              }
              contactDetails {
                email {
                  emailAddress
                }
                mobile {
                  countryCode
                  number
                }
                address {
                  lines
                  cityName
                  postalCode
                  countryCode
                }
              }
            }
            services {
              name
              quantity
              flightIds
              statusCode
              parameters {
                code
                value
              }
              travelerId
              isChargeable
            }
            dataList
          }
        }
      `

      const trace = req.headers.get('x-trace-id')
      const confirmationResponse = await fetch(orderConfirmUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': session.microsoftJWT,
          'X-Trace-Id': trace || ''
        },
        body: JSON.stringify({
          query: confirmationMutation,
          variables: {
            checkoutID: checkoutId
          }
        })
      })

      if (!confirmationResponse.ok) {
        console.error('Order confirmation API error:', confirmationResponse.status)
        return NextResponse.json({
          paymentResult: paymentResult,
          confirmationError: `Order confirmation failed: ${confirmationResponse.status}`,
          success: false
        })
      }

      const confirmationData = await confirmationResponse.json()
     
      // If confirmation successful, try to get order details
      if (confirmationData.data?.ConfirmCheckout?.id) {
        const orderId = confirmationData.data.ConfirmCheckout.id
         
        try {
          const orderRetrieveEndpoint = process.env.ORDER_RETRIEVE_API_URL
          const orderRetrieveUrl = `${apiBaseUrl}${orderRetrieveEndpoint}`
      
          
          const orderRetrieveQuery = `
            query RetrieveOrder($input: RetriveOrderInput) {
              retrieveOrder(input: $input) {
                warnings {
                  code
                  message
                  title
                }
                response {
                  id
                  creationDateTime
                  expirationDateTime
                  paymentTimeLimit
                  air {
                    price {
                      unitPrices {
                        travelerIds
                        flightIds
                        prices {
                          base {
                            value
                            currencyCode
                          }
                          total {
                            value
                            currencyCode
                          }
                          taxes {
                            value
                            currencyCode
                            code
                          }
                          totalTaxes {
                            value
                            currencyCode
                          }
                          totalRefundableTaxes {
                            value
                            currencyCode
                          }
                          fees {
                            value
                            currencyCode
                            nature
                          }
                          totalFees {
                            value
                            currencyCode
                          }
                        }
                      }
                      totalPrices {
                        base {
                          value
                          currencyCode
                        }
                        total {
                          value
                          currencyCode
                        }
                        totalTaxes {
                          value
                          currencyCode
                        }
                        totalRefundableTaxes {
                          value
                          currencyCode
                        }
                        totalFees {
                          value
                          currencyCode
                        }
                      }
                    }
                    connections {
                      originLocationCode
                      destinationLocationCode
                      flights {
                        id
                        cabin
                        bookingClass
                        statusCode
                        connectionTime
                        fareFamilyCode
                      }
                      duration
                    }
                  }
                  passengers {
                    passengerTypeCode
                    id
                    identityDetails {
                      firstName
                      lastName
                      title
                      nameType
                      isPreferred
                      dateOfBirth
                      accompanyingTravelerId
                    }
                    contactDetails {
                      email {
                        emailAddress
                      }
                      mobile {
                        countryCode
                        number
                      }
                      address {
                        lines
                        cityName
                        postalCode
                        countryCode
                      }
                    }
                  }
                  services {
                    name
                    quantity
                    flightIds
                    statusCode
                    parameters {
                      code
                      value
                    }
                    travelerId
                    isChargeable
                  }
                  dataList
                }
              }
            }
          `

          const trace = req.headers.get('x-trace-id')

          const orderRetrieveResponse = await fetch(orderRetrieveUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': session.microsoftJWT,
              'X-Trace-Id': trace || ''
            },
            body: JSON.stringify({
              query: orderRetrieveQuery,
              variables: {
                input: {
                  orderId,
                  lastName: null
                }
              }
            })
          })

          if (orderRetrieveResponse.ok) {
            const orderDetails = await orderRetrieveResponse.json() 
            // Return comprehensive response with payment, confirmation and order details
            return NextResponse.json({
              success: true,
              paymentResult: paymentResult,
              confirmation: confirmationData,
              orderDetails: orderDetails,
              orderId: orderId,
              transactionId: paymentResult.data.ProcessPayment.transactionId
            })
          } else {
            // Return payment and confirmation data even if retrieve fails
            return NextResponse.json({
              success: true,
              paymentResult: paymentResult,
              confirmation: confirmationData,
              orderDetails: null,
              orderId: orderId,
              transactionId: paymentResult.data.ProcessPayment.transactionId,
              retrieveError: `Failed to retrieve order details: ${orderRetrieveResponse.status}`
            })
          }
        } catch (retrieveError) {
          console.error('Error calling order retrieve API:', retrieveError)
          return NextResponse.json({
            success: true,
            paymentResult: paymentResult,
            confirmation: confirmationData,
            orderDetails: null,
            orderId: orderId,
            transactionId: paymentResult.data.ProcessPayment.transactionId,
            retrieveError: 'Failed to retrieve order details'
          })
        }
      } else {
        // Return payment and confirmation data
        return NextResponse.json({
          success: true,
          paymentResult: paymentResult,
          confirmation: confirmationData,
          orderDetails: null,
          transactionId: paymentResult.data.ProcessPayment.transactionId
        })
      }
    } else {
      // Payment failed
      return NextResponse.json({
        success: false,
        paymentResult: paymentResult,
        error: paymentResult.data?.ProcessPayment?.message || 'Payment failed'
      })
    }

  } catch (error) {
    console.error('Payment and confirmation API error:', error)
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal server error'
    return NextResponse.json(
      { error: errorMessage, success: false },
      { status: 500 }
    )
  }
}
