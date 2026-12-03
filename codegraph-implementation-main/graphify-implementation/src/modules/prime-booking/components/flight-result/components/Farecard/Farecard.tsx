"use client"

import React, { useState } from 'react'
import { useI18n } from "@/common/contexts/i18n-context"
import {  X,} from 'lucide-react'
import Image from 'next/image'
import { IoArrowDown } from "react-icons/io5"
import { formatCurrency } from "@/common/lib/currency-formatting"
import { FlightSearchService } from "@/shared/services/flightSearch"
import { Button, EconomyCard, RadioButton, Toaster, Tooltip } from '@nevioservicecenter/design-system'
import { useGlobalStore } from "@/common/store/globalStore"
import CabinDetails from "@/common/components/cart-component/CabinDetails/CabinDetails"

import { 
  generateTestIds,
  getServiceInformation,
  preProcessServices,
  resetProcessedServices,
  sortAllSKUsByClickedClass
} from '../../utils/functions'
import { getTranslatedServicesForSKU, setTranslationCache as setServiceUtilsTranslationCache } from '../../utils/service-utils'
import { initiateCheckoutService } from '@/shared/services/initiateCheckout'
import { hasSecureFlight } from '../../utils/secure-flight-utils'
import ComponentVisibilityWrapper from '@/modules/prime-booking/components/visibility-wrapper'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { CreateCart, PassengerInput } from '@/shared/services/one-shot-cart/api.models'
import { oneShotCartService } from '@/shared/services/one-shot-cart/oneShotCartService'
import { stringify } from 'querystring'
import { useSeatMapStore } from '@/modules/prime-booking/components/services/store/seatmapsStore'
import { usePassengerInitializer } from '@/common/hooks/passenger.hooks'
import { buildSortedPassengerLoyaltyFromSearch } from '@/modules/prime-booking/components/flights/utils/loyalty-prefill.utils'

// Add CSS for hiding scrollbar and fixing card layout
const scrollbarStyles = `
  .hide-scrollbar {
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* Internet Explorer 10+ */
  }
  .hide-scrollbar::-webkit-scrollbar {
    display: none; /* WebKit */
  }
  .no-hover-effects:hover {
    transform: none !important;
    box-shadow: none !important;
    border-color: inherit !important;
  }
  .no-scroll-fare-cards {
    overflow: visible !important;
    max-height: none !important;
  }
  .no-scroll-fare-cards * {
    overflow: visible !important;
    max-height: none !important;
  }
  .fare-card-container {
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
    scroll-behavior: smooth;
    scroll-snap-type: x mandatory;
  }
  .fare-card-container::-webkit-scrollbar {
    display: none !important;
  }
  .fare-card-container > div {
    scroll-snap-align: start;
    flex-shrink: 0 !important;
  }
  
  /* Visible scrollbar for farecards */
  .fare-card-container.show-scrollbar {
    scrollbar-width: thin !important;
    -ms-overflow-style: scrollbar !important;
  }
  .fare-card-container.show-scrollbar::-webkit-scrollbar {
    display: block !important;
    height: 6px !important;
  }
  .fare-card-container.show-scrollbar::-webkit-scrollbar-track {
    background: #f8f9fa !important;
    border-radius: 3px !important;
  }
  .fare-card-container.show-scrollbar::-webkit-scrollbar-thumb {
    background: #c1c7cd !important;
    border-radius: 3px !important;
  }
  .fare-card-container.show-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #a8b2ba !important;
  }
`

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style')
  styleElement.textContent = scrollbarStyles
  document.head.appendChild(styleElement)
}

// Function to count cabin types from FlightFilters model
const countCabinTypes = (dataLists: any): Record<string, number> => {
  if (!dataLists?.filters?.cabin || !Array.isArray(dataLists.filters.cabin)) {
    return {}
  }
  
  const cabinCounts: Record<string, number> = {}
  
  dataLists.filters.cabin.forEach((cabin: string) => {
    if (cabin && cabin.trim() !== '') {
      const cabinKey = cabin.toLowerCase().trim()
      cabinCounts[cabinKey] = (cabinCounts[cabinKey] || 0) + 1
    }
  })
  
  return cabinCounts
}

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

