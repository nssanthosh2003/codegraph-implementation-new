/**
 * Comprehensive Unit Tests for useOrderConfirmation Hook
 * Tests prop handling, store integration, and fallback logic
 */

import { renderHook } from '@testing-library/react'
import { useOrderConfirmation, UseOrderConfirmationProps, UseOrderConfirmationReturn } from '@/modules/prime-booking/components/order-confirmation/hooks/useOrderConfirmation'

// Mock dependencies
jest.mock('@/store', () => ({
  useStore: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/stores/orderConfirmationStore', () => ({
  useOrderConfirmationStore: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils', () => ({
  orderConfirmationUtils: {
    formatDateTime: jest.fn(),
    formatDuration: jest.fn(),
    validateOrderData: jest.fn()
  }
}))

import { useStore } from '@/store'
import { useOrderConfirmationStore } from '@/modules/prime-booking/components/order-confirmation/stores/orderConfirmationStore'

const mockUseStore = useStore as jest.MockedFunction<typeof useStore>
const mockUseOrderConfirmationStore = useOrderConfirmationStore as jest.MockedFunction<typeof useOrderConfirmationStore>

describe('useOrderConfirmation Hook', () => {
  const mockGlobalStore = {
    retrieveOrderDetails: {
      orderId: 'STORE_ORD123',
      status: 'CONFIRMED'
    },
    passengers: [],
    flights: []
  }

  const mockOrderConfirmationStore = {
    orderData: null,
    isLoading: false,
    error: null,
    setOrderData: jest.fn(),
    clearError: jest.fn()
  }

  const mockOrderConfirmation = {
    orderId: 'ORD123',
    status: 'CONFIRMED',
    passengers: [
      {
        id: 'P1',
        firstName: 'John',
        lastName: 'Doe'
      }
    ],
    flights: [
      {
        id: 'F1',
        origin: 'NYC',
        destination: 'LAX'
      }
    ]
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockUseStore.mockReturnValue(mockGlobalStore)
    mockUseOrderConfirmationStore.mockReturnValue(mockOrderConfirmationStore)
  })

  describe('Initialization', () => {
    it('initializes with empty props object', () => {
      const { result } = renderHook(() => useOrderConfirmation({}))
      
      expect(result.current).toBeDefined()
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      expect(result.current.orderConfirmation).toBeNull()
    })

    it('initializes with null props', () => {
      const { result } = renderHook(() => useOrderConfirmation(null))
      
      expect(result.current).toBeDefined()
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      expect(result.current.orderConfirmation).toBeNull()
    })

    it('initializes with undefined props', () => {
      const { result } = renderHook(() => useOrderConfirmation(undefined))
      
      expect(result.current).toBeDefined()
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      expect(result.current.orderConfirmation).toBeNull()
    })

    it('initializes without any parameters', () => {
      const { result } = renderHook(() => useOrderConfirmation())
      
      expect(result.current).toBeDefined()
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      expect(result.current.orderConfirmation).toBeNull()
    })

    it('calls required store hooks', () => {
      renderHook(() => useOrderConfirmation())
      
      expect(mockUseStore).toHaveBeenCalled()
      expect(mockUseOrderConfirmationStore).toHaveBeenCalled()
    })
  })

  describe('Props Handling', () => {
    it('uses provided orderConfirmation prop', () => {
      const props: UseOrderConfirmationProps = {
        orderConfirmation: mockOrderConfirmation
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
    })

    it('uses provided retrieveOrderDetails prop', () => {
      const mockRetrieveOrderDetails = {
        orderId: 'PROP_ORD456',
        status: 'PENDING'
      }
      
      const props: UseOrderConfirmationProps = {
        retrieveOrderDetails: mockRetrieveOrderDetails
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.retrieveOrderDetails).toBe(mockRetrieveOrderDetails)
    })

    it('uses both props when provided', () => {
      const mockRetrieveOrderDetails = {
        orderId: 'PROP_ORD456',
        status: 'PENDING'
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: mockOrderConfirmation,
        retrieveOrderDetails: mockRetrieveOrderDetails
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
      expect(result.current.retrieveOrderDetails).toBe(mockRetrieveOrderDetails)
    })

    it('handles orderConfirmation set to null explicitly', () => {
      const props: UseOrderConfirmationProps = {
        orderConfirmation: null
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBeNull()
    })

    it('handles retrieveOrderDetails set to null explicitly', () => {
      const props: UseOrderConfirmationProps = {
        retrieveOrderDetails: null
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      // null uses ?? so falls back to store value
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
    })

    it('handles empty orderConfirmation object', () => {
      const props: UseOrderConfirmationProps = {
        orderConfirmation: {} as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toEqual({})
    })
  })

  describe('Store Fallback Logic', () => {
    it('falls back to store when retrieveOrderDetails not provided', () => {
      const props: UseOrderConfirmationProps = {
        orderConfirmation: mockOrderConfirmation
        // retrieveOrderDetails not provided
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
    })

    it('falls back to null when orderConfirmation not provided', () => {
      const props: UseOrderConfirmationProps = {
        retrieveOrderDetails: { orderId: 'PROP123' }
        // orderConfirmation not provided
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBeNull()
    })

    it('handles undefined store values gracefully', () => {
      mockUseStore.mockReturnValue({
        retrieveOrderDetails: undefined
      } as any)
      
      const { result } = renderHook(() => useOrderConfirmation())
      
      expect(result.current.retrieveOrderDetails).toBeUndefined()
      expect(result.current.orderConfirmation).toBeNull()
    })

    it('handles null store values gracefully', () => {
      mockUseStore.mockReturnValue({
        retrieveOrderDetails: null
      } as any)
      
      const { result } = renderHook(() => useOrderConfirmation())
      
      expect(result.current.retrieveOrderDetails).toBeNull()
    })

    it('prioritizes props over store values', () => {
      const propRetrieveOrderDetails = { orderId: 'PROP_ORD789' }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: mockOrderConfirmation,
        retrieveOrderDetails: propRetrieveOrderDetails
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.retrieveOrderDetails).toBe(propRetrieveOrderDetails)
      expect(result.current.retrieveOrderDetails).not.toBe(mockGlobalStore.retrieveOrderDetails)
    })
  })

  describe('Return Interface', () => {
    it('returns correctly typed interface', () => {
      const { result } = renderHook(() => useOrderConfirmation())
      
      const hookReturn: UseOrderConfirmationReturn = result.current
      
      expect(hookReturn).toHaveProperty('retrieveOrderDetails')
      expect(hookReturn).toHaveProperty('orderConfirmation')
    })

    it('maintains consistent return structure across calls', () => {
      const { result, rerender } = renderHook(() => useOrderConfirmation())
      
      const initialKeys = Object.keys(result.current)
      
      rerender()
      
      const rerenderKeys = Object.keys(result.current)
      
      expect(initialKeys).toEqual(rerenderKeys)
      expect(initialKeys).toEqual(['retrieveOrderDetails', 'orderConfirmation'])
    })
  })

  describe('Props Changes', () => {
    it('responds to orderConfirmation prop changes', () => {
      let props: UseOrderConfirmationProps = {
        orderConfirmation: mockOrderConfirmation
      }
      
      const { result, rerender } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
      
      const newOrderConfirmation = {
        ...mockOrderConfirmation,
        orderId: 'NEW_ORD456'
      }
      
      props = { orderConfirmation: newOrderConfirmation }
      rerender()
      
      expect(result.current.orderConfirmation).toBe(newOrderConfirmation)
    })

    it('responds to retrieveOrderDetails prop changes', () => {
      let props: UseOrderConfirmationProps = {
        retrieveOrderDetails: { orderId: 'INITIAL' }
      }
      
      const { result, rerender } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.retrieveOrderDetails.orderId).toBe('INITIAL')
      
      props = { retrieveOrderDetails: { orderId: 'UPDATED' } }
      rerender()
      
      expect(result.current.retrieveOrderDetails.orderId).toBe('UPDATED')
    })

    it('handles switching from props to null', () => {
      let props: UseOrderConfirmationProps = {
        orderConfirmation: mockOrderConfirmation,
        retrieveOrderDetails: { orderId: 'PROP123' }
      }
      
      const { result, rerender } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
      expect(result.current.retrieveOrderDetails.orderId).toBe('PROP123')
      
      props = {
        orderConfirmation: null,
        retrieveOrderDetails: null
      }
      rerender()
      
      expect(result.current.orderConfirmation).toBeNull()
      // null ?? store.retrieveOrderDetails returns store value
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
    })

    it('handles switching from null to props', () => {
      let props: UseOrderConfirmationProps = {
        orderConfirmation: null,
        retrieveOrderDetails: null
      }
      
      const { result, rerender } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBeNull()
      // null ?? store.retrieveOrderDetails returns store value
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      
      props = {
        orderConfirmation: mockOrderConfirmation,
        retrieveOrderDetails: { orderId: 'NEW123' }
      }
      rerender()
      
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
      expect(result.current.retrieveOrderDetails.orderId).toBe('NEW123')
    })
  })

  describe('Store Integration', () => {
    it('reflects store updates when using fallback', () => {
      const { result, rerender } = renderHook(() => useOrderConfirmation({}))
      
      expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      
      const newStoreData = {
        retrieveOrderDetails: { orderId: 'UPDATED_STORE_ORD' },
        passengers: [],
        flights: []
      }
      
      mockUseStore.mockReturnValue(newStoreData)
      rerender()
      
      expect(result.current.retrieveOrderDetails).toBe(newStoreData.retrieveOrderDetails)
    })

    it('does not reflect store updates when props override', () => {
      const propRetrieveOrderDetails = { orderId: 'PROP_OVERRIDE' }
      const props: UseOrderConfirmationProps = {
        retrieveOrderDetails: propRetrieveOrderDetails
      }
      
      const { result, rerender } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.retrieveOrderDetails).toBe(propRetrieveOrderDetails)
      
      const newStoreData = {
        retrieveOrderDetails: { orderId: 'STORE_UPDATE' }
      }
      
      mockUseStore.mockReturnValue(newStoreData as any)
      rerender()
      
      expect(result.current.retrieveOrderDetails).toBe(propRetrieveOrderDetails)
      expect(result.current.retrieveOrderDetails).not.toBe(newStoreData.retrieveOrderDetails)
    })

    it('handles store hook returning null', () => {
      mockUseStore.mockReturnValue(null as any)
      
      // Hook crashes when store is null (store.retrieveOrderDetails throws)
      expect(() => {
        renderHook(() => useOrderConfirmation())
      }).toThrow()
      
      // Reset mock
      mockUseStore.mockReturnValue(mockGlobalStore)
    })

    it('handles orderConfirmationStore updates', () => {
      const updatedOrderConfirmationStore = {
        ...mockOrderConfirmationStore,
        orderData: { orderId: 'STORE_ORDER' },
        isLoading: true
      }
      
      mockUseOrderConfirmationStore.mockReturnValue(updatedOrderConfirmationStore)
      
      const { result } = renderHook(() => useOrderConfirmation())
      
      expect(mockUseOrderConfirmationStore).toHaveBeenCalled()
      // Hook should still work even if it doesn't directly use orderConfirmationStore data
      expect(result.current).toBeDefined()
    })
  })

  describe('Edge Cases', () => {
    it('handles complex orderConfirmation structures', () => {
      const complexOrderConfirmation = {
        orderId: 'COMPLEX_ORD',
        status: 'CONFIRMED',
        passengers: Array.from({ length: 10 }, (_, i) => ({
          id: `P${i}`,
          firstName: `Passenger${i}`
        })),
        flights: Array.from({ length: 5 }, (_, i) => ({
          id: `F${i}`,
          origin: `ORIGIN${i}`,
          destination: `DEST${i}`
        })),
        services: Array.from({ length: 20 }, (_, i) => ({
          id: `S${i}`,
          type: 'seat'
        }))
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: complexOrderConfirmation
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(complexOrderConfirmation)
      expect(result.current.orderConfirmation?.passengers).toHaveLength(10)
      expect(result.current.orderConfirmation?.flights).toHaveLength(5)
    })

    it('handles malformed orderConfirmation data', () => {
      const malformedOrder = {
        orderId: null,
        status: undefined,
        passengers: 'invalid',
        flights: 123
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: malformedOrder as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(malformedOrder)
    })

    it('handles rapid prop changes', () => {
      const orders = Array.from({ length: 10 }, (_, i) => ({
        orderId: `ORD${i}`,
        status: 'CONFIRMED'
      }))
      
      let currentOrder = 0
      const { result, rerender } = renderHook(() => 
        useOrderConfirmation({ orderConfirmation: orders[currentOrder] as any })
      )
      
      orders.forEach((order, index) => {
        currentOrder = index
        rerender()
        expect(result.current.orderConfirmation).toBe(order)
      })
    })

    it('handles multiple hook instances independently', () => {
      const { result: result1 } = renderHook(() => 
        useOrderConfirmation({ orderConfirmation: mockOrderConfirmation })
      )
      
      const { result: result2 } = renderHook(() => 
        useOrderConfirmation({ orderConfirmation: null })
      )
      
      expect(result1.current.orderConfirmation).toBe(mockOrderConfirmation)
      expect(result2.current.orderConfirmation).toBeNull()
    })

    it('maintains performance with frequent rerenders', () => {
      const { result, rerender } = renderHook(() => useOrderConfirmation())
      
      // Perform many rerenders
      for (let i = 0; i < 100; i++) {
        rerender()
        expect(result.current).toBeDefined()
        expect(result.current.retrieveOrderDetails).toBe(mockGlobalStore.retrieveOrderDetails)
      }
    })

    it('handles circular references in props', () => {
      const circularOrder: any = {
        orderId: 'CIRCULAR',
        status: 'CONFIRMED'
      }
      circularOrder.self = circularOrder
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: circularOrder
      }
      
      expect(() => {
        const { result } = renderHook(() => useOrderConfirmation(props))
        expect(result.current.orderConfirmation).toBe(circularOrder)
      }).not.toThrow()
    })

    it('handles deeply nested data structures', () => {
      const deepOrder = {
        orderId: 'DEEP',
        level1: {
          level2: {
            level3: {
              level4: {
                level5: {
                  data: 'deeply nested'
                }
              }
            }
          }
        }
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: deepOrder as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(deepOrder)
      expect(result.current.orderConfirmation?.level1?.level2?.level3?.level4?.level5?.data).toBe('deeply nested')
    })

    it('handles very large data sets', () => {
      const largeOrder = {
        orderId: 'LARGE',
        passengers: Array.from({ length: 1000 }, (_, i) => ({
          id: `P${i}`,
          firstName: `Passenger${i}`,
          lastName: `LastName${i}`,
          details: {
            birthDate: '1990-01-01',
            nationality: 'US',
            documentNumber: `DOC${i}`,
            extraInfo: Array.from({ length: 10 }, (_, j) => `info${j}`)
          }
        })),
        flights: Array.from({ length: 100 }, (_, i) => ({
          id: `F${i}`,
          details: Array.from({ length: 50 }, (_, j) => `detail${j}`)
        }))
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: largeOrder as any
      }
      
      const startTime = performance.now()
      const { result } = renderHook(() => useOrderConfirmation(props))
      const endTime = performance.now()
      
      expect(result.current.orderConfirmation).toBe(largeOrder)
      expect(endTime - startTime).toBeLessThan(100) // Should be fast
    })

    it('handles special characters in string values', () => {
      const specialOrder = {
        orderId: 'ORD-123_$%&@',
        status: 'CONFIRMED',
        specialChars: '!@#$%^&*()[]{}|\\:";\'<>?,./',
        unicode: '测试数据 🎉 ñáéíóú',
        html: '<script>alert("test")</script>',
        sql: "'; DROP TABLE orders; --"
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: specialOrder as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(specialOrder)
      expect(result.current.orderConfirmation?.orderId).toBe('ORD-123_$%&@')
      expect(result.current.orderConfirmation?.unicode).toBe('测试数据 🎉 ñáéíóú')
    })

    it('handles numeric edge cases', () => {
      const numericOrder = {
        orderId: 'NUMERIC',
        largeNumber: Number.MAX_SAFE_INTEGER,
        smallNumber: Number.MIN_SAFE_INTEGER,
        infinity: Infinity,
        negativeInfinity: -Infinity,
        notANumber: NaN,
        zero: 0,
        negativeZero: -0,
        floatPrecision: 0.1 + 0.2
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: numericOrder as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(numericOrder)
      expect(result.current.orderConfirmation?.largeNumber).toBe(Number.MAX_SAFE_INTEGER)
      expect(result.current.orderConfirmation?.infinity).toBe(Infinity)
      expect(Number.isNaN(result.current.orderConfirmation?.notANumber)).toBe(true)
    })

    it('handles date objects and functions', () => {
      const date = new Date('2023-01-01')
      const func = () => 'test function'
      
      const functionalOrder = {
        orderId: 'FUNCTIONAL',
        createdAt: date,
        validator: func,
        regexp: /test/g,
        symbol: Symbol('test')
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: functionalOrder as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(functionalOrder)
      expect(result.current.orderConfirmation?.createdAt).toBe(date)
      expect(result.current.orderConfirmation?.validator).toBe(func)
    })

    it('handles concurrent hook executions', async () => {
      const promises = Array.from({ length: 10 }, (_, i) => 
        new Promise<any>(resolve => {
          setTimeout(() => {
            const { result } = renderHook(() => 
              useOrderConfirmation({ orderConfirmation: { orderId: `CONCURRENT${i}` } as any })
            )
            resolve(result.current)
          }, Math.random() * 10)
        })
      )
      
      const results = await Promise.all(promises)
      
      results.forEach((result, i) => {
        expect(result.orderConfirmation?.orderId).toBe(`CONCURRENT${i}`)
      })
    })

    it('handles memory stress scenarios', () => {
      // Create and destroy many hook instances
      const instances = []
      
      for (let i = 0; i < 1000; i++) {
        const { result, unmount } = renderHook(() => 
          useOrderConfirmation({ 
            orderConfirmation: { 
              orderId: `MEM${i}`,
              data: Array.from({ length: 100 }, (_, j) => j)
            } as any 
          })
        )
        
        instances.push({ result, unmount })
        
        if (i % 100 === 0) {
          // Periodically unmount some instances
          instances.splice(0, 50).forEach(instance => instance.unmount())
        }
      }
      
      // Verify last instance still works
      const lastInstance = instances[instances.length - 1]
      expect(lastInstance.result.current.orderConfirmation?.orderId).toBe('MEM999')
      
      // Clean up remaining instances
      instances.forEach(instance => instance.unmount())
    })

    it('validates TypeScript interfaces are satisfied', () => {
      // Test that all valid TypeScript interfaces work correctly
      const validProps: UseOrderConfirmationProps[] = [
        {},
        { orderConfirmation: null },
        { retrieveOrderDetails: null },
        { orderConfirmation: mockOrderConfirmation, retrieveOrderDetails: { orderId: 'TEST' } },
        { orderConfirmation: undefined, retrieveOrderDetails: undefined }
      ]
      
      validProps.forEach((props, index) => {
        const { result } = renderHook(() => useOrderConfirmation(props))
        
        // Verify return type satisfies interface
        const returnValue: UseOrderConfirmationReturn = result.current
        
        expect(returnValue).toHaveProperty('orderConfirmation')
        expect(returnValue).toHaveProperty('retrieveOrderDetails')
        
        // Type check: should not throw TypeScript compilation errors
        expect(typeof returnValue.orderConfirmation).toBe('object')
      })
    })

    it('handles error conditions from store hooks', () => {
      // Test when store hooks throw errors
      mockUseStore.mockImplementation(() => {
        throw new Error('Store hook error')
      })
      
      expect(() => {
        renderHook(() => useOrderConfirmation())
      }).toThrow('Store hook error')
      
      // Reset mock
      mockUseStore.mockReturnValue(mockGlobalStore)
    })

    it('handles error conditions from orderConfirmationStore hook', () => {
      mockUseOrderConfirmationStore.mockImplementation(() => {
        throw new Error('OrderConfirmation store hook error')
      })
      
      expect(() => {
        renderHook(() => useOrderConfirmation())
      }).toThrow('OrderConfirmation store hook error')
      
      // Reset mock
      mockUseOrderConfirmationStore.mockReturnValue(mockOrderConfirmationStore)
    })

    it('maintains referential stability when props do not change', () => {
      const stableProps: UseOrderConfirmationProps = {
        orderConfirmation: mockOrderConfirmation,
        retrieveOrderDetails: { orderId: 'STABLE' }
      }
      
      const { result, rerender } = renderHook(() => useOrderConfirmation(stableProps))
      
      const initialResult = result.current
      
      // Multiple rerenders with same props
      rerender()
      rerender()
      rerender()
      
      // References should remain stable
      expect(result.current.orderConfirmation).toBe(initialResult.orderConfirmation)
      expect(result.current.retrieveOrderDetails).toBe(initialResult.retrieveOrderDetails)
    })

    it('handles array-like objects as orderConfirmation', () => {
      const arrayLikeOrder = {
        0: 'first',
        1: 'second',
        2: 'third',
        length: 3,
        orderId: 'ARRAY_LIKE'
      }
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: arrayLikeOrder as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(arrayLikeOrder)
      expect(result.current.orderConfirmation?.[0]).toBe('first')
      expect(result.current.orderConfirmation?.length).toBe(3)
    })

    it('handles proxy objects', () => {
      const target = { orderId: 'PROXY', status: 'CONFIRMED' }
      const proxyOrder = new Proxy(target, {
        get(obj, prop) {
          return obj[prop as keyof typeof obj]
        }
      })
      
      const props: UseOrderConfirmationProps = {
        orderConfirmation: proxyOrder as any
      }
      
      const { result } = renderHook(() => useOrderConfirmation(props))
      
      expect(result.current.orderConfirmation).toBe(proxyOrder)
      expect(result.current.orderConfirmation?.orderId).toBe('PROXY')
    })
  })

  describe('Integration with External Systems', () => {
    it('works correctly when used within React component lifecycle', () => {
      const { result, rerender, unmount } = renderHook(() =>
        useOrderConfirmation({ orderConfirmation: mockOrderConfirmation })
      )
      
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
      
      rerender()
      expect(result.current.orderConfirmation).toBe(mockOrderConfirmation)
      
      unmount()
    })

    it('handles context changes appropriately', () => {
      // Simulate context provider changes
      const contextValues = [
        { retrieveOrderDetails: { orderId: 'CONTEXT1' } },
        { retrieveOrderDetails: { orderId: 'CONTEXT2' } },
        { retrieveOrderDetails: { orderId: 'CONTEXT3' } }
      ]
      
      let contextIndex = 0
      mockUseStore.mockImplementation(() => contextValues[contextIndex])
      
      const { result, rerender } = renderHook(() => useOrderConfirmation())
      
      expect(result.current.retrieveOrderDetails?.orderId).toBe('CONTEXT1')
      
      contextIndex = 1
      rerender()
      expect(result.current.retrieveOrderDetails?.orderId).toBe('CONTEXT2')
      
      contextIndex = 2
      rerender()
      expect(result.current.retrieveOrderDetails?.orderId).toBe('CONTEXT3')
    })
  })
})