"use client"

import React, { useMemo } from 'react'
import { useGlobalStore } from "@/common/store/globalStore"
import { useI18n } from "@/common/contexts/i18n-context"
import { FilterDropdown, Card } from "@nevioservicecenter/design-system"
import { bannerCard, bannerContainer, bannerLeftSection, bannerRightSection, bannerCabinColumn, fareColumnDivider, bannerFareColumnDivider, bannerFareGrid } from '../FlightResult/FlightResult.css'
import { generateTestIds } from '../../utils/functions'
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper"
import UI_KEY_Translation from "@/ui-key-translation.json"
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { FlightFilters, FlightOperators, FlightNames, FlightDisplayData } from '../../models/responseMapper.models'

// Function to capitalize first letter of cabin names
const capitalizeCabinName = (cabinName: string): string => {
  if (!cabinName || typeof cabinName !== 'string') {
    return ''
  }
  
  const trimmedName = cabinName.trim()
  if (trimmedName.length === 0) {
    return ''
  }
  
  // Handle special cases and formatting
  const specialCases: Record<string, string> = {
    'economy': 'Economy',
    'business': 'Business',
    'first': 'First Class',
    'firstclass': 'First Class', 
    'first_class': 'First Class',
    'premium_economy': 'Premium Economy',
    'premiumeconomy': 'Premium Economy',
    'eco': 'Economy',
    'bus': 'Business',
    'fc': 'First Class'
  }
  
  const lowerCaseName = trimmedName.toLowerCase()
  
  // Check for special cases first
  if (specialCases[lowerCaseName]) {
    return specialCases[lowerCaseName]
  }
  
  // Default: capitalize first letter and handle word separators
  return trimmedName
    .split(/[_\s-]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

// Function to capitalize operator names with proper title case
const capitalizeOperatorName = (name: string): string => {
  if (!name || typeof name !== 'string') {
    return ''
  }
  
  const trimmedName = name.trim()
  if (trimmedName.length === 0) {
    return ''
  }
  
  // Split by spaces and capitalize first letter of each word
  return trimmedName.split(' ').map(word => {
    if (word.length === 0) return word
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  }).join(' ')
}

// Function to capitalize first letter and after spaces for model values
const capitalizeModelValue = (value: string): string => {
  if (!value || typeof value !== 'string') return ''
  
  const trimmed = value.trim()
  
  // Handle camelCase preservation for cabin types like 'ecoPremium'
  if (trimmed.includes('eco') && trimmed.toLowerCase() === 'ecopremium') {
    return 'ecoPremium'
  }
  
  // Handle space-separated words
  if (trimmed.includes(' ')) {
    return trimmed
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }
  
  // For single words, just capitalize first letter, preserving the rest
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

// Function to get cabin display names from FlightFilters
const getCabinDisplayNames = (dataLists: any, cabins:any): string[] => {
  if (dataLists?.filters?.cabin && Array.isArray(dataLists.filters.cabin)) {
    return dataLists.filters.cabin
      .filter((cabin: string) => cabin && cabin.trim() !== '')
      .map((cabin: string) => capitalizeModelValue(cabin.trim())).filter(cabin => cabins.find((c:string) => c==cabin)) // Capitalize in model values
  }
  
  return []
}
// Function to store and track cabin values per connection
const storeConnectionCabins = (connectionId: string, cabinValues: string[]): void => {
  if (typeof window !== 'undefined') {
    const connectionCabins = JSON.parse(localStorage.getItem('connectionCabins') || '{}')
    connectionCabins[connectionId] = cabinValues
    localStorage.setItem('connectionCabins', JSON.stringify(connectionCabins))
  }
}

// Function to get stored cabin values for a connection
const getStoredConnectionCabins = (connectionId: string): string[] => {
  if (typeof window !== 'undefined') {
    const connectionCabins = JSON.parse(localStorage.getItem('connectionCabins') || '{}')
    return connectionCabins[connectionId] || []
  }
  return []
}

// NEW FUNCTIONS - Process flight data into FlightOperators and FlightNames models
const processFlightOperators = (flightResults: any): FlightOperators => {
  const flightOperators: FlightOperators = {
    connection: {}
  }

  if (!flightResults?.connections) return flightOperators

  flightResults.connections.forEach((connection: any, connectionIndex: number) => {
    flightOperators.connection[connectionIndex] = []
    
    if (connection.flightProducts) {
      connection.flightProducts.forEach((product: any) => {
        if (product.flightSKUs && product.flightSKUs.length > 0) {
          const key = product.flightSKUs[0].SKUId // Use first SKU ID as key
          const segments: Array<{
            operatorAirlineCode: string
            name: string
            marketingFlightNumber: string
          }> = []

          if (product.segments) {
            product.segments.forEach((segment: any) => {
              const flightData = flightResults.dataLists?.flights?.[segment.flightId]
              if (flightData) {
                const airlineCode = flightData.operatingAirlineCode || flightData.marketingAirlineCode
                const airlineName = flightResults.dataLists?.airline?.[airlineCode]?.name || airlineCode
                
                segments.push({
                  operatorAirlineCode: airlineCode,
                  name: capitalizeOperatorName(airlineName),
                  marketingFlightNumber: flightData.marketingFlightNumber
                })
              }
            })
          }

          flightOperators.connection[connectionIndex].push({
            key,
            segments
          })
        }
      })
    }
  })

  return flightOperators
}

const processFlightNames = (flightResults: any): FlightNames => {
  const flightNames: FlightNames = {
    connection: {}
  }

  if (!flightResults?.connections) return flightNames

  flightResults.connections.forEach((connection: any, connectionIndex: number) => {
    flightNames.connection[connectionIndex] = []
    
    if (connection.flightProducts) {
      connection.flightProducts.forEach((product: any) => {
        if (product.flightSKUs && product.flightSKUs.length > 0) {
          const key = product.flightSKUs[0].SKUId // Use first SKU ID as key
          const segments: Array<{
            Code: string
            FlightName: string
          }> = []

          if (product.segments) {
            product.segments.forEach((segment: any) => {
              const flightData = flightResults.dataLists?.flights?.[segment.flightId]
              if (flightData) {
                const aircraftCode = flightData.aircraftCode
                const aircraftName = flightResults.dataLists?.aircraft?.[aircraftCode]?.name || aircraftCode
                
                segments.push({
                  Code: aircraftCode,
                  FlightName: aircraftName
                })
              }
            })
          }

          flightNames.connection[connectionIndex].push({
            key,
            segments
          })
        }
      })
    }
  })

  return flightNames
}

const generateFlightDisplayData = (
  key: string, 
  flightResults: any, 
  flightOperators: FlightOperators, 
  flightNames: FlightNames
): FlightDisplayData | null => {
  // Find the connection and product for this key
  let connectionIndex = -1
  let product: any = null
  
  flightResults?.connections?.forEach((connection: any, index: number) => {
    const foundProduct = connection.flightProducts?.find((p: any) => 
      p.flightSKUs?.some((sku: any) => sku.SKUId === key)
    )
    if (foundProduct) {
      connectionIndex = index
      product = foundProduct
    }
  })

  if (!product || connectionIndex === -1) return null

  // Get operator and aircraft data for this key
  const operatorData = flightOperators.connection[connectionIndex]?.find(op => op.key === key)
  const aircraftData = flightNames.connection[connectionIndex]?.find(ac => ac.key === key)

  if (!operatorData || !aircraftData) return null

  // Get first and last flight for departure/arrival info
  const firstSegment = product.segments?.[0]
  const lastSegment = product.segments?.[product.segments.length - 1]
  const firstFlight = flightResults.dataLists?.flights?.[firstSegment?.flightId]
  const lastFlight = flightResults.dataLists?.flights?.[lastSegment?.flightId]

  if (!firstFlight || !lastFlight) return null

  // Format times and dates
  const depDateTime = new Date(firstFlight.departure.dateTime)
  const arrDateTime = new Date(lastFlight.arrival.dateTime)
  
  const departureTime = depDateTime.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false 
  })
  const departureDate = depDateTime.toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short' 
  })
  const arrivalTime = arrDateTime.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false 
  })
  const arrivalDate = arrDateTime.toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short' 
  })

  // Calculate total duration
  const durationInSeconds = product.duration
  const hours = Math.floor(durationInSeconds / 3600)
  const minutes = Math.floor((durationInSeconds % 3600) / 60)
  const totalDuration = `${hours}hr ${minutes}m`

  // Get connection stops (exclude first departure and final arrival)
  const connectionStops = product.segments?.slice(1)?.map((segment: any) => {
    const flight = flightResults.dataLists?.flights?.[segment.flightId]
    return flight?.departure?.locationCode
  }).filter(Boolean) || []

  // Format operators and aircraft
  const operators = operatorData.segments.map((seg, index) => ({
    code: seg.operatorAirlineCode,
    name: seg.name,
    flight: `${seg.operatorAirlineCode}${seg.marketingFlightNumber}`
  }))

  const aircraft = aircraftData.segments.map((seg) => ({
    code: seg.Code,
    name: seg.FlightName
  }))

  const operatorText = [...new Set(operatorData.segments.map(seg => seg.name))].join(', ')
  const flightNumbers = operatorData.segments.map(seg => 
    `${seg.operatorAirlineCode}${seg.marketingFlightNumber}`
  ).join(', ')

  return {
    departureTime,
    departureDate,
    departureCode: firstFlight.departure.locationCode,
    totalDuration,
    connectionStops,
    arrivalTime,
    arrivalDate,
    arrivalCode: lastFlight.arrival.locationCode,
    operators,
    aircraft,
    operatorText,
    flightNumbers
  }
}

