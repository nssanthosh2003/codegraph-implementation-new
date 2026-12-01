/**
 * Function to extract filters from FlightResponse model
 * @param flightResponse - The FlightResponse model to extract filters from
 * @returns FlightFilters model
 */
export function convertToFlightFilters(flightResponse: FlightResponse): FlightFilters {
    // Find the first API response with filters (usually only one per search)
    let filters = {
        cabin: [],
        stop: [],
        price: [],
        timeWindow: [],
        duration: [],
        fareType: []
    }
    for (const apiResponse of flightResponse.connections) {
        if (apiResponse.dataLists && apiResponse.dataLists.filters) {
            filters = {
                cabin: apiResponse.dataLists.filters.cabin || [],
                stop: apiResponse.dataLists.filters.stop || [],
                price: apiResponse.dataLists.filters.price || [],
                timeWindow: apiResponse.dataLists.filters.timeWindow || [],
                duration: apiResponse.dataLists.filters.duration || [],
                fareType: apiResponse.dataLists.filters.fareType || []
            }
            break
        }
    }
    return filters
}
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { FlightResponse, FlightProducts, ConnectionProduct, ProductsList, ConnectionFlight, OffersResponse, FareCards, FareCard, FarePrice } from '../models/responseMapper.models'

// Global storage for flight responses
let globalFlightResponse: FlightResponse = { connections: [] }
let globalFareCards: FareCards = { connection: [] }

/**
 * Function to store API response into FlightResponse model
 * @param apiResponse - The response from getOffers API call
 */
export function storeApiResponse(apiResponse: OffersResponse): void {
  // Add the new API response to the connections array
  globalFlightResponse.connections.push(apiResponse)
}

/**
 * Function to convert FlightResponse model to FlightProducts model
 * @param flightResponse - The FlightResponse model to convert
 * @returns FlightProducts model
 */
export function convertToFlightProducts(flightResponse: FlightResponse): FlightProducts {
  const flightProducts: FlightProducts = {
    connection: []
  }

  // Process each API call response
  flightResponse.connections.forEach((apiResponse, connectionIndex) => {
    // Process each connection in the API response
    apiResponse.connections.forEach((connection) => {
      const connectionProduct: ConnectionProduct = {
        departureLocationCode: connection.departureLocationCode,
        arrivalLocationCode: connection.arrivalLocationCode,
        ProductsLists: []
      }

      // Process each flight product
      connection.flightProducts.forEach((product, productIndex) => {
        // Generate unique key using first SKU's ID (if available) or fallback
        const uniqueKey = product.flightSKUs[0]?.SKUId || `${connection.departureLocationCode}-${connection.arrivalLocationCode}-${productIndex}`
        
        const productsList: ProductsList = {
          key: uniqueKey,
          TotalDuration: product.duration,
          ConnectionFlights: []
        }

        // Process each segment in the product
        product.segments.forEach((segment) => {
          // Get flight data from dataLists
          const flightData = apiResponse.dataLists.flights[segment.flightId]
          if (flightData) {
            const connectionFlight: ConnectionFlight = {
              DepatureLocationCode: flightData.departure.locationCode,
              ArrivalLocationCode: flightData.arrival.locationCode,
              ConnectionTime: segment.connectionTime || 0 // Use connectionTime from segment
            }
            productsList.ConnectionFlights.push(connectionFlight)
          }
        })

        connectionProduct.ProductsLists.push(productsList)
      })

      flightProducts.connection.push(connectionProduct)
    })
  })

  return flightProducts
}

/**
 * Function to convert FlightResponse model to FareCards model
 * @param flightResponse - The FlightResponse model to convert
 * @returns FareCards model
 */
