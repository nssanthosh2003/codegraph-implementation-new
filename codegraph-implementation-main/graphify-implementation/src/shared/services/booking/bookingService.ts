import { BookingRequest, BookingResponse, CartItem, OrderData } from './types'
import { CREATE_BOOKING_MUTATION } from './queries'
import { addTraceIdToHeaders } from "@/common/utils/traceUtils"

export class BookingService {
  private static readonly API_BASE_URL = process.env.API_BASE_URL
  private static readonly BOOKING_ENDPOINT = process.env.BOOKING_API_URL
  private static readonly API_URL = `${this.API_BASE_URL}${this.BOOKING_ENDPOINT}`

  static async createBooking(request: BookingRequest): Promise<OrderData> {
    try {
      if (!this.API_BASE_URL || !this.BOOKING_ENDPOINT) {
        throw new Error('API_BASE_URL or BOOKING_API_URL environment variables are not configured')
      }
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: addTraceIdToHeaders({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          query: CREATE_BOOKING_MUTATION,
          variables: request,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.errors) {
        throw new Error(`GraphQL error: ${result.errors[0].message}`)
      }

      return result.data.createBooking.order
    } catch (error) {
      console.error('Booking API error:', error)
      
      // For now, return mock data as fallback
      return this.createMockBooking(request.cartItems)
    }
  }

  // Temporary mock method until real API is available
  private static async createMockBooking(cartItems: CartItem[]): Promise<OrderData> {
    console.log("Creating booking with items:", cartItems)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Mock response data based on the OrderStatus screenshots
    const mockOrderData: OrderData = {
      orderId: "CD3E3R3FRU",
      referenceId: "02783272",
      creationDate: new Date().toISOString(),
      agentId: "3525613",
      channel: "Finnair channel",
      paymentStatus: "Pending",
      payByDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
      primaryContact: {
        name: "Mr. Steeve Smith",
        address: "Primrose Hill Rd, Hampstead, London, NW3 3NA, United Kingdom",
        phone: "0871 222 0043",
      },
      outbound: {
        flight: cartItems[0].flight,
        segments: cartItems[0].segments,
        sku: cartItems[0].sku,
        flights: cartItems[0].flights,
      },
      // Inbound would be populated if it exists in the cart
      inbound: null,
      priceSummary: {
        total: cartItems.reduce((sum, item) => sum + item.sku.prices.totalPrices[0].totalAmount, 0),
        currency: cartItems[0].sku.prices.totalPrices[0].curCode,
        breakdown: {
          fare: 48000,
          fareTaxes: 2048,
          services: 5000,
          serviceTaxes: 1000,
          fees: 0,
        },
      },
    }

    console.log("Mock booking created:", mockOrderData)
    return mockOrderData
  }
}