// Function to get passenger prices by types from FareCards model
const passengerpricesbytypes = (fareCards: any): Record<string, Record<string, Array<{
  price: number,
  currency: string,
  passengerIndex: number
}>>> => {
  const connectionPrices: Record<string, Record<string, Array<{
    price: number,
    currency: string,
    passengerIndex: number
  }>>> = {}

  // Process each connection
  if (fareCards?.connection && Array.isArray(fareCards.connection)) {
    fareCards.connection.forEach((connection: any, connectionIndex: number) => {
      const connectionKey = connectionIndex.toString()
      connectionPrices[connectionKey] = {}
      
      if (connection.prices && Array.isArray(connection.prices)) {
        connection.prices.forEach((price: any, passengerIndex: number) => {
          const passengerType = price.passengerTypeCode
          
          if (!connectionPrices[connectionKey][passengerType]) {
            connectionPrices[connectionKey][passengerType] = []
          }
          
          connectionPrices[connectionKey][passengerType].push({
            price: price.totalAmount,
            currency: price.curCode || 'USD',
            passengerIndex
          })
        })
      }
    })
  }

  return connectionPrices
}

// Function to calculate fare columns prices for a specific flight product
const farecolumnspricecalculation = (
  flightProductKey: string, 
  cabinTypes: string[], 
  fareCards: any
): Record<string, any> => {
  const result: Record<string, any> = {
    flightProductKey: flightProductKey
  }

  // Find fare cards for this flight product across all connections
  const flightFareCards: any[] = []
  
  if (fareCards?.connection && Array.isArray(fareCards.connection)) {
    fareCards.connection.forEach((connection: any) => {
      if (Array.isArray(connection)) {
        connection.forEach((fareCard: any) => {
          if (fareCard.key === flightProductKey) {
            flightFareCards.push(fareCard)
          }
        })
      }
    })
  }

  // Process each requested cabin type
  cabinTypes.forEach((cabinType: string) => {
    // Find fare card for this cabin class
    const cabinFareCard = flightFareCards.find((card: any) => 
      card.cabinClass === cabinType
    )

    if (cabinFareCard) {
      result[cabinType] = {
        currency: cabinFareCard.prices[0]?.curCode || 'USD',
        seatsLeft: cabinFareCard.seatsLeft || 0,
        SKUCode: cabinFareCard.SKUCode || '',
        SKUName: cabinFareCard.SKUName || ''
      }

      // Extract passenger type prices
      if (cabinFareCard.prices && Array.isArray(cabinFareCard.prices)) {
        cabinFareCard.prices.forEach((price: any) => {
          result[cabinType][price.passengerTypeCode] = price.totalAmount
        })
      }
    }
  })

  return result
}

