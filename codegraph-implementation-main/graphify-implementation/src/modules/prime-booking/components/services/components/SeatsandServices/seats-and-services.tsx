import React, { useState, useEffect, useRef, useMemo, useCallback } from "react"
import { PassengerList } from "../PassengerList/passenger-list"
import { ServiceTabs } from "../Servicestab/service-tabs"
import { SeatMap } from "../Seatmap/seat-map"
import { generateSeatMap } from "../../lib/flight-utils"
import { OtherServicesTab } from "../OtherServices/other-services-tab"
// import { HomeServices } from "../HomeServices/home-services" // Commented out - not in use
import { useSeatMapStore } from "../../store/seatmapsStore"
import { useSeatServiceStore } from "../../store/seat-service-store"
import * as styles from "./seats-and-services.css"
import { useGlobalStore } from "@/common/store/globalStore"
import { useUiLocked } from "@/common/store/store/globalStore"
import { ServicesService } from '../../services/services'
import { useServicesStore } from '../../store/servicesStore'
import { sampleServicesResponse } from '../../lib/sample-services-data'
import { ServicesLoading } from '../ServicesLoading/ServicesLoading'
import { SeatMapService } from "@/services/seatMap/seatMapService"
import { transformToSelectedBounds, extractInitiateResIds, InitiateResIds } from "../../store/store"
// import { infantAssociationContainer } from "@/modules/prime-booking/components/passengers-details/components/infant-association/InfantAssociation.css"
import type { ServiceItem } from '../../store/subModels/servicesModels'
import { Icon, Button } from '@nevioservicecenter/design-system'
import { TotalBar } from "../Seatmap/ViewTotal"
import { ServiceCartData } from "@/modules/prime-booking/components/cart/models/service-cart.model"
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper"
import { fieldMiddleWare } from "@/middleware/feature-mapping/field.middleware"
import UI_KEY_Translation from "@/ui-key-translation.json"
import { BookingStep } from "@/common/store/store/globalStore"
import { servicestabs } from '../../utils/services-tabs-utils'
import { calculateTotalPrice } from '../../utils/price-calculation-utils'

// Global tracking variables to prevent duplicate API calls across all component instances
let globalLastCalledCheckoutId: string | null = null;
let globalApiInProgress: boolean = false;

export interface SeatsAndServicesProps {
  selectedSeats: Record<string, string>
  onSeatSelect: (seats: Record<string, string>) => void
}