export function convertToFareCards(flightResponse: FlightResponse): FareCards {
  const fareCards: FareCards = {
    connection: []
  }

  // Process each API call response
  flightResponse.connections.forEach((apiResponse, connectionIndex) => {
    // Process each connection in the API response
    apiResponse.connections.forEach((connection) => {
      // Process each flight product
      connection.flightProducts.forEach((product, productIndex) => {
        // Generate the same unique key as in FlightProducts
        const uniqueKey = product.flightSKUs[0]?.SKUId || `${connection.departureLocationCode}-${connection.arrivalLocationCode}-${productIndex}`
        
        // Process each SKU in the product
        product.flightSKUs.forEach((sku) => {
          const fareCard: FareCard = {
            key: uniqueKey,
            SKUCode: sku.SKUCode,
            SKUName: sku.SKUName,
            cabinClass: sku.cabinClass,
            seatsLeft: sku.seatsLeft,
            prices: []
          }

          // Group prices by passenger type to avoid duplicates
          const pricesByPassengerType: Record<string, FarePrice> = {}

          // Process unitPrices to extract passenger pricing
          sku.prices.unitPrices.forEach((unitPrice) => {
            // Get passenger IDs from paxID array
            unitPrice.paxID?.forEach((paxId: string) => {
              // Get passenger type from anonymousTraveler mapping
              const passengerInfo = apiResponse.dataLists.anonymousTraveler[paxId]
              if (passengerInfo && !pricesByPassengerType[passengerInfo.passengerTypeCode]) {
                pricesByPassengerType[passengerInfo.passengerTypeCode] = {
                  passengerTypeCode: passengerInfo.passengerTypeCode,
                  totalAmount: unitPrice.prices.totalAmount,
                  discount: unitPrice.prices.discount,
                  curCode: unitPrice.prices.curCode
                }
              }
            })
          })

          // Convert grouped prices to array
          fareCard.prices = Object.values(pricesByPassengerType)
          fareCards.connection.push(fareCard)
        })
      })
    })
  })

  // Store globally
  globalFareCards = fareCards

  return fareCards
}

/**
 * Helper function to get the current FareCards model
 * @returns Current FareCards model
 */
export function getFareCards(): FareCards {
  return globalFareCards
}

/**
 * Helper function to clear the stored fare cards
 */
export function clearFareCards(): void {
  globalFareCards = { connection: [] }
}

/**
 * Helper function to get the current FlightResponse model
 * @returns Current FlightResponse model
 */
export function getFlightResponse(): FlightResponse {
  return globalFlightResponse
}

/**
 * Helper function to clear the stored flight responses
 */
export function clearFlightResponse(): void {
  globalFlightResponse = { connections: [] }
  globalFareCards = { connection: [] } // Clear fare cards when clearing flight response
}

interface FlightResultStore {
    // Flight expansion state
    expandedFlightId: any
    expandedFlightFareType: any
    selectedFlightSKU: any
    persistentSelectedCard: any
    selectedInfoTab: string
    lastSelectedCard: any
    
    // Outbound/Return specific states for round trips
    outboundExpandedFlightId: any
    outboundExpandedFlightFareType: any
    outboundPersistentSelectedCard: any
    outboundSelectedInfoTab: string
    returnExpandedFlightId: any
    returnExpandedFlightFareType: any
    returnPersistentSelectedCard: any
    returnSelectedInfoTab: string
    
    // Flight results and search
    flightResults: any
    returnFlightResults: any
    outboundFlightResults: any
    originalSearchParams: any
    selectedGoingFlightProductId: any
    
    // Filters and sorting
    filters: any
    sortBy: string
    
    // UI state
    isSearchFormCollapsed: boolean
    searchMode: string
    searchError: any
    
    // Local component state
    tooltipVisible: number | null
    expandedFareCard: any
    flightDetailsPopup: any
    
