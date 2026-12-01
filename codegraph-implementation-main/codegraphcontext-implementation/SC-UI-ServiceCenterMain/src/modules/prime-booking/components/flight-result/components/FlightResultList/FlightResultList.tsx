"use client"

import React, { useState, useEffect, useRef } from 'react'
import { useFlightResultStore } from "../../stores/store"
import { useGlobalStore } from "@/common/store/globalStore"
import { useGlobalStore as useNewGlobalStore } from "@/common/store/store/globalStore"
import { useI18n } from "@/common/contexts/i18n-context"
import { Card } from '@nevioservicecenter/design-system'

// Import utility functions
import { transformFlightDataForCard } from '../../utils/flightDataProcessors'
import { getAdultOnlyPriceRange } from '../../utils/flightPriceCalculators'
import { getDescription } from '../../utils/flightUIHelpers'
import { FareDetailsCard } from "../Farecard/Farecard"

import * as styles from "../FlightResult/FlightResult.css"
import {
  bannerCard,
  CabinTypeCard,
  bannerLeftSection,
  bannerCabinColumn,
  bannerFareColumnDivider,
  bannerFareGrid,
  hideScrollbar
} from '../FlightResult/FlightResult.css'
import {
  sortFlightProductsByClickedClass,
  generateTestIds,
} from '../../utils/functions'

import { themeVars } from '@nevioservicecenter/design-system/theme'

// Import extracted components
import { Cabintype } from './components/Cabintype/Cabintype'
import { CustomFlightCard } from './components/CustomFlightCard/CustomFlightCard'
// stop
// Import custom hooks
import { 
  useTableWidth, 
  useTableScroll, 
  useFlightFilters,
  usePriceCalculations,
  useCabinVisibility,
  useFlightExpansion,
  useEventHandlers
} from './hooks'

interface FlightResultListProps {
  flightResults: any
  filteredAndSortedFlights: any[]
  flightsData: any
  cartItemBeingChanged: any
  cartItems: any[] // Legacy - for backward compatibility
  bounds: any[] // New bounds data
  dataLists: any
}