// Function to calculate price range for each cabin type in a flight product
const pricerange = (
  flightProduct: any,
  cabinTypes: string[]
): Record<string, any> => {
  const result: Record<string, any> = {
    flightProductKey: flightProduct.flightSKUs?.[0]?.SKUId || 'unknown'
  }

  // Process each requested cabin type
  cabinTypes.forEach((cabinType: string) => {
    const cabinData = {
      min: Number.MAX_SAFE_INTEGER,
      max: 0,
      currency: 'USD',
      totalPassengers: 0,
      priceBreakdown: {} as Record<string, number>,
      SKUs: [] as string[],
      passengerGroups: [] as Array<{
        type: string,
        count: number,
        priceEach: number
      }>
    }

    // Find all SKUs for this cabin type
    if (flightProduct.flightSKUs && Array.isArray(flightProduct.flightSKUs)) {
      flightProduct.flightSKUs.forEach((sku: any) => {
        if (sku.cabinClass === cabinType) {
          // Add SKU to list
          if (!cabinData.SKUs.includes(sku.SKUCode)) {
            cabinData.SKUs.push(sku.SKUCode)
          }

          // Process unit prices for this SKU
          if (sku.prices?.unitPrices && Array.isArray(sku.prices.unitPrices)) {
            sku.prices.unitPrices.forEach((unitPrice: any) => {
              const price = unitPrice.prices?.totalAmount || 0
              const currency = unitPrice.prices?.curCode || 'USD'
              const passengerCount = unitPrice.paxID?.length || 1

              if (price > 0) {
                // Update min/max
                cabinData.min = Math.min(cabinData.min, price)
                cabinData.max = Math.max(cabinData.max, price)
                cabinData.currency = currency
                cabinData.totalPassengers += passengerCount

                // Update price breakdown
                cabinData.priceBreakdown[price.toString()] = 
                  (cabinData.priceBreakdown[price.toString()] || 0) + passengerCount

                // Find passenger type from paxID
                const firstPaxId = unitPrice.paxID?.[0]
                let passengerType = 'UNKNOWN'
                
                // Map paxID to passenger type (this would come from dataLists.anonymousTraveler)
                // For now, using simplified logic based on common patterns
                if (firstPaxId?.includes('PAX1') || firstPaxId?.includes('PAX2')) {
                  passengerType = 'ADT'
                } else if (firstPaxId?.includes('PAX3') || firstPaxId?.includes('PAX4')) {
                  passengerType = 'C15'
                } else if (firstPaxId?.includes('PAX5') || firstPaxId?.includes('PAX6')) {
                  passengerType = 'CHD'
                } else if (firstPaxId?.includes('PAX7') || firstPaxId?.includes('PAX8')) {
                  passengerType = 'INS'
                } else if (firstPaxId?.includes('PAX11') || firstPaxId?.includes('PAX21')) {
                  passengerType = 'INF'
                }

                // Add to passenger groups
                cabinData.passengerGroups.push({
                  type: passengerType,
                  count: passengerCount,
                  priceEach: price
                })
              }
            })
          }
        }
      })
    }

    // Only add cabin data if we found prices
    if (cabinData.totalPassengers > 0) {
      // Handle case where no prices were found
      if (cabinData.min === Number.MAX_SAFE_INTEGER) {
        cabinData.min = 0
      }
      
      result[cabinType] = cabinData
    }
  })

  return result
}

