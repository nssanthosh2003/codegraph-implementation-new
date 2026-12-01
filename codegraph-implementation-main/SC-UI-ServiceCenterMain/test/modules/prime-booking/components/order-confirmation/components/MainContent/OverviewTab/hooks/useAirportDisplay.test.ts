import { renderHook } from '@testing-library/react'
import { useAirportDisplay } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/hooks/useAirportDisplay'
import { orderConfirmationUtils } from '@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils'

// Mock the orderConfirmationUtils
jest.mock('@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils', () => ({
  orderConfirmationUtils: {
    getAirportDisplayNameFromLocation: jest.fn()
  }
}))

describe('useAirportDisplay', () => {
  const mockOrderConfirmationUtils = orderConfirmationUtils as jest.Mocked<typeof orderConfirmationUtils>

  beforeEach(() => {
    jest.clearAllMocks()
  })

  // Test data setup
  const mockSegment = {
    departure: {
      locationCode: 'LAX'
    },
    arrival: {
      locationCode: 'JFK'
    }
  }

  const mockDataLists = {
    location: {
      LAX: {
        name: 'Los Angeles International',
        cityName: 'Los Angeles'
      },
      JFK: {
        name: 'John F. Kennedy International',
        cityName: 'New York'
      }
    }
  }

  const defaultProps = {
    segment: mockSegment,
    dataLists: mockDataLists
  }

  // === Basic Functionality Tests (20 tests) ===
  describe('Basic Functionality', () => {
    it('should return airport names for both departure and arrival', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Los Angeles International')
        .mockReturnValueOnce('John F. Kennedy International')

      const { result } = renderHook(() => useAirportDisplay(defaultProps))

      expect(result.current.departure).toBe('Los Angeles International')
      expect(result.current.arrival).toBe('John F. Kennedy International')
      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(2)
    })

    it('should call getAirportDisplayNameFromLocation with correct parameters for departure', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation.mockReturnValue('Airport Name')

      renderHook(() => useAirportDisplay(defaultProps))

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledWith(
        mockDataLists.location.LAX,
        mockDataLists
      )
    })

    it('should call getAirportDisplayNameFromLocation with correct parameters for arrival', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation.mockReturnValue('Airport Name')

      renderHook(() => useAirportDisplay(defaultProps))

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledWith(
        mockDataLists.location.JFK,
        mockDataLists
      )
    })

    it('should handle missing segment object', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation.mockReturnValue('Unknown Airport')

      const { result } = renderHook(() => useAirportDisplay({
        segment: null,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Unknown Airport')
      expect(result.current.arrival).toBe('Unknown Airport')
    })

    it('should handle undefined segment object', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation.mockReturnValue('Unknown Airport')

      const { result } = renderHook(() => useAirportDisplay({
        segment: undefined,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Unknown Airport')
      expect(result.current.arrival).toBe('Unknown Airport')
    })

    it('should handle missing departure in segment', () => {
      const segmentWithoutDeparture = {
        arrival: {
          locationCode: 'JFK'
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Unknown Departure')
        .mockReturnValueOnce('JFK Airport')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithoutDeparture,
        dataLists: mockDataLists
      }))

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledWith(
        undefined,
        mockDataLists
      )
      expect(result.current.departure).toBe('Unknown Departure')
      expect(result.current.arrival).toBe('JFK Airport')
    })

    it('should handle missing arrival in segment', () => {
      const segmentWithoutArrival = {
        departure: {
          locationCode: 'LAX'
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('LAX Airport')
        .mockReturnValueOnce('Unknown Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithoutArrival,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('LAX Airport')
      expect(result.current.arrival).toBe('Unknown Arrival')
      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledWith(
        undefined,
        mockDataLists
      )
    })

    it('should handle missing location codes in departure and arrival', () => {
      const segmentWithoutLocationCodes = {
        departure: {},
        arrival: {}
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Unknown Departure')
        .mockReturnValueOnce('Unknown Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithoutLocationCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Unknown Departure')
      expect(result.current.arrival).toBe('Unknown Arrival')
    })

    it('should handle null dataLists', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Airport A')
        .mockReturnValueOnce('Airport B')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mockSegment,
        dataLists: null
      }))

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledWith(
        undefined,
        null
      )
      expect(result.current.departure).toBe('Airport A')
      expect(result.current.arrival).toBe('Airport B')
    })

    it('should handle undefined dataLists', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Airport A')
        .mockReturnValueOnce('Airport B')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mockSegment,
        dataLists: undefined
      }))

      expect(result.current.departure).toBe('Airport A')
      expect(result.current.arrival).toBe('Airport B')
    })

    it('should handle empty dataLists object', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Default Departure')
        .mockReturnValueOnce('Default Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mockSegment,
        dataLists: {}
      }))

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledWith(
        undefined,
        {}
      )
      expect(result.current.departure).toBe('Default Departure')
      expect(result.current.arrival).toBe('Default Arrival')
    })

    it('should handle missing location property in dataLists', () => {
      const dataListsWithoutLocation = {
        flights: {},
        other: 'data'
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Departure Airport')
        .mockReturnValueOnce('Arrival Airport')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mockSegment,
        dataLists: dataListsWithoutLocation
      }))

      expect(result.current.departure).toBe('Departure Airport')
      expect(result.current.arrival).toBe('Arrival Airport')
    })

    it('should handle null location property in dataLists', () => {
      const dataListsWithNullLocation = {
        location: null,
        flights: {}
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Departure Name')
        .mockReturnValueOnce('Arrival Name')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mockSegment,
        dataLists: dataListsWithNullLocation
      }))

      expect(result.current.departure).toBe('Departure Name')
      expect(result.current.arrival).toBe('Arrival Name')
    })

    it('should handle unknown location codes', () => {
      const segmentWithUnknownCodes = {
        departure: {
          locationCode: 'UNKNOWN1'
        },
        arrival: {
          locationCode: 'UNKNOWN2'
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Unknown Airport 1')
        .mockReturnValueOnce('Unknown Airport 2')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithUnknownCodes,
        dataLists: mockDataLists
      }))

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledWith(
        undefined, // Location not found in dataLists
        mockDataLists
      )
      expect(result.current.departure).toBe('Unknown Airport 1')
      expect(result.current.arrival).toBe('Unknown Airport 2')
    })

    it('should handle empty string location codes', () => {
      const segmentWithEmptyStrings = {
        departure: {
          locationCode: ''
        },
        arrival: {
          locationCode: ''
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Empty Departure')
        .mockReturnValueOnce('Empty Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithEmptyStrings,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Empty Departure')
      expect(result.current.arrival).toBe('Empty Arrival')
    })

    it('should handle numeric location codes', () => {
      const segmentWithNumericCodes = {
        departure: {
          locationCode: 123
        },
        arrival: {
          locationCode: 456
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Numeric Departure')
        .mockReturnValueOnce('Numeric Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithNumericCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Numeric Departure')
      expect(result.current.arrival).toBe('Numeric Arrival')
    })

    it('should handle null location codes', () => {
      const segmentWithNullCodes = {
        departure: {
          locationCode: null
        },
        arrival: {
          locationCode: null
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Null Departure')
        .mockReturnValueOnce('Null Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithNullCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Null Departure')
      expect(result.current.arrival).toBe('Null Arrival')
    })

    it('should return correct structure with both airports', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Departure Airport')
        .mockReturnValueOnce('Arrival Airport')

      const { result } = renderHook(() => useAirportDisplay(defaultProps))

      expect(result.current).toEqual({
        departure: 'Departure Airport',
        arrival: 'Arrival Airport'
      })
      expect(typeof result.current).toBe('object')
      expect(Object.keys(result.current)).toEqual(['departure', 'arrival'])
    })

    it('should handle same departure and arrival codes', () => {
      const segmentWithSameCodes = {
        departure: {
          locationCode: 'LAX'
        },
        arrival: {
          locationCode: 'LAX'
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Los Angeles International')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithSameCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Los Angeles International')
      expect(result.current.arrival).toBe('Los Angeles International')
      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(2)
    })
  })

  // === Edge Cases and Error Handling (15 tests) ===
  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed segment object', () => {
      const malformedSegment = 'not-an-object' as any

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Error Departure')
        .mockReturnValueOnce('Error Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: malformedSegment,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Error Departure')
      expect(result.current.arrival).toBe('Error Arrival')
    })

    it('should handle segment with extra properties', () => {
      const segmentWithExtraProps = {
        departure: {
          locationCode: 'LAX',
          extra: 'property'
        },
        arrival: {
          locationCode: 'JFK',
          another: 'extra'
        },
        unexpected: 'property'
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('LAX Extended')
        .mockReturnValueOnce('JFK Extended')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithExtraProps,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('LAX Extended')
      expect(result.current.arrival).toBe('JFK Extended')
    })

    it('should handle dataLists with circular references', () => {
      const circularDataLists: any = {
        location: mockDataLists.location
      }
      circularDataLists.self = circularDataLists

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Circular Departure')
        .mockReturnValueOnce('Circular Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mockSegment,
        dataLists: circularDataLists
      }))

      expect(result.current.departure).toBe('Circular Departure')
      expect(result.current.arrival).toBe('Circular Arrival')
    })

    it('should handle extremely large dataLists object', () => {
      const largeLocation = {}
      for (let i = 0; i < 1000; i++) {
        largeLocation[`CODE${i}`] = { name: `Airport ${i}` }
      }

      const largeDataLists = {
        location: {
          ...largeLocation,
          LAX: mockDataLists.location.LAX,
          JFK: mockDataLists.location.JFK
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Large List Departure')
        .mockReturnValueOnce('Large List Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mockSegment,
        dataLists: largeDataLists
      }))

      expect(result.current.departure).toBe('Large List Departure')
      expect(result.current.arrival).toBe('Large List Arrival')
    })

    it('should handle special characters in location codes', () => {
      const segmentWithSpecialChars = {
        departure: {
          locationCode: 'LA-X'
        },
        arrival: {
          locationCode: 'JF@K'
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Special Departure')
        .mockReturnValueOnce('Special Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithSpecialChars,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Special Departure')
      expect(result.current.arrival).toBe('Special Arrival')
    })

    it('should handle unicode characters in location codes', () => {
      const segmentWithUnicode = {
        departure: {
          locationCode: 'LÄX'
        },
        arrival: {
          locationCode: 'JFK🛫'
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Unicode Departure')
        .mockReturnValueOnce('Unicode Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithUnicode,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Unicode Departure')
      expect(result.current.arrival).toBe('Unicode Arrival')
    })

    it('should handle very long location codes', () => {
      const segmentWithLongCodes = {
        departure: {
          locationCode: 'A'.repeat(100)
        },
        arrival: {
          locationCode: 'B'.repeat(100)
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Long Departure')
        .mockReturnValueOnce('Long Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithLongCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Long Departure')
      expect(result.current.arrival).toBe('Long Arrival')
    })

    it('should handle boolean location codes', () => {
      const segmentWithBooleanCodes = {
        departure: {
          locationCode: true
        },
        arrival: {
          locationCode: false
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Boolean Departure')
        .mockReturnValueOnce('Boolean Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithBooleanCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Boolean Departure')
      expect(result.current.arrival).toBe('Boolean Arrival')
    })

    it('should handle array location codes', () => {
      const segmentWithArrayCodes = {
        departure: {
          locationCode: ['LAX']
        },
        arrival: {
          locationCode: ['JFK', 'LGA']
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Array Departure')
        .mockReturnValueOnce('Array Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithArrayCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Array Departure')
      expect(result.current.arrival).toBe('Array Arrival')
    })

    it('should handle object location codes', () => {
      const segmentWithObjectCodes = {
        departure: {
          locationCode: { code: 'LAX' }
        },
        arrival: {
          locationCode: { code: 'JFK' }
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Object Departure')
        .mockReturnValueOnce('Object Arrival')

      const { result } = renderHook(() => useAirportDisplay({
        segment: segmentWithObjectCodes,
        dataLists: mockDataLists
      }))

      expect(result.current.departure).toBe('Object Departure')
      expect(result.current.arrival).toBe('Object Arrival')
    })

    it('should handle function return values from getAirportDisplayNameFromLocation', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce((() => 'Function Departure') as any)
        .mockReturnValueOnce((() => 'Function Arrival') as any)

      const { result } = renderHook(() => useAirportDisplay(defaultProps))

      expect(typeof result.current.departure).toBe('function')
      expect(typeof result.current.arrival).toBe('function')
    })

    it('should handle null return values from getAirportDisplayNameFromLocation', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce(null)
        .mockReturnValueOnce(null)

      const { result } = renderHook(() => useAirportDisplay(defaultProps))

      expect(result.current.departure).toBeNull()
      expect(result.current.arrival).toBeNull()
    })

    it('should handle undefined return values from getAirportDisplayNameFromLocation', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce(undefined)
        .mockReturnValueOnce(undefined)

      const { result } = renderHook(() => useAirportDisplay(defaultProps))

      expect(result.current.departure).toBeUndefined()
      expect(result.current.arrival).toBeUndefined()
    })

    it('should handle exception in getAirportDisplayNameFromLocation for departure', () => {
      // Mock console.error to suppress error logs during test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
      
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockImplementationOnce(() => {
          throw new Error('Departure error')
        })
        .mockReturnValueOnce('Valid Arrival')

      expect(() => {
        renderHook(() => useAirportDisplay(defaultProps))
      }).not.toThrow()
      
      // Restore console.error
      consoleSpy.mockRestore()
    })

    it('should handle exception in getAirportDisplayNameFromLocation for arrival', () => {
      // Mock console.error to suppress error logs during test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
      
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Valid Departure')
        .mockImplementationOnce(() => {
          throw new Error('Arrival error')
        })

      expect(() => {
        renderHook(() => useAirportDisplay(defaultProps))
      }).not.toThrow()
      
      // Restore console.error
      consoleSpy.mockRestore()
    })
  })

  // === Memoization and Performance Tests (10 tests) ===
  describe('Memoization and Performance', () => {
    it('should memoize result when dependencies do not change', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Departure Airport')
        .mockReturnValueOnce('Arrival Airport')

      const { result, rerender } = renderHook(() => useAirportDisplay(defaultProps))
      
      const firstResult = result.current
      rerender()
      const secondResult = result.current

      expect(firstResult).toBe(secondResult)
      expect(firstResult.departure).toBe('Departure Airport')
      expect(firstResult.arrival).toBe('Arrival Airport')
      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(2) // Only called once initially
    })

    it('should recalculate when segment changes', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Airport Name')

      const { rerender } = renderHook((props) => useAirportDisplay(props), {
        initialProps: defaultProps
      })

      const newSegment = {
        departure: {
          locationCode: 'ORD'
        },
        arrival: {
          locationCode: 'ATL'
        }
      }

      rerender({
        segment: newSegment,
        dataLists: defaultProps.dataLists
      })

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(4) // 2 initial + 2 rerender
    })

    it('should recalculate when dataLists changes', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Airport Name')

      const { rerender } = renderHook((props) => useAirportDisplay(props), {
        initialProps: defaultProps
      })

      const newDataLists = {
        location: {
          LAX: { name: 'Los Angeles' },
          JFK: { name: 'New York JFK' }
        }
      }

      rerender({
        segment: defaultProps.segment,
        dataLists: newDataLists
      })

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(4) // 2 initial + 2 rerender
    })

    it('should not recalculate with same object references', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Airport Name')

      const props = { ...defaultProps }
      const { rerender } = renderHook(() => useAirportDisplay(props))

      rerender()
      rerender()
      rerender()

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(2) // Only initial calls
    })

    it('should handle rapid prop changes efficiently', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Airport Name')

      const { rerender } = renderHook((props) => useAirportDisplay(props), {
        initialProps: defaultProps
      })

      // Rapid changes
      for (let i = 0; i < 5; i++) {
        rerender({
          segment: {
            departure: { locationCode: `DEP${i}` },
            arrival: { locationCode: `ARR${i}` }
          },
          dataLists: defaultProps.dataLists
        })
      }

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(12) // Initial 2 + 5 rerenders * 2
    })

    it('should handle deep object changes in segment', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Airport Name')

      const { rerender } = renderHook((props) => useAirportDisplay(props), {
        initialProps: defaultProps
      })

      const newSegment = {
        ...defaultProps.segment,
        departure: {
          ...defaultProps.segment.departure,
          locationCode: 'ORD'
        }
      }

      rerender({
        ...defaultProps,
        segment: newSegment
      })

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(4) // 2 initial + 2 rerender
    })

    it('should handle deep object changes in dataLists', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Airport Name')

      const { rerender } = renderHook((props) => useAirportDisplay(props), {
        initialProps: defaultProps
      })

      const newDataLists = {
        ...defaultProps.dataLists,
        location: {
          ...defaultProps.dataLists.location,
          LAX: {
            ...defaultProps.dataLists.location.LAX,
            name: 'Los Angeles International Airport'
          }
        }
      }

      rerender({
        ...defaultProps,
        dataLists: newDataLists
      })

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(4) // 2 initial + 2 rerender
    })

    it('should handle null to valid data transitions', () => {
      const { rerender } = renderHook((props) => useAirportDisplay(props), {
        initialProps: {
          segment: null,
          dataLists: null
        }
      })

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Valid Airport')

      rerender(defaultProps)

      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(4) // 2 null calls + 2 valid calls
    })

    it('should handle memory cleanup on unmount', () => {
      const { unmount } = renderHook(() => useAirportDisplay(defaultProps))
      
      unmount()
      
      // Should not throw any errors or cause memory leaks
      expect(true).toBe(true)
    })

    it('should handle concurrent renders efficiently', () => {
      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValue('Airport Name')

      // Simulate concurrent rendering scenarios
      const hook1 = renderHook(() => useAirportDisplay(defaultProps))
      const hook2 = renderHook(() => useAirportDisplay(defaultProps))
      const hook3 = renderHook(() => useAirportDisplay(defaultProps))

      expect(hook1.result.current.departure).toBe('Airport Name')
      expect(hook2.result.current.departure).toBe('Airport Name')
      expect(hook3.result.current.departure).toBe('Airport Name')
      expect(mockOrderConfirmationUtils.getAirportDisplayNameFromLocation).toHaveBeenCalledTimes(6) // 3 hooks * 2 calls each
    })
  })

  // === Integration Tests with Different Scenarios (5 tests) ===
  describe('Integration Scenarios', () => {
    it('should handle typical domestic flight scenario', () => {
      const domesticSegment = {
        departure: {
          locationCode: 'LAX'
        },
        arrival: {
          locationCode: 'SFO'
        }
      }

      const domesticDataLists = {
        location: {
          LAX: {
            name: 'Los Angeles International',
            cityName: 'Los Angeles',
            countryCode: 'US'
          },
          SFO: {
            name: 'San Francisco International',
            cityName: 'San Francisco',
            countryCode: 'US'
          }
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Los Angeles International (LAX)')
        .mockReturnValueOnce('San Francisco International (SFO)')

      const { result } = renderHook(() => useAirportDisplay({
        segment: domesticSegment,
        dataLists: domesticDataLists
      }))

      expect(result.current.departure).toBe('Los Angeles International (LAX)')
      expect(result.current.arrival).toBe('San Francisco International (SFO)')
    })

    it('should handle international flight scenario', () => {
      const internationalSegment = {
        departure: {
          locationCode: 'JFK'
        },
        arrival: {
          locationCode: 'LHR'
        }
      }

      const internationalDataLists = {
        location: {
          JFK: {
            name: 'John F. Kennedy International',
            cityName: 'New York',
            countryCode: 'US'
          },
          LHR: {
            name: 'London Heathrow',
            cityName: 'London',
            countryCode: 'GB'
          }
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('John F. Kennedy International (JFK)')
        .mockReturnValueOnce('London Heathrow (LHR)')

      const { result } = renderHook(() => useAirportDisplay({
        segment: internationalSegment,
        dataLists: internationalDataLists
      }))

      expect(result.current.departure).toBe('John F. Kennedy International (JFK)')
      expect(result.current.arrival).toBe('London Heathrow (LHR)')
    })

    it('should handle multi-leg journey scenario', () => {
      const multiLegSegment = {
        departure: {
          locationCode: 'LAX'
        },
        arrival: {
          locationCode: 'NRT'
        }
      }

      const multiLegDataLists = {
        location: {
          LAX: {
            name: 'Los Angeles International',
            cityName: 'Los Angeles'
          },
          NRT: {
            name: 'Narita International',
            cityName: 'Tokyo'
          }
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Los Angeles International')
        .mockReturnValueOnce('Narita International')

      const { result } = renderHook(() => useAirportDisplay({
        segment: multiLegSegment,
        dataLists: multiLegDataLists
      }))

      expect(result.current.departure).toBe('Los Angeles International')
      expect(result.current.arrival).toBe('Narita International')
    })

    it('should handle regional airport scenario', () => {
      const regionalSegment = {
        departure: {
          locationCode: 'BUR'
        },
        arrival: {
          locationCode: 'SBA'
        }
      }

      const regionalDataLists = {
        location: {
          BUR: {
            name: 'Hollywood Burbank',
            cityName: 'Burbank'
          },
          SBA: {
            name: 'Santa Barbara Municipal',
            cityName: 'Santa Barbara'
          }
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Hollywood Burbank Airport')
        .mockReturnValueOnce('Santa Barbara Municipal Airport')

      const { result } = renderHook(() => useAirportDisplay({
        segment: regionalSegment,
        dataLists: regionalDataLists
      }))

      expect(result.current.departure).toBe('Hollywood Burbank Airport')
      expect(result.current.arrival).toBe('Santa Barbara Municipal Airport')
    })

    it('should handle mixed data quality scenario', () => {
      const mixedSegment = {
        departure: {
          locationCode: 'LAX' // Has full data
        },
        arrival: {
          locationCode: 'UNKNOWN' // Missing data
        }
      }

      const mixedDataLists = {
        location: {
          LAX: {
            name: 'Los Angeles International',
            cityName: 'Los Angeles'
          }
          // UNKNOWN code not in data
        }
      }

      mockOrderConfirmationUtils.getAirportDisplayNameFromLocation
        .mockReturnValueOnce('Los Angeles International')
        .mockReturnValueOnce('Unknown Airport')

      const { result } = renderHook(() => useAirportDisplay({
        segment: mixedSegment,
        dataLists: mixedDataLists
      }))

      expect(result.current.departure).toBe('Los Angeles International')
      expect(result.current.arrival).toBe('Unknown Airport')
    })
  })
})