/**
 * Payment Service Type Definitions
 */

export interface CheckoutData {
  checkoutId: string
  passengers?: PassengerData[]
}

export interface PassengerData {
  id?: string
  firstName?: string
  lastName?: string
}

export interface OrderDetails {
  id: string
  status?: string
}

export interface Bound {
  id?: string
  origin?: string
  destination?: string
  departureDate?: string
}

export interface CollapsibleSections {
  payment: boolean
  orderConfirmation: boolean
  [key: string]: boolean
}

export interface ProcessPaymentConfirmationParams {
  checkoutData: CheckoutData
  orderDetails: OrderDetails
  bounds: Bound[]
  collapsibleSections: CollapsibleSections
  setRetrieveOrderDetails: (data: RetrieveOrderDetails | null) => void
  setBookingStep: (step: string) => void
  setCollapsibleSections: (sections: CollapsibleSections) => void
  setCartOpen: (open: boolean) => void
  clearCart: () => void
  setLastSearchPassengers: (passengers: PassengerData[]) => void
  setEditingPassengerKey: (key: string | null) => void
  setCartItemBeingChanged: (item: CartItem | null) => void
  setBoundBeingEdited: (bound: Bound | null) => void
  setBoundsOrderConfig: (bounds: Bound[]) => void
}

export interface RetrieveOrderDetails {
  id?: string
  status?: string
  // Add other fields as needed
}

export interface CartItem {
  id?: string
  type?: string
  // Add other fields as needed
}