interface FlightResultBarProps {
  flightResults: any
  filteredAndSortedFlights: any[]
  connection: any
  flightsData: any
}

export default function FlightResultBar({ 
  flightResults, 
  filteredAndSortedFlights, 
  connection, 
  flightsData 
}: FlightResultBarProps) {
  const { getHomeLabel } = useI18n()
  const currentFeatureUIID = useCurrentFeatureUIID()
  const {
    flightSearch,
    sortBy,
    sortDirection,
    setSortBy,
    setSortDirection,
    toggleSort,
    filters,
    isRoundTripSearch,
    currentTripPhase,
    returnFlightResults,
    outboundFlightResults,
    setCurrentTripPhase,
    setFlightResults,
    boundBeingEdited,
    cartItemBeingChanged,
    setBoundBeingEdited,
    setCartItemBeingChanged,
  } = useGlobalStore()
  
  const { dataLists } = flightResults

  // Generate connection ID for cabin storage
  const connectionId = `${connection.departureLocationCode}-${connection.arrivalLocationCode}-${currentTripPhase}`
  
  // Get cabin values from current connection
  const currentCabinValues = dataLists?.filters?.cabin || []
  
  // Store cabin values for this connection
  React.useEffect(() => {
    if (currentCabinValues.length > 0) {
      storeConnectionCabins(connectionId, currentCabinValues)
    }
  }, [connectionId, currentCabinValues])

  // NEW: Process flight data into models
  const flightOperators = React.useMemo(() => {
    return processFlightOperators(flightResults)
  }, [flightResults])

  const flightNames = React.useMemo(() => {
    return processFlightNames(flightResults)
  }, [flightResults])

  // NEW: Generate display data for first few flight products as examples
  const sampleDisplayData = React.useMemo(() => {
    const samples: Record<string, FlightDisplayData> = {}
    
    // Get first few flight products from first connection for demonstration
    if (filteredAndSortedFlights && filteredAndSortedFlights.length > 0) {
      const sampleProducts = filteredAndSortedFlights.slice(0, 3) // First 3 products
      
      sampleProducts.forEach((product: any) => {
        if (product.flightSKUs && product.flightSKUs.length > 0) {
          const key = product.flightSKUs[0].SKUId
          const displayData = generateFlightDisplayData(key, flightResults, flightOperators, flightNames)
          if (displayData) {
            samples[key] = displayData
          }
        }
      })
    }
    
    return samples
  }, [flightResults, flightOperators, flightNames, filteredAndSortedFlights])




  

  
  // Sample FareCards data based on Response.txt
  const sampleFareCards = {
    connection: [
      // Connection 0 - Outbound (LHR → MAA)
      {
        key: "BC1-2-OUTBOUND_SKU",
        SKUCode: "ECLASIC9",
        SKUName: "Economy Classic",
        cabinClass: "eco",
        seatsLeft: 9,
        prices: [
          { passengerTypeCode: "ADT", totalAmount: 841.65, discount: null, curCode: "GBP" },
          { passengerTypeCode: "ADT", totalAmount: 841.65, discount: null, curCode: "GBP" },
          { passengerTypeCode: "CHD", totalAmount: 595.65, discount: null, curCode: "GBP" },
          { passengerTypeCode: "CHD", totalAmount: 595.65, discount: null, curCode: "GBP" },
          { passengerTypeCode: "INF", totalAmount: 97.45, discount: null, curCode: "GBP" }
        ]
      },
      // Connection 1 - Return (MAA → LHR)  
      {
        key: "BC2-2-RETURN_SKU",
        SKUCode: "ECLASIC9",
        SKUName: "Economy Classic", 
        cabinClass: "eco",
        seatsLeft: 7,
        prices: [
          { passengerTypeCode: "ADT", totalAmount: 825.50, discount: null, curCode: "GBP" },
          { passengerTypeCode: "ADT", totalAmount: 825.50, discount: null, curCode: "GBP" },
          { passengerTypeCode: "CHD", totalAmount: 580.25, discount: null, curCode: "GBP" },
          { passengerTypeCode: "CHD", totalAmount: 580.25, discount: null, curCode: "GBP" },
          { passengerTypeCode: "INF", totalAmount: 95.00, discount: null, curCode: "GBP" }
        ]
      }
    ]
  }
  
  // Get passenger prices by types
  const passengerPrices = passengerpricesbytypes(sampleFareCards)
  
  // Sample FareCards model data
  const sampleFareCardsModel = {
    connection: [
      // Connection 0 - Multiple fare cards for different cabin classes
      [
        {
          key: "FLIGHT_PRODUCT_123",
          SKUCode: "ECLASIC9",
          SKUName: "Economy Classic",
          cabinClass: "eco",
          seatsLeft: 9,
          prices: [
            { passengerTypeCode: "ADT", totalAmount: 841.65, discount: null, curCode: "GBP" },
            { passengerTypeCode: "CHD", totalAmount: 595.65, discount: null, curCode: "GBP" },
            { passengerTypeCode: "INF", totalAmount: 97.45, discount: null, curCode: "GBP" }
          ]
        },
        {
          key: "FLIGHT_PRODUCT_123", 
          SKUCode: "BFLEX3",
          SKUName: "Business Flex",
          cabinClass: "business",
          seatsLeft: 4,
          prices: [
            { passengerTypeCode: "ADT", totalAmount: 1245.50, discount: null, curCode: "GBP" },
            { passengerTypeCode: "CHD", totalAmount: 890.25, discount: null, curCode: "GBP" },
            { passengerTypeCode: "INF", totalAmount: 145.00, discount: null, curCode: "GBP" }
          ]
        }
      ]
    ]
  }
  
  // Available cabin types from flight bar
  const availableCabins = ["eco", "business"]
  
  // Calculate fare columns for specific flight product
  const fareColumns = farecolumnspricecalculation("FLIGHT_PRODUCT_123", availableCabins, sampleFareCardsModel)
  
  // Sample flight product data based on Response.txt structure
  const sampleFlightProduct = {
    ranking: 0,
    duration: 75300,
    segments: [
      { flightId: "SEG-AY1332-LHRHEL-2026-02-12-1020", connectionTime: 9900 },
      { flightId: "SEG-AY121-HELDEL-2026-02-12-1800", connectionTime: 13800 },
      { flightId: "SEG-AI2467-DELMAA-2026-02-13-0955", connectionTime: null }
    ],
    flightSKUs: [
      {
        SKUId: "BC1-2-ECO_PRODUCT_SKU",
        SKUCode: "ECLASIC9",
        SKUName: "Economy Classic",
        cabinClass: "eco",
        seatsLeft: 9,
        prices: {
          unitPrices: [
            {
              paxID: ["PAX1", "PAX2"],
              prices: { totalAmount: 841.65, curCode: "GBP" }
            },
            {
              paxID: ["PAX5", "PAX6"], 
              prices: { totalAmount: 595.65, curCode: "GBP" }
            },
            {
              paxID: ["PAX11", "PAX21"],
              prices: { totalAmount: 97.45, curCode: "GBP" }
            }
          ]
        }
      },
      {
        SKUId: "BC1-2-BUS_PRODUCT_SKU",
        SKUCode: "BFLEX3",
        SKUName: "Business Flex", 
        cabinClass: "business",
        seatsLeft: 4,
        prices: {
          unitPrices: [
            {
              paxID: ["PAX1", "PAX2"],
              prices: { totalAmount: 1245.50, curCode: "GBP" }
            },
            {
              paxID: ["PAX5", "PAX6"],
              prices: { totalAmount: 890.25, curCode: "GBP" }
            },
            {
              paxID: ["PAX11", "PAX21"],
              prices: { totalAmount: 145.00, curCode: "GBP" }
            }
          ]
        }
      }
    ]
  }
  
  // Available cabin types from flight bar
  const cabinTypesForRange = ["eco", "business"]
  
  // Calculate price ranges for flight product
  const priceRanges = pricerange(sampleFlightProduct, cabinTypesForRange)

  // Sort options for the FilterDropdown with direction indicators
  const sortOptions = [
    { value: "bestmatch", label: getHomeLabel("best_match", 'Best Match') },
    { 
      value: "departure", 
      label: `${getHomeLabel("departure", 'Departure Time')}${sortBy === 'departure' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}` 
    },
    { 
      value: "arrival", 
      label: `${getHomeLabel("arrival", 'Arrival time')}${sortBy === 'arrival' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}` 
    },
    { 
      value: "totalprice", 
      label: `${getHomeLabel("total_price", 'Total Price')}${sortBy === 'totalprice' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}` 
    },
    { 
      value: "duration", 
      label: `${getHomeLabel("duration", 'Duration')}${sortBy === 'duration' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}` 
    }
  ]

  const stopsFilteredFlights = useMemo(() => {
      if (!filters.stops || filters.stops === "") {
        return filteredAndSortedFlights
      }
  
      const filtered = filteredAndSortedFlights.filter((product: any) => {
        if (!product.segments || product.segments.length === 0) return false
        
        const segmentCount = product.segments.length
        const stopsCount = segmentCount - 1 // segments - 1 = stops
        
        // Handle numeric values first (most common case from our dropdown: "0", "1", "2")
        if (!isNaN(Number(filters.stops))) {
          const expectedStops = Number(filters.stops)
          
          if (expectedStops === 2) {
            // "2+ stops" case - show flights with 2 or more stops
            return stopsCount >= 2
          } else {
            // Exact match for 0 or 1 stops
            return stopsCount === expectedStops
          }
        }
        
        // Handle string values (fallback - shouldn't be needed with our dropdown)
        const filterLower = filters.stops.toLowerCase()
        
        if (filterLower.includes('non') || filterLower.includes('direct')) {
          // Non-stop or direct flight
          return stopsCount === 0
        } else if (filterLower.includes('1') && filterLower.includes('stop')) {
          // 1 stop flight
          return stopsCount === 1
        } else if (filterLower.includes('2') && (filterLower.includes('stop') || filterLower.includes('+'))) {
          // 2+ stops flight
          return stopsCount >= 2
        }
        
        // Unknown filter format - include flight
        return true
      })
  
      return filtered
    }, [filteredAndSortedFlights, filters.stops])
  

  const timeWindowFilteredFlights = stopsFilteredFlights;

    const durationFilteredFlights = useMemo(() => {
      if (!filters.duration || filters.duration === "") {
        return timeWindowFilteredFlights
      }
  
      const filtered = timeWindowFilteredFlights.filter((product: any) => {
        if (!product.duration) return false
        
        // Convert duration from seconds to hours
        const durationHours = product.duration / 3600
        
        // Parse duration filter to extract range
        const durationLower = filters.duration.toLowerCase()
        
        // Handle common duration patterns
        if (durationLower.includes('short') || durationLower.includes('under') || durationLower.includes('< 6')) {
          // Short flights: under 6 hours
          return durationHours < 6
        } else if (durationLower.includes('medium') || (durationLower.includes('6') && durationLower.includes('12'))) {
          // Medium flights: 6-12 hours
          return durationHours >= 6 && durationHours < 12
        } else if (durationLower.includes('long') || durationLower.includes('over') || durationLower.includes('> 12')) {
          // Long flights: over 12 hours
          return durationHours >= 12
        } else {
          // Try to parse time ranges like "0-360" (minutes) or "6-12" (hours)
          const rangeMatch = durationLower.match(/(\d+)\s*[-–]\s*(\d+)/)
          if (rangeMatch) {
            const min = parseInt(rangeMatch[1])
            const max = parseInt(rangeMatch[2])
            
            // Determine if the values are in minutes or hours based on magnitude
            if (max > 24) {
              // Likely minutes
              const durationMinutes = product.duration / 60
              return durationMinutes >= min && durationMinutes <= max
            } else {
              // Likely hours
              return durationHours >= min && durationHours <= max
            }
          }
          
          // Try to parse single values like "360" (minutes) or specific hour values
          const singleValueMatch = durationLower.match(/(\d+)/)
          if (singleValueMatch) {
            const value = parseInt(singleValueMatch[1])
            
            if (value > 24) {
              // Likely a maximum duration in minutes
              const durationMinutes = product.duration / 60
              return durationMinutes <= value
            } else {
              // Likely a maximum duration in hours
              return durationHours <= value
            }
          }
        }
        
        // Unknown filter format - include flight
        return true
      })
  
      // Sort filtered flights by departure time in ascending order
      const sortedFiltered = filtered.sort((a: any, b: any) => {
        const flightA = flightsData[a.segments[0].flightId]
        const flightB = flightsData[b.segments[0].flightId]
        
        if (!flightA?.departure?.dateTime || !flightB?.departure?.dateTime) return 0
        
        const timeA = new Date(flightA.departure.dateTime).getTime()
        const timeB = new Date(flightB.departure.dateTime).getTime()
        
        return timeA - timeB
      })
      
      return sortedFiltered
    }, [timeWindowFilteredFlights, filters.duration, flightsData])
  

  const priceFilteredFlights = useMemo(() => {
    if (!filters.price || filters.price === "") {
      return durationFilteredFlights
    }
  
    const filtered = durationFilteredFlights.map((product: any) => {
      if (!product.flightSKUs || !Array.isArray(product.flightSKUs)) {
        return product;
      }
  
      // Handle API-driven price ranges
      if (filters.price.includes('-')) {
        const numbers = filters.price.match(/[\d,]+/g);
        if (numbers && numbers.length >= 2) {
          const min = parseInt(numbers[0].replace(/,/g, ''));
          const max = parseInt(numbers[1].replace(/,/g, ''));
          
          // Filter SKUs to only include those within price range
          const filteredSKUs = product.flightSKUs.filter((sku: any) => {
            if (sku.prices && sku.prices.unitPrices && Array.isArray(sku.prices.unitPrices)) {
              return sku.prices.unitPrices.some((unitPrice: any) => {
                if (unitPrice.prices) {
                  const price = unitPrice.prices.totalAmount;
                  return price && price >= min && price <= max;
                }
                return false;
              });
            }
            return false;
          });
          
          
          // Only include flight if it has at least one SKU within range
          if (filteredSKUs.length > 0) {
            return {
              ...product,
              flightSKUs: filteredSKUs
            };
          }
        }
      }
      
      // Handle exact price match
      const exactPrice = Number(filters.price);
      if (!isNaN(exactPrice)) {
        const filteredSKUs = product.flightSKUs.filter((sku: any) => {
          if (sku.prices && sku.prices.unitPrices && Array.isArray(sku.prices.unitPrices)) {
            return sku.prices.unitPrices.some((unitPrice: any) => {
              if (unitPrice.prices) {
                const price = unitPrice.prices.totalAmount;
                return price === exactPrice;
              }
              return false;
            });
          }
          return false;
        });
        
        if (filteredSKUs.length > 0) {
          return {
            ...product,
            flightSKUs: filteredSKUs
          };
        }
      }
      
      return null;
    }).filter(Boolean);
    
    return filtered
  }, [durationFilteredFlights, filters.price])
  
    

  return (
    <>
      {/* Route Tabs and Sort Options */}
      <div className="pt-4 flex items-center justify-between">
        <div className="flex items-baseline space-x-2">
          {flightSearch.isRoundTrip ? (
            <div className="flex flex-col">
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => {
                    console.log('🎯 Outbound tab clicked - boundBeingEdited:', boundBeingEdited, 'cartItemBeingChanged:', cartItemBeingChanged)
                    
                    // Always set phase to outbound first
                    setCurrentTripPhase("outbound")
                    
                    // Show outbound flight results if available
                    if (outboundFlightResults) {
                      // Check if we're in actual editing mode (both states should be set)
                      const isActuallyEditing = boundBeingEdited !== null && cartItemBeingChanged !== null
                      
                      if (isActuallyEditing) {
                        // EDITING MODE: Set fare card selection for cart item replacement
                        console.log('📝 EDITING MODE: Setting fare card selection from cart')
                        const { bounds, setSelectedFareCardFromCart } = useGlobalStore.getState()
                        const outboundBound = bounds[0] // Outbound is always index 0
                        if (outboundBound && outboundBound.flight && outboundBound.sku) {
                          const flightId = outboundBound.flight.segments?.[0]?.flightId
                          const skuName = outboundBound.sku.SKUName
                          const cabinClass = outboundBound.sku.cabinClass
                          
                          // Get departure and arrival times
                          const firstSegment = outboundBound.flight.segments?.[0]
                          const lastSegment = outboundBound.flight.segments?.[outboundBound.flight.segments.length - 1]
                          const firstFlight = outboundBound.flights?.[firstSegment?.flightId]
                          const lastFlight = outboundBound.flights?.[lastSegment?.flightId]
                          const departureTime = firstFlight?.departure?.dateTime
                          const arrivalTime = lastFlight?.arrival?.dateTime
                          
                          if (flightId && skuName && cabinClass && departureTime && arrivalTime) {
                            setSelectedFareCardFromCart({ flightId, skuName, cabinClass, departureTime, arrivalTime })
                          }
                        }
                      } else {
                        // BROWSING MODE: Restore outbound fare card selection from bounds[0] if available
                        console.log('🔍 BROWSING MODE: Restoring outbound fare card selection')
                        const { bounds: currentBounds, setSelectedFareCardFromCart } = useGlobalStore.getState()
                        
                        setBoundBeingEdited(null)
                        setCartItemBeingChanged(null)
                        
                        // Restore selectedFareCardFromCart from bounds[0] so useFlightExpansion can re-expand it
                        const outboundBound = currentBounds[0]
                        if (outboundBound && outboundBound.flight && outboundBound.sku) {
                          const flightId = outboundBound.flight.segments?.[0]?.flightId
                          const skuName = outboundBound.sku.SKUName
                          const cabinClass = outboundBound.sku.cabinClass
                          const firstSegment = outboundBound.flight.segments?.[0]
                          const lastSegment = outboundBound.flight.segments?.[outboundBound.flight.segments.length - 1]
                          const firstFlight = outboundBound.flights?.[firstSegment?.flightId]
                          const lastFlight = outboundBound.flights?.[lastSegment?.flightId]
                          const departureTime = firstFlight?.departure?.dateTime
                          const arrivalTime = lastFlight?.arrival?.dateTime
                          if (flightId && skuName && cabinClass && departureTime && arrivalTime) {
                            setSelectedFareCardFromCart({ flightId, skuName, cabinClass, departureTime, arrivalTime })
                          } else {
                            setSelectedFareCardFromCart(null)
                          }
                        } else {
                          setSelectedFareCardFromCart(null)
                        }
                      }
                      
                      setFlightResults(outboundFlightResults)
                    } else {
                      console.log('⚠️ No outbound flight results available')
                    }
                  }}
                  className={`text-[12px] font-semibold pb-2  ${
                    currentTripPhase === "outbound" 
                      ? "text-blue-600" 
                      : "text-black hover:text-blue-600"
                  }`}
                >
                {flightSearch.from}-{flightSearch.to}
                </button>
                <span className="text-gray-400 text-[24px] flex items-center -translate-y-1.5">›</span>
                <button 
                  onClick={() => {
                    console.log('🎯 Return tab clicked - boundBeingEdited:', boundBeingEdited, 'cartItemBeingChanged:', cartItemBeingChanged)
                    
                    if (returnFlightResults) {
                      // Set phase to return first
                      setCurrentTripPhase("return")
                      
                      // Check if we're in actual editing mode (both states should be set)
                      const isActuallyEditing = boundBeingEdited !== null && cartItemBeingChanged !== null
                      
                      if (isActuallyEditing) {
                        // EDITING MODE: Set fare card selection for cart item replacement
                        console.log('📝 EDITING MODE: Setting fare card selection from cart')
                        const { bounds, setSelectedFareCardFromCart } = useGlobalStore.getState()
                        const returnBound = bounds[1] // Return is always index 1
                        if (returnBound && returnBound.flight && returnBound.sku) {
                          const flightId = returnBound.flight.segments?.[0]?.flightId
                          const skuName = returnBound.sku.SKUName
                          const cabinClass = returnBound.sku.cabinClass
                          
                          // Get departure and arrival times
                          const firstSegment = returnBound.flight.segments?.[0]
                          const lastSegment = returnBound.flight.segments?.[returnBound.flight.segments.length - 1]
                          const firstFlight = returnBound.flights?.[firstSegment?.flightId]
                          const lastFlight = returnBound.flights?.[lastSegment?.flightId]
                          const departureTime = firstFlight?.departure?.dateTime
                          const arrivalTime = lastFlight?.arrival?.dateTime
                          
                          if (flightId && skuName && cabinClass && departureTime && arrivalTime) {
                            setSelectedFareCardFromCart({ flightId, skuName, cabinClass, departureTime, arrivalTime })
                          }
                        }
                      } else {
                        // BROWSING MODE: Clear all editing states and fare card selection
                        console.log('🔍 BROWSING MODE: Clearing editing states for normal navigation')
                        const { setSelectedFareCardFromCart } = useGlobalStore.getState()
                        
                        // Clear editing states to allow normal fare card selection
                        setBoundBeingEdited(null)
                        setCartItemBeingChanged(null)
                        
                        // Clear fare card selection for fresh browsing
                        setSelectedFareCardFromCart(null)
                      }
                      
                      // Show return flight results
                      setFlightResults(returnFlightResults)
                    } else {
                      console.warn('⚠️ No return flight results available - return flights may not be searched yet')
                    }
                  }}
                  className={`text-[12px] font-semibold pb-2  ${
                    currentTripPhase === "return" 
                      ? "text-blue-600" 
                      : returnFlightResults ? "text-black hover:text-blue-600" : "text-gray-500"
                  }`}
                  disabled={!returnFlightResults}
                >
                  {flightSearch.to}-{flightSearch.from}
                </button>
              </div>
            </div>
          ) : (
            <button className="text-[14px] font-semibold text-blue-600 pb-2 px-1 cursor-default">
              {connection.departureLocationCode} - {connection.arrivalLocationCode}
            </button>
          )}
        </div>
        
        {/* Sort Options using FilterDropdown with sort variant */}
        <div className="flex items-center">
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["bestMatchFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              value={sortBy || "bestmatch"}
              label={getHomeLabel("sort","Sort")}
              options={sortOptions}
              multiple={false}
              size="small"
              autoWidth={true}
              sortVariant={true}
              testId={generateTestIds.sortDropdown()}
              onChange={(value) => {
                const selectedValue = Array.isArray(value) ? value[0] : value;
                toggleSort(selectedValue);
              }}
            />
          </ComponentVisibilityWrapper>
        </div>
      </div>

      {/* Banner */}
      
    </>
  )
}