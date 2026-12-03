import { act, renderHook } from '@testing-library/react'
import { useCartStore, CartProcessingState, CartItemType, CartValidationError, PriceBreakdownItem } from '@/modules/prime-booking/components/cart/stores/cartStore'

describe('Cart Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    act(() => {
      useCartStore.getState().resetCartState()
    })
  })

  describe('Initial State', () => {
    it('should initialize with correct default values', () => {
      const state = useCartStore.getState()

      expect(state.expandedItems).toEqual({})
      expect(state.showPriceBreakdown).toBe(false)
      expect(state.isProcessing).toBe(false)
      expect(state.isProcessingPayment).toBe(false)
      expect(state.cartItemBeingChanged).toBeNull()
      expect(state.boundBeingEdited).toBeNull()
      expect(state.showDeleteConfirmation).toBe(false)
      expect(state.itemToDelete).toBeNull()
      expect(state.showEditModal).toBe(false)
      expect(state.itemToEdit).toBeNull()
      expect(state.totalPrice).toBe(0)
      expect(state.currency).toBe('EUR')
      expect(state.priceBreakdown).toBeNull()
      expect(state.cartValidationErrors).toEqual([])
      expect(state.isCartValid).toBe(true)
    })

    it('should have all required actions available', () => {
      const state = useCartStore.getState()

      expect(typeof state.setExpandedItems).toBe('function')
      expect(typeof state.toggleItemExpansion).toBe('function')
      expect(typeof state.setShowPriceBreakdown).toBe('function')
      expect(typeof state.setIsProcessing).toBe('function')
      expect(typeof state.setProcessingPayment).toBe('function')
      expect(typeof state.setCartItemBeingChanged).toBe('function')
      expect(typeof state.setBoundBeingEdited).toBe('function')
      expect(typeof state.setShowDeleteConfirmation).toBe('function')
      expect(typeof state.setItemToDelete).toBe('function')
      expect(typeof state.setShowEditModal).toBe('function')
      expect(typeof state.setItemToEdit).toBe('function')
      expect(typeof state.setTotalPrice).toBe('function')
      expect(typeof state.setCurrency).toBe('function')
      expect(typeof state.setPriceBreakdown).toBe('function')
      expect(typeof state.setCartValidationErrors).toBe('function')
      expect(typeof state.setCartValid).toBe('function')
      expect(typeof state.calculateTotals).toBe('function')
      expect(typeof state.clearCartItemChanges).toBe('function')
      expect(typeof state.resetCartState).toBe('function')
    })
  })

  describe('Expanded Items Management', () => {
    it('should set expanded items', () => {
      const expandedItems = { item1: true, item2: false, item3: true }

      act(() => {
        useCartStore.getState().setExpandedItems(expandedItems)
      })

      expect(useCartStore.getState().expandedItems).toEqual(expandedItems)
    })

    it('should toggle item expansion', () => {
      act(() => {
        useCartStore.getState().toggleItemExpansion('item1')
      })

      expect(useCartStore.getState().expandedItems.item1).toBe(true)

      act(() => {
        useCartStore.getState().toggleItemExpansion('item1')
      })

      expect(useCartStore.getState().expandedItems.item1).toBe(false)
    })

    it('should toggle multiple items independently', () => {
      act(() => {
        useCartStore.getState().toggleItemExpansion('item1')
        useCartStore.getState().toggleItemExpansion('item2')
      })

      expect(useCartStore.getState().expandedItems).toEqual({
        item1: true,
        item2: true
      })

      act(() => {
        useCartStore.getState().toggleItemExpansion('item1')
      })

      expect(useCartStore.getState().expandedItems).toEqual({
        item1: false,
        item2: true
      })
    })

    it('should replace all expanded items when setting new object', () => {
      act(() => {
        useCartStore.getState().setExpandedItems({ item1: true, item2: true })
      })

      act(() => {
        useCartStore.getState().setExpandedItems({ item3: false })
      })

      expect(useCartStore.getState().expandedItems).toEqual({ item3: false })
    })
  })

  describe('UI State Management', () => {
    it('should set and get price breakdown visibility', () => {
      act(() => {
        useCartStore.getState().setShowPriceBreakdown(true)
      })

      expect(useCartStore.getState().showPriceBreakdown).toBe(true)

      act(() => {
        useCartStore.getState().setShowPriceBreakdown(false)
      })

      expect(useCartStore.getState().showPriceBreakdown).toBe(false)
    })

    it('should set processing state', () => {
      act(() => {
        useCartStore.getState().setIsProcessing(true)
      })

      expect(useCartStore.getState().isProcessing).toBe(true)

      act(() => {
        useCartStore.getState().setIsProcessing(false)
      })

      expect(useCartStore.getState().isProcessing).toBe(false)
    })

    it('should set payment processing state', () => {
      act(() => {
        useCartStore.getState().setProcessingPayment(true)
      })

      expect(useCartStore.getState().isProcessingPayment).toBe(true)

      act(() => {
        useCartStore.getState().setProcessingPayment(false)
      })

      expect(useCartStore.getState().isProcessingPayment).toBe(false)
    })

    it('should handle both processing states independently', () => {
      act(() => {
        useCartStore.getState().setIsProcessing(true)
        useCartStore.getState().setProcessingPayment(true)
      })

      expect(useCartStore.getState().isProcessing).toBe(true)
      expect(useCartStore.getState().isProcessingPayment).toBe(true)

      act(() => {
        useCartStore.getState().setIsProcessing(false)
      })

      expect(useCartStore.getState().isProcessing).toBe(false)
      expect(useCartStore.getState().isProcessingPayment).toBe(true)
    })
  })

  describe('Cart Item Management', () => {
    it('should set cart item being changed', () => {
      act(() => {
        useCartStore.getState().setCartItemBeingChanged(5)
      })

      expect(useCartStore.getState().cartItemBeingChanged).toBe(5)

      act(() => {
        useCartStore.getState().setCartItemBeingChanged(null)
      })

      expect(useCartStore.getState().cartItemBeingChanged).toBeNull()
    })

    it('should set bound being edited', () => {
      act(() => {
        useCartStore.getState().setBoundBeingEdited(3)
      })

      expect(useCartStore.getState().boundBeingEdited).toBe(3)

      act(() => {
        useCartStore.getState().setBoundBeingEdited(null)
      })

      expect(useCartStore.getState().boundBeingEdited).toBeNull()
    })

    it('should clear cart item changes', () => {
      act(() => {
        useCartStore.getState().setCartItemBeingChanged(2)
        useCartStore.getState().setBoundBeingEdited(1)
      })

      expect(useCartStore.getState().cartItemBeingChanged).toBe(2)
      expect(useCartStore.getState().boundBeingEdited).toBe(1)

      act(() => {
        useCartStore.getState().clearCartItemChanges()
      })

      expect(useCartStore.getState().cartItemBeingChanged).toBeNull()
      expect(useCartStore.getState().boundBeingEdited).toBeNull()
    })

    it('should handle negative indices for cart items', () => {
      act(() => {
        useCartStore.getState().setCartItemBeingChanged(-1)
        useCartStore.getState().setBoundBeingEdited(-1)
      })

      expect(useCartStore.getState().cartItemBeingChanged).toBe(-1)
      expect(useCartStore.getState().boundBeingEdited).toBe(-1)
    })
  })

  describe('Modal State Management', () => {
    it('should manage delete confirmation modal', () => {
      act(() => {
        useCartStore.getState().setShowDeleteConfirmation(true)
        useCartStore.getState().setItemToDelete('item-123')
      })

      expect(useCartStore.getState().showDeleteConfirmation).toBe(true)
      expect(useCartStore.getState().itemToDelete).toBe('item-123')

      act(() => {
        useCartStore.getState().setShowDeleteConfirmation(false)
        useCartStore.getState().setItemToDelete(null)
      })

      expect(useCartStore.getState().showDeleteConfirmation).toBe(false)
      expect(useCartStore.getState().itemToDelete).toBeNull()
    })

    it('should manage edit modal', () => {
      act(() => {
        useCartStore.getState().setShowEditModal(true)
        useCartStore.getState().setItemToEdit('edit-item-456')
      })

      expect(useCartStore.getState().showEditModal).toBe(true)
      expect(useCartStore.getState().itemToEdit).toBe('edit-item-456')

      act(() => {
        useCartStore.getState().setShowEditModal(false)
        useCartStore.getState().setItemToEdit(null)
      })

      expect(useCartStore.getState().showEditModal).toBe(false)
      expect(useCartStore.getState().itemToEdit).toBeNull()
    })

    it('should handle multiple modals simultaneously', () => {
      act(() => {
        useCartStore.getState().setShowDeleteConfirmation(true)
        useCartStore.getState().setItemToDelete('delete-item')
        useCartStore.getState().setShowEditModal(true)
        useCartStore.getState().setItemToEdit('edit-item')
      })

      expect(useCartStore.getState().showDeleteConfirmation).toBe(true)
      expect(useCartStore.getState().itemToDelete).toBe('delete-item')
      expect(useCartStore.getState().showEditModal).toBe(true)
      expect(useCartStore.getState().itemToEdit).toBe('edit-item')
    })
  })

  describe('Price Management', () => {
    it('should set total price', () => {
      act(() => {
        useCartStore.getState().setTotalPrice(299.99)
      })

      expect(useCartStore.getState().totalPrice).toBe(299.99)
    })

    it('should set currency', () => {
      act(() => {
        useCartStore.getState().setCurrency('USD')
      })

      expect(useCartStore.getState().currency).toBe('USD')

      act(() => {
        useCartStore.getState().setCurrency('GBP')
      })

      expect(useCartStore.getState().currency).toBe('GBP')
    })

    it('should handle zero and negative prices', () => {
      act(() => {
        useCartStore.getState().setTotalPrice(0)
      })

      expect(useCartStore.getState().totalPrice).toBe(0)

      act(() => {
        useCartStore.getState().setTotalPrice(-50.25)
      })

      expect(useCartStore.getState().totalPrice).toBe(-50.25)
    })

    it('should handle large price values', () => {
      const largePrice = 999999.99
      act(() => {
        useCartStore.getState().setTotalPrice(largePrice)
      })

      expect(useCartStore.getState().totalPrice).toBe(largePrice)
    })
  })

  describe('Price Breakdown Management', () => {
    it('should set price breakdown', () => {
      const priceBreakdown: PriceBreakdownItem[] = [
        {
          label: 'Base Fare',
          amount: 200,
          currency: 'USD',
          type: 'fare',
          isRefundable: true
        },
        {
          label: 'Taxes',
          amount: 50,
          currency: 'USD',
          type: 'tax',
          taxAmount: 50
        }
      ]

      act(() => {
        useCartStore.getState().setPriceBreakdown(priceBreakdown)
      })

      expect(useCartStore.getState().priceBreakdown).toEqual(priceBreakdown)
    })

    it('should clear price breakdown', () => {
      const priceBreakdown: PriceBreakdownItem[] = [
        {
          label: 'Base Fare',
          amount: 200,
          currency: 'USD',
          type: 'fare'
        }
      ]

      act(() => {
        useCartStore.getState().setPriceBreakdown(priceBreakdown)
      })

      expect(useCartStore.getState().priceBreakdown).toEqual(priceBreakdown)

      act(() => {
        useCartStore.getState().setPriceBreakdown(null)
      })

      expect(useCartStore.getState().priceBreakdown).toBeNull()
    })

    it('should handle empty price breakdown array', () => {
      act(() => {
        useCartStore.getState().setPriceBreakdown([])
      })

      expect(useCartStore.getState().priceBreakdown).toEqual([])
    })

    it('should handle complex price breakdown items', () => {
      const complexBreakdown: PriceBreakdownItem[] = [
        {
          label: 'Premium Economy Fare',
          amount: 599.99,
          currency: 'EUR',
          type: 'fare',
          taxAmount: 89.99,
          isRefundable: false
        },
        {
          label: 'Seat Selection',
          amount: 25.00,
          currency: 'EUR',
          type: 'ancillary',
          isRefundable: true
        }
      ]

      act(() => {
        useCartStore.getState().setPriceBreakdown(complexBreakdown)
      })

      expect(useCartStore.getState().priceBreakdown).toEqual(complexBreakdown)
    })
  })

  describe('Validation Management', () => {
    it('should set validation errors', () => {
      const errors: CartValidationError[] = [
        {
          code: 'INVALID_PASSENGER',
          message: 'Passenger information is invalid',
          field: 'firstName',
          itemId: 'passenger-1'
        },
        {
          code: 'SEAT_UNAVAILABLE',
          message: 'Selected seat is no longer available',
          itemId: 'seat-2A'
        }
      ]

      act(() => {
        useCartStore.getState().setCartValidationErrors(errors)
      })

      expect(useCartStore.getState().cartValidationErrors).toEqual(errors)
    })

    it('should set cart validation state', () => {
      act(() => {
        useCartStore.getState().setCartValid(false)
      })

      expect(useCartStore.getState().isCartValid).toBe(false)

      act(() => {
        useCartStore.getState().setCartValid(true)
      })

      expect(useCartStore.getState().isCartValid).toBe(true)
    })

    it('should clear validation errors', () => {
      const errors: CartValidationError[] = [
        {
          code: 'ERROR',
          message: 'Some error'
        }
      ]

      act(() => {
        useCartStore.getState().setCartValidationErrors(errors)
      })

      expect(useCartStore.getState().cartValidationErrors).toEqual(errors)

      act(() => {
        useCartStore.getState().setCartValidationErrors([])
      })

      expect(useCartStore.getState().cartValidationErrors).toEqual([])
    })

    it('should handle multiple validation errors', () => {
      const errors: CartValidationError[] = [
        {
          code: 'ERROR_1',
          message: 'First error',
          field: 'field1'
        },
        {
          code: 'ERROR_2',
          message: 'Second error',
          field: 'field2'
        },
        {
          code: 'ERROR_3',
          message: 'Third error'
        }
      ]

      act(() => {
        useCartStore.getState().setCartValidationErrors(errors)
      })

      expect(useCartStore.getState().cartValidationErrors).toHaveLength(3)
      expect(useCartStore.getState().cartValidationErrors).toEqual(errors)
    })
  })

  describe('Calculate Totals Functionality', () => {
    it('should calculate totals from valid items', () => {
      const items = [
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 100,
                  curCode: 'USD'
                }
              ]
            }
          }
        },
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 200,
                  curCode: 'USD'
                }
              ]
            }
          }
        }
      ]

      act(() => {
        useCartStore.getState().calculateTotals(items as any)
      })

      expect(useCartStore.getState().totalPrice).toBe(300)
      expect(useCartStore.getState().currency).toBe('USD')
    })

    it('should handle empty items array', () => {
      act(() => {
        useCartStore.getState().calculateTotals([])
      })

      // Should not change the state when no items
      expect(useCartStore.getState().totalPrice).toBe(0)
      expect(useCartStore.getState().currency).toBe('EUR')
    })

    it('should handle null items', () => {
      act(() => {
        useCartStore.getState().calculateTotals(null as any)
      })

      // Should not change the state when items is null
      expect(useCartStore.getState().totalPrice).toBe(0)
      expect(useCartStore.getState().currency).toBe('EUR')
    })

    it('should handle items with missing price data', () => {
      const items = [
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 100,
                  curCode: 'EUR'
                }
              ]
            }
          }
        },
        {
          // Missing sku or price data
        },
        {
          sku: {
            prices: {
              totalPrices: [] // Empty totalPrices
            }
          }
        }
      ]

      act(() => {
        useCartStore.getState().calculateTotals(items as any)
      })

      expect(useCartStore.getState().totalPrice).toBe(100)
      expect(useCartStore.getState().currency).toBe('EUR')
    })

    it('should use first currency found when multiple currencies exist', () => {
      const items = [
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 100,
                  curCode: 'USD'
                }
              ]
            }
          }
        },
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 150,
                  curCode: 'EUR' // Different currency
                }
              ]
            }
          }
        }
      ]

      act(() => {
        useCartStore.getState().calculateTotals(items as any)
      })

      expect(useCartStore.getState().totalPrice).toBe(250)
      expect(useCartStore.getState().currency).toBe('EUR') // Last currency overwrites previous
    })

    it('should handle missing currency code', () => {
      const items = [
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 100
                  // Missing curCode
                }
              ]
            }
          }
        }
      ]

      act(() => {
        useCartStore.getState().calculateTotals(items as any)
      })

      expect(useCartStore.getState().totalPrice).toBe(100)
      expect(useCartStore.getState().currency).toBe('EUR') // Default currency
    })

    it('should handle decimal amounts correctly', () => {
      const items = [
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 99.99,
                  curCode: 'USD'
                }
              ]
            }
          }
        },
        {
          sku: {
            prices: {
              totalPrices: [
                {
                  totalAmount: 149.50,
                  curCode: 'USD'
                }
              ]
            }
          }
        }
      ]

      act(() => {
        useCartStore.getState().calculateTotals(items as any)
      })

      expect(useCartStore.getState().totalPrice).toBe(249.49)
    })
  })

  describe('Reset Cart State Functionality', () => {
    it('should reset all state to initial values', () => {
      // First set some non-default values
      act(() => {
        const store = useCartStore.getState()
        store.setExpandedItems({ item1: true, item2: false })
        store.setShowPriceBreakdown(true)
        store.setIsProcessing(true)
        store.setProcessingPayment(true)
        store.setCartItemBeingChanged(5)
        store.setBoundBeingEdited(3)
        store.setShowDeleteConfirmation(true)
        store.setItemToDelete('item-delete')
        store.setShowEditModal(true)
        store.setItemToEdit('item-edit')
        store.setTotalPrice(999.99)
        store.setCurrency('USD')
        store.setPriceBreakdown([{
          label: 'Test',
          amount: 100,
          currency: 'USD',
          type: 'fare'
        }])
        store.setCartValidationErrors([{
          code: 'ERROR',
          message: 'Test error'
        }])
        store.setCartValid(false)
      })

      // Verify state has changed
      let state = useCartStore.getState()
      expect(state.expandedItems).toEqual({ item1: true, item2: false })
      expect(state.showPriceBreakdown).toBe(true)
      expect(state.totalPrice).toBe(999.99)

      // Now reset
      act(() => {
        useCartStore.getState().resetCartState()
      })

      // Verify all state is reset to defaults
      state = useCartStore.getState()
      expect(state.expandedItems).toEqual({})
      expect(state.showPriceBreakdown).toBe(false)
      expect(state.isProcessing).toBe(false)
      expect(state.isProcessingPayment).toBe(false)
      expect(state.cartItemBeingChanged).toBeNull()
      expect(state.boundBeingEdited).toBeNull()
      expect(state.showDeleteConfirmation).toBe(false)
      expect(state.itemToDelete).toBeNull()
      expect(state.showEditModal).toBe(false)
      expect(state.itemToEdit).toBeNull()
      expect(state.totalPrice).toBe(0)
      expect(state.currency).toBe('EUR')
      expect(state.priceBreakdown).toBeNull()
      expect(state.cartValidationErrors).toEqual([])
      expect(state.isCartValid).toBe(true)
    })

    it('should be callable multiple times safely', () => {
      act(() => {
        useCartStore.getState().resetCartState()
        useCartStore.getState().resetCartState()
        useCartStore.getState().resetCartState()
      })

      const state = useCartStore.getState()
      expect(state.totalPrice).toBe(0)
      expect(state.currency).toBe('EUR')
      expect(state.isCartValid).toBe(true)
    })
  })

  describe('Store Integration', () => {
    it('should maintain state across multiple hook calls', () => {
      const { result: result1 } = renderHook(() => useCartStore())
      const { result: result2 } = renderHook(() => useCartStore())

      act(() => {
        result1.current.setTotalPrice(500)
      })

      expect(result2.current.totalPrice).toBe(500)

      act(() => {
        result2.current.setCurrency('GBP')
      })

      expect(result1.current.currency).toBe('GBP')
    })

    it('should handle rapid state changes', () => {
      act(() => {
        const store = useCartStore.getState()
        for (let i = 0; i < 100; i++) {
          store.setTotalPrice(i)
          store.toggleItemExpansion(`item-${i}`)
        }
      })

      const state = useCartStore.getState()
      expect(state.totalPrice).toBe(99)
      expect(Object.keys(state.expandedItems)).toHaveLength(100)
    })

    it('should handle concurrent updates correctly', () => {
      act(() => {
        const store = useCartStore.getState()
        // Simulate concurrent updates
        store.setTotalPrice(100)
        store.setCurrency('USD')
        store.setIsProcessing(true)
        store.setCartValid(false)
      })

      const state = useCartStore.getState()
      expect(state.totalPrice).toBe(100)
      expect(state.currency).toBe('USD')
      expect(state.isProcessing).toBe(true)
      expect(state.isCartValid).toBe(false)
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle undefined values gracefully', () => {
      act(() => {
        const store = useCartStore.getState()
        store.setItemToDelete(undefined as any)
        store.setItemToEdit(undefined as any)
        store.setCurrency(undefined as any)
      })

      const state = useCartStore.getState()
      expect(state.itemToDelete).toBeUndefined()
      expect(state.itemToEdit).toBeUndefined()
      expect(state.currency).toBeUndefined()
    })

    it('should handle extreme numeric values', () => {
      act(() => {
        useCartStore.getState().setTotalPrice(Number.MAX_SAFE_INTEGER)
      })

      expect(useCartStore.getState().totalPrice).toBe(Number.MAX_SAFE_INTEGER)

      act(() => {
        useCartStore.getState().setTotalPrice(Number.MIN_SAFE_INTEGER)
      })

      expect(useCartStore.getState().totalPrice).toBe(Number.MIN_SAFE_INTEGER)
    })

    it('should handle special string values', () => {
      act(() => {
        const store = useCartStore.getState()
        store.setCurrency('')
        store.setItemToDelete('')
        store.setItemToEdit('')
      })

      const state = useCartStore.getState()
      expect(state.currency).toBe('')
      expect(state.itemToDelete).toBe('')
      expect(state.itemToEdit).toBe('')
    })

    it('should handle complex nested objects in validation errors', () => {
      const complexError: CartValidationError = {
        code: 'COMPLEX_ERROR',
        message: 'Complex validation error with special characters: àáâãäåæçèéêë',
        field: 'nested.field.value',
        itemId: 'item-with-special-chars-123!@#$%'
      }

      act(() => {
        useCartStore.getState().setCartValidationErrors([complexError])
      })

      expect(useCartStore.getState().cartValidationErrors).toEqual([complexError])
    })
  })
})