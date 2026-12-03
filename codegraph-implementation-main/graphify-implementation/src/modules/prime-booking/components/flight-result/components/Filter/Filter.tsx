"use client"

import { useGlobalStore } from "@/common/store/globalStore"
import { useState, useEffect, useMemo, useRef } from "react"
import { Button, FilterDropdown } from "@nevioservicecenter/design-system"
import { generateTestIds } from "../../utils/functions"
import { useI18n } from "@/common/contexts/i18n-context"
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils"
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper"
import UI_KEY_Translation from "@/ui-key-translation.json"
import { getFlightResponse } from "../../stores/store"

export default function FlightResultFilter() {
  const flightResults = useGlobalStore((state) => state.flightResults)
  const filters = useGlobalStore((state) => state.filters)
  const setFilters = useGlobalStore((state) => state.setFilters)
  const currentFeatureUIID = useCurrentFeatureUIID()
  const { getHomeLabel } = useI18n();
  // Implement updateFilter, removeFilter, clearAllFilters using setFilters
  const updateFilter = (key: string, value: any) => {
    setFilters({ ...filters, [key]: value })
  }
  // removeFilter: sets the filter key to empty string
  const removeFilter = (key: string) => {
    setFilters({ ...filters, [key]: "" })
  }
  // clearAllFilters: resets all filter keys to empty string
  const clearAllFilters = () => {
    const cleared = Object.keys(filters).reduce((acc, key) => {
      acc[key] = ""
      return acc
    }, {} as typeof filters)
    setFilters(cleared)
  }
  const [selectedCabins, setSelectedCabins] = useState<string[]>([])
  const prevBusClassRef = useRef<string>()

  // Function to get available cabin types from flight data (Banner logic)
  const getAvailableCabinTypesFromFlights = (): string[] => {
    if (!flightResults?.connections) return []

    const availableTypes = new Set<string>()

    // Extract from flight connections
    flightResults.connections.forEach((connection: any) => {
      if (connection.flightProducts && Array.isArray(connection.flightProducts)) {
        connection.flightProducts.forEach((product: any) => {
          product.flightSKUs?.forEach((sku: any) => {
            if (sku.cabinClass === 'eco') availableTypes.add('economy')
            if (sku.cabinClass === 'business') availableTypes.add('business')
            if (sku.cabinClass === 'first') availableTypes.add('first')
          })
        })
      }
    })

    // Return in consistent order
    return ['economy', 'business', 'first'].filter(type => availableTypes.has(type))
  }

  const cabinOptions = (() => {
    // First, try to get available cabin types from Banner logic (flight data)
    const availableCabinTypes = getAvailableCabinTypesFromFlights()

    if (availableCabinTypes.length > 0) {
      const cabinTypeLabels: Record<string, string> = {
        economy: "Economy",
        business: "Business",
        first: "First Class"
      }

      return [
        { value: "", label: getHomeLabel("all_cabins", "All Cabins"), testId: generateTestIds.filterOption(1, 0) },
        ...availableCabinTypes.map((type: string, index: number) => ({
          value: type,
          label: cabinTypeLabels[type] || type,
          testId: generateTestIds.filterOption(1, index + 1)
        }))
      ]
    }

    // Fallback: Use API provided cabin filter data
    if (flightResults?.dataLists?.filters?.cabin) {
      return [
        { value: "", label: getHomeLabel("all_cabins", "All Cabins"), testId: generateTestIds.filterOption(1, 0) },
        ...flightResults.dataLists.filters.cabin.map((cabin: any, index: number) => ({
          value: cabin.value || cabin.code || cabin,
          label: cabin.label || cabin.name || (typeof cabin === 'string' ? cabin.charAt(0).toUpperCase() + cabin.slice(1) : cabin),
          testId: generateTestIds.filterOption(1, index + 1)
        }))
      ]
    }

    // Check if API provides cabins data (actual API structure)

    if (flightResults?.dataLists?.cabins && flightResults.dataLists.cabins.length > 0) {
      return [
        { value: "", label: getHomeLabel("all_cabins", "All Cabins"), testId: generateTestIds.filterOption(1, 0) },
        ...flightResults.dataLists.cabins.map((cabin: string, index: number) => ({
          value: cabin,
          label: cabin.charAt(0).toUpperCase() + cabin.slice(1),
          testId: generateTestIds.filterOption(1, index + 1)
        }))
      ]
    }

    // No data available - show error
    return [{ value: "", label: "No cabin data available", disabled: true, testId: generateTestIds.filterOption(1, 0) }]
  })()

  // Stops options for the FilterDropdown - Generate from API data OR flight data
  const stopsOptions = (() => {
    // First, try to get stops data from API filters
    const checkPaths = [
      flightResults?.dataLists?.filters?.stops,
      flightResults?.dataLists?.stops,
      flightResults?.filters?.stops,
      flightResults?.stops,
      flightResults?.dataLists?.filterOptions?.stops,
      flightResults?.dataLists?.availableFilters?.stops,
      flightResults?.response?.dataLists?.filters?.stops,
      flightResults?.response?.filters?.stops,
      flightResults?.data?.dataLists?.filters?.stops,
      flightResults?.data?.filters?.stops
    ]
    for (const stopsData of checkPaths) {
      if (stopsData && Array.isArray(stopsData) && stopsData.length > 0) {
        return [
          { value: "", label: getHomeLabel("all_stops", "All Stops"), testId: generateTestIds.filterOption(2, 0) },
          ...stopsData.map((stop: any, index: number) => ({
            value: stop.value || stop.code || stop.id || stop,
            label: stop.label || stop.name || stop.displayName || stop.text || (typeof stop === 'string' ? stop.charAt(0).toUpperCase() + stop.slice(1) : stop),
            testId: generateTestIds.filterOption(2, index + 1)
          }))
        ]
      }
    }

    // Check if stops data exists as object with properties
    const objectPaths = [
      flightResults?.dataLists?.filters,
      flightResults?.dataLists,
      flightResults?.filters,
      flightResults
    ]

    for (const obj of objectPaths) {
      if (obj && typeof obj === 'object') {
        // Look for any property that might contain stops data
        const keys = Object.keys(obj)
        const stopsKey = keys.find(key =>
          key.toLowerCase().includes('stop') ||
          key.toLowerCase().includes('segment') ||
          key.toLowerCase().includes('connection')
        )

        if (stopsKey && obj[stopsKey] && Array.isArray(obj[stopsKey]) && obj[stopsKey].length > 0) {
          return [
            { value: "", label: getHomeLabel("all_stops", "All Stops"), testId: generateTestIds.filterOption(2, 0) },
            ...obj[stopsKey].map((stop: any, index: number) => ({
              value: stop.value || stop.code || stop.id || stop,
              label: stop.label || stop.name || stop.displayName || stop.text || (typeof stop === 'string' ? stop.charAt(0).toUpperCase() + stop.slice(1) : stop),
              testId: generateTestIds.filterOption(2, index + 1)
            }))
          ]
        }
      }
    }

    // If no API data, generate stops options from actual flight data
    if (flightResults?.connections && Array.isArray(flightResults.connections)) {
      const stopCounts = new Set<number>()

      // Extract products from all connections  
      flightResults.connections.forEach((connection: any) => {
        if (connection.flightProducts && Array.isArray(connection.flightProducts)) {
          connection.flightProducts.forEach((product: any) => {
            if (product.segments && Array.isArray(product.segments)) {
              const stops = product.segments.length - 1 // segments - 1 = stops
              stopCounts.add(stops)
            }
          })
        }
      })

      if (stopCounts.size > 0) {
        const sortedStops = Array.from(stopCounts).sort((a, b) => a - b)
        const options = [{ value: "", label: getHomeLabel("all_stops", "All Stops"), testId: generateTestIds.filterOption(2, 0) }]

        // Add individual stop options
        let optionIndex = 1
        sortedStops.forEach(stops => {
          if (stops === 0) {
            options.push({ value: "0", label: "Non-stop", testId: generateTestIds.filterOption(2, optionIndex++) })
          } else if (stops === 1) {
            options.push({ value: "1", label: "1 Stop", testId: generateTestIds.filterOption(2, optionIndex++) })
          }
        })

        // Add "2+ Stops" option if there are flights with 2 or more stops
        const hasTwoPlusStops = sortedStops.some(stops => stops >= 2)
        if (hasTwoPlusStops) {
          options.push({ value: "2", label: "2+ Stops", testId: generateTestIds.filterOption(2, optionIndex++) })
        }

        return options
      }
    }

    // Fallback: provide common stops options
    return [
      { value: "", label: getHomeLabel("all_stops", "All Stops"), testId: generateTestIds.filterOption(2, 0) },
      { value: "0", label: "Non-stop", testId: generateTestIds.filterOption(2, 1) },
      { value: "1", label: "1 Stop", testId: generateTestIds.filterOption(2, 2) },
      { value: "2", label: "2+ Stops", testId: generateTestIds.filterOption(2, 3) }
    ]
  })()

  // Helper function for dynamic rounding
  const dynamicRound = (value: number): number => {
    if (value <= 100) {
      return Math.round(value / 5) * 5;
    } else if (value <= 500) {
      return Math.round(value / 10) * 10;
    } else if (value <= 1000) {
      return Math.round(value / 25) * 25;
    } else {
      return Math.round(value / 50) * 50;
    }
  }

  // Get flight response data for dependency tracking
  const flightResponseData = getFlightResponse()
  
  // Get the actual search input parameters from global store
  const flightSearchParams = useGlobalStore((state) => state.flightSearchParams)
  const flightSearchForm = useGlobalStore((state) => state.flightSearch)
  
  // Extract route information from actual search input parameters
  const routeInfo = useMemo(() => {
    // Method 1: Use flightSearchParams (the actual API request parameters) - PREFERRED
    if (flightSearchParams && flightSearchParams.origin && flightSearchParams.destination) {
      return {
        origin: flightSearchParams.origin,
        destination: flightSearchParams.destination,
        departureDate: flightSearchParams.departureDateTime?.split('T')[0] || flightSearchParams.departureDateTime || '',
        returnDate: flightSearchParams.returnDateTime?.split('T')[0] || flightSearchParams.returnDateTime || '',
        passengers: flightSearchParams.passengers?.length || 1
      }
    }
    
    // Method 2: Use flightSearch form data as fallback
    if (flightSearchForm && flightSearchForm.from && flightSearchForm.to) {
      return {
        origin: flightSearchForm.from,
        destination: flightSearchForm.to,
        departureDate: flightSearchForm.departureDate,
        returnDate: flightSearchForm.returnDate || '',
        passengers: flightSearchForm.count || 1
      }
    }
    
    return {
      origin: 'UNKNOWN_ORIGIN',
      destination: 'UNKNOWN_DEST',
      departureDate: new Date().toISOString().split('T')[0],
      returnDate: '',
      passengers: 1
    }
  }, [flightSearchParams, flightSearchForm])
  
  // Create a stable route signature that changes only when routes actually change
  const routeSignature = useMemo(() => {
    return `${routeInfo.origin}-${routeInfo.destination}-${routeInfo.departureDate}-${routeInfo.returnDate}-${routeInfo.passengers}`
  }, [routeInfo.origin, routeInfo.destination, routeInfo.departureDate, routeInfo.returnDate, routeInfo.passengers])
  
  // Track flight response changes with route information
  const flightResponseHash = useMemo(() => {
    if (!flightResponseData?.connections) return `no-data-${routeSignature}`
    return `${routeSignature}-${JSON.stringify({
      connectionCount: flightResponseData.connections.length,
      firstConnectionHash: flightResponseData.connections[0] 
        ? Object.keys(flightResponseData.connections[0]).length 
        : 0
    })}`
  }, [flightResponseData, routeSignature])
  
  // Track previous route signature to detect route changes
  const prevRouteSignatureRef = useRef<string>('')
  
  // Price options for the FilterDropdown - Generated from flightResponse store
  // Updates on every new search or modification using useMemo
  const priceOptions = useMemo(() => {
    // Generate unique calculation ID to track each run
    const calculationId = Math.random().toString(36).substring(7)
    
    // Detect route changes
    const hasRouteChanged = prevRouteSignatureRef.current !== '' && prevRouteSignatureRef.current !== routeSignature
    if (hasRouteChanged) {
      
      // Update the ref for next comparison
      prevRouteSignatureRef.current = routeSignature
      
      // Return empty array immediately when route changes (before new flight data arrives)
      return []
    }
    
    // Update the ref for next comparison
    prevRouteSignatureRef.current = routeSignature
    
    // Use the tracked flightResponse data
    const flightResponse = flightResponseData
   
    if (!flightResponse || !flightResponse.connections || flightResponse.connections.length === 0) {
      return []
    }

    // FORCE FRESH ARRAYS - AGGRESSIVE CLEARING APPROACH
    let allPrices: { amount: number, curCode: string, cabinClass: string }[] = []
    let cabinClasses: Set<string> = new Set()
    
    // Triple-ensure arrays are empty (defensive programming)
    allPrices.splice(0, allPrices.length) // Remove all elements
    allPrices.length = 0 // Force length to 0
    cabinClasses.clear() // Clear the set

    // Loop through connections array (0, 1, 2...)
    
    if (flightResults?.connections && Array.isArray(flightResults.connections)) {
        flightResults.connections.forEach((connection:any) => {
          // Loop through flightProducts
          if (connection.flightProducts && Array.isArray(connection.flightProducts)) {
            connection.flightProducts.forEach((product:any) => {
              // Loop through flightSKUs
              if (product.flightSKUs && Array.isArray(product.flightSKUs)) {
                product.flightSKUs.forEach((sku:any) => {
                  // Store cabin class
                  if (sku.cabinClass) {
                    cabinClasses.add(sku.cabinClass)
                  }

                  // Extract prices from unitPrices -> prices -> totalAmount
                  if (sku.prices && sku.prices.unitPrices && Array.isArray(sku.prices.unitPrices)) {
                    sku.prices.unitPrices.forEach((unitPrice: any) => {
                      if (unitPrice.prices && typeof unitPrice.prices.totalAmount === 'number' && 
                          unitPrice.prices.totalAmount > 0 && 
                          !isNaN(unitPrice.prices.totalAmount) && 
                          isFinite(unitPrice.prices.totalAmount) &&
                          unitPrice.prices.curCode) {
                        
                        const priceObject = { 
                          amount: unitPrice.prices.totalAmount, 
                          curCode: unitPrice.prices.curCode,
                          cabinClass: sku.cabinClass || 'unknown'
                        }
                        
                        // Check for duplicates before adding (additional safety)
                        const isDuplicate = allPrices.some(existing => 
                          existing.amount === priceObject.amount && 
                          existing.curCode === priceObject.curCode &&
                          existing.cabinClass === priceObject.cabinClass
                        )
                        
                        if (!isDuplicate) {
                          allPrices.push(priceObject)
                        }
                      }
                    })
                  }
                })
              }
            })
          }
        })
      }

    if (allPrices.length === 0) {
      return []
    }

    // Find the most common currency
    let currencyCount: { [cur: string]: number } = {}
    let mainCurrency = allPrices[0].curCode
    let maxCount = 1
    
    allPrices.forEach(p => {
      const count = (currencyCount[p.curCode] || 0) + 1
      currencyCount[p.curCode] = count
      if (count > maxCount) {
        mainCurrency = p.curCode
        maxCount = count
      }
    })

    // Group prices by cabin class for the main currency
    const pricesByCabinClass: { [cabinClass: string]: number[] } = {}
    
    allPrices
      .filter(p => p.curCode === mainCurrency)
      .forEach(p => {
        const cabinClass = p.cabinClass || 'unknown'
        if (!pricesByCabinClass[cabinClass]) {
          pricesByCabinClass[cabinClass] = []
        }
        pricesByCabinClass[cabinClass].push(p.amount)
      })

    // Check if we have any prices for main currency
    const totalMainCurrencyPrices = Object.values(pricesByCabinClass).reduce((sum, prices) => sum + prices.length, 0)
    
    if (totalMainCurrencyPrices === 0) {
      return []
    }

    // Generate cabin-specific price ranges
    const cabinClassLabels: { [key: string]: string } = {
      'eco': 'Economy',
      'economy': 'Economy',
      'Economy': 'Economy', // Handle actual data format
      'business': 'Business',
      'Business': 'Business', // Handle actual data format
      'first': 'First Class',
      'First': 'First Class',
      'First Class': 'First Class', // Handle actual data format
      'unknown': 'Other'
    }

    const numberFormat = new Intl.NumberFormat('en-US', {
      style: "currency",
      currency: mainCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })

    // Function to generate 3 ranges for a cabin class
    const generateRangesForCabin = (prices: number[], cabinClass: string) => {
      if (prices.length === 0) {
        return []
      }
      
      const minPrice = Math.min(...prices)
      const maxPrice = Math.max(...prices)
      
      // If all prices are the same, create a single range
      if (minPrice === maxPrice) {
        const cabinLabel = cabinClassLabels[cabinClass] || cabinClass
        const singleRange = {
          value: `${cabinClass}:${minPrice}-${maxPrice}`,
          label: `${numberFormat.format(minPrice)}`,
          testId: `price-${cabinClass}-single`
        }
        return [singleRange]
      }
      
      const lowerBound = Math.floor(minPrice)
      const upperBound = Math.ceil(maxPrice)
      const actualRange = upperBound - lowerBound
      const rangeSize = actualRange / 3

      let firstRange = lowerBound + rangeSize
      let secondRange = lowerBound + (2 * rangeSize)
      let finalRange = upperBound

      // Apply dynamic rounding
      firstRange = dynamicRound(firstRange)
      secondRange = dynamicRound(secondRange)
      finalRange = Math.ceil(finalRange)

      // Ensure proper ordering
      if (firstRange <= lowerBound) {
        firstRange = lowerBound + Math.floor(actualRange / 3)
      }
      if (secondRange <= firstRange) {
        secondRange = firstRange + Math.floor(actualRange / 3)  
      }
      if (finalRange < maxPrice) {
        finalRange = Math.ceil(maxPrice)
      }

      const cabinLabel = cabinClassLabels[cabinClass] || cabinClass
      const ranges = [
        {
          value: `${cabinClass}:${lowerBound}-${firstRange}`,
          label: ` ${numberFormat.format(lowerBound)} - ${numberFormat.format(firstRange)}`,
          testId: `price-${cabinClass}-low`
        },
        {
          value: `${cabinClass}:${firstRange + 1}-${secondRange}`,
          label: ` ${numberFormat.format(firstRange + 1)} - ${numberFormat.format(secondRange)}`,
          testId: `price-${cabinClass}-mid`
        },
        {
          value: `${cabinClass}:${secondRange + 1}-${finalRange}`,
          label: `${numberFormat.format(secondRange + 1)} - ${numberFormat.format(finalRange)}`,
          testId: `price-${cabinClass}-high`
        }
      ]
      
      return ranges
    }

    // Build options array with cabin-specific ranges
    const options = [{ value: "", label: getHomeLabel("all_prices", "All Prices"), testId: generateTestIds.filterOption(3, 0) }]
    
    // Get actual cabin classes from the data and sort them in preferred order
    const actualCabinClasses = Object.keys(pricesByCabinClass).filter(cabinClass => pricesByCabinClass[cabinClass]?.length > 0)
    
    // Filter cabin classes based on selected cabin filter
    let filteredCabinClasses = actualCabinClasses
    
    // If cabin filter is selected, show only those cabin price ranges
    if (selectedCabins.length > 0) {
      // Map selected cabin values to actual cabin class names
      const selectedCabinMapping: { [key: string]: string[] } = {
        'economy': ['Economy', 'eco', 'economy'],
        'business': ['Business', 'business'], 
        'first': ['First Class', 'First', 'first'],
        'Economy': ['Economy', 'eco', 'economy'],
        'Business': ['Business', 'business'],
        'First Class': ['First Class', 'First', 'first']
      }
      
      const selectedCabinNames = new Set<string>()
      selectedCabins.forEach(selectedCabin => {
        const mappedNames = selectedCabinMapping[selectedCabin] || [selectedCabin]
        mappedNames.forEach(name => selectedCabinNames.add(name))
      })
      
      // Filter actual cabin classes to only include selected ones
      filteredCabinClasses = actualCabinClasses.filter(cabinClass => 
        selectedCabinNames.has(cabinClass)
      )
    }
    
    // Sort filtered cabin classes by preference: Economy first, then Business, then First Class, then others
    const sortedCabinClasses = filteredCabinClasses.sort((a, b) => {
      const orderMap: { [key: string]: number } = {
        'Economy': 1,
        'eco': 1,
        'economy': 1,
        'Business': 2,
        'business': 2,
        'First Class': 3,
        'First': 3,
        'first': 3,
        'unknown': 99
      }
      
      const aOrder = orderMap[a] || 50
      const bOrder = orderMap[b] || 50
      
      return aOrder - bOrder
    })
    
    let optionIndex = 1
    sortedCabinClasses.forEach(cabinClass => {
      const ranges = generateRangesForCabin(pricesByCabinClass[cabinClass], cabinClass)
      
      ranges.forEach(range => {
        options.push({
          value: range.value,
          label: range.label,
          testId: generateTestIds.filterOption(3, optionIndex++)
        })
      })
    })

    return options
  }, [
    flightResponseHash,
    routeSignature,
    selectedCabins
  ]) // Dependencies: recalculate when flight data, route, or selected cabins change

  // Time Window options for the FilterDropdown - API data OR fallback options
  const timeWindowOptions = (() => {
    // First, try to use API provided time window filter data
    if (flightResults?.dataLists?.filters?.timeWindow) {
      return [
        { value: "", label: getHomeLabel("all_times", "All Times"), testId: generateTestIds.filterOption(4, 0) },
        ...flightResults.dataLists.filters.timeWindow.map((timeWindow: any, index: number) => ({
          value: timeWindow.value || timeWindow.code || timeWindow,
          label: timeWindow.label || timeWindow.name || (typeof timeWindow === 'string' ? timeWindow : timeWindow),
          testId: generateTestIds.filterOption(4, index + 1)
        }))
      ]
    }

    // Fallback: Generate standard time window options from flight data
    if (flightResults?.connections && Array.isArray(flightResults.connections)) {
      // Generate time windows based on actual departure times in the data
      const departureHours = new Set<number>()
      
      flightResults.connections.forEach((connection: any) => {
        if (connection.flightProducts && Array.isArray(connection.flightProducts)) {
          connection.flightProducts.forEach((product: any) => {
            if (product.segments && product.segments.length > 0) {
              const flightId = product.segments[0].flightId
              const flight = connection.dataLists?.flights?.[flightId]
              if (flight?.departure?.dateTime) {
                const hour = new Date(flight.departure.dateTime).getHours()
                departureHours.add(hour)
              }
            }
          })
        }
      })

      if (departureHours.size > 0) {
        const options = [{ value: "", label: getHomeLabel("all_times", "All Times"), testId: generateTestIds.filterOption(4, 0) }]
        let optionIndex = 1

        // Check which time periods have flights and add options accordingly
        const hasEarlyMorning = Array.from(departureHours).some(h => h >= 0 && h < 6)
        const hasMorning = Array.from(departureHours).some(h => h >= 6 && h < 12)  
        const hasAfternoon = Array.from(departureHours).some(h => h >= 12 && h < 18)
        const hasEvening = Array.from(departureHours).some(h => h >= 18 && h < 24)

        if (hasEarlyMorning) {
          options.push({ value: "night", label: "Late Night (12AM - 6AM)", testId: generateTestIds.filterOption(4, optionIndex++) })
        }
        if (hasMorning) {
          options.push({ value: "morning", label: "Morning (6AM - 12PM)", testId: generateTestIds.filterOption(4, optionIndex++) })
        }
        if (hasAfternoon) {
          options.push({ value: "afternoon", label: "Afternoon (12PM - 6PM)", testId: generateTestIds.filterOption(4, optionIndex++) })
        }
        if (hasEvening) {
          options.push({ value: "evening", label: "Evening (6PM - 12AM)", testId: generateTestIds.filterOption(4, optionIndex++) })
        }

        return options
      }
    }

    // Final fallback: Standard time window options
    return [
      { value: "", label: getHomeLabel("all_times", "All Times"), testId: generateTestIds.filterOption(4, 0) },
      { value: "morning", label: "Morning (6AM - 12PM)", testId: generateTestIds.filterOption(4, 1) },
      { value: "afternoon", label: "Afternoon (12PM - 6PM)", testId: generateTestIds.filterOption(4, 2) },
      { value: "evening", label: "Evening (6PM - 12AM)", testId: generateTestIds.filterOption(4, 3) },
      { value: "night", label: "Late Night (12AM - 6AM)", testId: generateTestIds.filterOption(4, 4) }
    ]
  })()

  // Duration options for the FilterDropdown - ONLY from API data
  const durationOptions = (() => {
    // Only use API provided duration filter data
    if (flightResults?.dataLists?.filters?.duration) {
      return [
        { value: "", label: getHomeLabel("all_durations", "All Durations"), testId: generateTestIds.filterOption(5, 0) },
        ...flightResults.dataLists.filters.duration.map((duration: any, index: number) => ({
          value: duration.value || duration.code || duration,
          label: duration.label || duration.name || (typeof duration === 'string' ? duration : duration),
          testId: generateTestIds.filterOption(5, index + 1)
        }))
      ]
    }

    // No API data available - show error
    return [{ value: "", label: "API duration data unavailable", disabled: true, testId: generateTestIds.filterOption(5, 0) }]
  })()

  // Fare Type options for the FilterDropdown - dynamic based on API response
  const fareTypeOptions = flightResults?.dataLists?.filters?.fareType ? [
    { value: "", label: getHomeLabel("all_fare", "All Fare"), testId: generateTestIds.filterOption(6, 0) },
    ...flightResults.dataLists.filters.fareType.map((fareType: any, index: number) => ({
      value: fareType.value || fareType.code || fareType,
      label: fareType.label || fareType.name || (typeof fareType === 'string' ? fareType.charAt(0).toUpperCase() + fareType.slice(1) : fareType),
      testId: generateTestIds.filterOption(6, index + 1)
    }))
  ] : flightResults?.dataLists?.fareTypes ? [
    { value: "", label: getHomeLabel("all_fare", "All Fare"), testId: generateTestIds.filterOption(6, 0) },
    ...flightResults.dataLists.fareTypes.map((fareType: string, index: number) => ({
      value: fareType,
      label: fareType.charAt(0).toUpperCase() + fareType.slice(1),
      testId: generateTestIds.filterOption(6, index + 1)
    }))
  ] : [
    { value: "", label: "Filter data unavailable", disabled: true, testId: generateTestIds.filterOption(6, 0) }
  ]

  // Reset selectedCabins when filters are reset to default state
  // This should only happen when clearing all filters, not when user explicitly selects cabins
  useEffect(() => {
    // Prevent infinite loops by checking if busClass actually changed
    if (prevBusClassRef.current === filters.busClass) {
      return
    }
    
    prevBusClassRef.current = filters.busClass
    
    // Since busClass now defaults to empty string, we can easily sync selectedCabins
    if (filters.busClass && filters.busClass !== "") {
      const cabinsFromFilter = filters.busClass.split(',').filter((cabin: string) => cabin.trim() !== '')
      setSelectedCabins(cabinsFromFilter)
    }
    // Handle the case when busClass is empty (All Cabins selected or default state)
    else if (filters.busClass === "") {
      setSelectedCabins([])
    }
  }, [filters.busClass]) // Only depend on busClass to avoid unnecessary re-renders

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["flightResultFilters"]}
      defaultVisible={true}
      defaultEnable={true}
    >
          <div className="flex flex-wrap items-center justify-end gap-2 pr-6">
            {/* Cabin dropdown using FilterDropdown with Many options variant */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["cabinFilter"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <FilterDropdown
                value={selectedCabins}
                label={getHomeLabel("cabin", "Cabin")}
                options={cabinOptions}
                multiple={true}
                size="small"
                autoWidth={false}
                testId={generateTestIds.filterDropdown(1)}
                onChange={(value) => {
                  if (Array.isArray(value)) {
                    // Filter out empty strings and maintain the order
                    const newValues = value.filter(v => v !== "");
                    setSelectedCabins(newValues);
                    updateFilter("busClass", newValues.join(','));
                  } else {
                    // Single value - clear all if empty, otherwise set as single selection
                    if (value === "") {
                      setSelectedCabins([]);
                      updateFilter("busClass", "");
                    } else {
                      setSelectedCabins([value]);
                      updateFilter("busClass", value);
                    }
                  }
                }}/>
           </ComponentVisibilityWrapper>

            {/* Stops dropdown using FilterDropdown with single selection */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["stopsFilter"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <FilterDropdown
                value={filters.stops || ""}
                label={getHomeLabel("stops", "Stops")}
                options={stopsOptions}
                multiple={false}
                size="small"
                autoWidth={true}
                testId={generateTestIds.filterDropdown(2)}
                onChange={(value) => {
                  const selectedValue = Array.isArray(value) ? value[0] : value;
                  updateFilter("stops", selectedValue);
                }}
              />
            </ComponentVisibilityWrapper>

            {/* Price dropdown using FilterDropdown with single selection */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["priceFilter"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <FilterDropdown
                value={filters.price || ""}
                label={getHomeLabel("price", "Price")}
                options={priceOptions}
                multiple={false}
                size="small"
                autoWidth={true}
                testId={generateTestIds.filterDropdown(3)}
                onChange={(value) => {
                  const selectedValue = Array.isArray(value) ? value[0] : value;
                  updateFilter("price", String(selectedValue || ""));
                }}
              />
            </ComponentVisibilityWrapper>

            {/* Time Window dropdown using FilterDropdown with single selection */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["timeWindowFilter"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <FilterDropdown
                value={filters.timeWindow || ""}
                label={getHomeLabel("time_window", "Time Window")}
                options={timeWindowOptions}
                multiple={false}
                size="small"
                autoWidth={true}
                testId={generateTestIds.filterDropdown(4)}
                onChange={(value) => {
                  updateFilter("timeWindow", Array.isArray(value) ? value[0] : value);
                }}
              />
            </ComponentVisibilityWrapper>

            {/* Duration dropdown using FilterDropdown with single selection */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["durationFilter"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <FilterDropdown
                value={filters.duration || ""}
                label={getHomeLabel("duration", "Duration")}
                options={durationOptions}
                multiple={false}
                size="small"
                autoWidth={true}
                testId={generateTestIds.filterDropdown(5)}
                onChange={(value) => {
                  updateFilter("duration", Array.isArray(value) ? value[0] : value);
                }}
              />
            </ComponentVisibilityWrapper>

            {/* Fare Type dropdown using FilterDropdown with single selection */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["fareFamilyFilter"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <FilterDropdown
                value={filters.cabin || ""}
                label={getHomeLabel("fare_family", "Fare Family")}
                options={fareTypeOptions}
                multiple={false}
                size="small"
                autoWidth={true}
                testId={generateTestIds.filterDropdown(6)}
                onChange={(value) => {
                  const selectedValue = Array.isArray(value) ? value[0] : value;
                  updateFilter("cabin", selectedValue);
                }}
              />
            </ComponentVisibilityWrapper>

            {/* Clear All button */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["clearAllFilterBtn"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <Button
                onClick={clearAllFilters}
                variant="teritary"
                data-testid="clear-all-button"
              >
                {getHomeLabel("clear_all", "Clear All")}
              </Button>
            </ComponentVisibilityWrapper>
          </div>
    </ComponentVisibilityWrapper>
  )
}