    // Actions
    setExpandedFlightId: (id: any) => void
    setExpandedFlightFareType: (type: any) => void
    setSelectedFlightSKU: (sku: any) => void
    setPersistentSelectedCard: (card: any) => void
    setSelectedInfoTab: (tab: string) => void
    setLastSelectedCard: (card: any) => void
    setOutboundExpandedFlightId: (id: any) => void
    setOutboundExpandedFlightFareType: (type: any) => void
    setOutboundPersistentSelectedCard: (card: any) => void
    setOutboundSelectedInfoTab: (tab: string) => void
    setReturnExpandedFlightId: (id: any) => void
    setReturnExpandedFlightFareType: (type: any) => void
    setReturnPersistentSelectedCard: (card: any) => void
    setReturnSelectedInfoTab: (tab: string) => void
    setFlightResults: (results: any) => void
    setReturnFlightResults: (results: any) => void
    setOutboundFlightResults: (results: any) => void
    setOriginalSearchParams: (params: any) => void
    setSelectedGoingFlightProductId: (id: any) => void
    setFilters: (filters: any) => void
    setSortBy: (sortBy: string) => void
    setSearchFormCollapsed: (collapsed: boolean) => void
    setSearchMode: (mode: string) => void
    setSearchError: (error: any) => void
    setTooltipVisible: (visible: number | null) => void
    setExpandedFareCard: (card: any) => void
    setFlightDetailsPopup: (popup: any) => void
    toggleFlightExpansion: (flightId: any, fareType: any) => void
    closeFlightExpansion: () => void
    clearPersistentSelectedCard: () => void
    reset: () => void
}