export default function FlightResultList({
  flightResults,
  filteredAndSortedFlights,
  flightsData,
  cartItemBeingChanged,
  cartItems,
  bounds = cartItems, // Use bounds if available, fallback to cartItems for backward compatibility
  dataLists,
}: FlightResultListProps) {
  const { getHomeLabel } = useI18n()
  // Local FlightResult store

  const {
    persistentSelectedCard: currentPersistentSelectedCard,
    setReturnFlightResults,
    setFlightResults,
    originalSearchParams,
    expandedFareCard,
    setExpandedFareCard,
    setFlightDetailsPopup
  } = useFlightResultStore()

  // Fare tooltip state
  const [fareTooltipVisible, setFareTooltipVisible] = useState<{ flightIndex: number, columnIndex: number } | null>(null)

  // State for single column highlighting 
  const [highlightedColumn, setHighlightedColumn] = useState<{flightIndex: number, cabinClass: string} | null>(null)

  // Track if we've already auto-closed for return phase to prevent interference with new clicks
  const autoClosedForReturnRef = useRef(false)
  const userOpenedFareCardRef = useRef(false) // Track if user manually opened a fare card

  // Global store for shared state
  const {
    lastSearchPassengers,
    isRoundTripSearch,
    currentTripPhase,
    bounds: globalBounds,
    addToCart,
    addToRoundTripCart,
    replaceCartItem,
    replaceRoundTripCartItem,
    selectGoingFlight,
    setCartOpen,
    setSearching,
    setCurrentTripPhase,
    setBookingStep,
    toggleSection,
    clearFlightFareColumnsTrigger,
    selectedFareCardFromCart,
    setSelectedFareCardFromCart,
    setBoundFlightRowIndex,
    boundFlightRowIndices,
    isCartOpen,
    isRecommendationOpen,
    isSmartpadOpen,
    flightSearch,
    filters
  } = useGlobalStore()

  // Check if right panel has any open components
  const hasOpenRightPanel = isRecommendationOpen || isSmartpadOpen || isCartOpen

  const isSidebarCollapsed = useNewGlobalStore((state) => state.isSidebarCollapsed)
  const columnCount = visibleCabinNames.length || 1
  const bothSidebarsOpen = !isSidebarCollapsed && isCartOpen
  const VISIBLE_COLUMNS = bothSidebarsOpen ? 2 : isCartOpen ? 3 : 4
  const shouldEnableScroll = columnCount > VISIBLE_COLUMNS

  // Normalize cabin class for consistent highlighting
  const normalizeCabinClass = (cabinClass: string): string => {
    if (!cabinClass) return ''
    const normalized = cabinClass.toLowerCase().trim()
    
    // Handle Premium Economy FIRST to avoid Economy match
    if (normalized.includes('premium') && normalized.includes('economy')) return 'premium economy'
    if (normalized === 'premium economy' || normalized === 'premiumeconomy') return 'premium economy'
    
    // Then other cabin classes
    if (normalized === 'economy' || normalized === 'eco') return 'economy'
    if (normalized === 'business' || normalized.includes('business')) return 'business'
    if (normalized === 'first class' || normalized === 'first') return 'first'
    
    return normalized
  }

  // Custom hooks for business logic
  const { priceFilteredFlights, timeWindowFilteredFlights, durationFilteredFlights } = useFlightFilters({
    filteredAndSortedFlights,
    filters,
    flightsData
  })

  const { lowestPrices, lowestPricesByCabinClass, lowestFares } = usePriceCalculations({
    timeWindowFilteredFlights,
    durationFilteredFlights
  })

  const { visibleCabinNames, bannerCabinData } = useCabinVisibility({
    dataLists,
    filters,
    timeWindowFilteredFlights,
    filteredAndSortedFlights,
    priceFilteredFlights
  })

  // Debug cabin header display
  console.log('🎯 FlightResultList Cabin Headers Debug:', {
    currentTripPhase,
    isRoundTripSearch,
    visibleCabinNames,
    bannerCabinData,
    dataListsCabins: dataLists?.filters?.cabin,
    filtersState: filters
  })

  const {
    clickedInfoRowIndex,
    setClickedInfoRowIndex,
    openTooltipIndex,
    handleTooltipToggle,
    handleCloseTooltip,
    handleFlightDetailsOpen,
    handleFareClickWithSort
  } = useEventHandlers({
    setFlightDetailsPopup,
    dataLists,
    expandedFareCard,
    setExpandedFareCard,
    highlightedColumn,
    setHighlightedColumn,
    isRoundTripSearch,
    cartItemBeingChanged,
    setBoundFlightRowIndex,
    currentTripPhase,
    bounds,
    setSelectedFareCardFromCart,
    onUserOpenedFareCard: () => {}
  })

  // Custom hooks for table functionality (after priceFilteredFlights is defined)
  const { tableRef, tableWidth } = useTableWidth({
    hasOpenRightPanel,
    expandedFareCard,
    cartItemBeingChanged,
    isCartOpen,
    flightsLength: priceFilteredFlights.length
  })

  const { scrollLeft, updateScrollOffset, getHorizontalScrollOffset } = useTableScroll(tableRef)

  // Handle expansion effects
  useFlightExpansion({
    isRoundTripSearch,
    cartItemBeingChanged,
    priceFilteredFlights,
    bounds,
    boundFlightRowIndices,
    selectedFareCardFromCart,
    setExpandedFareCard,
    setBoundFlightRowIndex,
    flightsData,
    currentTripPhase,
    expandedFareCard,
    updateScrollOffset,
    setHighlightedColumn,
    highlightedColumn
  })

  // Reset fare columns when trigger changes (New Search or Create Order)
  useEffect(() => {
    if (clearFlightFareColumnsTrigger > 0) {
      // For round-trip searches, distinguish between new searches and return flight browsing
      const isActiveBrowsing = isRoundTripSearch && currentTripPhase === 'return' && bounds.length > 0
      
      // Only clear fare cards for genuine new searches, not during return flight browsing
      if (!isActiveBrowsing) {
        // Reset fare tooltip state
        setFareTooltipVisible(null)
        
        // Reset expanded fare card in flight result store
        setExpandedFareCard(null)
        
        // Clear selected fare card from cart
        setSelectedFareCardFromCart(null)
        
        console.log('🔄 Clearing fare cards - New search detected')
      } else {
        console.log('🔄 Preserving fare cards - Return flight browsing in progress')
      }
    }
  }, [clearFlightFareColumnsTrigger, setExpandedFareCard, setFareTooltipVisible, setSelectedFareCardFromCart, isRoundTripSearch, currentTripPhase, bounds.length])

  // Reset fare card and highlight state when switching trip phases in browsing mode
  useEffect(() => {
    if (isRoundTripSearch && cartItemBeingChanged === null) {
      // Only clear when switching TO return tab — outbound restoration is handled by useFlightExpansion
      if (currentTripPhase === 'return') {
        setExpandedFareCard(null)
        setHighlightedColumn(null)
      }
      autoClosedForReturnRef.current = false
      userOpenedFareCardRef.current = false
    }
  }, [currentTripPhase, isRoundTripSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {/* Banner - Split into two cards */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '8px' }}>




      </div>

      {/* Flight Results List - Single Table with Two Columns */}
      <main role="main" aria-label="Flight search results">
        <div ref={tableRef} className="space-y-1">

          {/* Single Table - Flight Info and Cabin Type */}
          <div 
            className={styles.hideScrollbar}
            style={{ 
              width: '100%',
              overflowY: 'visible',
              overflowX: expandedFareCard ? 'hidden' : 'auto',
              position: 'relative',
              zIndex: 1,
            }}>
            <table className={styles.flightResultTable} style={{ minWidth: '900px' }}>

              <colgroup>
                                <col style={{ width: '500px', minWidth: '500px' }} />
                <col />
              </colgroup>
              <thead>
                <tr>
                  {/* Flight Info Header */}
                  <td className={styles.FareTable_StickyColumn} style={{ border: 'none', padding: 0, margin: 0, zIndex: 1, minWidth: '500px', maxWidth: '500px', width: '500px' }}>
                    <Card variant="default" className={bannerCard} style={{ marginBottom: '0', borderTopRightRadius: '0px', borderBottomRightRadius: '0px' }}>
                      <div className={bannerLeftSection} data-testid={generateTestIds.boundInfo(
                        flightSearch.isRoundTrip ? (currentTripPhase === "return" ? 2 : 1) : 1
                      )}>
                        <span>
                          {flightSearch.isRoundTrip
                            ? (currentTripPhase === "return"
                              ? `Bound 2 | ${flightSearch.to} - ${flightSearch.from} `
                              : `Bound 1 | ${flightSearch.from} - ${flightSearch.to} `)
                            : `Bound 1 | ${flightSearch.from} - ${flightSearch.to} `
                          } |
                        </span>
                        <span>
                          {(() => {
                            const date = new Date(filteredAndSortedFlights[0]?.segments[0] ? flightsData[filteredAndSortedFlights[0].segments[0].flightId]?.departure.dateTime : new Date());
                            const day = date.getDate().toString().padStart(2, '0');
                            const month = date.toLocaleDateString('en-US', { month: 'long' });
                            const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
                            return `\u00A0${weekday}, ${day} ${month}`;
                          })()}
                        </span>
                      </div>
                    </Card>
                  </td>

                  {/* Cabin Type Header */}
                  <td style={{ border: 'none', padding: 0, margin: 0, overflow: shouldEnableScroll ? 'hidden' : 'visible' }}>
                    <Card variant="default" className={CabinTypeCard}>
                      <div style={{
                        backgroundColor:themeVars.color.primary2 ,
                        borderRadius: '4px'
                      }}>
                        <div className={bannerFareGrid}>
                          {bannerCabinData.cabinDisplayNames.length > 0 ? (
                            bannerCabinData.cabinDisplayNames.map((cabinName: string, index: number) => {
                              const isInPriceRange = bannerCabinData.priceRangeCabinDisplayNames.includes(cabinName)

                              return (
                                <React.Fragment key={`${cabinName}-${index}`}>
                                  <div
                                    className={bannerCabinColumn({
                                      highlighted: false,
                                      cabinType: 'economy',
                                      singleColumn: bannerCabinData.cabinDisplayNames.length === 1
                                    })}
                                    style={{
                                      backgroundColor: isInPriceRange ? themeVars.color.primary2 : '#E5E5E5',
                                      borderRadius: '4px'
                                    }}
                                  >
                                    <span
                                      data-testid={generateTestIds.fareColumn(index + 1)}
                                      style={{
                                        fontWeight: 'bold',
                                        color: '#1F2937'
                                      }}
                                    >
                                      {cabinName}
                                    </span>
                                  </div>

                                  {index < bannerCabinData.cabinDisplayNames.length - 1 && (
                                    <div className={bannerFareColumnDivider}></div>
                                  )}
                                </React.Fragment>
                              )
                            })
                          ) : (
                            <div
                              className={bannerCabinColumn({
                                highlighted: false,
                                cabinType: 'economy',
                                singleColumn: true
                              })}
                              style={{ backgroundColor: '#F0F0F0', borderRadius: '4px' }}
                            >
                              <span>No Cabins Available</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  </td>
                </tr>
              </thead>

              <tbody style={{ border: 'none', padding: 0, margin: 0 }}>
                {priceFilteredFlights.map((product: any, index: number) => {
                  const segments = product.segments
                  if (!segments || segments.length === 0) return null

                  const firstFlight = flightsData[segments[0].flightId]
                  const lastFlight = flightsData[segments[segments.length - 1].flightId]

                  if (!firstFlight || !lastFlight) return null

                  const flightCardData = transformFlightDataForCard(product, flightsData, dataLists)
                  if (!flightCardData) return null

                  const individualEconomyPriceRange = getAdultOnlyPriceRange(product, 'Economy')
                  const individualBusinessPriceRange = getAdultOnlyPriceRange(product, 'Business')
                  const individualFirstClassPriceRange = getAdultOnlyPriceRange(product, 'First Class')
                  const individualPremiumEconomyPriceRange = getAdultOnlyPriceRange(product, 'Premium Economy')

                  const economyPrice = individualEconomyPriceRange.adult.min
                  const businessPrice = individualBusinessPriceRange.adult.min
                  const firstClassPrice = individualFirstClassPriceRange.adult.min
                  const premiumEconomyPrice = individualPremiumEconomyPriceRange.adult.min

                  const isLowestFairEconomy = economyPrice !== null && economyPrice === lowestPricesByCabinClass.economy
                  const isLowestFairBusiness = businessPrice !== null && businessPrice === lowestPricesByCabinClass.business
                  const isLowestFairFirstClass = firstClassPrice !== null && firstClassPrice === lowestPricesByCabinClass.firstClass
                  const isLowestFairPremiumEconomy = premiumEconomyPrice !== null && premiumEconomyPrice === lowestPricesByCabinClass.premiumEconomy

                  const firstFlightId = segments[0]?.flightId
                  let isSelectedFromCart = false

                  if (selectedFareCardFromCart && firstFlightId === selectedFareCardFromCart.flightId) {
                    const firstSegment = segments[0]
                    const lastSegment = segments[segments.length - 1]
                    const firstFlight = flightsData?.[firstSegment?.flightId]
                    const lastFlight = flightsData?.[lastSegment?.flightId]
                    const departureTime = firstFlight?.departure?.dateTime
                    const arrivalTime = lastFlight?.arrival?.dateTime

                    isSelectedFromCart = departureTime === selectedFareCardFromCart.departureTime &&
                      arrivalTime === selectedFareCardFromCart.arrivalTime
                  }

                  return (
                    <React.Fragment key={`flight-${segments[0].flightId}-${product.ranking}-${index}`}>
                      <tr style={{ border: 'none', padding: 0, margin: 0}}>
                        {/* Flight Info Column */}
                        <td className={styles.FareTable_StickyColumn} style={{ border: 'none', padding: 0, margin: 0, verticalAlign: 'top', position: "sticky", left: 0, zIndex: clickedInfoRowIndex === index ? 1000 : 50, minWidth: '500px', maxWidth: '500px', width: '500px' }}>
                          <div className={styles.FareTable_StickyColumn}>
                            <CustomFlightCard
                              {...flightCardData}
                              flightIndex={index}
                              totalFlights={priceFilteredFlights.length}
                              departureAirportTestId={generateTestIds.departureAirport(index)}
                              arrivalAirportTestId={generateTestIds.arrivalAirport(index)}
                              product={product}
                              dataLists={dataLists}
                              flightResponse={flightResults}
                              connectionIndex={0}
                              onFlightDetailsClick={handleFlightDetailsOpen}
                              onInfoClick={() => setClickedInfoRowIndex(clickedInfoRowIndex === index ? null : index)}
                              isTooltipOpen={openTooltipIndex === index}
                              onTooltipToggle={() => handleTooltipToggle(index)}
                              onCloseTooltip={handleCloseTooltip}
                            />
                          </div>
                        </td>

                        {/* Cabin Type Column */}
                        <td style={{ border: 'none', padding: 0, margin: 0, verticalAlign: 'top', position: 'relative', overflow: shouldEnableScroll ? 'hidden' : 'visible' }}>
                          <div style={shouldEnableScroll && !expandedFareCard ? { overflowX: 'auto', scrollbarWidth: 'none' } : { overflowX: 'hidden' }}>
                          {/* Fare section with Cabintype components */}
                          <div className={styles.fareSectionHorizontal}>
                            <div className={styles.fareGrid({ selected: false })} style={{
                              backgroundColor: 'transparent !important',
                              border: 'none !important'
                            }}>

                              {/* Show only the specific fare type if filter is active, otherwise show dynamic cabin classes */}
                              {(() => {
                                if (filters.cabin && filters.cabin !== "") {
                                  // Find the specific SKU that matches the selected fare type
                                  const selectedSKU = product.flightSKUs?.find((sku: any) => sku.SKUName === filters.cabin);
                                  if (selectedSKU) {
                                    const skuPrice = selectedSKU.prices?.unitPrices?.[0]?.prices ?
                                      (selectedSKU.prices.unitPrices[0].prices.totalAmount || selectedSKU.prices.unitPrices[0].prices.totalFair || selectedSKU.prices.unitPrices[0].prices.baseAmount) : null;

                                    const isLowestPrice = selectedSKU.cabinClass === 'Economy' ? isLowestFairEconomy :
                                      selectedSKU.cabinClass === 'Business' ? isLowestFairBusiness :
                                        selectedSKU.cabinClass === 'First Class' ? isLowestFairFirstClass :
                                          selectedSKU.cabinClass === 'Premium Economy' ? isLowestFairPremiumEconomy : false;

                                    const cabinClass = selectedSKU.cabinClass;
                                    const priceRange = cabinClass === 'Economy' ? getAdultOnlyPriceRange(selectedSKU, ' Economy') :
                                      cabinClass === 'Business' ? getAdultOnlyPriceRange(selectedSKU, 'Business') :
                                        cabinClass === 'First Class' ? getAdultOnlyPriceRange(selectedSKU, 'First Class') :
                                          cabinClass === 'Premium Economy' ? getAdultOnlyPriceRange(selectedSKU, 'Premium Economy') : false;

                                    // Check if this fare card should be highlighted based on user clicks
                                    const normalizedSelectedCabinClass = normalizeCabinClass(selectedSKU.cabinClass)
                                    const normalizedHighlightedClass = normalizeCabinClass(highlightedColumn?.cabinClass || '')
                                    const isHighlighted = highlightedColumn?.flightIndex === index && normalizedHighlightedClass === normalizedSelectedCabinClass;

                                    return (
                                      <Cabintype
                                        data-testid={
                                          cabinClass === 'eco' ? generateTestIds.economyColumn(index) :
                                            cabinClass === 'business' ? generateTestIds.businessColumn(index) :
                                              cabinClass === 'first' ? generateTestIds.firstClassColumn(index) :
                                                generateTestIds.economyColumn(index)
                                        }
                                        currencyCode={flightCardData.currency}
                                        variant="single"
                                        priceData={[skuPrice || 0]}
                                        description={`${selectedSKU.SKUName || selectedSKU.cabinClass} class fare`}
                                        seatCount={selectedSKU.seatsLeft}
                                        showCurrencyIcon={isLowestPrice}
                                        showSeatIcon={true}
                                        tooltipTitle={`${selectedSKU.SKUName || selectedSKU.cabinClass} Fare Information`}
                                        tooltipContent={`Specific fare type: ${filters.cabin}`}
                                        onClick={() => handleFareClickWithSort(index, selectedSKU.cabinClass)}
                                        isLowestFare={isLowestPrice}
                                        cabinClass={cabinClass}
                                        flightProducts={filteredAndSortedFlights}
                                        priceRange={priceRange}
                                        lowestFares={lowestFares}
                                        flightIndex={index}
                                        columnIndex={0}
                                        fareTooltipVisible={fareTooltipVisible}
                                        setFareTooltipVisible={setFareTooltipVisible}
                                        dataLists={dataLists}
                                        isSelected={isHighlighted}
                                      />
                                    );
                                  }
                                  return null;
                                } else {
                                  // No specific fare type filter - show dynamic cabin columns based on FlightFilters model
                                  return (
                                    <>
                                      {visibleCabinNames.map((cabinName, cabinIndex) => {
                                        // Get corresponding SKU and data for this cabin type using dynamic matching
                                        // First try to find a SKU that's within price range, then any SKU for that cabin
                                        let cabinSKU = product.flightSKUs?.find((s: any) => {
                                          const isMatchingCabin = (() => {
                                            // First priority: Use skuDefinition mapping if available
                                            if (dataLists?.skuDefinition?.[s.SKUCode]) {
                                              const skuCabinType = dataLists.skuDefinition[s.SKUCode].cabin;
                                              return skuCabinType.toLowerCase() === cabinName.toLowerCase();
                                            }
                                            // Fallback: Direct cabinClass comparison (case insensitive)
                                            return s.cabinClass?.toLowerCase() === cabinName.toLowerCase();
                                          })();

                                          // Prefer SKUs that are within price range if price filter is active
                                          return isMatchingCabin && (filters.price ? s._withinPriceRange : true);
                                        });

                                        // If no in-range SKU found but price filter is active, get any SKU for this cabin
                                        if (!cabinSKU && filters.price) {
                                          cabinSKU = product.flightSKUs?.find((s: any) => {
                                            // First priority: Use skuDefinition mapping if available
                                            if (dataLists?.skuDefinition?.[s.SKUCode]) {
                                              const skuCabinType = dataLists.skuDefinition[s.SKUCode].cabin;
                                              return skuCabinType.toLowerCase() === cabinName.toLowerCase();
                                            }
                                            // Fallback: Direct cabinClass comparison (case insensitive)
                                            return s.cabinClass?.toLowerCase() === cabinName.toLowerCase();
                                          });
                                        }

                                        // Determine if this SKU is within the current price range (for styling/interaction)
                                        const isWithinPriceRange = !filters.price || !cabinSKU || cabinSKU._withinPriceRange !== false;

                                        // Get price range for this cabin type or show price even if outside range
                                        const cabinPriceRange = cabinSKU?.cabinClass ? getAdultOnlyPriceRange(product, cabinSKU.cabinClass) : {
                                          adult: { min: null, max: null },
                                          child: { min: null, max: null },
                                          infant: { min: null, max: null }
                                        };
                                        const cabinPrice = cabinPriceRange.adult.min;

                                        // Determine if it's lowest fare dynamically
                                        const isLowestFare = cabinSKU?.cabinClass === 'Economy' ? isLowestFairEconomy :
                                          cabinSKU?.cabinClass === 'Business' ? isLowestFairBusiness :
                                            cabinSKU?.cabinClass === 'First Class' ? isLowestFairFirstClass :
                                              cabinSKU?.cabinClass === 'Premium Economy' ? isLowestFairPremiumEconomy : false;

                                        const description = getDescription(cabinSKU);

                                        // Check if this specific cabin column is highlighted based on user clicks
                                        const normalizedCabinSKUClass = normalizeCabinClass(cabinSKU?.cabinClass || '')
                                        const normalizedHighlightedClass = normalizeCabinClass(highlightedColumn?.cabinClass || '')
                                        const isCabinSelected = highlightedColumn?.flightIndex === index && normalizedHighlightedClass === normalizedCabinSKUClass;

                                        // Debug fare card opening for return flights
                                        if (currentTripPhase === 'return' && bounds.length > 0) {
                                          console.log('🎯 Return Flight Fare Card Debug:', {
                                            flightIndex: index,
                                            cabinName,
                                            cabinSKU: !!cabinSKU,
                                            cabinPrice,
                                            isWithinPriceRange,
                                            currentTripPhase,
                                            boundsLength: bounds.length,
                                            priceData: cabinSKU && cabinPrice !== null ? [cabinPrice] : [],
                                            hasOnClick: true // Now always true since we removed the restriction
                                          });
                                        }

                                        return (
                                          <React.Fragment key={`${cabinName}-${cabinIndex}`}>
                                            <Cabintype
                                              data-testid={
                                                cabinSKU?.cabinClass === 'eco' || cabinName.toLowerCase().includes('eco') ? generateTestIds.economyColumn(index) :
                                                  cabinSKU?.cabinClass === 'business' || cabinName.toLowerCase().includes('business') ? generateTestIds.businessColumn(index) :
                                                    cabinSKU?.cabinClass === 'first' || cabinName.toLowerCase().includes('first') ? generateTestIds.firstClassColumn(index) :
                                                      generateTestIds.economyColumn(index)
                                              }
                                              currencyCode={flightCardData.currency}
                                              variant="single"
                                              priceData={cabinSKU && cabinPrice !== null ? [cabinPrice] : []}
                                              description={cabinSKU ? description : '-'}
                                              seatCount={cabinSKU?.seatsLeft || 0}
                                              showCurrencyIcon={cabinSKU && cabinPrice !== null && isLowestFare && isWithinPriceRange}
                                              showSeatIcon={cabinSKU && cabinPrice !== null && isWithinPriceRange}
                                              tooltipTitle={cabinSKU && cabinPrice !== null ? `${cabinName} Information${!isWithinPriceRange ? ' (Outside Price Range)' : ''}` : ""}
                                              tooltipContent={cabinSKU ? `${description}${!isWithinPriceRange ? '\n\nThis fare is outside your selected price range.' : ''}` : 'No fare available'}
                                              onClick={() => {
                                                // Use cabin name for consistency (avoid 'eco' fallback)
                                                const cabinClass = cabinSKU?.cabinClass || cabinName
                                                handleFareClickWithSort(index, cabinClass)
                                              }}
                                              isLowestFare={cabinSKU && cabinPrice !== null && isLowestFare && isWithinPriceRange}
                                              cabinClass={cabinSKU?.cabinClass || cabinName}
                                              flightProducts={filteredAndSortedFlights}
                                              priceRange={cabinPriceRange}
                                              lowestFares={lowestFares}
                                              flightIndex={index}
                                              columnIndex={cabinIndex + 1}
                                              fareTooltipVisible={fareTooltipVisible}
                                              setFareTooltipVisible={setFareTooltipVisible}
                                              dataLists={dataLists}
                                              isSelected={isCabinSelected}
                                            />

                                            {/* Add divider between columns (except last one) */}
                                            {cabinIndex < visibleCabinNames.length - 1 && (
                                              <div className={styles.fareColumnDivider} />
                                            )}
                                          </React.Fragment>
                                        );
                                      })}
                                    </>
                                  );
                                }
                              })()}
                            </div>
                          </div>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded fare card row spans both columns */}
                      {expandedFareCard?.flightIndex === index && (
                        <tr style={{ border: 'none', padding: 0, margin: 0, display: "table-row" }}>
                          <td colSpan={2} style={{ 
                            border: 'none', 
                            padding: 0, 
                            margin: 0, 
                            width: "100%", 
                            overflowX: expandedFareCard ? "hidden" : "auto",
                            
                          }} 
                            className={styles.FareDetailsCardTD}>
                            <div
                              className="mt-2"
                              style={{ 
                                width: (() => {
                                  // Enhanced width calculation with better fallbacks
                                  if (tableWidth > 0) {
                                    return `${tableWidth}px`;
                                  }
                                  // Fallback 1: Try to get current table width immediately
                                  if (tableRef.current) {
                                    const rect = tableRef.current.getBoundingClientRect();
                                    if (rect.width > 0) {
                                      return `${rect.width}px`;
                                    }
                                  }
                                  // Fallback 2: Use viewport width calculation for cart edit scenarios
                                  if (cartItemBeingChanged !== null) {
                                    return hasOpenRightPanel ? 'calc(79.54vw - 4rem)' : '100vw';
                                  }
                                  // Fallback 3: Minimum width to prevent narrow fare cards
                                  return 'max(800px, 100%)';
                                })(),
                                marginLeft: `${scrollLeft}px`,
                                minWidth: '800px', // Ensure minimum reasonable width
                                overflowX: expandedFareCard ? "hidden" : "auto",                             
                              }}
                            >
                              <FareDetailsCard
                                product={product}
                                fareType={expandedFareCard.fareType}
                                flightsData={flightsData}
                                dataLists={dataLists}
                                cartItemBeingChanged={cartItemBeingChanged}
                                cartItems={bounds}
                                lastSearchPassengers={lastSearchPassengers}
                                isRoundTripSearch={isRoundTripSearch}
                                currentTripPhase={currentTripPhase}
                                addToCart={addToCart}
                                addToRoundTripCart={addToRoundTripCart}
                                replaceCartItem={replaceCartItem}
                                replaceRoundTripCartItem={replaceRoundTripCartItem}
                                setCartOpen={setCartOpen}
                                selectGoingFlight={selectGoingFlight}
                                setSearching={setSearching}
                                setCurrentTripPhase={setCurrentTripPhase}
                                setReturnFlightResults={setReturnFlightResults}
                                setFlightResults={setFlightResults}
                                originalSearchParams={originalSearchParams}
                                setBookingStep={setBookingStep}
                                toggleSection={toggleSection}
                                autoSelectFirst={true}
                                sortedProducts={sortFlightProductsByClickedClass(filteredAndSortedFlights, expandedFareCard.fareType)}
                              />
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          {priceFilteredFlights.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <p>{getHomeLabel("no_flights_found", 'No flights match your current filters. Try adjusting your search criteria.')}</p>
            </div>
          )}
        </div>
      </main>


    </>
  )
}