export function SeatsAndServices({
  selectedSeats,
  onSeatSelect,
}: SeatsAndServicesProps) {
  // Add component mount tracking
  const componentId = useRef(`seats-services-${Date.now()}-${Math.random()}`);
  console.log(`🎯 SeatsAndServices component mounting/rendering - ID: ${componentId.current}`);
  console.log('🎪 === SEATS AND SERVICES PAGE OPENED ===');
  
  // Feature UI ID for ComponentVisibilityWrapper
  const activeStep = useGlobalStore((state) => state.activeStep);
  const seatsAndServicesComponentUIID = activeStep === BookingStep.ManageOrder
    ? UI_KEY_Translation.components.manageOrderSeatsAndServices
    : UI_KEY_Translation.components.seatsAndServices;
  
  // Get store values needed for context handling
  const { activeTab, selectedPassenger, expandedPassenger, setActiveTab, setSelectedPassenger, setActiveBound } = useSeatServiceStore();
  const { seatmaps, setActiveBoundIndex } = useSeatMapStore();
  
  // Get edit context from global variables - check both seat and service edit contexts
  console.log('🔍 Checking for global edit contexts...');
  const [contextCheckTrigger, setContextCheckTrigger] = useState(0);
  const [lastProcessedContext, setLastProcessedContext] = useState<any>(null);
  
  // Function to trigger context re-check
  const triggerContextCheck = useCallback(() => {
    setContextCheckTrigger(prev => prev + 1);
  }, []);
  
  // Check for context changes periodically and on trigger
  useEffect(() => {
    const checkForEditContext = () => {
      const storedSeatEditContext = (globalThis as any).seatEditContext;
      const storedServiceEditContext = (globalThis as any).serviceEditContext;
      const currentContext = storedServiceEditContext || storedSeatEditContext;
      
      // Only process if there's a new context that hasn't been processed yet
      if (currentContext && currentContext !== lastProcessedContext) {
        console.log('🆕 New edit context detected:', currentContext);
        setLastProcessedContext(currentContext);
        
        const editType = storedServiceEditContext ? 'service' : 'seat';
        
        // Handle service edit context
        if (editType === 'service' && storedServiceEditContext) {
          console.log('🛠️ ========= SERVICE EDIT PROCESSING =========');
          console.log('👤 Target Passenger:', storedServiceEditContext.passengerId);
          console.log('🏷️ Target Tab:', storedServiceEditContext.serviceTab);
          console.log('✈️ Target Flight Leg:', storedServiceEditContext.legIndex);
          console.log('🍽️ Service Name:', storedServiceEditContext.serviceName);
          console.log('📋 Full Context:', storedServiceEditContext);
          console.log('🔍 CRITICAL DEBUG - legIndex type:', typeof storedServiceEditContext.legIndex);
          console.log('🔍 CRITICAL DEBUG - legIndex value:', storedServiceEditContext.legIndex);
          console.log('🔍 CRITICAL DEBUG - legIndex !== undefined:', storedServiceEditContext.legIndex !== undefined);
          console.log('===============================================');
          
          // 🔧 ENABLE PASSENGER NAVIGATION: Switch to target passenger for edit
          if (storedServiceEditContext.passengerId) {
            console.log('👤 Setting selected passenger from service edit context:', storedServiceEditContext.passengerId);
            setSelectedPassenger(storedServiceEditContext.passengerId);
            console.log('✅ Selected passenger set for service edit');
          }
          
          // Set flight leg immediately
          if (storedServiceEditContext.legIndex !== undefined) {
            console.log('✈️ ===== FLIGHT LEG SETTING DEBUG =====');
            console.log('✈️ Service edit for leg index (bound):', storedServiceEditContext.legIndex);
            console.log('🔄 Current activeBound before change:', useSeatServiceStore.getState().activeBound);
            console.log('🔄 Current activeBoundIndex before change:', useSeatMapStore.getState().activeBoundIndex);
            console.log('🔄 Setting activeBound to:', storedServiceEditContext.legIndex + 1);
            console.log('🔄 Setting activeBoundIndex to:', storedServiceEditContext.legIndex);
            console.log('💡 EXPECTED RESULT:');
            console.log('   - For first flight (legIndex: 0) → activeBound: 1');
            console.log('   - For second flight (legIndex: 1) → activeBound: 2');
            console.log('   - Current legIndex:', storedServiceEditContext.legIndex);
            console.log('   - Should navigate to flight tab:', storedServiceEditContext.legIndex + 1);
            console.log('=====================================');
            
            // 🔧 FIX: Set flight leg in both stores with proper method calls
            console.log('🛠️ Setting flight leg in both stores:');
            console.log('   - Target legIndex:', storedServiceEditContext.legIndex);
            console.log('   - SeatMap activeBound will be:', storedServiceEditContext.legIndex + 1);
            console.log('   - SeatService activeBound will be:', storedServiceEditContext.legIndex + 1);
            
            // 🔧 CRITICAL FIX: Force immediate synchronous update of ALL flight leg variables
            const targetBound = storedServiceEditContext.legIndex + 1;
            const targetIndex = storedServiceEditContext.legIndex;
            const targetFlightLeg = storedServiceEditContext.legIndex;
            
            // Update through hooks first
            setActiveBound(targetBound);
            setActiveBoundIndex(targetIndex);
            
            // 🔧 FORCE UPDATE: Direct store state mutation (synchronous)
            const seatServiceState = useSeatServiceStore.getState();
            const seatMapState = useSeatMapStore.getState();
            
            // Force set ALL related flight leg variables in both stores
            seatServiceState.setActiveBound(targetBound);
            seatServiceState.setSelectedFlightLeg(targetFlightLeg);
            seatMapState.setActiveBoundIndex(targetIndex);
            seatMapState.setActiveSegmentIndex(targetIndex);
            
            console.log('🔄 IMMEDIATE store updates (ALL VARIABLES):');
            console.log('   - SeatService activeBound set to:', targetBound);
            console.log('   - SeatService selectedFlightLeg set to:', targetFlightLeg);
            console.log('   - SeatMap activeBoundIndex set to:', targetIndex);
            console.log('   - SeatMap activeSegmentIndex set to:', targetIndex);
            
            // ✅ IMMEDIATE VERIFICATION: Check if ALL flight leg variables were set correctly
            const verifyBound = seatServiceState.activeBound;
            const verifyIndex = seatMapState.activeBoundIndex;
            const verifySegmentIndex = seatMapState.activeSegmentIndex;
            const verifyFlightLeg = seatServiceState.selectedFlightLeg;
            
            console.log('🔍 ===== IMMEDIATE FLIGHT LEG VERIFICATION =====');
            console.log('🔍 Verification - activeBound after set:', verifyBound);
            console.log('🔍 Verification - activeBoundIndex after set:', verifyIndex);
            console.log('🔍 Verification - activeSegmentIndex after set:', verifySegmentIndex);
            console.log('🔍 Verification - selectedFlightLeg after set:', verifyFlightLeg);
            console.log('🔍 Expected activeBound:', targetBound);
            console.log('🔍 Expected activeBoundIndex:', targetIndex);
            console.log('🔍 Expected activeSegmentIndex:', targetIndex);
            console.log('🔍 Expected selectedFlightLeg:', targetFlightLeg);
            console.log('🔍 Store Type Verification:');
            console.log('   - seatServiceState type:', typeof seatServiceState);
            console.log('   - seatMapState type:', typeof seatMapState);
            console.log('   - setActiveBound function:', typeof seatServiceState.setActiveBound);
            console.log('   - setActiveBoundIndex function:', typeof seatMapState.setActiveBoundIndex);
            console.log('   - setActiveSegmentIndex function:', typeof seatMapState.setActiveSegmentIndex);
            console.log('   - setSelectedFlightLeg function:', typeof seatServiceState.setSelectedFlightLeg);
            
            const allMatching = (
              verifyBound === targetBound && 
              verifyIndex === targetIndex && 
              verifySegmentIndex === targetIndex &&
              verifyFlightLeg === targetFlightLeg
            );
            
            if (allMatching) {
              console.log('✅ ALL FLIGHT LEG VARIABLES SET SUCCESSFULLY - Services should be available now');
            } else {
              console.error('❌ SOME FLIGHT LEG VARIABLES FAILED TO SET!');
              console.error('   - Expected bound:', targetBound, 'Got:', verifyBound);
              console.error('   - Expected boundIndex:', targetIndex, 'Got:', verifyIndex);
              console.error('   - Expected segmentIndex:', targetIndex, 'Got:', verifySegmentIndex);
              console.error('   - Expected flightLeg:', targetFlightLeg, 'Got:', verifyFlightLeg);
              
              // Force retry one more time
              console.log('🔧 ATTEMPTING FORCE RETRY...');
              seatServiceState.setActiveBound(targetBound);
              seatServiceState.setSelectedFlightLeg(targetFlightLeg);
              seatMapState.setActiveBoundIndex(targetIndex);
              seatMapState.setActiveSegmentIndex(targetIndex);
              
              // Verify retry
              const retryBound = seatServiceState.activeBound;
              const retryIndex = seatMapState.activeBoundIndex;
              const retrySegment = seatMapState.activeSegmentIndex;
              const retryFlight = seatServiceState.selectedFlightLeg;
              console.log('🔍 After retry - activeBound:', retryBound);
              console.log('🔍 After retry - activeBoundIndex:', retryIndex);
              console.log('🔍 After retry - activeSegmentIndex:', retrySegment);
              console.log('🔍 After retry - selectedFlightLeg:', retryFlight);
              console.log('🔧 FORCE RETRY COMPLETED');
            }
            console.log('=========================================');
            
            // 🔧 DELAYED VERIFICATION: Check if ALL flight leg variables stay set after other effects
            setTimeout(() => {
              const delayedVerifyBound = useSeatServiceStore.getState().activeBound;
              const delayedVerifyIndex = useSeatMapStore.getState().activeBoundIndex;
              const delayedVerifySegment = useSeatMapStore.getState().activeSegmentIndex;
              const delayedVerifyFlight = useSeatServiceStore.getState().selectedFlightLeg;
              
              console.log('🕒 ===== DELAYED FLIGHT LEG VERIFICATION (1 second) =====');
              console.log('🕒 Delayed verification - activeBound:', delayedVerifyBound);
              console.log('🕒 Delayed verification - activeBoundIndex:', delayedVerifyIndex);
              console.log('🕒 Delayed verification - activeSegmentIndex:', delayedVerifySegment);
              console.log('🕒 Delayed verification - selectedFlightLeg:', delayedVerifyFlight);
              console.log('🕒 Expected activeBound:', targetBound);
              console.log('🕒 Expected activeBoundIndex:', targetIndex);
              console.log('🕒 Expected activeSegmentIndex:', targetIndex);
              console.log('🕒 Expected selectedFlightLeg:', targetFlightLeg);
              
              const allStillMatching = (
                delayedVerifyBound === targetBound && 
                delayedVerifyIndex === targetIndex &&
                delayedVerifySegment === targetIndex &&
                delayedVerifyFlight === targetFlightLeg
              );
              
              if (allStillMatching) {
                console.log('✅ ALL FLIGHT LEG VARIABLES MAINTAINED AFTER 1 SECOND - Navigation successful!');
              } else {
                console.error('❌ SOME FLIGHT LEG VARIABLES WERE RESET BY ANOTHER EFFECT!');
                console.error('   - Original target bound:', targetBound, 'Current:', delayedVerifyBound);  
                console.error('   - Original target index:', targetIndex, 'Current:', delayedVerifyIndex);
                console.error('   - Original target segment:', targetIndex, 'Current:', delayedVerifySegment);
                console.error('   - Original target flight:', targetFlightLeg, 'Current:', delayedVerifyFlight);
                console.error('   - Something else is overriding the flight leg selection!');
              }
              console.log('=======================================================');
            }, 1000);
            
            console.log('🔄 Flight leg navigation completed');
          }
          
          // Set the active tab immediately
          if (storedServiceEditContext.serviceTab) {
            console.log('🏷️ Setting active tab from service edit context:', storedServiceEditContext.serviceTab);
            console.log('🔄 Current activeTab before change:', activeTab);
            console.log('🎯 Available tabs:', serviceTabs.map(t => t.id).join(', '));
            console.log('✅ Tab exists in available tabs:', serviceTabs.some(t => t.id === storedServiceEditContext.serviceTab));
            
            setActiveTab(storedServiceEditContext.serviceTab);
            
            console.log('✅ Active tab set to:', storedServiceEditContext.serviceTab);
            console.log('🔄 Tab navigation completed');
            
            // Verify tab was actually set after a brief moment
            setTimeout(() => {
              const currentTab = useSeatServiceStore.getState().activeTab;
              console.log('🔍 Verification - Current active tab after set:', currentTab);
              console.log('🔍 Is it the target tab?', currentTab === storedServiceEditContext.serviceTab);
            }, 100);
          }
          
          // ✅ NEW: Initialize edit mode for service editing with proper baseline
          if (storedServiceEditContext.passengerId) {
            console.log('🔧 === INITIALIZING EDIT MODE FOR SERVICES ===');
            
            // Determine flight ID (same logic as in ViewTotal.tsx)
            let flightId = 'bound';
            if (storedServiceEditContext.legIndex !== undefined) {
              flightId = `leg-${storedServiceEditContext.legIndex}`;
            } else if (storedServiceEditContext.flightId) {
              flightId = storedServiceEditContext.flightId;
            }
            
            console.log('🔧 Edit mode initialization data:');
            console.log('   - Passenger ID:', storedServiceEditContext.passengerId);
            console.log('   - Flight ID:', flightId);
            console.log('   - Source Tab:', storedServiceEditContext.serviceTab);
            
            // ✅ Always fetch latest confirmed cart state before starting edit mode
            let confirmedServices: any[] = [];
            console.log('🔍 Fetching latest confirmed services for baseline...');
            const { getConfirmedPassengerSelections } = useSeatServiceStore.getState();
            const confirmedSelections = getConfirmedPassengerSelections();
            const targetPassenger = confirmedSelections.find(p => p.passengerId === storedServiceEditContext.passengerId);
            if (targetPassenger) {
              console.log('✅ Found confirmed passenger services in cart:', targetPassenger);
              // Extract all services from all categories
              const allServices = [
                ...(targetPassenger.meals || []),
                ...(targetPassenger.wifi || []),
                ...(targetPassenger.others || []),
                ...(targetPassenger.bundles || []),
                ...(targetPassenger.homeServices || []),
                ...(targetPassenger.baggage || [])
              ];
              // Convert to proper format
              confirmedServices = allServices.map(service => ({
                serviceId: service.serviceId || service.id,
                quantity: service.quantity || 1,
                inputs: service.inputs || []
              }));
              console.log(`✅ Extracted ${confirmedServices.length} confirmed services from cart state`);
            }
            
            // Fallback: Try to get from API response in services store
            if (confirmedServices.length === 0) {
              console.log('🔄 No cart services found, checking services store API response...');
              
              import('../../store/servicesStore').then(({ useServicesStore }) => {
                const servicesState = useServicesStore.getState();
                const apiResponse = servicesState.getAPIResponse('services');
                
                if (apiResponse?.data?.data?.servicesByPassengerId) {
                  const passengerServices = apiResponse.data.data.servicesByPassengerId.find(
                    (p: any) => p.id === storedServiceEditContext.passengerId
                  );
                  
                  if (passengerServices?.services) {
                    const fallbackServices = passengerServices.services.map((s: any) => ({
                      serviceId: s.serviceId || s.id,
                      quantity: s.quantity || 1,
                      inputs: s.inputs || []
                    }));
                    console.log(`✅ Extracted ${fallbackServices.length} confirmed services from API response`);
                    
                    // Update confirmedServices and proceed with edit mode initialization
                    confirmedServices = fallbackServices;
                    
                    // Initialize edit mode with the fallback services
                    import('../../utils/edit-mode-processor').then(({ EditModeProcessor }) => {
                      console.log('🚀 Starting edit mode session with fallback confirmed services...');
                      EditModeProcessor.startEditSession(
                        storedServiceEditContext.passengerId,
                        flightId,
                        storedServiceEditContext.serviceTab,
                        confirmedServices
                      );
                      console.log('✅ Edit mode session started successfully with fallback baseline');
                    }).catch(error => {
                      console.error('❌ Failed to initialize edit mode with fallback:', error);
                    });
                  }
                } else {
                  console.log('⚠️ No API response found - proceeding with empty baseline');
                  
                  // Initialize edit mode without baseline (first-time edit scenario)
                  import('../../utils/edit-mode-processor').then(({ EditModeProcessor }) => {
                    console.log('🚀 Starting edit mode session without baseline...');
                    EditModeProcessor.startEditSession(
                      storedServiceEditContext.passengerId,
                      flightId,
                      storedServiceEditContext.serviceTab,
                      [] // Empty baseline for first-time edits
                    );
                    console.log('✅ Edit mode session started for first-time edit');
                  }).catch(error => {
                    console.error('❌ Failed to initialize edit mode:', error);
                  });
                }
              }).catch(error => {
                console.error('❌ Failed to import services store:', error);
              });
            } else {
              // We have confirmed services from cart, proceed with edit mode initialization
              console.log('📋 Final confirmed services for baseline:', confirmedServices);
              
              // Import and initialize edit mode with confirmed services
              import('../../utils/edit-mode-processor').then(({ EditModeProcessor }) => {
                console.log('🚀 Starting edit mode session with confirmed services baseline...');
                EditModeProcessor.startEditSession(
                  storedServiceEditContext.passengerId,
                  flightId,
                  storedServiceEditContext.serviceTab,
                  confirmedServices // ✅ Pass confirmed services as baseline
                );
                console.log('✅ Edit mode session started successfully with proper baseline');
              }).catch(error => {
                console.error('❌ Failed to initialize edit mode:', error);
              });
            }
          }
          
          // Clear the context after processing with minimal delay
          setTimeout(() => {
            (globalThis as any).serviceEditContext = null;
            console.log('🧹 Cleared service edit context after processing');
          }, 500);
        }
        
        // Handle seat edit context
        else if (editType === 'seat' && storedSeatEditContext) {
          console.log('💺 Seat edit mode detected');
          
          // 🔧 FIXED: Don't switch passengers for seat edit either - only switch tabs
          // Keep the current passenger selection and just change the tab
          // if (storedSeatEditContext.travelerId) {
          //   console.log('👤 Setting selected passenger from seat edit context:', storedSeatEditContext.travelerId);
          //   setSelectedPassenger(storedSeatEditContext.travelerId);
          //   console.log('✅ Selected passenger set for seat edit');
          // }
          
          // Set flight leg immediately
          if (storedSeatEditContext.legIndex !== undefined) {
            console.log('✈️ Seat edit for leg index:', storedSeatEditContext.legIndex);
            setActiveBound(storedSeatEditContext.legIndex + 1);
            setActiveBoundIndex(storedSeatEditContext.legIndex);
            console.log('🔄 Set active bound to:', storedSeatEditContext.legIndex + 1);
            console.log('🔄 Set active bound index to:', storedSeatEditContext.legIndex);
          }
          
          // Set active tab immediately
          console.log('💺 Setting active tab to seats for seat edit mode');
          setActiveTab('seats');
          console.log('✅ Active tab set to: seats');
          
          // Clear the context after processing with minimal delay
          setTimeout(() => {
            (globalThis as any).seatEditContext = null;
            console.log('🧹 Cleared seat edit context after processing');
          }, 500);
        }
      }
    };
    
    // Check immediately
    checkForEditContext();
    
    // Set up polling to check every 500ms
    const interval = setInterval(checkForEditContext, 500);
    
    // Additional debugging for context detection
    console.log('🔄 Context detection interval started - checking every 500ms');
    console.log('🔍 Current store state:', {
      activeTab,
      selectedPassenger,
      activeBound: useSeatServiceStore.getState().activeBound
    });
    
    return () => {
      clearInterval(interval);
      console.log('🛑 Context detection interval stopped');
    };
  }, [contextCheckTrigger, lastProcessedContext, setSelectedPassenger, setActiveTab, setActiveBound, setActiveBoundIndex]);
  

  // State to manage which view to show (HomeServices first, then detailed view)
  // const [showDetailedView, setShowDetailedView] = useState(false); // Commented out - HomeServices not in use
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [serviceCartData, setServiceCartData] = useState<ServiceCartData | null>(null);

  // Get bounds and passengers data for SelectedBounds logging
  const { bounds, passengers } = useGlobalStore();
  const uiLocked = useUiLocked();
  const currencycode = bounds?.[0]?.sku?.prices?.totalPrices?.[0].curCode;
  // Handle service cart updates
  const handleServiceCartUpdate = useCallback((cartData: ServiceCartData) => {
    setServiceCartData(cartData);
    console.log('🛒 Service cart updated in SeatsAndServices:', cartData);
    
   
  }, []);
  
  // Console logging when seats and services page opens - Show SelectedBounds model data
  useEffect(() => {
    console.log('🎪 === SEATS AND SERVICES PAGE OPENED ===');
    
    // Only log essential information to prevent performance issues
    const selectedBounds = transformToSelectedBounds(bounds, passengers);
    console.log('📋 SelectedBounds Summary:');
    console.log(`   📊 Total Bounds: ${selectedBounds.totalBounds}`);
    console.log(`   🛫 Configuration: ${selectedBounds.totalBounds === 2 ? 'Round Trip' : 'One Way'}`);
    
    // Log bound routes only
    selectedBounds.bounds.forEach((bound) => {
      console.log(`   ✈️ ${bound.boundNumber}: ${bound.route.origin} → ${bound.route.destination} (${bound.totalPassengers} pax, ${bound.services.length} services)`);
    });
    
    console.log('🎪 === END SEATS AND SERVICES PAGE ===');
    
  }, [bounds, passengers]); // Re-run when bounds or passengers change
 
  // Get checkoutId from globalStore 
  const { checkoutData } = useGlobalStore();
  const checkoutId = checkoutData?.checkoutId;
  console.log('🛒 Retrieved checkoutId:', checkoutData);

  const { boundLevelServices, flightLevelServices } = useServicesStore();
  const [onBoundChange, setonBoundChange] = useState(0);
  const [servicesData, setServicesData] = useState<{ services: ServiceItem[], isLoading: boolean, error: string | null }>({ 
    services: [], 
    isLoading: false, 
    error: null 
  });
      


  // Get dynamic tabs using the servicestabs utility function
  const getDynamicTabsFromUtils = (): { tabName: string; rawUnitType: string }[] => {
    console.log('\n🔧 ========== USING SERVICESTABS UTILITY FUNCTION ==========');
    console.log('🔧 Function Name: servicestabs()');
    console.log('🔧 Using in tabs: TRUE');
    console.log('🔧 Purpose: Extract dynamic tab names from Unit Model API data');
    
    // Force debugging - check if store has data before calling servicestabs
    const storeState = useServicesStore.getState();
    console.log('🔧 PRE-CHECK - Store has data:', {
      boundServicePassengers: Object.keys(storeState.boundLevelServices),
      flightServicePassengers: Object.keys(storeState.flightLevelServices),
      selectedPassenger: selectedPassenger,
      hasServicesData: !!storeState.servicesData
    });
    
    // If store is empty, return empty array immediately rather than call servicestabs
    if (Object.keys(storeState.boundLevelServices).length === 0 && Object.keys(storeState.flightLevelServices).length === 0) {
      console.log('⚠️ Services store is empty - services API may not have loaded yet');
      console.log('🔧 Function Output: [] (waiting for services API)');
      console.log('🔧 Using in tabs: FALSE (no data)');
      console.log('🔧 ===================================================\n');
      return [];
    }
    
    try {
      // Call the servicestabs utility function 
      const tabNames = servicestabs(selectedPassenger || undefined);
      
      console.log('🔧 Function Output:', tabNames);
      console.log('🔧 Number of dynamic tabs found:', tabNames.length);
      
      // Map tab names back to raw unitTypes for API filtering
      const tabsWithUnitTypes = tabNames.map(tabName => {
        // Reverse the "Others" → "Extras" mapping for raw API calls
        const rawUnitType = tabName === 'Extras' ? 'Others' : tabName;
        console.log(`🔧 Tab Mapping: "${tabName}" → rawUnitType: "${rawUnitType}"`);
        return { tabName, rawUnitType };
      });
      
      console.log('🔧 ===================================================\n');
      return tabsWithUnitTypes;
      
    } catch (error) {
      console.error('❌ Error in servicestabs utility:', error);
      console.log('🔧 Function Output: [] (error fallback)');
      console.log('🔧 Using in tabs: FALSE (due to error)');
      console.log('🔧 ===================================================\n');
      return [];
    }
  };
  
  const dynamicTabsData = getDynamicTabsFromUtils();


  // DEBUG: Add global debug function for manual testing
  useEffect(() => {
    (window as any).debugServicesTabs = () => {
      console.log('🔧 === MANUAL DEBUG TEST ===');
      console.log('🔧 Current passenger:', selectedPassenger);
      console.log('🔧 BoundLevelServices:', boundLevelServices);
      console.log('🔧 FlightLevelServices:', flightLevelServices);
      
      const testResult = servicestabs(selectedPassenger || undefined);
      console.log('🔧 Manual servicestabs result:', testResult);
      
      console.log('🔧 Current dynamicTabsData:', dynamicTabsData);
      console.log('🔧 === END MANUAL DEBUG TEST ===');
      
      return {
        selectedPassenger,
        boundLevelServices,
        flightLevelServices,
        servicestabsResult: testResult,
        dynamicTabsData
      };
    };
    
    console.log('🔧 Debug function available: window.debugServicesTabs()');
    
    return () => {
      delete (window as any).debugServicesTabs;
    };
  }, [selectedPassenger, boundLevelServices, flightLevelServices, dynamicTabsData]);

  // Handle services data from ServiceTabs
  const handleServicesLoad = (services: ServiceItem[], isLoading: boolean, error: string | null) => {
    setServicesData({ services, isLoading, error });
    console.log('📊 Services loaded in main component:', services.length, 'items');
  };

  // Helper function to get first eligible passenger (non-INF) for service selection
  const getFirstEligiblePassenger = () => {
    if (!passengersArray || passengersArray.length === 0) return null;
    
    // Find first passenger that is not INF type
    const eligiblePassenger = passengersArray.find((passenger: any) => {
      return passenger.type !== 'INF' && passenger.type !== 'infant';
    });
    
    return eligiblePassenger;
  };

  // Calculate total price using utility function - DYNAMIC version using service models
  const getTotalPrice = () => {
    return calculateTotalPrice(passengers, dynamicTabsData);
  };

  // Helper function to render tab content based on activeTab
  const renderTabContent = (activeTab: string) => {
    // Find the current tab configuration
    const currentTabConfig = serviceTabs.find(tab => tab.id === activeTab);
    const currentUnitType = currentTabConfig?.unitType; // Use stored unitType from tab config
    const isFixedTab = activeTab === "seats" || activeTab === "extras"; // Both seats and extras are fixed tabs
  
    // Always render SeatMap for the "seats" tab (fixed tab)
    if (activeTab === "seats") {
      console.log('🪑 Rendering SeatMap component (fixed Seats tab)');
      return (
        <SeatMap
              flightLegs={flightLegsFromBounds}
              seats={[]}
              selectedSeats={selectedSeats}
              selectedPassenger={selectedPassenger}
              passengers={passengersArray}
              onSeatClick={handleSeatClick}
              activeBound={onBoundChange}
              setSelectedPassenger={setSelectedPassenger}
            />
      );
    }
    
    // Handle the fixed "Extras" tab - show "Others" unitType services from FlightLevelServices
    if (activeTab === "extras") {
      console.log('🎁 Rendering Extras tab for "Others" unitType from FlightLevelServices');
      return (
        <OtherServicesTab 
          flightLegs={flightLegsFromBounds} 
          unitType="Others" // Show services with unitType "Others"
          activeBound={onBoundChange} 
          selectedPassenger={selectedPassenger}
        />
      );
    }
    
    // All other tabs are now dynamic based on unitType names
    
    // For dynamic tabs based on actual API UnitTypes
    if (currentUnitType) {
      // Use simple design (OtherServicesTab) for all dynamic tabs - consistent name+price layout
      console.log('🛠️ Rendering simple services view for unitType:', currentUnitType);
      return (
        <OtherServicesTab 
          flightLegs={flightLegsFromBounds} 
          unitType={currentUnitType} 
          activeBound={onBoundChange} 
          selectedPassenger={selectedPassenger}
        />
      );
    }
    
    // Fallback for unknown tabs - use same simple design
    console.log('❓ Unknown tab type, rendering default simple services view');
    return (
      <OtherServicesTab 
        flightLegs={flightLegsFromBounds} 
        unitType="Unknown" 
        activeBound={onBoundChange}
        selectedPassenger={selectedPassenger}
      />
    );
  };

  const passengerDetails = passengers?.[0]?.processedApiData
  
  // Extract passengers from the new array structure
  const passengersArray = passengerDetails ? passengerDetails.filter(passenger => passenger.passengerTypeCode !== "INF").map((passenger: any) => ({
    id: passenger.id,
    type: passenger.passengerTypeCode,
    firstName: passenger.identityDetails.firstName,
    lastName: passenger.identityDetails.lastName,
    gender: passenger.identityDetails.gender,
    dateOfBirth: passenger.identityDetails.dateOfBirth,
    title: passenger.identityDetails.title,
    infantAssociation: passenger.associatedPassengerId,
    bookingRef: passenger.id
  })) : [];

  console.log("updated passenger data -----",passengersArray);
  
  // Auto-select first eligible passenger when passengers are loaded or selectedPassenger is empty/invalid
  useEffect(() => {
    // 🔧 SKIP auto-selection if we're processing edit context
    const serviceEditContext = (globalThis as any).serviceEditContext;
    if (serviceEditContext?.passengerId) {
      console.log('📝 Edit context detected - skipping auto passenger selection');
      return;
    }
    
    if (passengersArray && passengersArray.length > 0) {
      const firstEligiblePassenger = getFirstEligiblePassenger();
      
      // If no passenger is selected, or selected passenger is INF, auto-select first eligible
      if (!selectedPassenger || selectedPassenger === '') {
        if (firstEligiblePassenger) {
          console.log('🔄 Auto-selecting first eligible passenger (excluding INF):', {
            previousSelection: selectedPassenger,
            newSelection: firstEligiblePassenger.id,
            passengerType: firstEligiblePassenger.type
          });
          setSelectedPassenger(firstEligiblePassenger.id);
        }
      } else {
        // Check if current selected passenger is INF and switch if needed
        const currentPassenger = passengersArray.find(p => p.id === selectedPassenger);
        if (currentPassenger && (currentPassenger.type === 'INF' || currentPassenger.type === 'infant')) {
          if (firstEligiblePassenger) {
            console.log('🔄 Current passenger is INF, switching to first eligible passenger:', {
              previousSelection: { id: currentPassenger.id, type: currentPassenger.type },
              newSelection: { id: firstEligiblePassenger.id, type: firstEligiblePassenger.type }
            });
            setSelectedPassenger(firstEligiblePassenger.id);
          }
        }
      }
    }
  }, [passengersArray, selectedPassenger, setSelectedPassenger]);
  
  // Create flight legs from checkout response data in global store - Memoized for performance  
  const flightLegsFromBounds = useMemo(() => {
    console.log('🔄 Recalculating flightLegsFromBounds...');
    
    return bounds.map((bound, boundIndex) => {
    
    // If bound has segments, use them with actual flight data from checkout response
    if (bound.segments && bound.segments.length > 0) {
      return bound.segments.map((segment: any, segmentIndex: number) => {
        // First try to get flight data from bound's dataList
        let flight = bound.dataList?.flights?.[segment.flightId];
        
        // If not found in bound, try to get from checkout response
        if (!flight && checkoutData) {
          // Look for flight data in checkout response air.connections structure
          const connections = checkoutData.air?.connections;
          
          if (connections && connections.length > 0) {
            // Find the matching connection and flight
            for (const connection of connections) {
              if (connection && connection.flights) {
                const flights = connection.flights;
                if (flights && flights.length > 0) {
                  // Find flight by ID or by segment index
                  const foundFlight = flights.find((f: any) => f?.id === segment.flightId) || flights[segmentIndex];
                  if (foundFlight) {
                    flight = foundFlight;
                    break;
                  }
                }
              }
            }
          }
        }
        
        // Extract flight ID from checkout response: checkoutData.air.connections[].flights[].id
        let actualFlightId = null;
        
        // Primary: Get flight ID directly from checkout response path
        if (checkoutData?.air?.connections) {
          const connectionFlights = checkoutData.air.connections[boundIndex]?.flights;
          if (connectionFlights && connectionFlights.length > segmentIndex) {
            actualFlightId = connectionFlights[segmentIndex]?.id;
          }
        }
        
        
        return {
          flightId: actualFlightId || `flight${boundIndex + 1}-${segmentIndex + 1}`, // Add actual flight ID here
          origin: flight?.departure?.locationCode || flight?.origin || segment.origin,
          destination: flight?.arrival?.locationCode || flight?.destination || segment.destination,
          aircraftCode: flight?.aircraftCode || flight?.aircraft,
          marketingAirlineCode: flight?.marketingAirlineCode,
          cabinClass: bound.sku?.cabinClass || 'economy',
          operatingAirlineCode:flight?.operatingAirlineCode,
        };
      });
    }
    
    // Fallback: try to create flight leg from checkout response connections
    if (checkoutData?.air?.connections && checkoutData.air.connections.length > 0) {
      const connection = checkoutData.air.connections[boundIndex];
      if (connection && connection.flights && connection.flights.length > 0) {
        return connection.flights.map((flight: any, index: number) => ({
          flightId: flight?.id || `flight${boundIndex + 1}-${index + 1}`, // Use flight ID from checkout
          origin: connection.originLocationCode || bound.origin,
          destination: connection.destinationLocationCode || bound.destination,
          aircraftCode: bound.aircraft,
          cabinClass: bound.sku?.cabinClass || flight?.cabin || 'economy',
          bookingClass: flight?.bookingClass,
          fareFamilyCode: flight?.fareFamilyCode,
          connectionTime: flight?.connectionTime,
        }));
      }
    }
    
    // Fallback: create flight leg from bound route with generated ID
    if (bound.route) {
      const routeParts = bound.route.split('-');
      return [{
        flightId: bound.flightId || `flight${boundIndex + 1}-1`, // Try to use bound's flight ID or generate
        origin: routeParts[0],
        destination: routeParts[routeParts.length - 1],
        aircraftCode: bound.aircraft || bound.sku?.aircraftCode,
        cabinClass: bound.sku?.cabinClass || 'economy',
      }];
    }
    
    // Final fallback with flight data from bound
    const fallbackFlightId = bound.flight?.segments?.[0]?.flightId || 
                            bound.segments?.[0]?.flightId ||
                            `fallback-flight-${boundIndex + 1}-1`;
    
    return [{
      flightId: fallbackFlightId || `flight${boundIndex + 1}-1`, // Use actual flight ID if available
      origin: bound.origin,
      destination: bound.destination, 
      aircraftCode: bound.aircraft || bound.sku?.aircraftCode,
      cabinClass: bound.sku?.cabinClass || 'economy',
    }];
  });
  }, [bounds, checkoutData]); // Memoize based on bounds and checkoutData changes
   console.log("-----------------------------",flightLegsFromBounds);
  // Create combined flight legs for Extras tab (bound-level view) - Memoized for performance
  const combinedFlightLegsForExtras = useMemo(() => {
    console.log('🔄 Recalculating combinedFlightLegsForExtras...');
    
    return bounds.map((bound, boundIndex) => {
      const segments = bound.segments || [];
      
      console.log(`🎯 Creating combined flight leg for bound ${boundIndex}:`, {
        segments: segments.length,
        boundOrigin: bound.origin,
        boundDestination: bound.destination
      });
      
      if (segments.length === 0) {
        return [{
          flightId: `bound${boundIndex + 1}`,
          origin: bound.origin,
          destination: bound.destination,
          aircraftCode: bound.aircraft || bound.sku?.aircraftCode,
          cabinClass: bound.sku?.cabinClass || 'economy',
          isCombined: true,
          boundIndex: boundIndex,
          fullRoute: `${bound.origin} → ${bound.destination}`
        }];
      }
      
      // Build complete route with all stops for connecting flights
      const routeStops = [];
      
      // Add first segment origin
      const firstSegment = segments[0];
      let firstFlight = bound.dataList?.flights?.[firstSegment.flightId];
      const firstOrigin = firstFlight?.departure?.locationCode || firstSegment.origin || bound.origin;
      routeStops.push(firstOrigin);
      
      // Add all intermediate destinations (connection points)
      segments.forEach((segment) => {
        let flight = bound.dataList?.flights?.[segment.flightId];
        const destination = flight?.arrival?.locationCode || segment.destination;
        
        if (destination && !routeStops.includes(destination)) {
          routeStops.push(destination);
        }
      });
      
      const fullRoute = routeStops.join(' → ');
      const origin = routeStops[0];
      const destination = routeStops[routeStops.length - 1];
      
      console.log(`✅ Combined flight leg ${boundIndex}: ${fullRoute} (${segments.length === 1 ? 'Direct' : 'Connecting'})`);
    
    return [{
      flightId: `bound${boundIndex + 1}`,
      origin: origin,
      destination: destination,
      aircraftCode: bound.aircraft || bound.sku?.aircraftCode,
      cabinClass: bound.sku?.cabinClass || 'economy',
      isCombined: true,
      boundIndex: boundIndex,
      segmentCount: segments.length,
      fullRoute: fullRoute,
      allStops: routeStops
    }];
    });
  }, [bounds]); // Memoize based on bounds changes only
  
  // Function to check if a bound has services for a specific unit type using new models
  const hasBoundServicesForUnitType = (unitType: string, boundIndex: number) => {
    // Get flight legs for the specific bound from nested structure
    const boundFlightLegs = flightLegsFromBounds[boundIndex] || [];
    
    if (boundFlightLegs.length === 0) return false;
    
    // Get first eligible passenger (exclude INF passengers from service selection)
    const firstEligiblePassenger = getFirstEligiblePassenger();
    const targetPassengerId = selectedPassenger || firstEligiblePassenger?.id;
    
    if (!targetPassengerId) {
      console.log('❌ No eligible passenger found for service selection (excluding INF passengers)');
      return false;
    }
    
    console.log('🎯 Using passenger for service check:', {
      selectedPassenger,
      firstEligiblePassenger: firstEligiblePassenger ? { id: firstEligiblePassenger.id, type: firstEligiblePassenger.type } : null,
      targetPassengerId
    });
    
    // Check BoundLevelServices for this bound
    const boundServices = boundLevelServices[targetPassengerId];
    if (boundServices?.connections?.[boundIndex]?.services?.[unitType]) {
      const services = Object.values(boundServices.connections[boundIndex].services[unitType]);
      if (services.length > 0) return true;
    }
    
    // Check FlightLevelServices for any flight in this bound  
    const flightServices = flightLevelServices[targetPassengerId];
    if (flightServices?.connections?.[boundIndex]?.flightSegments) {
      const flightSegments = Object.values(flightServices.connections[boundIndex].flightSegments);
      return flightSegments.some(segment => {
        const segmentServices = segment.services[unitType];
        return segmentServices && Object.values(segmentServices).length > 0;
      });
    }
    
    return false;
  };
  
  // Create service tabs - Memoized for performance using servicestabs utility
  const serviceTabs = useMemo(() => {
    console.log('🔄 Recalculating serviceTabs with servicestabs utility...');
    console.log('🔧 servicestabs utility integration: TRUE');
    
    // Convert servicestabs results to tab format
    const dynamicTabs = dynamicTabsData.map(({ tabName, rawUnitType }) => {
      console.log(`🔧 Creating tab: "${tabName}" with unitType: "${rawUnitType}"`);
      return {
        id: tabName.toLowerCase().replace(/\s+/g, '-'),
        label: tabName, // Use display name from servicestabs (e.g., "Extras")
        unitType: rawUnitType // Store raw unitType for API filtering (e.g., "Others")
      };
    });
    
    const finalTabs = [
      { id: "seats", label: "Seats", unitType: null }, // Fixed Seats tab
      ...dynamicTabs
    ];
    
    console.log('🔧 Final service tabs generated from servicestabs:', finalTabs.length);
    finalTabs.forEach((tab, index) => {
      console.log(`🔧   ${index + 1}. ${tab.label} (id: ${tab.id}, unitType: ${tab.unitType})`);
    });
    
    return finalTabs;
  }, [dynamicTabsData, boundLevelServices, flightLevelServices]); // Recalculate when servicestabs results change OR when services data changes
  
  // Monitor bound changes and auto-switch tab if current service tab becomes unavailable
  useEffect(() => {
    if (activeTab !== "seats" && !serviceTabs.some(tab => tab.id === activeTab)) {
      // Check if current tab exists in filtered serviceTabs array
      const currentTabExists = serviceTabs.some(tab => tab.id === activeTab);
      
      if (!currentTabExists) {
        console.log(`🔄 Current tab "${activeTab}" not available, switching to seats`);
        setActiveTab("seats");
        return;
      }
    }
  }, [serviceTabs, activeTab, setActiveTab, boundLevelServices, flightLevelServices, dynamicTabsData]);
  
  // // Destructure current bound values
  const currentBound = bounds[onBoundChange];
  const { flight, segments, sku, passengers: boundPassengers, dataList } = currentBound || {};
  const firstSegment = segments?.[0];
  const lastSegment = segments?.[segments.length - 1];
  const firstFlight = currentBound?.dataList?.flights?.[firstSegment?.flightId];
  const lastFlight = currentBound?.dataList?.flights?.[lastSegment?.flightId];
  const isDirect = segments?.length === 1;

  const handleSeatClick = useCallback((seatId: string) => {
    // Check if this is a passenger advancement signal
    if (seatId.startsWith('ADVANCE_PASSENGER:')) {
      const nextPassengerId = seatId.replace('ADVANCE_PASSENGER:', '');
      console.log('🎯 Advancing to passenger:', nextPassengerId);
      setSelectedPassenger(nextPassengerId);
      return;
    }
    
    const newSeats = { ...selectedSeats }
    
    // Count adult passengers - safely handle if passengersArray is not yet available
    const adultCount = 1; // Default to 1 for now, will be properly set after passengersArray is available
    
    if (newSeats[selectedPassenger] === seatId) {
      // Deselect if clicking the same seat
      delete newSeats[selectedPassenger]
    } else {
      // For single adult passenger, ensure only one seat can be selected
      if (adultCount === 1) {
        // Clear any existing selection for this passenger before setting new one
        newSeats[selectedPassenger] = seatId
      } else {
        // For multiple passengers, normal selection logic
        newSeats[selectedPassenger] = seatId
      }
    }
    onSeatSelect?.(newSeats)
  }, [selectedSeats, selectedPassenger, setSelectedPassenger, onSeatSelect]);

  // Show loading state when APIs are being called or if there's an error
  // if (isLoadingServices || loadingError) { // Commented out - HomeServices not in use
  //   return (
  //     <ServicesLoading 
  //       error={loadingError} 
  //       onRetry={loadingError ? handleAddServices : undefined}
  //       />
  //   );
  // }

  // Show HomeServices first, then detailed view when Add Services is clicked
  // if (!showDetailedView) {
  //   return (
  //     <ComponentVisibilityWrapper
  //       type="component"
  //       featureUI_ID={currentFeatureUIID}
  //       componentUI_ID={UI_KEY_Translation.components["seatsAndServices"]}
  //       defaultVisible={true}
  //       defaultEnable={true}
  //     >
  //       {/* <HomeServices onAddServices={handleAddServices} />
  //     </ComponentVisibilityWrapper> */}
  //   );
  // }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={seatsAndServicesComponentUIID}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.content} style={{ position: 'relative' }}>
        {uiLocked && <div className={styles.lockedOverlay} />}
        <div className={styles.leftPanel}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={seatsAndServicesComponentUIID}
            defaultVisible={true}
            defaultEnable={true}
          >
            <PassengerList
              passengers={passengersArray}
              selectedPassenger={selectedPassenger}
              selectedSeats={selectedSeats}
              currencyCode={currencycode}
              flightLegs={flightLegsFromBounds}
              activeBound={onBoundChange}
              onSelectPassenger={setSelectedPassenger}
              onApply={(seatDetails) => {
                if (onSeatSelect && typeof onSeatSelect === 'function') {
                  onSeatSelect(seatDetails.seats)
                }
              }}
            />
          </ComponentVisibilityWrapper>
        </div>

        <div className={styles.middlePanel}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={seatsAndServicesComponentUIID}
            defaultVisible={true}
            defaultEnable={true}
          >
            <ServiceTabs 
              tabs={serviceTabs} 
              activeTab={activeTab} 
              onTabChange={setActiveTab} 
              onServicesLoad={handleServicesLoad}
            />
          </ComponentVisibilityWrapper>
        </div>

        <div className={styles.rightPanel}>
        {/* Tab components handle their own service display */}
        {serviceTabs.some(tab => tab.id === activeTab) ? (
          renderTabContent(activeTab)
        ) : (
          null
        )}
      </div>
      
      <TotalBar
       flightLegs={flightLegsFromBounds}
       activeServiceType={activeTab}
       totalPrice={getTotalPrice()}
       unitTypes={dynamicTabsData.map(tab => tab.tabName)}
       passengers={passengersArray}
       onServiceCartUpdate={handleServiceCartUpdate}
      />
      {console.log('📡 TotalBar props:', { 
        activeServiceType: activeTab, 
        totalPrice: getTotalPrice(),
        flightLegs: flightLegsFromBounds?.length || 0,
        passengersCount: passengersArray?.length || 0,
        passengersData: passengersArray
      })}
    </div>
    </ComponentVisibilityWrapper>
  )
}