export const useFlightResultStore = create<FlightResultStore>()(
    immer((set) => ({
        // Flight expansion state
        expandedFlightId: null,
        expandedFlightFareType: null,
        selectedFlightSKU: null,
        persistentSelectedCard: null,
        selectedInfoTab: 'Services',
        lastSelectedCard: null,
        
        // Outbound/Return specific states
        outboundExpandedFlightId: null,
        outboundExpandedFlightFareType: null,
        outboundPersistentSelectedCard: null,
        outboundSelectedInfoTab: 'Services',
        returnExpandedFlightId: null,
        returnExpandedFlightFareType: null,
        returnPersistentSelectedCard: null,
        returnSelectedInfoTab: 'Services',
        
        // Flight results and search
        flightResults: null,
        returnFlightResults: null,
        outboundFlightResults: null,
        originalSearchParams: null,
        selectedGoingFlightProductId: null,
        
        // Filters and sorting
        filters: {
            cabinClass: ["Eco"],
            busClass: "",
            stops: "",
            price: "",
            timeWindow: "",
            duration: "",
            cabin: "",
        },
        sortBy: "bestMatch",
        
        // UI state
        isSearchFormCollapsed: false,
        searchMode: "new",
        searchError: null,
        
        // Local component state
        tooltipVisible: null,
        expandedFareCard: null,
        flightDetailsPopup: {
            isOpen: false,
            flight: null,
            segments: [],
            dataList: {},
            flightKey: ''
        },
        
        // Actions
        setExpandedFlightId: (id) => {
            set((state) => {
                state.expandedFlightId = id
            })
        },
        setExpandedFlightFareType: (type) => {
            set((state) => {
                state.expandedFlightFareType = type
            })
        },
        setSelectedFlightSKU: (sku) => {
            set((state) => {
                state.selectedFlightSKU = sku
            })
        },
        setPersistentSelectedCard: (card) => {
            set((state) => {
                state.persistentSelectedCard = card
            })
        },
        setSelectedInfoTab: (tab) => {
            set((state) => {
                state.selectedInfoTab = tab
            })
        },
        setLastSelectedCard: (card) => {
            set((state) => {
                state.lastSelectedCard = card
            })
        },
        setOutboundExpandedFlightId: (id) => {
            set((state) => {
                state.outboundExpandedFlightId = id
            })
        },
        setOutboundExpandedFlightFareType: (type) => {
            set((state) => {
                state.outboundExpandedFlightFareType = type
            })
        },
        setOutboundPersistentSelectedCard: (card) => {
            set((state) => {
                state.outboundPersistentSelectedCard = card
            })
        },
        setOutboundSelectedInfoTab: (tab) => {
            set((state) => {
                state.outboundSelectedInfoTab = tab
            })
        },
        setReturnExpandedFlightId: (id) => {
            set((state) => {
                state.returnExpandedFlightId = id
            })
        },
        setReturnExpandedFlightFareType: (type) => {
            set((state) => {
                state.returnExpandedFlightFareType = type
            })
        },
        setReturnPersistentSelectedCard: (card) => {
            set((state) => {
                state.returnPersistentSelectedCard = card
            })
        },
        setReturnSelectedInfoTab: (tab) => {
            set((state) => {
                state.returnSelectedInfoTab = tab
            })
        },
        setFlightResults: (results) => {
            set((state) => {
                state.flightResults = results
            })
        },
        setReturnFlightResults: (results) => {
            set((state) => {
                state.returnFlightResults = results
            })
        },
        setOutboundFlightResults: (results) => {
            set((state) => {
                state.outboundFlightResults = results
            })
        },
        setOriginalSearchParams: (params) => {
            set((state) => {
                state.originalSearchParams = params
            })
        },
        setSelectedGoingFlightProductId: (id) => {
            set((state) => {
                state.selectedGoingFlightProductId = id
            })
        },
        setFilters: (filters) => {
            set((state) => {
                state.filters = filters
            })
        },
        setSortBy: (sortBy) => {
            set((state) => {
                state.sortBy = sortBy
            })
        },
        setSearchFormCollapsed: (collapsed) => {
            set((state) => {
                state.isSearchFormCollapsed = collapsed
            })
        },
        setSearchMode: (mode) => {
            set((state) => {
                state.searchMode = mode
            })
        },
        setSearchError: (error) => {
            set((state) => {
                state.searchError = error
            })
        },
        setTooltipVisible: (visible) => {
            set((state) => {
                state.tooltipVisible = visible
            })
        },
        setExpandedFareCard: (card) => {
            set((state) => {
                state.expandedFareCard = card
            })
        },
        setFlightDetailsPopup: (popup) => {
            set((state) => {
                state.flightDetailsPopup = popup
            })
        },
        toggleFlightExpansion: (flightId, fareType) => {
            set((state) => {
                const isCurrentlyExpanded = state.expandedFlightId === flightId && state.expandedFlightFareType === fareType
                if (isCurrentlyExpanded) {
                    state.expandedFlightId = null
                    state.expandedFlightFareType = null
                } else {
                    state.expandedFlightId = flightId
                    state.expandedFlightFareType = fareType
                }
            })
        },
        closeFlightExpansion: () => {
            set((state) => {
                state.expandedFlightId = null
                state.expandedFlightFareType = null
            })
        },
        clearPersistentSelectedCard: () => {
            set((state) => {
                state.persistentSelectedCard = null
            })
        },
        reset: () => {
            set((state) => {
                // Flight expansion state
                state.expandedFlightId = null
                state.expandedFlightFareType = null
                state.selectedFlightSKU = null
                state.persistentSelectedCard = null
                state.selectedInfoTab = 'Services'
                state.lastSelectedCard = null
                
                // Outbound/Return specific states
                state.outboundExpandedFlightId = null
                state.outboundExpandedFlightFareType = null
                state.outboundPersistentSelectedCard = null
                state.outboundSelectedInfoTab = 'Services'
                state.returnExpandedFlightId = null
                state.returnExpandedFlightFareType = null
                state.returnPersistentSelectedCard = null
                state.returnSelectedInfoTab = 'Services'
                
                // Flight results and search
                state.flightResults = null
                state.returnFlightResults = null
                state.outboundFlightResults = null
                state.originalSearchParams = null
                state.selectedGoingFlightProductId = null
                
                // Filters and sorting
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                }
                state.sortBy = "bestMatch"
                
                // UI state
                state.isSearchFormCollapsed = false
                state.searchMode = "new"
                state.searchError = null
                
                // Local component state
                state.tooltipVisible = null
                state.expandedFareCard = null
                state.flightDetailsPopup = {
                    isOpen: false,
                    flight: null,
                    segments: [],
                    dataList: {},
                    flightKey: ''
                }
            })
        }
    }))
)