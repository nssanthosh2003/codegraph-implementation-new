export interface CartItem {
  flight: any
  segments: any[]
  sku: any
  flights: any
}

export interface BookingRequest {
  cartItems: CartItem[]
}

export interface OrderData {
  orderId: string
  referenceId: string
  creationDate: string
  agentId: string
  channel: string
  paymentStatus: string
  payByDate: string
  primaryContact: {
    name: string
    address: string
    phone: string
    email?: string
  }
  outbound: {
    flight: any
    segments: any[]
    sku: any
    flights: any
  }
  inbound?: {
    flight: any
    segments: any[]
    sku: any
    flights: any
  } | null
  priceSummary: {
    total: number
    currency: string
    breakdown: {
      fare: number
      fareTaxes: number
      services: number
      serviceTaxes: number
      fees: number
    }
  }
}

export interface BookingResponse {
  order: OrderData
}
