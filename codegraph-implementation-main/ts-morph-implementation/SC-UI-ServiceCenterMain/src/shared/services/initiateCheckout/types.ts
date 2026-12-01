export interface CartItem {
  flight: any
  segments: any[]
  sku: any
  flights: any
}

export interface InitiateCheckoutRequest {
  skuIds: string[]
  agentId: string
  airlineId: string
}

export interface PassengerInfo {
  passengerId: string
  passengerTypeCode: string
}

export interface InitiateCheckoutResponse {
  airofferid: string
  cartId: string
  checkoutId: string
  passengers: PassengerInfo[]
}

export interface GraphQLCheckoutResponse {
  data: {
    InitateCheckout: InitiateCheckoutResponse
  }
}
