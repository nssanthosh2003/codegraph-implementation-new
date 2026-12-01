import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { RawBound } from '@/shared/services/flightSearch/types'

export enum CartProcessingState {
  IDLE = 'idle',
  PROCESSING = 'processing',
  PROCESSING_PAYMENT = 'processing_payment',
  ERROR = 'error'
}

export enum CartItemType {
  FLIGHT = 'flight',
  SEAT = 'seat',
  SERVICE = 'service',
  INSURANCE = 'insurance'
}

export interface CartItem {
  id: string
  type: CartItemType
  sku?: RawBound['sku']
  isSelected: boolean
  isEditable: boolean
  isDeletable: boolean
}

export interface PriceBreakdownItem {
  label: string
  amount: number
  currency: string
  type: string
  taxAmount?: number
  isRefundable?: boolean
}

export interface CartValidationError {
  code: string
  message: string
  field?: string
  itemId?: string
}

export interface CartStoreState {
  expandedItems: Record<string, boolean>
  showPriceBreakdown: boolean
  isProcessing: boolean
  isProcessingPayment: boolean
  cartItemBeingChanged: number | null
  boundBeingEdited: number | null
  showDeleteConfirmation: boolean
  itemToDelete: string | null
  showEditModal: boolean
  itemToEdit: string | null
  totalPrice: number
  currency: string
  priceBreakdown: PriceBreakdownItem[] | null
  cartValidationErrors: CartValidationError[]
  isCartValid: boolean
}

export interface CartStoreActions {
  setExpandedItems: (items: Record<string, boolean>) => void
  toggleItemExpansion: (itemId: string) => void
  setShowPriceBreakdown: (show: boolean) => void
  setIsProcessing: (processing: boolean) => void
  setProcessingPayment: (processing: boolean) => void
  setCartItemBeingChanged: (item: number | null) => void
  setBoundBeingEdited: (bound: number | null) => void
  setShowDeleteConfirmation: (show: boolean) => void
  setItemToDelete: (item: string | null) => void
  setShowEditModal: (show: boolean) => void
  setItemToEdit: (item: string | null) => void
  setTotalPrice: (price: number) => void
  setCurrency: (currency: string) => void
  setPriceBreakdown: (breakdown: PriceBreakdownItem[] | null) => void
  setCartValidationErrors: (errors: CartValidationError[]) => void
  setCartValid: (valid: boolean) => void
  calculateTotals: (items: RawBound[]) => void
  clearCartItemChanges: () => void
  resetCartState: () => void
}

export interface CartStore extends CartStoreState, CartStoreActions {}

export const useCartStore = create<CartStore>()(
    immer((set, get) => ({
        // Local cart UI state
        expandedItems: {},
        showPriceBreakdown: false,
        isProcessing: false,
        isProcessingPayment: false,
        
        // Cart item management
        cartItemBeingChanged: null,
        boundBeingEdited: null,
        
        // UI state for cart interactions
        showDeleteConfirmation: false,
        itemToDelete: null,
        showEditModal: false,
        itemToEdit: null,
        
        // Price calculation state
        totalPrice: 0,
        currency: 'EUR',
        priceBreakdown: null,
        
        // Local validation state
        cartValidationErrors: [],
        isCartValid: true,
        
        // Actions
        setExpandedItems: (items) => {
            set((state) => {
                state.expandedItems = items
            })
        },
        toggleItemExpansion: (itemId) => {
            set((state) => {
                state.expandedItems[itemId] = !state.expandedItems[itemId]
            })
        },
        setShowPriceBreakdown: (show) => {
            set((state) => {
                state.showPriceBreakdown = show
            })
        },
        setIsProcessing: (processing) => {
            set((state) => {
                state.isProcessing = processing
            })
        },
        setProcessingPayment: (processing) => {
            set((state) => {
                state.isProcessingPayment = processing
            })
        },
        setCartItemBeingChanged: (item) => {
            set((state) => {
                state.cartItemBeingChanged = item
            })
        },
        setBoundBeingEdited: (bound) => {
            set((state) => {
                state.boundBeingEdited = bound
            })
        },
        setShowDeleteConfirmation: (show) => {
            set((state) => {
                state.showDeleteConfirmation = show
            })
        },
        setItemToDelete: (item) => {
            set((state) => {
                state.itemToDelete = item
            })
        },
        setShowEditModal: (show) => {
            set((state) => {
                state.showEditModal = show
            })
        },
        setItemToEdit: (item) => {
            set((state) => {
                state.itemToEdit = item
            })
        },
        setTotalPrice: (price) => {
            set((state) => {
                state.totalPrice = price
            })
        },
        setCurrency: (currency) => {
            set((state) => {
                state.currency = currency
            })
        },
        setPriceBreakdown: (breakdown) => {
            set((state) => {
                state.priceBreakdown = breakdown
            })
        },
        setCartValidationErrors: (errors) => {
            set((state) => {
                state.cartValidationErrors = errors
            })
        },
        setCartValid: (valid) => {
            set((state) => {
                state.isCartValid = valid
            })
        },
        calculateTotals: (items) => {
            set((state) => {
                if (!items?.length) return
                let total = 0
                let currency = 'EUR'
                
                items.forEach((item: any) => {
                    if (item?.sku?.prices?.totalPrices?.[0]) {
                        total += item.sku.prices.totalPrices[0].totalAmount
                        currency = item.sku.prices.totalPrices[0].curCode || currency
                    }
                })
                
                state.totalPrice = total
                state.currency = currency
            })
        },
        clearCartItemChanges: () => {
            set((state) => {
                state.cartItemBeingChanged = null
                state.boundBeingEdited = null
            })
        },
        resetCartState: () => {
            set((state) => {
                state.expandedItems = {}
                state.showPriceBreakdown = false
                state.isProcessing = false
                state.isProcessingPayment = false
                state.cartItemBeingChanged = null
                state.boundBeingEdited = null
                state.showDeleteConfirmation = false
                state.itemToDelete = null
                state.showEditModal = false
                state.itemToEdit = null
                state.totalPrice = 0
                state.currency = 'EUR'
                state.priceBreakdown = null
                state.cartValidationErrors = []
                state.isCartValid = true
            })
        },
    }))
)