// FareDetailsCard Component
const FareDetailsCard = ({ 
  styles,
  product, 
  fareType, 
  flightsData, 
  dataLists,
  cartItemBeingChanged,
  cartItems,
  lastSearchPassengers,
  isRoundTripSearch,
  currentTripPhase,
  addToRoundTripCart,
  replaceCartItem,
  replaceRoundTripCartItem,
  setCartOpen,
  selectGoingFlight,
  setSearching,
  setCurrentTripPhase,
  originalSearchParams,
  setBookingStep,
  toggleSection,
  setExpandedFareCard,
  autoSelectFirst = false,
  sortedProducts = [],
  flightIndex = 0
}: any) => {
  // Get currentFeature from global store for self-contained UI-ID access
  const { currentFeature } = useGlobalStore()
  // Get collapsibleSections from global store
  const { collapsibleSections, selectedFareCardFromCart, setSelectedFareCardFromCart, savedPassengers } = useGlobalStore()
  const { getHomeLabel, labels } = useI18n();
  const [selectedSKU, setSelectedSKU] = useState<string>('');
  // State to indicate if handleAddToCart is processing
  const [isAddToCartProcessing, setIsAddToCartProcessing] = useState<boolean>(false);
  const [cartError, setCartError] = useState<string | null>();
  const [showToaster, setShowToaster] = useState(false);
  const {resetAllStoreData} = useSeatMapStore.getState();
  
  // Enhanced setSelectedSKU to store selection in globalStore for highlighting
  const handleSKUSelection = (skuId: string, sku?: any) => {
    setSelectedSKU(skuId);
    
    // Store selection in globalStore if not in cart editing mode
    if (cartItemBeingChanged === null && sku && product?.segments?.[0]?.flightId) {
      const flightId = product.segments[0].flightId;
      const skuName = sku.SKUName;
      const cabinClass = sku.cabinClass;
      
      // Get departure and arrival times from first and last segments
      const firstSegment = product.segments?.[0];
      const lastSegment = product.segments?.[product.segments.length - 1];
      const firstFlight = flightsData?.[firstSegment?.flightId];
      const lastFlight = flightsData?.[lastSegment?.flightId];
      const departureTime = firstFlight?.departure?.dateTime;
      const arrivalTime = lastFlight?.arrival?.dateTime;
      
      if (flightId && skuName && cabinClass && departureTime && arrivalTime) {
        setSelectedFareCardFromCart({ flightId, skuName, cabinClass, departureTime, arrivalTime });
      }
    }
  };
  const [selectedFareForCabinDetails, setSelectedFareForCabinDetails] = useState<any>(null);
  const [isCabinDetailsOpen, setIsCabinDetailsOpen] = useState(false);

  const isOneShotTurned = true;

  const makeCart = async (skuIds: string[]) => {
    try {
    // make one-shot cart request
    if (isOneShotTurned) {
      // get the setted passengers and also I want the departure datatime
      // for the departure datatime we can get that transitively
      // 1. we need the flight id:
      const flightId = product.segments[0].flightId;
      const flightData = flightsData[flightId];

      const request = {
        skuIds: skuIds,
        airlineId: "AY",
        agentId: "1234567890",
        passengers: savedPassengers as PassengerInput[],
        flightSKU: null,
        outBoundDateTime: flightData.departure.dateTime,
        inBoundDateTime: ""
      } as CreateCart;

      resetAllStoreData();
      const response = await oneShotCartService.initiateRequest(request);

      // feed the part of the one-shot-service response as a input to the passenger component
      const { initializePassengersFromAPI } = usePassengerInitializer();

      if (response && response.response && response.response.passengers) {
        const sortedLoyalty = buildSortedPassengerLoyaltyFromSearch();

        initializePassengersFromAPI(
          response.response.passengers.map(e => ({
            passengerId: e?.passengerId || '',
            passengerTypeCode: e?.passengerTypeCode || '',
            oldPassengerId: e?.passengerId || ''
          })),
          response.response.checkoutId,
          sortedLoyalty
        );
      }
      const { passengers, setPassengers } = useGlobalStore.getState();
      const checkoutPassengers = response?.response?.passengers;
      if (!passengers || passengers.length === 0) {
        return response
      }
      const updatedApiData = passengers?.[0]?.processedApiData.map((p: any) => {
        const match = (checkoutPassengers || []).find((cp: any) => cp.oldPassengerId === p.id);
        if (match) 
        return match ? { ...p, id: match.passengerId } : p;
      });
      const updated = passengers.map((p: any, i: number) =>
        i === 0 ? { ...p, processedApiData: updatedApiData } : p
      );
      setPassengers(updated);
      return response
    }
    // normal request
    else {
      return await initiateCheckoutService.initiateRequest(skuIds);
    }
    }
    catch(error){
      throw error;
    }
  }

  const jumpSectionAhead = () => {
    // if I have the passenger information, I need to jump one section ahead, thats seats and services section
    if (savedPassengers && savedPassengers.length > 0) {
      const { collapsibleSections, toggleSection } = useGlobalStore.getState()
      
      // Set booking step to seat (this will enable both seat and services sections based on the logic)
      // setBookingStep("seat")
      
      // Open both seat and services sections if not already open
      if (!collapsibleSections.seat) {
        toggleSection("seat")
      }
      if (!collapsibleSections.services) {
        toggleSection("services")
      }
      
      // Close guest details section since we're skipping it
      if (collapsibleSections.guestDetails) {
        toggleSection("guestDetails")
      }
      
      // Close flights section
      if (collapsibleSections.flights) {
        toggleSection("flights")
      }
      
      return true; // Indicate navigation occurred
    }
    return false; // No navigation, continue with normal flow
  }
  
  // Set translation cache for service processing functions
  React.useEffect(() => {
    setServiceUtilsTranslationCache(labels);
  }, [labels]);
  
  // Preprocess services if available
  React.useEffect(() => {
    if (dataLists?.services) {
      resetProcessedServices(); // Reset cache for fresh processing
      preProcessServices(dataLists.services);
    }
  }, [dataLists?.services, product?.productId]);
  
  // Reset selected SKU when product changes
  React.useEffect(() => {
    setSelectedSKU('');
  }, [product?.productId]);

  // Auto-select based on previous cart selection or first (cheapest) card of the clicked cabin type
  React.useEffect(() => {
    if (autoSelectFirst && product?.flightSKUs && flightsData) {
      // Check if there's a fare card that should be selected based on previous cart selection
      let cartSelectedSKU = null;
      
      if (selectedFareCardFromCart) {
        // Match based on SKU name, departure and arrival times for unique identification
        cartSelectedSKU = product.flightSKUs.find((sku: any) => {
          if (sku.SKUName === selectedFareCardFromCart.skuName) {
            // Get departure and arrival times for this product
            const firstSegment = product.segments?.[0];
            const lastSegment = product.segments?.[product.segments.length - 1];
            const firstFlight = flightsData?.[firstSegment?.flightId];
            const lastFlight = flightsData?.[lastSegment?.flightId];
            const departureTime = firstFlight?.departure?.dateTime;
            const arrivalTime = lastFlight?.arrival?.dateTime;
            
            // Match departure and arrival times exactly
            return departureTime === selectedFareCardFromCart.departureTime && 
                   arrivalTime === selectedFareCardFromCart.arrivalTime;
          }
          return false;
        });
      }
      
      if (cartSelectedSKU && selectedSKU !== cartSelectedSKU.SKUId) {
        // Only select if not already selected to prevent infinite loop
        setSelectedSKU(cartSelectedSKU.SKUId);
      } else if (!cartSelectedSKU && !selectedSKU) {
        // Fallback to selecting the first (cheapest) card of the clicked cabin type
        const sortedSKUs = sortAllSKUsByClickedClass(product.flightSKUs, fareType, dataLists.filters.cabin);
        
        if (sortedSKUs.length > 0 && selectedSKU !== sortedSKUs[0].SKUId) {
          // Only select if not already selected to prevent infinite loop
          handleSKUSelection(sortedSKUs[0].SKUId, sortedSKUs[0]);
        }
      }
    }
  }, [autoSelectFirst, product?.productId, fareType, selectedFareCardFromCart?.flightId, selectedFareCardFromCart?.skuName, selectedFareCardFromCart?.departureTime, selectedFareCardFromCart?.arrivalTime]);
  
  React.useEffect(() => {
    if (cartError) {
      setShowToaster(true);
    }
  }, [cartError]);

  const handleToasterClose = () => {
    setShowToaster(false);
    setCartError(null);
  };

  const handleAddToCart = async (sku: any) => {
    try{
    if (cartItemBeingChanged !== null) {
      // In change mode - use round trip aware replacement if it's a round trip
      const newItem = {
        flight: product,
        segments: product.segments,
        sku,
        flights: flightsData,
        passengers: lastSearchPassengers,
        dataList: dataLists
      };

      if (isRoundTripSearch) {
        // Use round trip replacement logic
        replaceRoundTripCartItem(newItem, currentTripPhase, isRoundTripSearch);
        
        // If editing bound 1 (outbound) in round trip, search for return flights
        if (currentTripPhase === "outbound" && originalSearchParams) {
          try {
            setSearching(true)
            
            // Clear existing bound 2 since bound 1 changed
            const { bounds, setBounds, setCurrentTripPhase, collapsibleSections, toggleSection } = useGlobalStore.getState()
            if (bounds.length > 1) {

              setBounds([newItem]) // Keep only the new bound 1
            }
            
            // Close passenger page when second API call is made
            if (collapsibleSections.guestDetails) {
              toggleSection("guestDetails")
            }
            
            // Switch to return phase immediately to show loading state
            setCurrentTripPhase("return")

            
            // Search return flights with the new selected outbound flight
            const returnFlightResults = await FlightSearchService.searchReturnFlights(
              originalSearchParams,
              sku.SKUId
            )

            if (returnFlightResults && returnFlightResults.connections && returnFlightResults.connections.length > 0) {
              const { 
                setReturnFlightResults: storeSetReturnFlightResults,
                setFlightResults,
                setCartItemBeingChanged
              } = useGlobalStore.getState()
              
              // Store the return flight results
              storeSetReturnFlightResults(returnFlightResults)
              
              // Show return flights (phase was already set to "return" above)
              setFlightResults(returnFlightResults)
              
              // Clear the editing state since bound 1 replacement is complete
              setCartItemBeingChanged(null)
              

            } else {
              // No return flights found - show empty results in flight results page
              const { setFlightResults, setCartItemBeingChanged } = useGlobalStore.getState()
              setFlightResults({ connections: [] })
              setCartItemBeingChanged(null)

            }
          } catch (error) {

          } finally {
            setSearching(false)
          }
        } else if (currentTripPhase === "return") {
          // If editing bound 2 (return) in round trip, handle passenger navigation and collapse

          
          // Clear the editing state since bound 2 replacement is complete
          const { setCartItemBeingChanged } = useGlobalStore.getState()
          setCartItemBeingChanged(null)
          
          // Check passenger details for navigation
          const { passengers, cartItems: updatedCartItems } = useGlobalStore.getState();
          const hasPassengerDetails = (passengers && passengers.length > 0) || 
                                    (updatedCartItems.length > 0 && updatedCartItems[0].passengerDetails && 
                                     Object.keys(updatedCartItems[0].passengerDetails).length > 0);
          

          
          if (!hasPassengerDetails) {
            // No passenger details - navigate to passengers page

            setBookingStep("guest-details")
            // Open guest details section (passenger form should be open, not closed)
            if (!collapsibleSections.guestDetails) {
              toggleSection("guestDetails")
              setBookingStep("guest-details")
            }
            // Close flights section since we're moving to next step
            if (collapsibleSections.flights) {
              toggleSection("flights")
              setBookingStep("guest-details")
            }
          } else {
            // Passenger details exist - stay in current view but collapse flight results

            // Close flights section since passenger details are complete
            if (collapsibleSections.flights) {
              toggleSection("flights")
              setBookingStep("guest-details")
            }
          }
        }
      } else {
        // Use regular replacement for one-way trips
        
        const currentCartItem = cartItems[cartItemBeingChanged]
        const passengersToUse = currentCartItem?.passengers || lastSearchPassengers

        replaceCartItem({
          flight: product,
          segments: product.segments,
          sku,
          flights: flightsData,
          passengers: passengersToUse,
          dataList: dataLists
        });

        // Get the updated cart items and make one-shot cart API call
        const { cartItems: updatedCartItems, setCheckoutInitiate, setIsSecureFlight, setCartItemBeingChanged } = useGlobalStore.getState()
        
        // Make one-shot cart API call for the replacement
        try {
          setIsAddToCartProcessing(true)
          const skuIds = updatedCartItems.map((item: any) => item.sku.SKUId)
          
          const response = await makeCart(skuIds)
          
          setCheckoutInitiate(response)
          
          setIsSecureFlight(hasSecureFlight(response.dataList.flights));
          setIsAddToCartProcessing(false)
          // Clear the editing state since one-way trip replacement is complete
          setCartItemBeingChanged(null)
          // After successful API call, navigate to seat and services section
          
          // Set booking step to seat (this enables both seat and services sections)
          // setBookingStep("seat")
          
          // Make sure both seat and services sections are open and close flights section
          const { collapsibleSections, toggleSection } = useGlobalStore.getState()
          
          if (!collapsibleSections.seat) {
            toggleSection("seat")
          }
          if (!collapsibleSections.services) {
            toggleSection("services")
          }
          
          // Close flight results section after successful replacement
          if (collapsibleSections.flights) {
            toggleSection("flights")
          }
          
        } catch (error) {
          console.error("Error making one-shot cart for replacement:", error);
          alert("There was an error processing your flight replacement. Please try again.");
          const apiErr = error instanceof Error ? (error as Error & { headers?: Record<string, string>; rawResponse?: import('@/common/store/globalStore').ApiRawResponse }) : null;
          const errorMsg = apiErr?.message ?? 'Error processing flight replacement. Please try again.';
          setCartError(errorMsg);
        }
      }
    } else {
      // Use new round trip cart management
      const cartItem = {
        flight: product,
        segments: product.segments,
        sku,
        flights: flightsData,
        passengers: lastSearchPassengers,
        dataList: dataLists
      };

      // Add to cart using round trip aware function for all cases
      addToRoundTripCart(cartItem, currentTripPhase, isRoundTripSearch);
      setCartOpen(true);
      
      // Clear any editing state when adding new flight
      const { setCartItemBeingChanged } = useGlobalStore.getState()
      setCartItemBeingChanged(null)

      // Check if we've completed flight selection (both bounds for round trip, or one bound for one-way)
      const { bounds: currentBounds } = useGlobalStore.getState();
      const isFlightSelectionComplete = isRoundTripSearch 
        ? currentBounds.length === 2 || currentTripPhase === "return"
        : currentBounds.length === 1;
      
      if (isRoundTripSearch && currentTripPhase === "outbound" && originalSearchParams && !isFlightSelectionComplete) {
        try {
          // Mark that we selected the going flight
          selectGoingFlight(sku.SKUId)

          // Close passenger page when second API call is made
          const { collapsibleSections, toggleSection } = useGlobalStore.getState()
          if (collapsibleSections.guestDetails) {
            toggleSection("guestDetails")
          }

          // Set trip phase to return and show loading
          setCurrentTripPhase("return")
          setSearching(true)

          // Search return flights with the selected outbound flight
          const returnFlightResults = await FlightSearchService.searchReturnFlights(
            originalSearchParams,
            sku.SKUId
          )

          if (returnFlightResults && returnFlightResults.connections && returnFlightResults.connections.length > 0) {

            // Use the store directly instead of props to ensure it works
            const { setReturnFlightResults: storeSetReturnFlightResults, setFlightResults } = useGlobalStore.getState()
            storeSetReturnFlightResults(returnFlightResults)
            setFlightResults(returnFlightResults)
            
            // Add a small delay to ensure store update propagates
            await new Promise(resolve => setTimeout(resolve, 50))
            const currentStoreState = useGlobalStore.getState()
            
          } else {
            // No return flights found - show empty results in flight results page
            const { setFlightResults } = useGlobalStore.getState()
            setFlightResults({ connections: [] })
          }

          // Keep flights section open to show return flights
          // Don't navigate to passenger details yet

        } catch (error) {
          // If return search fails, still allow user to continue with outbound only
          setBookingStep("guest-details")
          // Open guest details section (passenger form should be open, not closed)
          if (!collapsibleSections.guestDetails) {
            toggleSection("guestDetails")
          }
          // Close flights section since we're moving to next step
          if (collapsibleSections.flights) {
            toggleSection("flights")
          }
        } finally {
          setSearching(false)
        }
      } else {
        
        // Handle navigation based on trip type and completion status
        if (!isRoundTripSearch) {
          // For one-way trips, call checkout initiate immediately
          setIsAddToCartProcessing(true)
          const { cartItems, setCheckoutInitiate, setIsSecureFlight } = useGlobalStore.getState();
          const skuIds = cartItems.map((item: any) => item.sku.SKUId)
          const response = await makeCart(skuIds)
          setCheckoutInitiate(response)
          setIsAddToCartProcessing(false)
          setIsSecureFlight(hasSecureFlight(response.dataList.flights));
          
          // Close flight results section after successful API call and check savedPassengers to decide next step
          const { savedPassengers, passengers, collapsibleSections, toggleSection } = useGlobalStore.getState();
          
          if (collapsibleSections.flights) {
            toggleSection("flights")
          }
          
          // More explicit check for empty savedPassengers
          const hasSavedPassengers = savedPassengers && Array.isArray(savedPassengers) && savedPassengers.length > 0;
          
          if (!hasSavedPassengers) {
            // No saved passengers - navigate to passengers page and ensure seat/services are closed
            setBookingStep("guest-details")
            
            // Ensure seat and services sections are closed
            if (collapsibleSections.seat) {
              toggleSection("seat")
            }
            if (collapsibleSections.services) {
              toggleSection("services")
            }
            
            // Open guest details section
            if (!collapsibleSections.guestDetails) {
              toggleSection("guestDetails")
            }
            // Flight section already closed above, no need to close again
          } else {
            // Saved passengers exist - navigate to seat and services
            // setBookingStep("seat")
            
            // Open both seat and services sections
            if (!collapsibleSections.seat) {
              toggleSection("seat")
            }
            if (!collapsibleSections.services) {
              toggleSection("services")
            }
            // Flight section already closed above, no need to close again
          }
        } else if (isRoundTripSearch && currentTripPhase === "return") {
          // For round-trip: call checkout initiate after bound 2 (return flight) is selected
          setIsAddToCartProcessing(true)
          const { cartItems, setCheckoutInitiate, setIsSecureFlight } = useGlobalStore.getState();
          const skuIds = cartItems.map((item: any) => item.sku.SKUId)
          const response = await makeCart(skuIds)
          setCheckoutInitiate(response)
          setIsSecureFlight(hasSecureFlight(response.dataList.flights));
          setIsAddToCartProcessing(false)
          // Close flight results section after successful API call and check savedPassengers to decide next step
          const { savedPassengers, passengers, collapsibleSections, toggleSection } = useGlobalStore.getState();
          
          if (collapsibleSections.flights) {
            toggleSection("flights")
          }
          
          // More explicit check for empty savedPassengers
          const hasSavedPassengers = savedPassengers && Array.isArray(savedPassengers) && savedPassengers.length > 0;
          
          if (!hasSavedPassengers) {
            // No saved passengers - navigate to passengers page and ensure seat/services are closed
            setBookingStep("guest-details")
            
            // Ensure seat and services sections are closed
            if (collapsibleSections.seat) {
              toggleSection("seat")
            }
            if (collapsibleSections.services) {
              toggleSection("services")
            }
            
            // Open guest details section
            if (!collapsibleSections.guestDetails) {
              toggleSection("guestDetails")
            }
            // Flight section already closed above, no need to close again
          } else {
            // Saved passengers exist - navigate to seat and services
            // setBookingStep("seat")
            
            // Open both seat and services sections
            if (!collapsibleSections.seat) {
              toggleSection("seat")
            }
            if (!collapsibleSections.services) {
              toggleSection("services")
            }
            // Flight section already closed above, no need to close again
          }
        }
      }
    }
  }
    catch(error){
      setIsAddToCartProcessing(false);
      console.error("💥 Error in create cart:", error);
      
      // Show user-friendly error message
      let errorMessage = "An error occurred during create cart. Please try again.";
      
      if (error instanceof Error) {
        // Handle specific error types
        if (error.message.includes('timeout') || error.message.includes('504')) {
          errorMessage = "Request timed out. Please try again in a moment.";
        } else if (error.message.includes('401') || error.message.includes('Authentication')) {
          errorMessage = "Authentication failed. Please refresh the page and try again.";
        } else {
          // Use the actual error message if it's user-friendly
          errorMessage = error.message || errorMessage;
        }
      }
      
      setCartError(errorMessage);
    }

    // Close the farecards after flight selection
    if (setExpandedFareCard) {

      setExpandedFareCard(null);
    }
  }

  // Get filters from global store
  const { filters, locale } = useGlobalStore()
  
  // Show all SKUs but sorted based on clicked cabin type priority
  const relevantSKUs = filters.cabin && filters.cabin !== "" 
    ? product.flightSKUs.filter((sku: any) => sku.SKUName === filters.cabin)
    : sortAllSKUsByClickedClass(product.flightSKUs, fareType, dataLists.filters.cabin)
  
  if (relevantSKUs.length === 0) {
    return (
      <div className="col-span-12 p-4 bg-gray-50 text-center text-gray-500">
        No fares available for this flight.
      </div>
    )
  }

  // State for selected tab
  const [selectedTab, setSelectedTab] = useState('Services');

  const handleFareNameClick = (sku: any) => {
    setSelectedFareForCabinDetails(sku);
    setIsCabinDetailsOpen(true);
  };

  return (
    <div className="col-span-12 p-4" style={{ width: '100%', overflow: 'hidden' ,...styles}}>
      <Toaster
        variant="error"
        content={cartError || ""}
        position="top-right"
        timer={5000}
        showToaster={showToaster}
        onClose={handleToasterClose}
      />
      {/* Tab Navigation */}
      <div className="mb-4">
        <div className="flex space-x-8 border-b border-gray-200 relative gap-[24px]">
          {[getHomeLabel("services","Services"), getHomeLabel("terms_and_conditions","Terms & Conditions")].map((tab, tabIndex) => (
            <ComponentVisibilityWrapper
              key={tab}
              type="field"
              featureUI_ID={currentFeature}
              componentUI_ID={UI_KEY_Translation.components["flightFareCards"]}
              fieldUI_ID={tabIndex === 0 ? UI_KEY_Translation.fields["fareCardServiceTabBtn"] : UI_KEY_Translation.fields["fareCardTermsAndConditionsTabBtn"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <div className="relative">
                <button
                  data-testid={generateTestIds.fareCardTab(flightIndex, tabIndex + 1)}
                  onClick={() => setSelectedTab(tab)}
                  className={`py-2 px-0 font-medium transition-colors ${
                    selectedTab === tab
                      ? ''
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  style={{
                    fontSize: '12px',
                    color: selectedTab === tab ? '#000532' : '#000532',
                    fontWeight: selectedTab === tab ? 'bold': 'normal'
                  }}
                >
                  {tab}
                </button>
                {selectedTab === tab && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ width: '100%', backgroundColor: '#000532' }}
                  />
                )}
              </div>
            </ComponentVisibilityWrapper>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {selectedTab === 'Terms & Conditions' ? (
        <div className="fare-card-containe show-scrollbar" style={{
          display: 'flex',
          flexWrap: 'nowrap',
          gap: '12px',
          padding: '8px 0',
          overflowX: 'auto',
          overflowY: 'hidden'
        }}>
        {relevantSKUs.map((sku: any, index: number) => {
          const isSelected = selectedSKU === sku.SKUId;
          
          // Get price information
          const prices = sku.prices.unitPrices;
          const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
          const priceData = adultPrice || prices[0];
          const currency = priceData.prices.curCode;
          const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
          const originalPrice = priceData.prices.discount ? priceData.prices.discount.originalTotal : null;
          const totalFair = priceData.prices.totalAmount || priceData.prices.totalFair || priceData.prices.passengerQty || priceData.prices.baseAmount;
          const formattedPrice = formatCurrency(totalFair, currency, undefined, locale);
          const formattedOriginalPrice = originalPrice ? formatCurrency(originalPrice, currency, decimals, locale) : null;

          const fareTitle = sku.SKUName || 'Economy Classic';

          return (
            <div 
              data-testid={generateTestIds.fareCard(flightIndex, index + 1)}
              style={{ 
                width: '284px',
                minWidth: '284px',
                flexShrink: 0,
                minHeight: 'auto'
              }}
            >
              <EconomyCard
                key={sku.SKUId}
                variant={isSelected ? "selected" : "unselected"}
                className="no-hover-effects no-scroll-fare-cards"
                header={
                  <div>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'start', 
                      width: '100%', 
                      marginBottom: '4px'
                    }}>                      
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'start',
                        width: '100%',
                        gap: '16px'
                      }}>
                        <span 
                          data-testid={generateTestIds.fareName(flightIndex, index + 1)}
                          style={{ 
                            fontSize: '0.75rem', 
                            display: 'flex',
                            color: '#1A1A1A',
                            textDecoration: 'underline',
                            flex: 1,
                            cursor: 'pointer',
                            flexDirection: 'row',
                            gap: '8px'
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFareNameClick(sku);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              handleFareNameClick(sku);
                            }
                          }}
                        >
                          <RadioButton 
                            checked={isSelected} 
                            size='medium' 
                            aria-label={`Select ${sku.cabinClass} fare option for ${sku.totalPrice ? `$${sku.totalPrice}` : 'unknown price'}`}
                            data-testid={generateTestIds.fareCardRadioSelection(flightIndex, index + 1, sku.SKUId || sku.cabinClass || 'unknown')} 
                            onChange={() => handleSKUSelection(isSelected ? '' : sku.SKUId, isSelected ? null : sku)}
                          />
                          <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeature}
                            componentUI_ID={UI_KEY_Translation.components["fareCard"]}
                            fieldUI_ID={UI_KEY_Translation.fields["fareCardTitle"]}
                            defaultVisible={true}
                            defaultEnable={true}
                          >
                            <span style={{ cursor: 'pointer' }}>{fareTitle}</span>
                          </ComponentVisibilityWrapper>
                        </span>
                        <div className='flex flex-row items-start gap-1'>
                        {formattedOriginalPrice && <span className='text-[12px] line-through font-normal text-[#B3B3B3]'>
                          {formattedOriginalPrice}
                        </span>}
                        <span style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: '700',
                          color: '#1A1A1A',
                          marginLeft: 'auto',
                          minWidth: 'max-content'
                        }}>
                          {formattedPrice}
                        </span>
                        </div>
                      </div>
                    </div>
                    
                    {(() => {
                      const seatCount = sku.seatsLeft;
                      if (seatCount && seatCount < 8) {
                        return (
                          <div style={{ marginLeft: '23px', marginTop: '2px' }}>
                            <div className={styles?.cabinSeatIcon || ''}>
                              <span className={styles?.cabinIconText || ''}>{seatCount}</span>
                              <Image 
                                src="/Seat Icon.svg" 
                                alt="Seat" 
                                width={13} 
                                height={13} 
                                className={styles?.cabinIconSize || ''} 
                              />
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                }
                contents={
                 <div>
                  {sku.restrictions && sku.restrictions.length>0 ? 
                    (sku.restrictions as string[]).map(restriction => <div>{dataLists.restrictions[restriction]}</div>)
                    : <div
                        style={{
                              color: '#1F2937',
                              fontWeight: 'normal',
                              fontSize: '0.75rem',
                              lineHeight: '1.4'}}>
                                No terms and conditions available
                      </div>
                  }
                 </div>
                 
                }
                footer={
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    width: '100%'
                  }}>
                    <ComponentVisibilityWrapper
                      type="field"
                      featureUI_ID={currentFeature}
                      componentUI_ID={UI_KEY_Translation.components["fareCard"]}
                      fieldUI_ID={UI_KEY_Translation.fields["fareCardContinueBtn"]}
                      defaultVisible={true}
                      defaultEnable={true}
                    >
                      <Button 
                        data-testid={generateTestIds.fareCardButton(flightIndex, index + 1)}
                        variant = "primary"
                        onClick={() => handleAddToCart(sku)}
                        disabled={!isSelected}
                        loading={isSelected && isAddToCartProcessing}
                      >
                        {cartItemBeingChanged !== null ? getHomeLabel("replace","Replace") : getHomeLabel("continue","Continue")}
                      </Button>
                    </ComponentVisibilityWrapper>
                  </div>
                }
                isSelected={isSelected}
                onClick={() => handleSKUSelection(sku.SKUId, sku)}
              />
            </div>
          );
        })}
        </div>
      ) : selectedTab === 'Services' && (
        <div className="fare-card-container show-scrollbar" style={{
          display: 'flex',
          flexWrap: 'nowrap',
          gap: '12px',
          padding: '8px 0',
          overflowX: 'auto',
          overflowY: 'hidden'
        }}>
        {relevantSKUs.map((sku: any, index: number) => {
          const isSelected = selectedSKU === sku.SKUId;
          
          // Get price information
          const prices = sku.prices.unitPrices;
          const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
          const priceData = adultPrice || prices[0];
          const currency = priceData.prices.curCode;
          const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
          const totalFair = priceData.prices.totalAmount || priceData.prices.totalFair || priceData.prices.passengerQty || priceData.prices.baseAmount;
          const formattedPrice = formatCurrency(totalFair, currency, undefined, locale);
          const originalPrice = priceData.prices.discount ? priceData.prices.discount.originalTotal : null;
          const formattedOriginalPrice = originalPrice ? formatCurrency(originalPrice, currency, decimals, locale) : null;

          // Calculate avios (mock calculation - roughly 2 avios per euro)
          const aviosAmount = Math.round(totalFair * 2);

          // Determine fare type and features
          const fareTitle = sku.SKUName || 'Economy Classic';
          const isFlexFare = sku.SKUName?.toLowerCase().includes('flex') || sku.SKUName?.toLowerCase().includes('premium');

          return (
            <div 
              data-testid={generateTestIds.fareCard(flightIndex, index + 1)}
              style={{ 
                width: '284px', 
                minWidth: '284px',
                minHeight: 'auto',
                flexShrink: 0
              }}
            >
              <EconomyCard
                key={sku.SKUId}
                variant={isSelected ? "selected" : "unselected"}
                className="no-hover-effects no-scroll-fare-cards"
                header={
                  <div>
                    {/* Radio Button */}
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'start', 
                      width: '100%', 
                      marginBottom: '4px'
                    }}>
                      
                      {/* Fare Name and Price in one div with gap */}
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'start',
                        width: '100%',
                        gap: '16px'
                      }}>
                        <span 
                          data-testid={generateTestIds.fareName(flightIndex, index + 1)}
                          style={{ 
                            fontSize: '0.75rem',
                            display: 'flex', 
                            color: '#1A1A1A',
                            textDecoration: 'underline',
                            flex: 1,
                            cursor: 'pointer',
                            flexDirection: 'row',
                            gap: '8px'
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <RadioButton 
                            checked={isSelected} 
                            size='medium' 
                            aria-label={`Select ${sku.cabinClass} fare option for ${sku.totalPrice ? `$${sku.totalPrice}` : 'unknown price'}`}
                            data-testid={generateTestIds.fareCardRadioSelection(flightIndex, index + 1, sku.SKUId || sku.cabinClass || 'unknown')} 
                            onChange={() => handleSKUSelection(isSelected ? '' : sku.SKUId, isSelected ? null : sku)}
                          />
                          <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeature}
                            componentUI_ID={UI_KEY_Translation.components["fareCard"]}
                            fieldUI_ID={UI_KEY_Translation.fields["fareCardTitle"]}
                            defaultVisible={true}
                            defaultEnable={true}
                          >
                            <span 
                              style={{ cursor: 'pointer' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFareNameClick(sku);
                              }}
                            >
                              {fareTitle}
                            </span>
                          </ComponentVisibilityWrapper>
                        </span>
                        <div className='flex flex-row items-start gap-1'>
                        {formattedOriginalPrice && <span className='text-[12px] line-through font-normal text-[#B3B3B3]'>
                          {formattedOriginalPrice}
                        </span>}
                        <span style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: '700',
                          color: '#1A1A1A',
                          marginLeft: 'auto',
                          minWidth: 'max-content'
                        }}>
                          {formattedPrice}
                        </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Seat count indicator below fare name */}
                    {(() => {
                      // Use the current SKU's seat count directly
                      const seatCount = sku.seatsLeft;
                      
                      // Show seat count only when less than 8, matching fare columns logic
                      if (seatCount && seatCount < 8) {
                        return (
                          <div style={{ marginLeft: '23px', marginTop: '2px' }}>
                            <div className={styles?.cabinSeatIcon || ''}>
                              <span className={styles?.cabinIconText || ''}>{seatCount}</span>
                              <Image 
                                src="/Seat Icon.svg" 
                                alt="Seat" 
                                width={13} 
                                height={13} 
                                className={styles?.cabinIconSize || ''} 
                              />
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                }
                contents={
                  <div style={{ 
                    fontSize: '12px',
                    minHeight: 'auto',
                    overflow: 'visible',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  >
                    {/* Services List - Pure API Mapping */}
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '10px',
                      overflow: 'visible',
                      flex: 1
                    }}>
                      {/* Services List - Using new service-utils function */}
                      {(() => {
                        // Get translated services using the new utility function
                        const translatedServices = getTranslatedServicesForSKU(sku, dataLists?.services || {});


                        
                        if (translatedServices.length === 0 ) {
                          return (
                            <div style={{
                              color: '#1F2937',
                              fontWeight: 'normal',
                              fontSize: '0.75rem',
                              lineHeight: '1.4'
                            }}>
                              No services available
                            </div>
                          );
                        }
                        else{
                          return translatedServices.map((service: string, index: number) => (
                          <div key={`service-${index}`} style={{ 
                            display: 'flex', 
                            alignItems: 'flex-start', 
                            gap: '8px' 
                          }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ 
                                color: '#1F2937', 
                                fontWeight: 'normal', 
                                fontSize: '0.75rem', 
                                lineHeight: '1.4' 
                              }}>
                                {service}
                              </div>
                            </div>
                          </div>
                        ));}
                      })()}
                    </div>
                  </div>
                }
                footer={
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    width: '100%'
                  }}>
                    <ComponentVisibilityWrapper
                      type="field"
                      featureUI_ID={currentFeature}
                      componentUI_ID={UI_KEY_Translation.components["fareCard"]}
                      fieldUI_ID={UI_KEY_Translation.fields["fareCardContinueBtn"]}
                      defaultVisible={true}
                      defaultEnable={true}
                    >
                      <Button 
                        data-testid={generateTestIds.fareCardButton(flightIndex, index + 1)}
                        //variant={isSelected ? "primary" : "secondary"}
                        variant ="primary"
                        onClick={() => handleAddToCart(sku)}
                        loading={isSelected && isAddToCartProcessing}
                        disabled={!isSelected}
                      >
                        {cartItemBeingChanged !== null ? getHomeLabel("replace","Replace") : getHomeLabel("continue","Continue")}
                      </Button>
                    </ComponentVisibilityWrapper>
                  </div>
                }
                isSelected={isSelected}
                onClick={() => handleSKUSelection(sku.SKUId, sku)}
              />
            </div>
          );
        })}
        </div>
      )}
      
      {/* Cabin Details Modal */}
      <CabinDetails 
        bound={{
          sku: selectedFareForCabinDetails,
          dataList: dataLists
        }}
        isOpen={isCabinDetailsOpen}
        onClose={() => setIsCabinDetailsOpen(false)}
      />
    </div>
  )
}

interface FlightResultFareCardsProps {
  product: any
  index: number
  economySKU: any
  businessSKU: any
  firstClassSKU: any
  dataLists: any
  lowestPrices: any
  showEconomy: boolean
  showBusiness: boolean
  showFirstClass: boolean
  visibleFareColumns: number
  handleFareTypeClick: (index: number, fareType: string, sku: any, product: any) => void
  fareTooltipVisible: any
  setFareTooltipVisible: any
}

export default function FlightResultFareCards({ 
  product,
  index,
  economySKU,
  businessSKU,
  firstClassSKU,
  dataLists,
  lowestPrices,
  showEconomy,
  showBusiness,
  showFirstClass,
  visibleFareColumns,
  handleFareTypeClick,
  fareTooltipVisible,
  setFareTooltipVisible
}: FlightResultFareCardsProps) {

  // Check for lowest prices
  const economyPrice = economySKU?.prices?.unitPrices?.[0]?.prices ? 
    (economySKU.prices.unitPrices[0].prices.totalAmount || economySKU.prices.unitPrices[0].prices.totalFair || economySKU.prices.unitPrices[0].prices.baseAmount) : null
  const businessPrice = businessSKU?.prices?.unitPrices?.[0]?.prices ? 
    (businessSKU.prices.unitPrices[0].prices.totalAmount || businessSKU.prices.unitPrices[0].prices.totalFair || businessSKU.prices.unitPrices[0].prices.baseAmount) : null
  const firstClassPrice = firstClassSKU?.prices?.unitPrices?.[0]?.prices ? 
    (firstClassSKU.prices.unitPrices[0].prices.totalAmount || firstClassSKU.prices.unitPrices[0].prices.totalFair || firstClassSKU.prices.unitPrices[0].prices.baseAmount) : null
    
  const isLowestFairEconomy = economyPrice !== null && economyPrice === lowestPrices.economy && !lowestPrices.economyAllSame
  const isLowestFairBusiness = businessPrice !== null && businessPrice === lowestPrices.business && !lowestPrices.businessAllSame
  const isLowestFairFirstClass = firstClassPrice !== null && firstClassPrice === lowestPrices.firstClass && !lowestPrices.firstClassAllSame

  const {locale} = useGlobalStore();
  return (
    <>
      {/* Economy Price Column */}
      {showEconomy && (
        <div className={`h-full border-2 border-gray-300 rounded py-1 px-2 relative overflow-visible ${visibleFareColumns === 1 ? 'col-span-2' : ''}`} style={{ maxHeight: '60px' }}>
        {(() => {
          // Check if there's valid price data first
          const prices = economySKU?.prices?.unitPrices;
          const adultPrice = prices?.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
          
          if (!economySKU || !adultPrice) {
            // No price available - show centered dash without any interactions
            return (
              <div className="flex items-center justify-center w-full h-full">
                <span className="text-gray-400" style={{ fontSize: '14px', fontWeight: 'bold' }}>-</span>
              </div>
            );
          }
          
          // Price available - show normal layout with interactions
          return (
            <>
              {/* Seats Left Indicator */}
              {economySKU.seatsLeft && economySKU.seatsLeft < 8 && (
                <Tooltip 
                  content="Seats Left" 
                  placement="left"
                  size='xs'
                >
                  <div
                    className="absolute top-1 right-2 flex items-center justify-center"
                    style={{
                      backgroundColor: '#FED8C3',
                      width: '27px',
                      height: '17px',
                      borderRadius: '4px'
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#632D0B' }} className="font-medium">
                      {economySKU.seatsLeft}
                    </span>
                    <svg style={{ fill: '#632D0B' }} xmlns="http://www.w3.org/2000/svg" width="11.156" height="11.361" viewBox="0 0 11.156 11.361" className="ml-1">
                      <g id="Group_5646" data-name="Group 5646" transform="translate(-783.676 -382.11)">
                        <path id="Path_4621" data-name="Path 4621" d="M-8767.549-1695.544l-2-7.3a1.075,1.075,0,0,1,.635-1.363,1.177,1.177,0,0,1,1.52.841l1.514,4.207.553,1.5h4.736s1.156,0,1.1,1.045a1.127,1.127,0,0,1-1.1,1.073Z" transform="translate(9553.816 2086.892)" fill="none" stroke="#632d0b" stroke-linecap="round" stroke-linejoin="round" stroke-width="1" />
                        <path id="Path_4622" data-name="Path 4622" d="M.5,0H3.879" transform="translate(787.778 387.336)" fill="none" stroke="#632d0b" stroke-linecap="round" stroke-width="1" />
                        <line id="Line_113" data-name="Line 113" x2="7.008" transform="translate(786.576 392.971)" fill="none" stroke="#632d0b" stroke-linecap="round" stroke-width="1" />
                      </g>
                    </svg>
                  </div>
                </Tooltip>
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (fareTooltipVisible?.flightIndex === index && fareTooltipVisible?.fareType === 'economy') {
                    return; // Don't open flight details when tooltip is open
                  }
                  handleFareTypeClick(index, 'eco', economySKU, product);
                }}
                className="w-full text-left text-gray-900"
              >
              <div className="flex flex-col justify-end h-full pb-2">
                {/* "Lowest Fare" badge in top right */}
                {isLowestFairEconomy && (
                  <Tooltip 
                    content="Lowest Fare" 
                    placement="left"
                    size='xs'
                    // style={{ fontSize: '10px', padding: '4px 8px' }}
                  >
                    <div
                      className={`absolute top-1 flex items-center justify-center z-10 ${
                        economySKU?.seatsLeft && economySKU.seatsLeft < 8 ? 'right-10' : 'right-1'
                      }`}
                      style={{
                        backgroundColor: '#C8FDBF',
                        width: '30px',
                        height: '17px',
                        borderRadius: '4px',
                        paddingTop: '4px'
                      }}
                    >
                      <span style={{ fontSize: '10px', color: '#1A1A1A', marginRight: '4px' }}>
                        {(() => {
                          const prices = economySKU.prices.unitPrices;
                          const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
                          if (adultPrice) {
                            const currency = adultPrice.prices.curCode;
                            const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                            const totalFair = adultPrice.prices.totalAmount || adultPrice.prices.totalFair || adultPrice.prices.passengerQty || adultPrice.prices.baseAmount;
                            const formattedCurrency = formatCurrency(totalFair, currency, undefined, locale);
                            // Extract just the currency symbol from the formatted string
                            const currencySymbol = formattedCurrency.replace(/[\d.,\s]/g, '');
                            return currencySymbol;
                          }
                          return '€';
                        })()} 
                      </span>
                      <IoArrowDown
                        style={{ width: '10px', height: '10px', color: '#1A1A1A' }}
                      />
                    </div>
                  </Tooltip>
                )}
                
                {/* Fixed height container for alignment */}
                <div style={{ height: '16px'}} className="flex items-end">
                </div>
                
                {/* Fare price with icon */}
                <div className="relative">
                  {(() => {
                    const prices = economySKU.prices.unitPrices;
                    // Find adult fare (ADT) by paxID prefix
                    const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
                    
                    if (!adultPrice) {
                      // No price available - show centered dash without interactions
                      return (
                        <div className="flex items-center justify-center w-full h-full absolute inset-0">
                          <div className="text-gray-400 text-center" style={{ fontSize: '12px', fontWeight: 'bold' }}>-</div>
                        </div>
                      );
                    }
                    
                    // Price available - show normal layout with interactions
                    return (
                      <>
                        <div className="flex flex-col items-start">
                          {/* Current Price (totalAmount) */}
                          <div className="text-gray-900" style={{ fontSize: '12px', fontWeight: 'bold' }}>
                            {(() => {
                              const currency = adultPrice.prices.curCode;
                              const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                              const totalFair = adultPrice.prices.totalAmount || adultPrice.prices.totalFair || adultPrice.prices.passengerQty || adultPrice.prices.baseAmount;
                              const formattedPrice = formatCurrency(totalFair, currency, undefined, locale);
                              const currencySymbol = formattedPrice.replace(/[\d.,\s]/g, '');
                              const priceNumber = formattedPrice.replace(/[^\d.,]/g, '');
                              return `${currencySymbol} ${priceNumber}`;
                            })()}
                          </div>
                          
                          {/* Original Price (discount.originalAmount) - Strikethrough */}
                          {(() => {
                            if (adultPrice && adultPrice.discount && adultPrice.discount.originalAmount) {
                              const currency = adultPrice.prices.curCode;
                              const originalAmount = adultPrice.discount.originalAmount;
                              const formattedPrice = formatCurrency(originalAmount, currency, undefined, locale);
                              const currencySymbol = formattedPrice.replace(/[\d.,\s]/g, '');
                              const priceNumber = formattedPrice.replace(/[^\d.,]/g, '');
                              return (
                                <div className="text-gray-500" style={{ fontSize: '10px', textDecoration: 'line-through' }}>
                                  {`${currencySymbol} ${priceNumber}`}
                                </div>
                              );
                            }
                            return null; // Don't render anything if no discount
                          })()}
                        </div>
                        <div className="flex items-center">
                          <div className="relative fare-tooltip-container">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setFareTooltipVisible(
                                  fareTooltipVisible?.flightIndex === index && fareTooltipVisible?.fareType === 'economy' 
                                    ? null 
                                    : { flightIndex: index, fareType: 'economy' }
                                );
                              }}
                              className="hover:bg-gray-100 rounded p-1 transition-colors ml-1"
                            >
                              {/* <Info size={12} className="text-gray-400 hover:text-gray-600" /> */}
                            </button>
                            
                            {/* Economy Fare Tooltip */}
                            {fareTooltipVisible?.flightIndex === index && fareTooltipVisible?.fareType === 'economy' && (
                        <div className="absolute left-full ml-2 top-0 z-[99999]">
                          <div className="bg-white border border-gray-200 rounded-lg shadow-2xl p-3 w-40">
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-semibold text-gray-900" style={{ fontSize: '12px' }}>Price</div>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFareTooltipVisible(null);
                                }}
                                className="hover:bg-gray-100 rounded p-1"
                              >
                                <X size={16} className="text-gray-400" />
                              </button>
                            </div>
                            
                            {/* Fare breakdown */}
                            <div className="space-y-1">
                              {/* Static passenger type rows */}
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">1 Adult</span>
                                <span className="font-medium">
                                  {(() => {
                                    const prices = economySKU.prices.unitPrices;
                                    // Find adult fare (ADT) by paxID prefix
                                    const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
                                    if (adultPrice) {
                                      const currency = adultPrice.prices.curCode;
                                      const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                                      const totalFair = adultPrice.prices.totalAmount || adultPrice.prices.totalFair || adultPrice.prices.passengerQty || adultPrice.prices.baseAmount;
                                      return formatCurrency(totalFair, currency, 0, locale);
                                    }
                                    return '-';
                                  })()}
                                </span>
                              </div>
                              
                              {/* Only show Children row if API has CHD fare */}
                              {(() => {
                                const prices = economySKU.prices.unitPrices;
                                const childPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('CHD')));
                                if (!childPrice) return null;
                                const currency = childPrice.prices.curCode;
                                const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                                const totalFair = childPrice.prices.totalAmount || childPrice.prices.totalFair || childPrice.prices.passengerQty || childPrice.prices.baseAmount;
                                return (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">1 Children</span>
                                    <span className="font-medium">{formatCurrency(totalFair, currency, 0, locale)}</span>
                                  </div>
                                );
                              })()}
                              
                              {/* Only show Infant row if API has INF fare */}
                              {(() => {
                                const prices = economySKU.prices.unitPrices;
                                const infantPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('INF')));
                                if (!infantPrice) return null;
                                const currency = infantPrice.prices.curCode;
                                const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                                const totalFair = infantPrice.prices.totalAmount || infantPrice.prices.totalFair || infantPrice.prices.passengerQty || infantPrice.prices.baseAmount;
                                return (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">1 Infant</span>
                                    <span className="font-medium">{formatCurrency(totalFair, currency, 0, locale)}</span>
                                  </div>
                                );
                              })()}
                            </div>                                        
                            {/* Arrow pointing to info icon - now points right */}
                            <div className="absolute right-full top-4">
                              <div className="w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-white"></div>
                              <div className="w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-200 -ml-px"></div>
                            </div>
                          </div>
                        </div>
                      )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </button>
          </>
          );
        })()}
        </div>
      )}

      {/* Business Price Column */}
      {showBusiness && (
        <div className={`h-full border-2 border-gray-300 rounded py-1 px-2 relative overflow-visible ${visibleFareColumns === 1 ? 'col-span-2' : ''}`} style={{ maxHeight: '60px' }}>
        {(() => {
          // Check if there's valid price data first
          const prices = businessSKU?.prices?.unitPrices;
          const adultPrice = prices?.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
          
          if (!businessSKU || !adultPrice) {
            // No price available - show centered dash without any interactions
            return (
              <div className="flex items-center justify-center w-full h-full">
                <span className="text-gray-400" style={{ fontSize: '14px', fontWeight: 'bold' }}>-</span>
              </div>
            );
          }
          
          // Price available - show normal layout with interactions
          return (
            <>
              {/* Seats Left Indicator */}
              {businessSKU.seatsLeft && businessSKU.seatsLeft < 8 && (
                <Tooltip 
                  content="Seats Left" 
                  placement="left"
                  size='xs'
                  // style={{ fontSize: '10px', padding: '4px 8px' }}
                >
                  <div
                    className="absolute top-1 right-2 flex items-center justify-center"
                    style={{
                      backgroundColor: '#FED8C3',
                      width: '27px',
                      height: '17px',
                      borderRadius: '4px'
                    }}
                  >
                    <span style={{ fontSize: '9px', color: '#1A1A1A' }}>
                      {businessSKU.seatsLeft}
                    </span>
                  </div>
                </Tooltip>
              )}
              
              <button
                className="w-full h-full flex flex-col justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => {
                  handleFareTypeClick(index, 'business', businessSKU, product);
                }}
              >
              {/* Lowest Fare Indicator */}
              {isLowestFairBusiness && (
                <Tooltip 
                  content="Lowest Fare" 
                  placement="left"
                  size='xs'
                  // style={{ fontSize: '10px', padding: '4px 8px' }}
                >
                  <div
                    className={`absolute top-1 flex items-center justify-center z-10 ${
                      businessSKU?.seatsLeft && businessSKU.seatsLeft < 8 ? 'right-10' : 'right-1'
                    }`}
                    style={{
                      backgroundColor: '#C8FDBF',
                      width: '30px',
                      height: '17px',
                      borderRadius: '4px',
                      paddingTop: '4px'
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#1A1A1A', marginRight: '4px' }}>
                      {(() => {
                        const prices = businessSKU.prices.unitPrices;
                        const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
                        if (adultPrice) {
                          const currency = adultPrice.prices.curCode;
                          const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                          const totalFair = adultPrice.prices.totalAmount || adultPrice.prices.totalFair || adultPrice.prices.passengerQty || adultPrice.prices.baseAmount;
                          const formattedCurrency = formatCurrency(totalFair, currency, 0, locale);
                          const currencySymbol = formattedCurrency.replace(/[\d.,\s]/g, '');
                          return currencySymbol;
                        }
                        return '€';
                      })()} 
                    </span>
                    <IoArrowDown
                      style={{ width: '10px', height: '10px', color: '#1A1A1A' }}
                    />
                  </div>
                </Tooltip>
              )}
              
              {/* Fixed height container for alignment */}
              <div style={{ height: '16px'}} className="flex items-end">
              </div>
              
              {/* Fare price with icon */}
              <div className="relative">
                {(() => {
                  const prices = businessSKU.prices.unitPrices;
                  const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
                  
                  if (!adultPrice) {
                    // No price available - show centered dash without interactions
                    return (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-gray-400 text-center" style={{ fontSize: '12px' }}>-</div>
                      </div>
                    );
                  }
                  
                  // Price available - show normal layout with interactions
                  return (
                    <div className="flex flex-col items-start">
                      {/* Current Price (totalAmount) */}
                      <div className="text-gray-900" style={{ fontSize: '12px', fontWeight: 'bold' }}>
                        {(() => {
                          const currency = adultPrice.prices.curCode;
                          const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                          const totalFair = adultPrice.prices.totalAmount || adultPrice.prices.totalFair || adultPrice.prices.passengerQty || adultPrice.prices.baseAmount;
                          const formattedPrice = formatCurrency(totalFair, currency, 0, locale);
                          const currencySymbol = formattedPrice.replace(/[\d.,\s]/g, '');
                          const priceNumber = formattedPrice.replace(/[^\d.,]/g, '');
                          return `${currencySymbol} ${priceNumber}`;
                        })()}
                      </div>
                      
                      {/* Original Price (discount.originalAmount) - Strikethrough */}
                      {(() => {
                        if (adultPrice && adultPrice.discount && adultPrice.discount.originalAmount) {
                          const currency = adultPrice.prices.curCode;
                          const originalAmount = adultPrice.discount.originalAmount;
                          const formattedPrice = formatCurrency(originalAmount, currency, undefined, locale);
                          const currencySymbol = formattedPrice.replace(/[\d.,\s]/g, '');
                          const priceNumber = formattedPrice.replace(/[^\d.,]/g, '');
                          return (
                            <div className="text-gray-500" style={{ fontSize: '10px', textDecoration: 'line-through' }}>
                              {`${currencySymbol} ${priceNumber}`}
                            </div>
                          );
                        }
                        return null; // Don't render anything if no discount
                      })()}
                    </div>
                  );
                })()}
              </div>
            </button>
          </>
          );
        })()}
        </div>
      )}

      {/* First Class Price Column */}
      {showFirstClass && (
        <div className={`h-full border-2 border-gray-300 rounded py-1 px-2 relative overflow-visible ${visibleFareColumns === 1 ? 'col-span-2' : ''}`} style={{ maxHeight: '60px' }}>
        {(() => {
          // Check if there's valid price data first
          const prices = firstClassSKU?.prices?.unitPrices;
          const adultPrice = prices?.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
          
          if (!firstClassSKU || !adultPrice) {
            // No price available - show centered dash without any interactions
            return (
              <div className="flex items-center justify-center w-full h-full">
                <span className="text-gray-400" style={{ fontSize: '14px', fontWeight: 'bold' }}>-</span>
              </div>
            );
          }
          
          // Price available - show normal layout with interactions
          return (
            <>
              {/* Seats Left Indicator */}
              {firstClassSKU.seatsLeft && firstClassSKU.seatsLeft < 8 && (
                <Tooltip 
                  content="Seats Left" 
                  placement="left"
                  size='xs'
                  // style={{ fontSize: '10px', padding: '4px 8px' }}
                >
                  <div
                    className="absolute top-1 right-2 flex items-center justify-center"
                    style={{
                      backgroundColor: '#FED8C3',
                      width: '27px',
                      height: '17px',
                      borderRadius: '4px'
                    }}
                  >
                    <span style={{ fontSize: '9px', color: '#1A1A1A' }}>
                      {firstClassSKU.seatsLeft}
                    </span>
                  </div>
                </Tooltip>
              )}
              
              <button
                className="w-full h-full flex flex-col justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => {
                  handleFareTypeClick(index, 'first', firstClassSKU, product);
                }}
              >
              {/* Lowest Fare Indicator */}
              {isLowestFairFirstClass && (
                <Tooltip 
                  content="Lowest Fare" 
                  placement="left"
                  size='xs'
                  // style={{ fontSize: '10px', padding: '4px 8px' }}
                >
                  <div
                    className={`absolute top-1 flex items-center justify-center z-10 ${
                      firstClassSKU?.seatsLeft && firstClassSKU.seatsLeft < 8 ? 'right-10' : 'right-1'
                    }`}
                    style={{
                      backgroundColor: '#C8FDBF',
                      width: '30px',
                      height: '17px',
                      borderRadius: '4px',
                      paddingTop: '4px'
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#1A1A1A', marginRight: '4px' }}>
                      {(() => {
                        const prices = firstClassSKU.prices.unitPrices;
                        const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
                        if (adultPrice) {
                          const currency = adultPrice.prices.curCode;
                          const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                          const totalFair = adultPrice.prices.totalAmount || adultPrice.prices.totalFair || adultPrice.prices.passengerQty || adultPrice.prices.baseAmount;
                          const formattedCurrency = formatCurrency(totalFair, currency, 0, locale);
                          const currencySymbol = formattedCurrency.replace(/[\d.,\s]/g, '');
                          return currencySymbol;
                        }
                        return '€';
                      })()} 
                    </span>
                    <IoArrowDown
                      style={{ width: '10px', height: '10px', color: '#1A1A1A' }}
                    />
                  </div>
                </Tooltip>
              )}
              
              {/* Fixed height container for alignment */}
              <div style={{ height: '16px'}} className="flex items-end">
              </div>
              
              {/* Fare price with icon */}
              <div className="relative">
                {(() => {
                  const prices = firstClassSKU.prices.unitPrices;
                  const adultPrice = prices.find((price: any) => Array.isArray(price.paxID) && price.paxID.some((id: string) => id.startsWith('ADT')));
                  
                  if (!adultPrice) {
                    // No price available - show centered dash without interactions
                    return (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-gray-400 text-center" style={{ fontSize: '12px' }}>-</div>
                      </div>
                    );
                  }
                  
                  // Price available - show normal layout with interactions
                  return (
                    <div className="flex flex-col items-start">
                      {/* Current Price (totalAmount) */}
                      <div className="text-gray-900" style={{ fontSize: '12px', fontWeight: 'bold' }}>
                        {(() => {
                          const currency = adultPrice.prices.curCode;
                          const decimals = dataLists?.currency?.[currency]?.decimalPlaces ?? 2;
                          const totalFair = adultPrice.prices.totalAmount || adultPrice.prices.totalFair || adultPrice.prices.passengerQty || adultPrice.prices.baseAmount;
                          const formattedPrice = formatCurrency(totalFair, currency, 0, locale);
                          const currencySymbol = formattedPrice.replace(/[\d.,\s]/g, '');
                          const priceNumber = formattedPrice.replace(/[^\d.,]/g, '');
                          return `${currencySymbol} ${priceNumber}`;
                        })()}
                      </div>
                      
                      {/* Original Price (discount.originalAmount) - Strikethrough */}
                      {(() => {
                        if (adultPrice && adultPrice.discount && adultPrice.discount.originalAmount) {
                          const currency = adultPrice.prices.curCode;
                          const originalAmount = adultPrice.discount.originalAmount;
                          const formattedPrice = formatCurrency(originalAmount, currency, undefined, locale);
                          const currencySymbol = formattedPrice.replace(/[\d.,\s]/g, '');
                          const priceNumber = formattedPrice.replace(/[^\d.,]/g, '');
                          return (
                            <div className="text-gray-500" style={{ fontSize: '10px', textDecoration: 'line-through' }}>
                              {`${currencySymbol} ${priceNumber}`}
                            </div>
                          );
                        }
                        return null; // Don't render anything if no discount
                      })()}
                    </div>
                  );
                })()}
              </div>
            </button>
          </>
          );
        })()}
        </div>
      )}
    </>
  )
}

export { FareDetailsCard }
