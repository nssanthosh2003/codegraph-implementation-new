"use client"

import React, { useState, useMemo, useEffect } from "react"
import { FlightSearchService } from "@/shared/services/flightSearch"
import { useI18n } from "@/common/contexts/i18n-context"
import FlightResultBar from "../FlightResultBar/FlightResultBar"
import FlightResultList from "../FlightResultList/FlightResultList"
import { useGlobalStore } from "@/common/store/globalStore"
import { useFlightResultStore } from "../../stores/store"
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper"
import UI_KEY_Translation from "@/ui-key-translation.json"
import { Toaster } from "@nevioservicecenter/design-system"

// Import utility functions
import {
  formatTime,
  formatDate,
  formatDuration,
  shouldShowNextDay,
  getDepartureHour,
  matchesTimeWindow
} from '../../utils/flightFormatters'
import { getAirlineName } from '../../utils/flightDataProcessors'

export default function FlightResults() {
  const { getHomeLabel } = useI18n()
  const {
    flightResults,
    isSearching,
    setSearching,
    searchError,
    setSearchError,
    setFlightResults,
    setLocale,
    flightSearchParams,
    sortBy,
    sortDirection,
    setSortBy,
    filters,
    cartItemBeingChanged,
    boundBeingEdited,
    cancelCartItemChange,
    cartItems,
    bounds,
    isRoundTripSearch,
    currentTripPhase,
    returnFlightResults,
    outboundFlightResults,
    setOutboundFlightResults,
    flightSearch,
    selectedFareCardFromCart,
    setSelectedFareCardFromCart,
    collapsibleSections,
  } = useGlobalStore()

  const [dropdownOpen, setDropdownOpen] = useState(false)

  // Toaster state for error notifications
  const [showToaster, setShowToaster] = useState(false)

  // Handle searchError change to show/hide toaster
  useEffect(() => {
    if (searchError) {
      setShowToaster(true)
    }
  }, [searchError])

  // Handle toaster close
  const handleToasterClose = () => {
    setShowToaster(false)
  }

  const { currentFeature } = useGlobalStore()

  //   // Listen for global clear trigger and reset local form
  // const {clearFlightResultTrigger} = useGlobalStore();
  // const {reset}= useFlightResultStore()
  // useEffect(() => {
  //   // Only reset if trigger changes (ignore initial mount)
  //   if (clearFlightResultTrigger) {
  //     reset()
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [clearFlightResultTrigger]);

  // Monitor returnFlightResults changes
  
  // Auto-store initial flight results as outbound results for proper bound switching
  useEffect(() => {
    if (flightResults && !outboundFlightResults && isRoundTripSearch && currentTripPhase === "outbound") {
      setOutboundFlightResults(flightResults)
    }
  }, [flightResults, outboundFlightResults, isRoundTripSearch, currentTripPhase, setOutboundFlightResults])

  // Ensure correct fare card selection when component loads or trip phase changes
  useEffect(() => {
    if (bounds.length > 0 && isRoundTripSearch) {
      const currentBound = currentTripPhase === "outbound" ? bounds[0] : bounds[1]

      if (currentBound && currentBound.flight && currentBound.sku) {
        const flightId = currentBound.flight.segments?.[0]?.flightId
        const skuName = currentBound.sku.SKUName
        const cabinClass = currentBound.sku.cabinClass

        // Get departure and arrival times
        const firstSegment = currentBound.flight.segments?.[0]
        const lastSegment = currentBound.flight.segments?.[currentBound.flight.segments.length - 1]
        const firstFlight = currentBound.flights?.[firstSegment?.flightId]
        const lastFlight = currentBound.flights?.[lastSegment?.flightId]
        const departureTime = firstFlight?.departure?.dateTime
        const arrivalTime = lastFlight?.arrival?.dateTime

        if (flightId && skuName && cabinClass && departureTime && arrivalTime) {
          // Only update if it's different from current selection
          const currentSelection = selectedFareCardFromCart
          const needsUpdate = !currentSelection ||
            currentSelection.flightId !== flightId ||
            currentSelection.skuName !== skuName ||
            currentSelection.cabinClass !== cabinClass ||
            currentSelection.departureTime !== departureTime ||
            currentSelection.arrivalTime !== arrivalTime

          if (needsUpdate) {
            setSelectedFareCardFromCart({ flightId, skuName, cabinClass, departureTime, arrivalTime })
          }
        }
      }
    }
  }, [bounds, currentTripPhase, isRoundTripSearch, selectedFareCardFromCart, setSelectedFareCardFromCart])

  // Clear stored results when search mode changes to "modify" or "new"
  useEffect(() => {
    if (!flightResults && outboundFlightResults) {
      setOutboundFlightResults(null)
    }
  }, [flightResults, outboundFlightResults, setOutboundFlightResults])



  // Determine which flight results to display
  let displayResults = flightResults
  let isLoadingReturn = false


  // For round trip searches, check if we should show return flights or loading
  if (isRoundTripSearch && currentTripPhase === "return") {

    if (isSearching) {
      // Show loading state for return flights when API call is in progress
      isLoadingReturn = true
    } else if (!returnFlightResults || !returnFlightResults.connections || returnFlightResults.connections.length === 0) {
      // Also show loading if we're in return phase but no valid return results yet
      isLoadingReturn = true
    } else if (returnFlightResults &&
      returnFlightResults.dataLists &&
      returnFlightResults.connections &&
      returnFlightResults.connections.length > 0 &&
      returnFlightResults.dataLists.flights) {
      // Show return flights when available - must have valid structure
      displayResults = returnFlightResults
    } else {
    }
  }

  // Only process flight data if displayResults is valid
  if (!displayResults || !displayResults.dataLists || !displayResults.connections) {
    return (
      <>
        {/* Error Toaster - Always rendered for API error notifications */}
        <Toaster
          variant="error"
          content={searchError || ""}
          position="top-right"
          timer={5000}
          showToaster={showToaster}
          onClose={handleToasterClose}
        />

        {/* Show error message when searchError exists or no flight results */}
        <div className="p-8 text-center text-red-600">
          <p>{searchError || "No flight results available"}</p>
        </div>
      </>
    )
  }

  const { dataLists, connections } = displayResults
  const flights = dataLists.flights

  // Get all flight products from all connections
  let allProducts: any[] = []
  connections.forEach((connection: any, connectionIndex: number) => {
    if (connection.flightProducts) {
      connection.flightProducts.forEach((product: any, productIndex: number) => {
      });
    }
    allProducts.push(...(connection.flightProducts || []))
  })


  // Apply filters only if they are set
  let filteredProducts = allProducts.filter(product => {
    if (!product.segments || product.segments.length === 0) return false

    const firstFlight = flights[product.segments[0].flightId]
    if (!firstFlight) return false

    // Only apply fare type filter if it's set (filters.cabin stores the fare type)
    if (filters.cabin && filters.cabin !== "") {

      // Check if product has the required fare type by SKU code
      const matchingFare = product.flightSKUs.find((sku: any) => sku.SKUName === filters.cabin);

      if (!matchingFare) {
        return false;
      }

    }

    // Only apply cabin class filter if it's set - now uses dynamic values
    if (filters.busClass && filters.busClass !== "") {
      const selectedCabins = filters.busClass.split(',')
      const hasAllCabins = selectedCabins.every((cabin: string) => {
        // Dynamic cabin class matching based on actual API values
        return product.flightSKUs.some((sku: any) => {
          // Map common cabin values to SKU cabin classes
          if (cabin === 'economy' || cabin === 'eco' || cabin.startsWith("eco")) {
            return sku.cabinClass === "eco"
          }
          if (cabin === 'business' || cabin === 'biz') {
            return sku.cabinClass === "business"
          }
          if (cabin === 'first' || cabin === 'firstclass') {
            return sku.cabinClass === "first"
          }
          // Direct match for other values
          return sku.cabinClass === cabin
        })
      })
      if (!hasAllCabins) return false
    }

    // Only apply stops filter if it's set - now uses dynamic values
    if (filters.stops && filters.stops !== "") {
      const segmentCount = product.segments.length
      const stopsCount = segmentCount - 1 // segments - 1 = stops


      // First check for numeric values from API (most common case)
      if (!isNaN(Number(filters.stops))) {
        const expectedStops = Number(filters.stops)

        // Handle "2+ stops" case - if filter is "2" and flight has 2 or more stops
        if (expectedStops === 2 && stopsCount >= 2) {
        } else if (stopsCount !== expectedStops) {
          return false
        } else {
        }
      }
      // Handle legacy string values (fallback for hardcoded values)
      else if ((filters.stops === "direct" || filters.stops === "nonstop") && stopsCount !== 0) {
        return false
      }
      else if ((filters.stops === "1stop" || filters.stops === "onestop") && stopsCount !== 1) {
        return false
      }
      else if ((filters.stops === "2stops" || filters.stops === "twostops" || filters.stops.includes("2+")) && stopsCount < 2) {
        return false
      }
      else if (isNaN(Number(filters.stops))) {
        // Unknown filter format - log and skip filtering for this unknown value
      }
    }

    // Only apply time window filter if it's set - now uses dynamic values
    if (filters.timeWindow && filters.timeWindow !== "") {
      if (!matchesTimeWindow(firstFlight.departure.dateTime, filters.timeWindow)) return false
    }

    // Only apply duration filter if it's set - now uses dynamic values
    if (filters.duration && filters.duration !== "") {
      const hours = product.duration / 3600
      // Handle both hardcoded and API-driven duration values
      if ((filters.duration === "short" || filters.duration === "under6h") && hours >= 6) return false
      if ((filters.duration === "medium" || filters.duration === "6to12h") && (hours < 6 || hours >= 12)) return false
      if ((filters.duration === "long" || filters.duration === "over12h") && hours < 12) return false

      // For numeric range values from API (e.g., "0-360" for minutes)
      if (filters.duration.includes('-')) {
        const [min, max] = filters.duration.split('-').map(Number)
        const minutes = product.duration / 60
        if (minutes < min || minutes > max) return false
      }
    }

    // Apply price filter if set
    if (filters.price && filters.price !== "") {
      // window.alert(JSON.stringify(filters.price))
      const ecoSKU = product.flightSKUs.find((s: any) => s.cabinClass === "eco")
      const price = ecoSKU?.prices?.unitPrices?.[0]?.prices ?
        (ecoSKU.prices.unitPrices[0].prices.totalAmount ||
          ecoSKU.prices.unitPrices[0].prices.totalFair ||
          ecoSKU.prices.unitPrices[0].prices.baseAmount || 0) : 0

      // Handle hardcoded price ranges
      if (filters.price === "low" && price > 300) return false
      if (filters.price === "medium" && (price < 300 || price > 600)) return false
      if (filters.price === "high" && price < 600) return false

      // Handle API-driven price ranges (e.g., "0-300", "300-600")
      if (filters.price.includes('-')) {
        const [min, max] = filters.price.split('-').map(Number)
        if (price < min || price > max) return false
      }
    }

    return true
  })

  // Apply sorting
  const filteredAndSortedFlights = useMemo(() => {
    const sorted = [...filteredProducts].sort((a, b) => {
      let comparison = 0

      switch (sortBy) {
        case "departure":
          const aTime = flights[a.segments[0].flightId].departure.dateTime
          const bTime = flights[b.segments[0].flightId].departure.dateTime
          comparison = new Date(aTime).getTime() - new Date(bTime).getTime()
          break
        case "arrival":
          const aArrTime = flights[a.segments[a.segments.length - 1].flightId].arrival.dateTime
          const bArrTime = flights[b.segments[b.segments.length - 1].flightId].arrival.dateTime
          comparison = new Date(aArrTime).getTime() - new Date(bArrTime).getTime()
          break
        case "duration":
          comparison = a.duration - b.duration
          break
        case "totalprice":
          // Helper function to get price from any available cabin class
          const getFlightPrice = (flight: any) => {
            // Try different cabin classes in order of preference
            const cabinClasses = ['eco', 'business', 'first']

            for (const cabinClass of cabinClasses) {
              const sku = flight.flightSKUs.find((s: any) => s.cabinClass === cabinClass)
              if (sku?.prices?.unitPrices?.[0]?.prices) {
                const price = sku.prices.unitPrices[0].prices.totalAmount ||
                  sku.prices.unitPrices[0].prices.totalFair ||
                  sku.prices.unitPrices[0].prices.baseAmount
                if (price > 0) return price
              }
            }

            // If no cabin class has valid price, try the first available SKU
            const firstSKU = flight.flightSKUs[0]
            if (firstSKU?.prices?.unitPrices?.[0]?.prices) {
              return firstSKU.prices.unitPrices[0].prices.totalAmount ||
                firstSKU.prices.unitPrices[0].prices.totalFair ||
                firstSKU.prices.unitPrices[0].prices.baseAmount || 0
            }

            return 0
          }

          const aPrice = getFlightPrice(a)
          const bPrice = getFlightPrice(b)

          comparison = aPrice - bPrice
          break
        case "bestmatch":
        default:
          // Check if all flights have ranking values greater than 0
          const hasValidRankings = filteredProducts.every((product: any) =>
            product.ranking !== undefined && product.ranking !== null && product.ranking > 0
          )

          if (hasValidRankings) {
            // Use ranking-based sorting if all rankings are valid (> 0)
            comparison = a.ranking - b.ranking
          } else {
            // Fallback to departure time sorting (ascending) if rankings are invalid
            const aTime = flights[a.segments[0].flightId].departure.dateTime
            const bTime = flights[b.segments[0].flightId].departure.dateTime
            comparison = new Date(aTime).getTime() - new Date(bTime).getTime()
          }
          // For bestmatch, always return ascending order (ignore sortDirection)
          return comparison
      }

      // Apply sort direction for other sort types
      return sortDirection === 'desc' ? -comparison : comparison
    })

    return sorted
  }, [filteredProducts, sortBy, sortDirection, flights])

  const flightsData = dataLists.flights
  const connection = connections[0]

  if (!flightsData || !connection) {
    return null
  }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeature}
      componentUI_ID={UI_KEY_Translation.components["flightResult"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      {/* Error Toaster - Always rendered for API error notifications */}
      <Toaster
        variant="error"
        content={searchError || ""}
        position="top-right"
        timer={5000}
        showToaster={showToaster}
        onClose={handleToasterClose}
      />

      <div className="pr-[9px] pl-[12px]">




        {/* Change notification banner */}
        {/* {cartItemBeingChanged !== null && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="text-blue-600 text-sm font-medium">
                {isRoundTripSearch
                  ? `Changing ${boundBeingEdited === 0 ? 'Bound 1 (Outbound)' : 'Bound 2 (Return)'} flight - Choose a new flight to replace your current selection`
                  : 'Changing flight selection - Choose a new flight to replace your current selection'
                }
              </div>
            </div>
            <button
              onClick={cancelCartItemChange}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )} */}
        <FlightResultBar
          flightResults={displayResults}
          filteredAndSortedFlights={filteredAndSortedFlights}
          connection={connection}
          flightsData={flightsData}
        />

        {/* Show loading for return flights or normal flight list */}
        {isLoadingReturn ? (
          <div className="p-8 text-center bg-white rounded-lg border border-gray-200">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 text-lg font-medium">Loading inbound flights...</p>
            <p className="mt-2 text-gray-500 text-sm">Please wait while we search for your return flights</p>
          </div>
        ) : (
          <FlightResultList
            flightResults={displayResults}
            filteredAndSortedFlights={filteredAndSortedFlights}
            flightsData={flightsData}
            cartItemBeingChanged={cartItemBeingChanged}
            cartItems={cartItems}
            bounds={bounds.length > 0 ? bounds : cartItems}
            dataLists={dataLists}
          />
        )}
      </div>
    </ComponentVisibilityWrapper>
  )
}
