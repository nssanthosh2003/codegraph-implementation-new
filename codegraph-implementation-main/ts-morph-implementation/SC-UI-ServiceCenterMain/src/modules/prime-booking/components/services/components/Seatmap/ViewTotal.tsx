import { Button, Toaster } from "@nevioservicecenter/design-system";
import { useState, useEffect, act, useMemo, useCallback } from "react";
import * as styles from "./viewTotal.css";
import { SeatMapService } from "@/shared/services/seatMap"
import { useSeatMapStore } from "../../store/seatmapsStore";
import { useGlobalStore } from "@/common/store/globalStore";
import { AddSeatsAndServices } from "../../services/addSeatsAndServices/addSeatsAndServices";
import { UpdateSeatService } from "../../services/updateSeat/updateSeat"
import { useSeatServiceStore } from "../../store/seat-service-store";
import { ServiceCartData, ServiceCartGroup, ServiceCartItem } from "@/modules/prime-booking/components/cart/utils/SeatsServices/seatsServices";
import { useToast } from '../../hooks/use-toast';
import { getFirstEligiblePassengerForServices } from '../../utils/functions';
import { ServiceDeltaUtils } from '../../utils/service-delta-utils';
import { getServiceTabName } from "../../utils/cart-service-utils";
import { calculateSelectedServicesPrice } from '../../utils/viewTotalUtils';
import { useServicesStore } from '../../store/servicesStore';
import { handleSuccessFlow } from '../../utils/flowHandlingUtils';
import { checkPassengerHasConfirmedSeat } from '../../utils/seatSelectionUtils';
import { calculateTotalPrice } from '../../utils/seatPricingUtils';
import { formatCurrency } from '../../utils/formattingUtils';
import { 
  determineButtonState, 
  navigateToNextFlight, 
  buildFinalAPIRequest,
  simulateAddServicesAPI,
  initializeFlowFromState,
  type FlowContext,
  type Passenger,
  type FlightLeg
} from '../../utils/multi-passenger-flow';
import { getServicesForAPIStore } from '../../store/servicesStore';
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore';

// Functions moved to utility files for better maintainability


interface TotalBarProps {
  flightLegs: any[][]
  activeServiceType?: string; // Add prop for current active service type
  totalPrice?: number; // Add prop for total price
  unitTypes?: string[]; // Available service unitTypes for tab sequence
  onServiceCartUpdate?: (serviceCart: ServiceCartData) => void; 
  passengers?: any[]; // Add passengers prop to receive data from parent component
  editMode?: 'edit' | 'create'; // Edit mode detection
  editContext?: {
    checkoutId: string;
    seatId: string;
    flightId: string;
    travelerId: string;
    currentSeatNumber?: string;
  };// Callback for cart updates
  onMultiPassengerServiceSelection?: (
    passengerId: string,
    flightId: string,
    serviceId: string,
    serviceName: string,
    quantity: number,
    price: number
  ) => void;
}

export function TotalBar({ flightLegs, activeServiceType = "services", totalPrice = 0, unitTypes = [], passengers = [], onServiceCartUpdate,editMode = 'create', editContext, onMultiPassengerServiceSelection }: TotalBarProps) {

 console.log('🎯 === TOTALBAR COMPONENT PROPS ===');
 console.log('📊 Props received:', {
   editMode,
   editContext,
   activeServiceType,
   hasEditContext: !!editContext
 });

 // Toaster state for error notifications
 const [showToaster, setShowToaster] = useState(false);
 const [apiError, setApiError] = useState<string | null>(null);

 const [isLastSegment, setIsLastSegment] = useState(false);
 const [currentFlightIndex, setCurrentFlightIndex] = useState(0);
 const [flightLegData, setFlightLegData] = useState<{boundIndex: number, flightIndex: number, flightId: string}[]>([]);
 const [isLoading, setIsLoading] = useState(false);
 const [isEditCompleted, setIsEditCompleted] = useState(false); // Track if edit is completed
 const [lastEditContext, setLastEditContext] = useState<any>(null); // Track context changes
 const [isUpdateSeatButtonDisabled, setIsUpdateSeatButtonDisabled] = useState(false); // Track update seat button state
 const {bounds}=useGlobalStore()
 const currencyCode = bounds?.[0]?.sku?.prices?.totalPrices?.[0].curCode
 const { getAllPassengerSelections, activeTab, setActiveTab, passengerSelections, servicesConfirmedInCart, setServicesConfirmedInCart, getConfirmedPassengerSelections, selectedPassenger, setSelectedPassenger, confirmedPassengerServices, getPassengerSelection, setActiveBound, setSelectedFlightLeg, setIsSubmitting } = useSeatServiceStore();
 const { activeSegmentIndex, activeBoundIndex, selectedSeats: seatMapSeats } = useSeatMapStore();
 const setUiLocked = useNewGlobalStore((state) => state.setUiLocked);

 // Get real-time services store data for reactive updates
 const { selectedServices, boundLevelServices, flightLevelServices } = useServicesStore();
 const [multiPassengerFlow, setMultiPassengerFlow] = useState<FlowContext | null>(null);

 // Note: Continue button is always enabled - removed extras tab validation
 
 // Note: Continue button is always enabled - removed disabling logic
 
 // Note: Removed cart validation logic - continue button always enabled

 // Handle API error change to show/hide toaster
 useEffect(() => {
   if (apiError) {
     console.log("API error detected, showing toaster:", apiError);
     setShowToaster(true);
   }
 }, [apiError]);

 // Handle toaster close
 const handleToasterClose = () => {
   console.log("Toaster closed by user");
   setShowToaster(false);
   setApiError(null);
 };

 // Initialize multi-passenger flow context and track service selections
 useEffect(() => {
   if (passengers && flightLegData.length > 0 && selectedPassenger && activeTab !== 'seats') {
     console.log('🔄 === INITIALIZING MULTI-PASSENGER FLOW ===');
     console.log('👥 Available passengers:', passengers);
     console.log('✈️ Flight legs:', flightLegData);
     console.log('👤 Current passenger:', selectedPassenger);
     console.log('🏷️ Active tab:', activeTab);
     
     // 🚨 VALIDATION: Check passenger data structure
     console.log('💡 === PASSENGER DATA VALIDATION ===');
     console.log(`   📊 Passengers array length: ${passengers.length}`);
     passengers.forEach((p, index) => {
       console.log(`   👤 Passenger ${index + 1}: ID="${p.id}", Type="${p.type}" ${p.firstName ? `, Name="${p.firstName} ${p.lastName}"` : ''}`);
     });
     console.log('💡 === END PASSENGER VALIDATION ===');
     
     // Convert to the format expected by multi-passenger flow
     const flowPassengers: Passenger[] = passengers.map((p, index) => {
       console.log(`   🔄 Converting passenger ${index + 1}: ${p.id} → FlowPassenger`);
       return {
         id: p.id,
         type: p.type,
         firstName: p.firstName,
         lastName: p.lastName
       };
     });
     
     const flowFlightLegs: FlightLeg[] = flightLegData.map((flight, index) => {
       console.log(`   🔄 Converting flight ${index + 1}: ${flight.flightId} → FlowFlightLeg`);
       return {
         id: flight.flightId,
         flightNumber: '', // You can add this if available
         origin: '',
         destination: ''
       };
     });
     
     const currentFlightId = flightLegData[currentFlightIndex]?.flightId;
     
     console.log('🔄 === FINAL INPUT VALIDATION FOR FLOW INIT ===');
     console.log(`   👥 Flow passengers count: ${flowPassengers.length}`);
     console.log(`   ✈️ Flow flight legs count: ${flowFlightLegs.length}`);
     console.log(`   👤 Selected passenger: ${selectedPassenger}`);
     console.log(`   ✈️ Current flight ID: ${currentFlightId}`);
     console.log(`   📍 Current flight index: ${currentFlightIndex}`);
     console.log('🔄 === END INPUT VALIDATION ===');
     
     if (currentFlightId) {
       // Get existing service selections and convert to flow format
       const existingSelections = [];
       
       // Collect selections from the services store for all passengers
       flowPassengers.forEach(passenger => {
         flowFlightLegs.forEach(flight => {
           const serviceSelections = useServicesStore.getState().getSelectedServices(passenger.id, flight.id);
           
           console.log(`🔍 Getting selections for passenger ${passenger.id}, flight ${flight.id}:`, serviceSelections);
           
           serviceSelections.forEach(service => {
             // Get service details from bound/flight level services to get name and price
             const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
             let serviceDetails = null;
             
             // Search in bound level services
             if (boundLevelServices[passenger.id]) {
               boundLevelServices[passenger.id].connections.forEach(conn => {
                 Object.values(conn.services).forEach(unitTypeServices => {
                   Object.values(unitTypeServices as any).forEach(categoryServices => {
                     if (Array.isArray(categoryServices)) {
                       const found = categoryServices.find(s => s.id === service.serviceId);
                       if (found) serviceDetails = found;
                     }
                   });
                 });
               });
             }
             
             // Search in flight level services if not found
             if (!serviceDetails && flightLevelServices[passenger.id]) {
               flightLevelServices[passenger.id].connections.forEach(conn => {
                 Object.values(conn.flightSegments).forEach(segment => {
                   Object.values(segment.services).forEach(unitTypeServices => {
                     Object.values(unitTypeServices as any).forEach(categoryServices => {
                       if (Array.isArray(categoryServices)) {
                         const found = categoryServices.find(s => s.id === service.serviceId);
                         if (found) serviceDetails = found;
                       }
                     });
                   });
                 });
               });
             }
             
             existingSelections.push({
               passengerId: passenger.id,
               flightId: flight.id,
               serviceId: service.serviceId,
               serviceName: serviceDetails?.name || 'Unknown Service',
               quantity: service.quantity,
               price: serviceDetails?.price?.totalAmount || serviceDetails?.price || 0,
               tab: activeTab
             });
           });
         });
       });
       
       console.log('📦 Found existing service selections:', existingSelections.length);
       
       const flowContext = initializeFlowFromState(
         flowPassengers,
         flowFlightLegs,
         selectedPassenger,
         currentFlightId,
         activeTab,
         existingSelections
       );
       
       setMultiPassengerFlow(flowContext);
       console.log('✅ Multi-passenger flow initialized:', flowContext);
     } else {
       console.error('❌ No current flight ID available for initialization');
     }
   } else {
     console.log('⏭️ Skipping multi-passenger flow initialization:', {
       hasPassengers: !!passengers,
       passengersLength: passengers?.length || 0,
       hasFlightLegs: flightLegData.length > 0,
       flightLegsLength: flightLegData.length,
       hasSelectedPassenger: !!selectedPassenger,
       activeTab,
       isSeatsTab: activeTab === 'seats'
     });
   }
 }, [passengers, flightLegData, selectedPassenger, activeTab, currentFlightIndex, selectedServices]);

 // Multi-passenger button state
 const multiPassengerButtonState = useMemo(() => {
   if (!multiPassengerFlow || activeTab === 'seats') return null;
   
   return determineButtonState(multiPassengerFlow);
 }, [multiPassengerFlow, activeTab]);

 // Function to update multi-passenger flow when services are selected
 const updateMultiPassengerFlowWithSelection = useCallback((
   passengerId: string,
   flightId: string,
   serviceId: string,
   serviceName: string,
   quantity: number,
   price: number = 0
 ) => {
   if (multiPassengerFlow && activeTab !== 'seats') {
     console.log('📦 Updating multi-passenger flow with service selection:', {
       passengerId, flightId, serviceId, serviceName, quantity, price
     });
     
     const { addServiceSelection } = require('../../utils/multi-passenger-flow');
     
     const updatedFlow = addServiceSelection(multiPassengerFlow, {
       serviceId,
       serviceName,
       quantity,
       price
     });
     
     setMultiPassengerFlow(updatedFlow);
     console.log('✅ Multi-passenger flow updated with new selection');
     
     // Call the parent component callback if provided
     if (onMultiPassengerServiceSelection) {
       onMultiPassengerServiceSelection(passengerId, flightId, serviceId, serviceName, quantity, price);
     }
   }
 }, [multiPassengerFlow, activeTab, onMultiPassengerServiceSelection]);

 // Track edit context changes to reset completion state
 useEffect(() => {
   if (editContext && editContext !== lastEditContext) {
     console.log('🔄 New edit context detected, resetting completion state');
     setIsEditCompleted(false);
     setIsUpdateSeatButtonDisabled(false); // Reset update seat button state
     setLastEditContext(editContext);
   } else if (!editContext && lastEditContext) {
     console.log('🧹 Edit context cleared');
     setLastEditContext(null);
     setIsEditCompleted(false);
     setIsUpdateSeatButtonDisabled(false); // Reset update seat button state
   }
 }, [editContext, lastEditContext]);

 // Reset update seat button state when flight changes
 useEffect(() => {
   if (currentFlightIndex !== undefined) {
     setIsUpdateSeatButtonDisabled(false);
     console.log('🛫 Flight changed, reset update seat button state');
   }
 }, [currentFlightIndex]);

 // Reset update seat button state when tab changes (moving to meals, services, etc.)
 useEffect(() => {
   if (activeTab) {
     setIsUpdateSeatButtonDisabled(false);
     console.log(`🏷️ Tab changed to ${activeTab}, reset update seat button state`);
   }
 }, [activeTab]);

 // Reset update seat button state when passenger changes
 useEffect(() => {
   if (selectedPassenger) {
     setIsUpdateSeatButtonDisabled(false);
     console.log(`👤 Passenger changed to ${selectedPassenger}, reset update seat button state`);
   }
 }, [selectedPassenger]);

 // Monitor search operations from globalStore and clear services
 const { searchMode, clearFlightSearchFormTrigger } = useGlobalStore();
 useEffect(() => {
   console.log('🔍 === SEARCH MODE CHANGE DETECTED IN VIEWTOTAL ===');
   console.log('🔍 Search mode:', searchMode);
   console.log('🔍 Clear trigger:', clearFlightSearchFormTrigger);
   
   if (searchMode === "new" || searchMode === "modify") {
     console.log(`🧹 Clearing services for ${searchMode} search operation`);
     
     // Import and use the service clearing utility
     import('@/modules/prime-booking/components/services/utils/ServicesClearing').then(({ clearAllServiceStates }) => {
       const clearSuccess = clearAllServiceStates({
         operationType: searchMode === "new" ? "new-search" : "modify-search",
         clearServiceSelections: true,
         clearConfirmedServices: true,
         clearServicesPricing: true,
         clearAPIResponses: true,
         resetActiveTab: true,
         enableLogging: true
       });
       
       if (clearSuccess) {
         console.log(`✅ Services successfully cleared for ${searchMode} search in ViewTotal`);
       } else {
         console.warn(`⚠️ Some issues occurred while clearing services for ${searchMode} search`);
       }
     });
   }
 }, [searchMode, clearFlightSearchFormTrigger]);

 // Format currency with a non-breaking space after the symbol
 // formatCurrency function moved to formattingUtils






   // Insert non-breaking space after the currency symbol (e.g., $ 1,234.56)

 const calculatedTotal = useMemo(() => {
   let total = 0;
   total += calculateTotalPrice(seatMapSeats || {});
   
   console.log('💰 === CALCULATING TOTAL PRICE ===');
   console.log('💺 Seats total:', calculateTotalPrice(seatMapSeats || {}));
   
   console.log('💰 Final calculated total:', total);
   return total;
 }, [seatMapSeats]); // Watch seatMapSeats for real-time seat selection updates
 
 // Use calculated total if no totalPrice prop is provided
 const displayTotal = totalPrice > 0 ? totalPrice : calculatedTotal;
 
 // Calculate selected services price for immediate display (no API dependency)
 const selectedServicesPrice = useMemo(() => {
   return calculateSelectedServicesPrice();
 }, [getAllPassengerSelections, passengerSelections]); // Watch passenger selections for immediate updates
 
 console.log('🚀 IMMEDIATE SERVICES PRICE result:', selectedServicesPrice);
 
 // Create final total including selected services
 const finalTotalWithServices = displayTotal + selectedServicesPrice;
 
 // Create service cart data from confirmed passenger selections
 const serviceCartData = useMemo((): ServiceCartData => {
   const serviceItems: ServiceCartItem[] = [];
   
   console.log('🛒 === BUILDING SERVICE CART DATA ===');
   console.log('🛒 servicesConfirmedInCart:', servicesConfirmedInCart);
   
   // Only include confirmed services (after API success)
   if (servicesConfirmedInCart) {
     // First try confirmed selections, then fall back to services store
     const selections = getConfirmedPassengerSelections();
     console.log('🛒 Confirmed selections for cart:', selections);
     console.log('🛒 Number of passenger selections:', selections.length);
     
     if (selections.length > 0) {
       // Use confirmed selections if available
       selections.forEach((selection, passengerIndex) => {
         console.log(`🛒 === PROCESSING PASSENGER ${passengerIndex + 1}/${selections.length}: ${selection.passengerId} ===`);
         
         // Add null checking for ALL service arrays including HomeServices and Baggage
         const meals = selection.meals || [];
         const wifi = selection.wifi || [];
         const others = selection.others || [];
         const bundles = selection.bundles || [];
         const homeServices = selection.homeServices || []; // Added HomeServices
         const baggage = selection.baggage || []; // ADDED: Support for baggage services
         
         console.log(`🛒 Multi-Passenger Cart - Passenger ${selection.passengerId}:`);
         console.log(`  🍽️ Meals: ${meals.length} items`, meals.map(m => m.name));
         console.log(`  📶 WiFi: ${wifi.length} items`, wifi.map(w => w.name));
         console.log(`  🎁 Others/Extras: ${others.length} items`, others.map(o => o.name));
         console.log(`  📦 Bundles: ${bundles.length} items`, bundles.map(b => b.name));
         console.log(`  🏠 HomeServices: ${homeServices.length} items`, homeServices.map(h => h.name));
         console.log(`  🧳 Baggage: ${baggage.length} items`, baggage.map(bag => bag.name));
         
         const allServices = [...meals, ...wifi, ...others, ...bundles, ...homeServices, ...baggage];
         
         allServices.forEach((service, index) => {
           const actualServiceId = service.serviceId || service.id || `${selection.passengerId}-${service.unitType || 'service'}-${index}`;
           
           serviceItems.push({
             serviceId: actualServiceId,
             name: service.name,
             unitType: service.unitType,
             price: service.price,
             passengerId: selection.passengerId,
             legIndex: service.legIndex,
             flightId: service.flightId,
             origin: service.origin,
             destination: service.destination
           });
         });
       });
     } else {
       // Fall back to services store data when no confirmed selections
       console.log('🛒 No confirmed selections, using services store data for cart');
       const servicesStoreState = useServicesStore.getState();
       const allSelectedServices = servicesStoreState.selectedServices;
       console.log('🛒 Services store state:', allSelectedServices);
       
       Object.entries(allSelectedServices).forEach(([passengerId, passengerServices]) => {
         console.log(`🛒 Processing passenger ${passengerId} from services store`);
         console.log(`🛒 Passenger services:`, passengerServices);
         
         Object.entries(passengerServices).forEach(([flightId, services]) => {
           console.log(`🛒 Processing flight ${flightId}, services:`, services);
           (services as any[]).forEach(service => {
             console.log(`🛒 Checking service:`, service);
             if (service.quantity > 0) {
               console.log(`🛒 Adding service to cart: ${service.serviceId}`);
               
               serviceItems.push({
                 serviceId: service.serviceId,
                 name: service.serviceName || service.name || 'Unknown Service',
                 unitType: service.unitType || 'Unknown',
                 price: service.price || 0,
                 passengerId: passengerId,
                 legIndex: 0,
                 flightId: flightId,
                 origin: '',
                 destination: ''
               });
             } else {
               console.log(`🛒 Service quantity is 0, skipping: ${service.serviceId}`);
             }
           });
         });
       });
       console.log(`🛒 Total services added from store: ${serviceItems.length}`);
     }
   } else {
     console.log('🛒 ❌ Services not confirmed in cart - no services will be displayed');
   }
   
   console.log('🛒 === CART SUMMARY ===');
   console.log('🛒 Total service items in cart:', serviceItems.length);
   console.log('🛒 Service types in cart:', [...new Set(serviceItems.map(item => item.unitType))]);
   console.log('🛒 Services by type:');
   const typeGroups = serviceItems.reduce((acc, item) => {
     acc[item.unitType] = (acc[item.unitType] || 0) + 1;
     return acc;
   }, {} as Record<string, number>);
   Object.entries(typeGroups).forEach(([type, count]) => {
     console.log(`  ${type}: ${count} items`);
   });
   console.log('🛒 === END CART SUMMARY ===');
   
   // Group services by unit type
   const groupMap = new Map<string, ServiceCartGroup>();
   
   serviceItems.forEach(item => {
     const existing = groupMap.get(item.unitType);
     if (existing) {
       existing.count += 1;
       existing.totalPrice += item.price;
       existing.items.push(item);
     } else {
       groupMap.set(item.unitType, {
         unitType: item.unitType,
         count: 1,
         totalPrice: item.price,
         items: [item]
       });
     }
   });
   
   const groups = Array.from(groupMap.values());
   
   console.log('🛒 Cart groups:', groups.map(g => `${g.unitType}: ${g.count} items, $${g.totalPrice}`));
   
   return {
     groups,
     totalCount: serviceItems.length,
     totalPrice: calculatedTotal,
     currency: currencyCode
   };
 }, [calculatedTotal, servicesConfirmedInCart, getConfirmedPassengerSelections, selectedServices, confirmedPassengerServices]);
 
 // Send cart data to parent when it changes
 useEffect(() => {
   if (onServiceCartUpdate) {
     onServiceCartUpdate(serviceCartData);
   }
 }, [serviceCartData, onServiceCartUpdate]);
 
 // Create tab sequence from unitTypes
 const tabSequence = useMemo(() => {
   console.log('📑 === CREATING TAB SEQUENCE ===');
   console.log('📑 Unit types received:', unitTypes);
   
   const sequence = [
     "seats",
     ...unitTypes
       .filter(unitType => unitType && unitType.trim() !== '')
       .map(unitType => unitType.toLowerCase().replace(/\s+/g, '-')),
     "extras"
   ];
   
   console.log('📑 Final tab sequence:', sequence);
   return sequence;
 }, [unitTypes]);
 
 // Get next tab in sequence
 const getNextTab = () => {
   const currentIndex = tabSequence.indexOf(activeTab);
   if (currentIndex < tabSequence.length - 1) {
     return tabSequence[currentIndex + 1];
   }
   return null; // No next tab
 };


  useEffect(() => {
    const flightData = [];
    for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
      for (let flightIndex = 0; flightIndex < flightLegs[boundIndex].length; flightIndex++) {
        const flight = flightLegs[boundIndex][flightIndex];
        if (flight?.flightId) {
          flightData.push({boundIndex, flightIndex, flightId: flight.flightId});
        }
      }
    }
    setFlightLegData(flightData);
    if (flightData.length > 0) {
      setIsLastSegment(currentFlightIndex >= flightData.length - 1);
    }
  }, [flightLegs, currentFlightIndex]);

  useEffect(() => {
    if (flightLegData.length === 0) return;
    const globalFlightIndex = flightLegData.findIndex(flight => 
      flight.boundIndex === activeBoundIndex && flight.flightIndex === activeSegmentIndex
    );
    if (globalFlightIndex !== -1 && globalFlightIndex !== currentFlightIndex) {
      setCurrentFlightIndex(globalFlightIndex);
    }
  }, [activeSegmentIndex, activeBoundIndex, flightLegData, currentFlightIndex]);

  useEffect(() => {
    const { setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore.getState();
    if (editMode === 'edit' && editContext && flightLegData.length > 0) {
      console.log('🎯 === EDIT MODE FLIGHT NAVIGATION ===');
      console.log('📝 Edit context flightId:', editContext.flightId);
      console.log('📊 Available flight legs:', flightLegData);
      
      // Find the flight index that matches the edit context flightId
      const targetFlightIndex = flightLegData.findIndex(flight => flight.flightId === editContext.flightId);
      
      if (targetFlightIndex !== -1) {
        const targetFlight = flightLegData[targetFlightIndex];
        
        // Only navigate if we're not already on the target flight
        const currentGlobalIndex = flightLegData.findIndex(flight => 
          flight.boundIndex === activeBoundIndex && flight.flightIndex === activeSegmentIndex
        );
        
        if (currentGlobalIndex !== targetFlightIndex) {
          console.log('🎯 Found target flight for editing:', {
            flightId: editContext.flightId,
            targetFlightIndex,
            boundIndex: targetFlight.boundIndex,
            flightIndex: targetFlight.flightIndex,
            currentIndex: currentGlobalIndex
          });
          
          // Navigate to the target flight
          
          setActiveBoundIndex(targetFlight.boundIndex);
          setActiveSegmentIndex(targetFlight.flightIndex);
          setCurrentFlightIndex(targetFlightIndex);
          
          // Update last segment status
          setIsLastSegment(targetFlightIndex >= flightLegData.length - 1);
          
          console.log('✅ Navigation complete for edit mode');
        }
        
        // Load seat map for the target flight if we're on seats tab (only once)
        if (activeTab === "seats") {
          console.log('💺 Loading seat map for edit flight:', editContext.flightId);
          const loadSeatMapForEdit = async () => {
            try {
              const { useGlobalStore } = await import('@/common/store/globalStore');
              const { checkoutData } = useGlobalStore.getState();
              const { setCachedSeatMap } = useSeatMapStore.getState();
              
              const seatMapResponse = await SeatMapService.fetchSeatMap(checkoutData.checkoutId, editContext.flightId);
              if (seatMapResponse) {
                setCachedSeatMap(editContext.flightId, seatMapResponse);
                console.log('✅ Seat map loaded for edit flight');
              }
            } catch (error) {
              console.error('❌ Error loading seat map for edit:', error);
            }
          };
          loadSeatMapForEdit();
        }
      } else {
        console.error('❌ Target flight not found for editing:', editContext.flightId);
      }
    }
  }, [editMode, editContext?.flightId, flightLegData.length]); // Remove activeTab and activeBoundIndex/activeSegmentIndex to prevent loops

  const handleContinue = async () => {
    const isOnLastFlight = currentFlightIndex >= flightLegData.length - 1;
    
    setIsLoading(true);
    setIsSubmitting(true);
    setUiLocked(true);
    
    // Continue button clicked
    
    console.log('🎯 === CONTINUE BUTTON CLICKED ===');
    console.log('⏰ Button click triggered at:', new Date().toISOString());
    
    try {
      // 🔍 DEBUG: Check cart state at the beginning of Continue flow
      try {
        const { debugCartState } = await import('../../utils/cart-debug');
        debugCartState('CONTINUE BUTTON START - INITIAL STATE');
      } catch (error) {
        console.warn('Debug utility not available:', error);
      }
      
      // Check for service edit context first
      const serviceEditContext = (globalThis as any).serviceEditContext;
      console.log('🔍 Service edit context in continue:', serviceEditContext);
      
      if (serviceEditContext && serviceEditContext.mode === 'edit') {
        console.log('🛠️ Service edit mode detected in continue - processing service changes');
        console.log('📋 Service edit context details:', serviceEditContext);
        
        try {
          // Process service changes using EditModeProcessor
          await handleEditServices(serviceEditContext);
          
          // Clear the service edit context after successful processing
          (globalThis as any).serviceEditContext = null;
          console.log('🧹 Cleared service edit context from continue');
          
          // Navigate back to cart
          const { useGlobalStore } = await import('@/common/store/globalStore');
          const { setBookingStep, setSection } = useGlobalStore.getState();
          
          setBookingStep('booking');
          setSection('booking-main');
          
          console.log('🛒 Navigated back to cart from service edit continue');
          return; // Exit early
        } catch (error) {
          console.error('❌ Error processing service edit changes:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
          setApiError(`Error updating services: ${errorMessage}`);
          return; // Exit on error
        }
      }

      // 🚀 MULTI-PASSENGER FLOW INTEGRATION
      if (multiPassengerFlow && activeTab !== 'seats' && multiPassengerButtonState) {
        console.log('🎯 === MULTI-PASSENGER FLOW HANDLING ===');
        console.log('📊 Button state:', multiPassengerButtonState);
        console.log('🎬 Flow context:', multiPassengerFlow);
        
        try {
        if (multiPassengerButtonState.buttonAction === 'nextFlight') {
          console.log('✈️ Moving to next flight leg');
          const newContext = navigateToNextFlight(multiPassengerFlow);
          setMultiPassengerFlow(newContext);
          
          // Update current flight index in component state
          setCurrentFlightIndex(newContext.currentFlightLegIndex);
          
          // 🚨 CRITICAL: Update seatmap store to reflect UI changes
          const { setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore.getState();
          const currentFlight = newContext.flightLegs[newContext.currentFlightLegIndex];
          if (currentFlight) {
            console.log(`🗺️ Updating seatmap store: boundIndex=${currentFlight.boundIndex}, flightIndex=${currentFlight.flightIndex}`);
            setActiveBoundIndex(currentFlight.boundIndex || 0);
            setActiveSegmentIndex(currentFlight.flightIndex || newContext.currentFlightLegIndex);
          }
          
          console.log('✈️ Navigation complete - moved to next flight');
          return;
          
        } else if (multiPassengerButtonState.buttonAction === 'continue') {
          console.log('🚀 === CONTINUE BUTTON - FLEXIBLE ORDER LOGIC ===');
          
          const currentPassenger = multiPassengerFlow.currentPassengerIndex + 1;
          const totalPassengers = multiPassengerFlow.passengers.length;
          console.log(`👤 Continue clicked from passenger: ${currentPassenger}/${totalPassengers}`);
          console.log(`🎯 FLEXIBLE MODE: Processing ALL passengers' data for current tab from any position`);
          
          // ✅ ALWAYS PROCESS ALL PASSENGERS: Remove last passenger restriction
          // This allows users to click continue from any passenger position (last to first, or in between)
          console.log('🚀 PROCESSING ALL PASSENGERS: Collecting ALL passengers data for current tab');
          console.log(`📊 Will process data from ${totalPassengers} passengers regardless of current position`);
            
            const { checkoutData } = useGlobalStore.getState();
            if (checkoutData?.checkoutId) {
              // Get services from services store for ALL passengers for current tab
              const { selectedServices } = useServicesStore.getState();
              const travellers = [];
              
              console.log(`🎯 === BUILDING API REQUEST FOR ALL PASSENGERS (FLEXIBLE ORDER) ===`);
              console.log(`📑 Current tab: ${activeTab}`);
              console.log(`👥 Processing ${multiPassengerFlow.passengers.length} passengers from any position`);
              console.log(`🚫 STRICT FILTERING: Only ${activeTab} services for all passengers`);
              console.log(`✅ FLEXIBLE SELECTION: Continue clicked from passenger ${currentPassenger}, processing all ${totalPassengers} passengers`);
              
              // Process ALL passengers
              multiPassengerFlow.passengers.forEach((passenger, passengerIndex) => {
                console.log(`👤 === PROCESSING PASSENGER ${passengerIndex + 1}: ${passenger.id} ===`);
                const passengerServices = [];
                
                // Get all flights for this passenger
                multiPassengerFlow.flightLegs.forEach((flight, flightIndex) => {
                  console.log(`✈️ Processing flight ${flightIndex + 1}: ${flight.id}`);
                  
                  // ✅ USE PROPER FILTERING: Only get services that need API calls (not confirmed)
                  const flightServices = getServicesForAPIStore(passenger.id, flight.id);
                  console.log(`📊 Services for ${passenger.id} on flight ${flight.id}:`, flightServices.length, 'services (excluding confirmed)');
                  
                  flightServices.forEach((service, serviceIndex) => {
                    console.log(`🔍 Checking service ${serviceIndex + 1} for passenger ${passenger.id}:`, {
                      serviceId: service.serviceId,
                      quantity: service.quantity,
                      status: service.status || 'new',
                      flight: flight.id
                    });
                    
                    // ✅ FIXED: Services don't have passengerId field - they're already filtered by passenger in store structure
                    console.log(`✅ Service belongs to passenger ${passenger.id} (store structure guarantees this)`);
                    
                    if (service.quantity > 0) {
                      // Get service details to check if it matches current tab
                      const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
                      let serviceDetails = null;
                      
                      // Search for service details
                      [boundLevelServices, flightLevelServices].forEach(levelServices => {
                        if (levelServices[passenger.id]) {
                          levelServices[passenger.id].connections.forEach(conn => {
                            if (levelServices === flightLevelServices) {
                              Object.values(conn.flightSegments || {}).forEach(segment => {
                                Object.values(segment.services || {}).forEach(unitServices => {
                                  Object.values(unitServices).forEach(categoryServices => {
                                    if (Array.isArray(categoryServices)) {
                                      const found = categoryServices.find(s => s.id === service.serviceId);
                                      if (found) serviceDetails = found;
                                    }
                                  });
                                });
                              });
                            } else {
                              Object.values(conn.services || {}).forEach(unitServices => {
                                Object.values(unitServices).forEach(categoryServices => {
                                  if (Array.isArray(categoryServices)) {
                                    const found = categoryServices.find(s => s.id === service.serviceId);
                                    if (found) serviceDetails = found;
                                  }
                                });
                              });
                            }
                          });
                        }
                      });
                      
                      // Only include if service matches current active tab
                      if (serviceDetails) {
                        const serviceCategory = serviceDetails.serviceCategory || serviceDetails.unitType || '';
                        const unitType = serviceDetails.unitType || '';
                        const tabMatches = (
                          (activeTab === 'meal' || activeTab === 'meals') && serviceCategory.toLowerCase().includes('meal') ||
                          activeTab === 'wifi' && serviceCategory.toLowerCase().includes('wifi') ||
                          (activeTab === 'baggage' || activeTab === 'bag') && unitType.toLowerCase().includes('baggage') ||
                          (activeTab === 'others' || activeTab === 'extras') && !serviceCategory.toLowerCase().includes('meal') && !serviceCategory.toLowerCase().includes('wifi') && !unitType.toLowerCase().includes('baggage')
                        );
                        
                        console.log(`🎯 Service ${service.serviceId} for ${passenger.id} - Category: "${serviceCategory}", Tab: "${activeTab}", Matches: ${tabMatches ? '✅' : '❌'}`);
                        
                        if (tabMatches) {
                          passengerServices.push({
                            id: service.serviceId,
                            quantity: service.quantity
                          });
                          console.log(`✅ INCLUDED service ${service.serviceId} for passenger ${passenger.id} (${activeTab} tab) - Quantity: ${service.quantity}`);
                        } else {
                          console.log(`⏭️ SKIPPED service ${service.serviceId} - doesn't match ${activeTab} tab`);
                        }
                      } else {
                        console.warn(`⚠️ No service details found for ${service.serviceId}`);
                      }
                    } else {
                      console.log(`⏭️ SKIPPED service ${service.serviceId} - quantity is 0`);
                    }
                  });
                });
                
                if (passengerServices.length > 0) {
                  travellers.push({
                    id: passenger.id,
                    services: passengerServices
                  });
                  console.log(`✅ Added passenger ${passenger.id} to API request with ${passengerServices.length} services`);
                } else {
                  console.log(`⚠️ No valid services for passenger ${passenger.id} - not including in API request`);
                }
              });
              
              // 🎯 FINAL VALIDATION: Show exactly what will be sent in API request
              console.log(`📤 === FINAL API REQUEST VALIDATION (ALL PASSENGERS) ===`);
              console.log(`👥 Passengers to send: ${travellers.length}/${multiPassengerFlow.passengers.length}`);
              travellers.forEach((traveller, index) => {
                console.log(`   ${index + 1}. Passenger: ${traveller.id}, Services: ${traveller.services.length}`);
                traveller.services.forEach((service, serviceIndex) => {
                  console.log(`      ${serviceIndex + 1}. Service ID: ${service.id}, Quantity: ${service.quantity}`);
                });
              });
              console.log(`🎯 === END VALIDATION ===`);
              
              // Send API request with ALL passengers' data for current tab
              if (travellers.length > 0) {
                console.log(`🚀 Sending API request for ALL passengers (${activeTab} tab):`, travellers);
                console.log(`🔒 STRICT VALIDATION: API request contains services from ${travellers.length} passengers for ${activeTab} tab ONLY`);
                console.log(`🎯 FLEXIBLE ORDER SUCCESS: Continue clicked from passenger ${currentPassenger}/${totalPassengers}, processing ALL passengers`);
                
                const request = {
                  checkoutId: checkoutData.checkoutId,
                  traveller: travellers
                };
                
                // 🔍 DEBUG: Log the exact API request being sent
                console.log(`📤 === EXACT API REQUEST PAYLOAD (ALL PASSENGERS) ===`);
                console.log(JSON.stringify(request, null, 2));
                console.log(`👥 Passengers in request: ${request.traveller.length}`);
                const totalServices = request.traveller.reduce((total, t) => total + t.services.length, 0);
                console.log(`📊 Total services in request: ${totalServices}`);
                
                try {
                  // ✅ CRITICAL: Process DELETE-FIRST workflow before ADD API
                  console.log('🗑️ === DELETE-FIRST WORKFLOW: Checking for services to delete ===');
                  
                  try {
                    const { processDeleteFirstWorkflowStore } = await import('../../store/servicesStore');
                    await processDeleteFirstWorkflowStore(checkoutData.checkoutId);
                    console.log('✅ DELETE-FIRST workflow completed successfully');
                  } catch (deleteError) {
                    console.error('❌ DELETE-FIRST workflow failed:', deleteError);
                    // Continue with ADD API even if DELETE fails (for resilience)
                    console.warn('⚠️ Continuing with ADD API despite DELETE failure');
                  }
                  
                  // Make API call
                  const response = await AddSeatsAndServices.addSeatsandServices(request);
                  console.log('✅ API Success - ALL passengers data sent');
                  console.log(`👥 Confirmed: All ${travellers.length} passengers' ${activeTab} services were sent`);
                  
                  // ✅ MARK SERVICES AS CONFIRMED after successful API call
                  console.log('✅ === MARKING SERVICES AS CONFIRMED (ALL PASSENGERS) ===');
                  const { markServicesAsConfirmed } = useServicesStore.getState();
                  multiPassengerFlow.passengers.forEach(passenger => {
                    multiPassengerFlow.flightLegs.forEach(flight => {
                      const serviceIds = travellers
                        .find(t => t.id === passenger.id)?.services
                        ?.map(s => s.id) || [];
                      if (serviceIds.length > 0) {
                        markServicesAsConfirmed(passenger.id, flight.id, serviceIds);
                        console.log(`✅ Marked ${serviceIds.length} services as confirmed for passenger ${passenger.id}, flight ${flight.id}`);
                      }
                    });
                  });
                  
                  // 🛒 CRITICAL FIX: Confirm services in cart after successful API call
                  console.log('🛒 === CONFIRMING SERVICES IN CART (ALL PASSENGERS) ===');
                  setServicesConfirmedInCart(true);
                  
                  // Store API response for cart display
                  const { storeAPIResponse } = useServicesStore.getState();
                  storeAPIResponse(activeTab, response);
                  
                  // 🎯 CRITICAL: Confirm passenger services for ALL passengers so they appear in cart
                  const { confirmPassengerServices } = useSeatServiceStore.getState();
                  multiPassengerFlow.passengers.forEach(passenger => {
                    confirmPassengerServices(passenger.id, activeTab);
                    console.log(`✅ Services confirmed in cart for passenger ${passenger.id} on tab ${activeTab}`);
                  });
                  
                  console.log(`✅ Services confirmed in cart for all ${travellers.length} passengers`);
                  
                  // Move to next tab (keep current passenger position)
                  const nextTab = getNextTab();
                  if (nextTab) {
                    console.log(`🔄 Moving to next tab: ${nextTab}`);
                    console.log(`👤 Keeping current passenger position`);
                    console.log(`✈️ Resetting to first flight leg`);
                    setActiveTab(nextTab);
                    setCurrentFlightIndex(0); // Reset to first flight leg
                    
                    // Update multi-passenger flow for new tab (reset flight leg)
                    const newFlow = {
                      ...multiPassengerFlow,
                      currentFlightLegIndex: 0, // Reset to first flight leg
                      activeTab: nextTab
                    };
                    setMultiPassengerFlow(newFlow);
                  }
                } catch (error) {
                  console.error('❌ API Error:', error);
                }
              } else {
                // No services selected for any passengers, move to next tab (flexible order)
                console.log(`⚠️ No services selected for any passengers on ${activeTab} tab, moving to next tab`);
                console.log(`🎯 FLEXIBLE SKIP: Continue clicked from passenger ${currentPassenger}, no services to process`);
                const nextTab = getNextTab();
                if (nextTab) {
                  console.log(`🔄 Moving to next tab: ${nextTab}`);
                  console.log(`👤 PRESERVING current passenger position: ${currentPassenger}/${totalPassengers}`);
                  console.log(`✈️ Resetting to first flight leg`);
                  setActiveTab(nextTab);
                  setCurrentFlightIndex(0); // Reset to first flight leg
                  
                  // Reset seatmap UI to first flight leg
                  const { setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore.getState();
                  const firstFlight = multiPassengerFlow.flightLegs[0];
                  if (firstFlight) {
                    setActiveBoundIndex(firstFlight.boundIndex || 0);
                    setActiveSegmentIndex(firstFlight.flightIndex || 0);
                  }
                  
                  // Update multi-passenger flow for new tab (reset flight leg)
                  const newFlow = {
                    ...multiPassengerFlow,
                    currentFlightLegIndex: 0, // Reset to first flight leg
                    activeTab: nextTab
                  };
                  setMultiPassengerFlow(newFlow);
                } else {
                  console.log('✅ No more tabs available, completing services flow');
                  // Handle completion of all service tabs
                  const { useGlobalStore } = await import('@/common/store/globalStore');
                  const { setBookingStep } = useGlobalStore.getState();
                  setBookingStep('booking'); // Navigate to next step
                }
              }
            }
            
          // ✅ REMOVED: "NOT LAST PASSENGER" logic - now always processes ALL passengers from any position
          
          return;
        }
        } catch (error) {
          console.error('❌ Error in multi-passenger flow:', error);
          setApiError('Services already added to cart');
          return;
        }
      }
    
      console.log('📊 Current state:', {
        isOnLastFlight,
        editMode,
        activeTab,
        hasEditContext: !!editContext,
        editContext,
        currentFlightIndex,
        totalFlights: flightLegData.length,
        editingFlightId: editContext?.flightId
      });
      
      // Debug: Check each condition individually
      console.log('🔍 Condition checks:');
      console.log('   isOnLastFlight:', isOnLastFlight);
      console.log('   editMode === "edit":', editMode === 'edit');
      console.log('   activeTab === "seats":', activeTab === 'seats');
      console.log('   !!editContext:', !!editContext);
      
      // Add seat confirmation logic for seats tab
      if (activeTab === 'seats' && editMode !== 'edit') {
        try {
          const { selectedPassenger } = useSeatServiceStore.getState();
          const { confirmedSeats } = useSeatMapStore.getState();
          const currentFlightId = flightLegData[currentFlightIndex]?.flightId;
          
          if (selectedPassenger && currentFlightId) {
            const hasConfirmedSeat = checkPassengerHasConfirmedSeat(confirmedSeats, selectedPassenger, currentFlightId);
            
            if (hasConfirmedSeat) {
              console.log('🔄 Calling handleUpdateExistingSeat');
              await handleUpdateExistingSeat();
              return;
            } else if (!hasConfirmedSeat && confirmedSeats && Object.keys(confirmedSeats).length > 0) {
              // Only call handleAddSeat if passenger doesn't have seat AND other passengers do have seats
              // This matches the button text logic for "Add Seat"
              console.log('🆕 Calling handleAddSeat - passenger needs seat, others already have seats');
              await handleAddSeat();
              return;
            }
            // If no one has confirmed seats yet, fall through to normal navigation logic
          }
        } catch (error) {
          console.error('❌ Error in seat confirmation logic:', error);
        }
      }
      console.log('   currentFlightIndex:', currentFlightIndex);
      
      // Additional debugging for edit mode detection
      if (editMode === 'edit') {
        console.log('✅ Edit mode confirmed - will call handleEditSeat()');
        if (editContext) {
          console.log('✅ Edit context exists:', editContext);
        } else {
          console.log('❌ Edit context is missing!');
        }
      } else {
        console.log('❌ Not in edit mode. Current editMode:', editMode);
        console.log('🔄 Will proceed to handleNextClick()');
      }
      
      // PRIORITY: Handle edit mode first, regardless of flight position
      if (editMode === 'edit' && editContext) {
        // If edit is completed, allow user to continue (go back to cart or next steps)
        if (isEditCompleted) {
          console.log('✅ Edit completed - user clicking Continue, going back to cart');
          
          // Clear the edit context and completion status
          globalThis.seatEditContext = null;
          setIsEditCompleted(false);
          
          // Navigate back to cart or next step
          const { useGlobalStore } = await import('@/common/store/globalStore');
          const { setBookingStep } = useGlobalStore.getState();
          setBookingStep('cart'); // Go back to cart to see updated seat
          return;
        }
        
        // If edit is not completed, perform the seat update
        console.log('✅ Edit mode detected - calling handleEditSeat()');
        console.log('🚀 About to call PATCH API for flight:', editContext.flightId);
        console.log('📍 Current flight index:', currentFlightIndex + 1, 'of', flightLegData.length);
        
        try {
          await handleEditSeat();
        } catch (error) {
          console.error('❌ Error in handleEditSeat:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
          setApiError(`Error updating seat: ${errorMessage}`);
        }
        return; // CRITICAL: Exit early to prevent calling handleNextClick()
      }
      
      // NEW: Check if passenger already has confirmed seat on current segment
      if (activeTab === 'seats' && flightLegData.length > 0) {
        const { useSeatServiceStore } = await import('../../store/seat-service-store');
        const { selectedPassenger } = useSeatServiceStore.getState();
        const { confirmedSeats } = useSeatMapStore.getState();
        const currentFlightId = flightLegData[currentFlightIndex]?.flightId;
        
        if (selectedPassenger && currentFlightId && checkPassengerHasConfirmedSeat(confirmedSeats, selectedPassenger, currentFlightId)) {
          console.log('🎪 === CONFIRMED SEAT DETECTED - CALLING UPDATE API ===');
          console.log('🔄 Passenger has confirmed seat, will update instead of create');
          
          try {
            await handleUpdateExistingSeat();
          } catch (error) {
            console.error('❌ Error in handleUpdateExistingSeat:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            setApiError(`Error updating existing seat: ${errorMessage}`);
          }
          return; // Exit early to prevent normal flow
        }
      }
      
      if (isOnLastFlight) {
        console.log('🏁 === ON LAST FLIGHT - CHECKING TAB TYPE ===');
        console.log('🔄 Create mode - using normal flow for last flight');
        console.log('📑 Active tab:', activeTab);
        console.log('🎯 About to call handleNextClick() with skipAddSeatAPI=false');
        // Original create mode logic - allow add seat API
        await handleNextClick(false); // Pass false for normal flow
      } else {
        console.log('➡️ === NOT LAST FLIGHT - MOVING TO NEXT ===');
        console.log('➡️ Moving to next flight');
        console.log('🎯 About to call handleNextClick() with skipAddSeatAPI=false');
        // Navigate to next flight - allow add seat API
        await handleNextClick(false); // Pass false for normal flow
      }
      
    } finally {
      // Ensure loading state is always reset
      setIsLoading(false);
      setIsSubmitting(false);
      setUiLocked(false);
    }
  };

  const handleEditServices = async (serviceEditContext: any) => {
    console.log('🎯 === HANDLE EDIT SERVICES FUNCTION ===');
    console.log('📝 Service edit context:', serviceEditContext);
    
    if (!serviceEditContext?.passengerId) {
      console.error('❌ Missing passengerId in service edit context');
      throw new Error('Missing passenger information for service edit');
    }
    
    // Import EditModeProcessor
    const { EditModeProcessor } = await import('../../utils/edit-mode-processor');
    
    // Get checkout ID from global store
    const { checkoutData } = useGlobalStore.getState();
    if (!checkoutData?.checkoutId) {
      console.error('❌ Missing checkoutId for service edit');
      throw new Error('Missing checkout ID for service edit');
    }
    
    // Determine flight ID based on service edit context
    let flightId = 'bound'; // Default for bound-level services
    
    // If service edit context has flight information, use it
    if (serviceEditContext.legIndex !== undefined) {
      // Services are typically organized by leg index
      // Use string representation of leg index for consistency with API
      flightId = `leg-${serviceEditContext.legIndex}`;
      console.log('🛩️ Using flight-specific ID:', flightId, 'for leg index:', serviceEditContext.legIndex);
    } else if (serviceEditContext.flightId) {
      // If explicit flight ID is provided
      flightId = serviceEditContext.flightId;
      console.log('🛩️ Using explicit flight ID:', flightId);
    }
    
    console.log('📊 Service edit processing data:');
    console.log('   - Passenger ID:', serviceEditContext.passengerId);
    console.log('   - Flight ID:', flightId);
    console.log('   - Source Tab:', serviceEditContext.serviceTab);
    console.log('   - Checkout ID:', checkoutData.checkoutId);
    console.log('   - Leg Index:', serviceEditContext.legIndex);
    
    console.log('🚀 === CALLING EDIT MODE PROCESSOR ===');
    const result = await EditModeProcessor.processContinueButton(
      serviceEditContext.passengerId,
      flightId,
      checkoutData.checkoutId
    );
    
    if (!result.success) {
      console.error('❌ EditModeProcessor failed:', result.message);
      throw new Error(result.message || 'Service edit processing failed');
    }
    
    console.log('✅ === SERVICE EDIT PROCESSING COMPLETE ===');
    console.log('📊 Result:', result.message);
    console.log('🎉 Service changes processed successfully!');
  };

  const handleEditSeat = async () => {
    console.log('🎯 === HANDLE EDIT SEAT FUNCTION ===');
    console.log('📝 Edit context:', editContext);
    
    if (!editContext?.seatId || !editContext?.flightId) {
      console.error('❌ Missing seatId or flightId in edit context');
      console.log('   seatId:', editContext?.seatId);
      console.log('   flightId:', editContext?.flightId);
      return;
    }

    const { seatId, flightId, allFlightPassengers } = editContext;
    console.log('🔍 Using seatId:', seatId, 'and flightId:', flightId);

    setIsLoading(true);
    console.log('⏳ Loading started...');
  };

  const returnToCart = () => {
    const { setBookingStep, toggleSection } = useGlobalStore.getState();
    setBookingStep('guest-details'); // or whatever step shows the cart
    toggleSection('cart'); // Open the cart section
  };

  const handleAddSeat = async () => {
    console.log('🆕 === HANDLE ADD SEAT ===');
    try {
      const { selectedSeats, updateSelectedSeats } = useSeatMapStore.getState();
      const { selectedPassenger } = useSeatServiceStore.getState();
      const { useGlobalStore } = await import('@/common/store/globalStore');
      const { checkoutData } = useGlobalStore.getState();
      
      if (!flightLegData[currentFlightIndex]) {
        console.error('❌ Missing flight data for add seat');
        return;
      }
      
      if (!selectedPassenger) {
        console.error('❌ No selected passenger for add seat');
        return;
      }
      
      const currentFlightId = flightLegData[currentFlightIndex].flightId;
      console.log('✈️ Current flight ID for add seat:', currentFlightId);
      console.log('👤 Selected passenger for add seat:', selectedPassenger);
      console.log('📊 Using selectedSeats data:', updateSelectedSeats || selectedSeats);
      
      // Use updateSelectedSeats if available, otherwise fall back to selectedSeats
      const seatsData = selectedSeats;
      
      // Build traveller array ONLY for selected passenger and current flight
      const traveller = [];
      const passengerSeats = seatsData?.[selectedPassenger];
      if (passengerSeats) {
        const seatData = passengerSeats[currentFlightId];
        if (seatData) {
          traveller.push({
            id: selectedPassenger,
            seat: [
              {
                flightId: currentFlightId,
                seat: seatData.seatNumber
              }
            ]
          });
          
          console.log(`✅ Added seat for passenger ${selectedPassenger}: ${seatData.seatNumber} on flight ${currentFlightId}`);
        } else {
          console.warn(`⚠️ No seat data found for passenger ${selectedPassenger} on flight ${currentFlightId}`);
        }
      } else {
        console.warn(`⚠️ No seat data found for selected passenger ${selectedPassenger}`);
      }
      
      if (traveller.length === 0) {
        console.error('🚨 No selected seats found for current flight to add');
        console.warn('⚠️ Skipping seat addition - no seats selected');
        return;
      }
      
      setIsLoading(true);
      
      const requestPayload = {
          checkoutId: checkoutData.checkoutId,
          traveller: traveller
      };
      
      console.log('📤 Add Seat API Request:', requestPayload);
      const { AddSeat } = await import('@/shared/services/addSeat');
      const response = await AddSeat.addSeat(requestPayload);

      console.log('✅ Seat addition successful:', response);
      
      // Update confirmed seats with new data for selected passenger
      const { setConfirmedSeats, confirmedSeats } = useSeatMapStore.getState();
      const updatedConfirmedSeats = { ...confirmedSeats };
      
      if (traveller.length > 0) {
        const passengerSeat = traveller[0]; // Only one passenger with their seat
        const seatInfo = passengerSeat.seat[0]; // Get the seat info
        const travelerId = passengerSeat.id;
        const seatNumber = seatInfo.seat;
        const originalSeatData = seatsData[travelerId]?.[currentFlightId];
        
        if (!updatedConfirmedSeats[travelerId]) {
          updatedConfirmedSeats[travelerId] = {};
        }
        
        updatedConfirmedSeats[travelerId][currentFlightId] = {
          id: `${travelerId}-${currentFlightId}`,
          seatNumber: seatNumber,
          price: originalSeatData?.price || 0,
          flightId: currentFlightId,
          departureLocationCode: originalSeatData?.departureLocationCode,
          arrivalLocationCode: originalSeatData?.arrivalLocationCode,
          seatVariant: originalSeatData?.seatVariant,
          seatCharacteristics: originalSeatData?.seatCharacteristics
        };
        
        console.log(`✅ Added confirmed seat for passenger ${travelerId}: ${seatNumber}`);
      }
      
      const { setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore.getState();
      setConfirmedSeats(updatedConfirmedSeats);
      setActiveSegmentIndex(0);
      
      // 🔧 Preserve edit context flight leg if in edit mode, otherwise reset to 0
      const serviceEditContext = (globalThis as any).serviceEditContext;
      const targetBoundIndex = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
      const targetFlightIndex = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
      const targetSegmentIndex = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
      const targetBound = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex + 1 : 1;
      
      // Set ALL flight leg variables
      setActiveBoundIndex(targetBoundIndex);
      setActiveBound(targetBound);
      setSelectedFlightLeg(targetFlightIndex);
      setActiveSegmentIndex(targetSegmentIndex);
      
      console.log(`🛠️ ViewTotal (Add): Flight legs set to - bound: ${targetBound}, index: ${targetBoundIndex}, segment: ${targetSegmentIndex}, leg: ${targetFlightIndex} (edit mode: ${serviceEditContext?.legIndex !== undefined})`);
      
      // Move to next tab after adding seat
      const nextTab = getNextTab();
      if (nextTab) {
        setCurrentFlightIndex(targetFlightIndex);
        if (flightLegData.length > 0) {
          const firstFlight = flightLegData[0];
          const { setActiveSegmentIndex } = useSeatMapStore.getState();
          setActiveSegmentIndex(firstFlight.flightIndex);
        }
        setActiveTab(nextTab);
      }

    } catch (error) {
      console.error('❌ Error adding seats:', error);
      const apiErr = error instanceof Error ? (error as Error & { headers?: Record<string, string> }) : null;
      const errorMessage = apiErr?.message ?? 'Unknown error occurred';
      setApiError(`Failed to add seats: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateExistingSeat = async () => {
    console.log('🔄 === HANDLE UPDATE EXISTING SEAT ===');
    
    try {
      const { confirmedSeats, updateSelectedSeats } = useSeatMapStore.getState();
      const { useGlobalStore } = await import('@/common/store/globalStore');
      const { checkoutData } = useGlobalStore.getState();
      
      if (!flightLegData[currentFlightIndex]) {
        console.error('❌ Missing flight data for update');
        return;
      }
      
      const currentFlightId = flightLegData[currentFlightIndex].flightId;
      console.log('✈️ Current flight ID:', currentFlightId);
      console.log('📊 Using selectedSeats data directly:', updateSelectedSeats);
      
      // Directly use selectedSeats data for update request
      const seatsToUpdate = [];
      
      // Build seats array from selectedSeats for current flight
      Object.entries(updateSelectedSeats || {}).forEach(([passengerId, passengerSeats]) => {
        const seatData = passengerSeats[currentFlightId];
        if (seatData) {
          const confirmedSeat = confirmedSeats?.[passengerId]?.[currentFlightId];
          
          seatsToUpdate.push({
            id: confirmedSeat?.id || `${passengerId}-${currentFlightId}`,
            flightId: currentFlightId,
            seatSelections: {
              seatNumber: seatData.seatNumber,
              travelerId: passengerId
            }
          });
          
          console.log(`✅ Added seat for passenger ${passengerId}: ${seatData.seatNumber}`);
        }
      });
      
      if (seatsToUpdate.length === 0) {
        console.error('🚨 No selected seats found for current flight');
        await handleNextClick(false);
        return;
      }
      
      setIsLoading(true);
      
      console.log('📤 API Request:', {
        checkoutId: checkoutData.checkoutId,
        seats: seatsToUpdate
      });

      // Call UpdateSeatService with selected seats
      const response = await UpdateSeatService.updateSeatDetails({
        checkoutId: checkoutData.checkoutId,
        seats: seatsToUpdate
      });

      console.log('✅ Seat update successful:', response);
      
      // Disable the update seat button after successful API response
      setIsUpdateSeatButtonDisabled(true);
      console.log('🔒 Update seat button disabled after successful API response');
      
      // Update confirmed seats with new data
      const { setConfirmedSeats } = useSeatMapStore.getState();
      const updatedConfirmedSeats = { ...confirmedSeats };
      
      seatsToUpdate.forEach((seatUpdate) => {
        const { seatSelections, id } = seatUpdate;
        const { travelerId, seatNumber } = seatSelections;
        const originalSeatData = updateSelectedSeats[travelerId]?.[currentFlightId];
        
        if (!updatedConfirmedSeats[travelerId]) {
          updatedConfirmedSeats[travelerId] = {};
        }
        
        updatedConfirmedSeats[travelerId][currentFlightId] = {
          id: id,
          seatNumber: seatNumber,
          price: originalSeatData?.price || 0,
          flightId: currentFlightId,
          departureLocationCode: originalSeatData?.departureLocationCode,
          arrivalLocationCode: originalSeatData?.arrivalLocationCode,
          seatVariant: originalSeatData?.seatVariant,
          seatCharacteristics: originalSeatData?.seatCharacteristics
        };
        
        console.log(`✅ Updated confirmed seat for passenger ${travelerId}: ${seatNumber}`);
      });
      const { setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore.getState();
      setConfirmedSeats(updatedConfirmedSeats);
      // setActiveSegmentIndex(0);
      
      // 🔧 Preserve edit context flight leg if in edit mode, otherwise reset to 0
      const serviceEditContext = (globalThis as any).serviceEditContext;
      const targetBoundIndex = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
      const targetFlightIndex = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
      const targetSegmentIndex = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
      const targetBound = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex + 1 : 1;
      
      // Set ALL flight leg variables
      // setActiveBoundIndex(targetBoundIndex);
      setActiveBound(targetBound);
      setSelectedFlightLeg(targetFlightIndex);
      // setActiveSegmentIndex(targetSegmentIndex);
      
      console.log(`🛠️ ViewTotal (Update): Flight legs set to - bound: ${targetBound}, index: ${targetBoundIndex}, segment: ${targetSegmentIndex}, leg: ${targetFlightIndex} (edit mode: ${serviceEditContext?.legIndex !== undefined})`);

    } catch (error) {
      console.error('❌ Error updating seats:', error);
      const apiErr = error instanceof Error ? (error as Error & { headers?: Record<string, string> }) : null;
      const errorMessage = apiErr?.message ?? 'Unknown error occurred';
      setApiError(`Failed to update seats: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };



  const handleNextClick = async (skipAddSeatAPI: boolean = false) => {
    console.log('🚀 === HANDLE NEXT CLICK FUNCTION ENTERED ===');
    console.log('⏰ Function entry time:', new Date().toISOString());
    console.log('🎯 Skip Add Seat API:', skipAddSeatAPI);
    
    const isOnLastFlight = currentFlightIndex >= flightLegData.length - 1;
    
    console.log('📊 handleNextClick state check:');
    console.log('   currentFlightIndex:', currentFlightIndex);
    console.log('   flightLegData.length:', flightLegData.length);
    console.log('   isOnLastFlight:', isOnLastFlight);
    console.log('   activeTab:', activeTab);
    
    if (isOnLastFlight) {
      console.log('🏁 === LAST FLIGHT DETECTED - PROCESSING FINAL ACTIONS ===');
      // Check what type of tab we're on to determine API call strategy
      const isServiceTab = activeTab !== 'seats'; // All tabs except 'seats' are service tabs
      
      console.log('📋 === TAB TYPE DETERMINATION ===');
      console.log('📑 activeTab:', activeTab);
      console.log('🎯 isServiceTab:', isServiceTab);
      console.log('💡 Logic: activeTab !== "seats" =', activeTab !== 'seats');
      
      if (isServiceTab) {
        console.log('🎉 === SERVICE TAB DETECTED - PROCEEDING WITH SERVICES API ===');
      } else {
        console.log('💺 === SEATS TAB DETECTED - PROCEEDING WITH SEATS API ===');
      }
      
      try {
        console.log('🔄 === TRYING TO IMPORT GLOBALSTORE ===');
        const { useGlobalStore } = await import('@/common/store/globalStore');
        const { checkoutData } = useGlobalStore.getState();
        
        console.log('✅ === GLOBALSTORE IMPORT SUCCESS ===');
        console.log('💳 Checkout data:', checkoutData);
        console.log('🔑 CheckoutId:', checkoutData?.checkoutId);
        
        if (!checkoutData?.checkoutId) {
          console.error('❌ === CRITICAL ERROR: NO CHECKOUT ID ===');
          console.error('❌ CheckoutData:', checkoutData);
          throw new Error('No checkout ID available');
        }
        
        if (isServiceTab) {
          console.log('📋 === SERVICES TAB FLOW INITIATED ===');
          // Check current service store state before API call
          const { useServicesStore } = await import('../../store/servicesStore');
          const serviceState = useServicesStore.getState();
          console.log(`📋 Pre-API Service Store State:`, serviceState.selectedServices);
          
          // Get current passenger from seat service store
          const { useSeatServiceStore } = await import('../../store/seat-service-store');
          const { selectedPassenger, setSelectedPassenger, activeTab: currentActiveTab } = useSeatServiceStore.getState();
          console.log(`👤 Current selected passenger:`, selectedPassenger);
          console.log(`👥 All passengers:`, passengers); // Use passengers prop instead of store
          console.log(`📑 Current active tab:`, currentActiveTab);
          
          // CRITICAL: Validate active tab before API call
          if (!currentActiveTab || currentActiveTab === 'seats') {
            console.error(`🚨 VALIDATION ERROR: Invalid active tab for service API call`);
            console.error(`📑 Current activeTab: "${currentActiveTab}"`);
            console.error(`❌ Service API calls should not be made for seats tab`);
            console.error(`🛑 === STOPPING API CALL DUE TO VALIDATION ERROR ===`);
            throw new Error(`Invalid active tab: "${currentActiveTab}". Service API calls require a service tab (meals, wifi, others).`);
          }
          
          // Check if passenger has any selected services
          const hasSelectedServices = selectedPassenger && serviceState.selectedServices[selectedPassenger] && 
            Object.keys(serviceState.selectedServices[selectedPassenger]).length > 0;
          console.log(`🔍 Passenger has selected services: ${hasSelectedServices}`);
          
          if (!hasSelectedServices) {
            console.warn(`⚠️ === NO SERVICES SELECTED ===`);
            console.warn(`👤 Passenger: ${selectedPassenger}`);
            console.warn(`📋 Selected services:`, serviceState.selectedServices[selectedPassenger] || 'none');
            console.warn(`🤔 Should we proceed with empty services API call or skip?`);
            // Proceed anyway - API can handle empty services
          }
          
          console.log(`✅ === MAKING FILTERED API CALL ===`);
          console.log(`📑 Filtering for ONLY "${currentActiveTab}" services`);
          console.log(`👤 For passenger: "${selectedPassenger}"`);
          console.log(`🚫 Will EXCLUDE services from other tabs`);
          console.log(`🔗 API Endpoint: ${process.env.API_BASE_URL}${process.env.ADD_SEAT_AND_SERVICES_API_URL}`);
          console.log(`💳 CheckoutId: ${checkoutData.checkoutId}`);
          console.log(`📊 === PRE-API CALL STATE DUMP ===`);
          console.log(`⏰ Call time: ${new Date().toISOString()}`);
          
          // DELTA FLOW IMPLEMENTATION: Check if we need to delete previous services first
          const { getAPIResponse } = await import('../../store/servicesStore');
          const { getPassengerSelection } = useSeatServiceStore.getState();
          
          const previousAPIResponse = getAPIResponse(activeTab);
          const passengerSelection = getPassengerSelection(selectedPassenger);
          
          // Get current UI selections - try services store first, fallback to seat-service-store
          let currentUISelections: any[] = [];
          const servicesStoreState = useServicesStore.getState().selectedServices;
          const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
          
          console.log(`🛠️ === GETTING CURRENT SELECTIONS ===`);
          console.log(`📦 Services store state:`, JSON.stringify(servicesStoreState, null, 2));
          console.log(`📦 Has services for passenger ${selectedPassenger}:`, !!servicesStoreState[selectedPassenger]);
          
          try {
            // Method 1: Try to get from services store (most reliable for API)
            if (servicesStoreState[selectedPassenger]) {
              console.log(`✅ Found services in services store, extracting...`);
              
              Object.entries(servicesStoreState[selectedPassenger]).forEach(([flightId, services]) => {
                console.log(`📦 Flight ${flightId}: ${(services as any).length} services`);
                
                (services as any[]).forEach(serviceSelection => {
                  if (serviceSelection.quantity > 0) {
                    // Find service details
                    let serviceDetails = null;
                    
                    [...boundLevelServices, ...flightLevelServices].forEach(bound => {
                      bound.services.forEach(service => {
                        if (service.id === serviceSelection.serviceId) {
                          serviceDetails = service;
                        }
                      });
                    });
                    
                    if (serviceDetails) {
                      currentUISelections.push({
                        id: serviceSelection.serviceId,
                        name: serviceDetails.name,
                        price: serviceDetails.price,
                        quantity: serviceSelection.quantity
                      });
                    }
                  }
                });
              });
            }
            
            // Method 2: Fallback to seat-service-store if services store is empty
            if (currentUISelections.length === 0) {
              console.log(`⚠️ No selections from services store, trying seat-service-store fallback...`);
              const fallbackSelections = passengerSelection ? (passengerSelection as any)[activeTab] || [] : [];
              currentUISelections = fallbackSelections;
              console.log(`📋 Fallback selections count: ${currentUISelections.length}`);
            }
            
          } catch (error) {
            console.error(`❌ Error extracting selections:`, error);
            // Ultimate fallback
            const fallbackSelections = passengerSelection ? (passengerSelection as any)[activeTab] || [] : [];
            currentUISelections = fallbackSelections;
            console.log(`🚨 Using emergency fallback selections: ${currentUISelections.length}`);
          }
          
          console.log(`🛠️ === FINAL SELECTIONS RESULT ===`);
          console.log(`🎯 Final selections count: ${currentUISelections.length}`);
          console.log(`📊 Final selections:`, currentUISelections.map((s: any) => ({ id: s.id || 'unknown', name: s.name || 'unknown' })));
          
          console.log(`🔄 === DELTA FLOW CHECK ===`);
          console.log(`📋 Previous API response exists: ${previousAPIResponse ? 'YES' : 'NO'}`);
          console.log(`📊 Previous API Response (full):`, JSON.stringify(previousAPIResponse, null, 2));
          console.log(`📊 Active tab for API response check: ${activeTab}`);
          
          // Check if selections have actually changed before using delta flow
          let shouldUseDeltaFlow = false;
          
          // SMART DELETE/ADD LOGIC: Check if current service type was deleted from cart
          const { isServiceTypeDeletedFromCart, clearDeletedFromCartFlag } = useSeatServiceStore.getState();
          const wasDeletedFromCart = isServiceTypeDeletedFromCart(selectedPassenger, activeTab);
          
          console.log(`🛒 CART DELETION CHECK: Service type '${activeTab}' deleted from cart for passenger '${selectedPassenger}': ${wasDeletedFromCart}`);
          
          if (wasDeletedFromCart) {
            console.log(`🎯 SERVICE WAS DELETED FROM CART - Using SMART ADD-ONLY logic`);
            console.log(`➕ Will skip delete phase and only ADD new selections`);
            
            // Clear the deletion flag since we're handling it
            clearDeletedFromCartFlag(selectedPassenger, activeTab);
            
            // Use standard flow (add-only) since we already deleted from cart popup
            shouldUseDeltaFlow = false;
            
          } else if (previousAPIResponse) {
            console.log(`✅ Previous API response found - checking if selections changed`);
            
            // Extract previous service IDs
            const previousServiceIds = ServiceDeltaUtils.extractPreviousServiceIds(previousAPIResponse);
            const currentServiceIds = currentUISelections.map((s: any) => s.id || s.serviceId).filter(Boolean);
            
            console.log(`🔍 Previous service IDs:`, previousServiceIds);
            console.log(`🔍 Current service IDs:`, currentServiceIds);
            
            // Compare to see if selections changed
            const previousSet = new Set(previousServiceIds);
            const currentSet = new Set(currentServiceIds);
            
            const hasChanged = 
              previousServiceIds.length !== currentServiceIds.length ||
              !previousServiceIds.every(id => currentSet.has(id)) ||
              !currentServiceIds.every(id => previousSet.has(id));
            
            console.log(`🔍 Selection comparison:`);
            console.log(`   Previous count: ${previousServiceIds.length}`);
            console.log(`   Current count: ${currentServiceIds.length}`);
            console.log(`   Has changed: ${hasChanged}`);
            
            if (hasChanged) {
              console.log(`✅ Selections CHANGED - will use delta flow`);
              shouldUseDeltaFlow = true;
            } else {
              console.log(`⚠️ Selections UNCHANGED - will skip delta flow and use standard add`);
              shouldUseDeltaFlow = false;
            }
          }
          
          console.log(`🎯 FINAL DECISION: shouldUseDeltaFlow = ${shouldUseDeltaFlow}`);
          console.log(`📋 Reasoning: ${shouldUseDeltaFlow ? 'Previous services detected AND selections changed' : wasDeletedFromCart ? 'Already deleted from cart - add-only' : 'First time selection or no changes'}`);
          console.log(`🚀 === PROCEEDING WITH API FLOW ===`);
          console.log(`⚡ Will execute: ${shouldUseDeltaFlow ? 'DELTA FLOW (delete then add)' : 'STANDARD FLOW (direct add)'}`);
          
          if (shouldUseDeltaFlow) {
            console.log(`🔄 === EXECUTING DELTA FLOW ===`);
            console.log(`⚠️ EDIT SCENARIO DETECTED - will DELETE all previous, then ADD current`);
            
            // Extract previous service IDs - if no specific previous response, delete ALL current selections first
            let previousServiceIds = ServiceDeltaUtils.extractPreviousServiceIds(previousAPIResponse);
            
            // If no previous IDs found but we're in edit mode, use current selection IDs as "previous" to delete
            if (previousServiceIds.length === 0 && currentUISelections.length > 0) {
              // Get all service IDs from current UI to simulate "deleting previous state"
              previousServiceIds = currentUISelections.map((s: any) => s.id || s.serviceId).filter(Boolean);
              console.log(`🔄 No stored previous IDs, using current selections as 'previous' to delete:`, previousServiceIds);
            }
            
            console.log(`🗑️ Services to DELETE:`, previousServiceIds);
            console.log(`➕ Services to ADD after delete:`, currentUISelections.map((s: any) => s.id || s.serviceId));
            
            // CRITICAL CHECK: Ensure we have selections to add
            if (currentUISelections.length === 0) {
              console.error(`🚨 CRITICAL ERROR: No currentUISelections found!`);
              console.error(`🚨 This will cause ADD step to be SKIPPED after DELETE!`);
              console.error(`🔍 Debugging: Looking for services in store...`);
              
              // Emergency: Try to reconstruct selections from services store
              const emergencySelections: any[] = [];
              const servicesStoreState = useServicesStore.getState().selectedServices;
              
              if (servicesStoreState[selectedPassenger]) {
                Object.entries(servicesStoreState[selectedPassenger]).forEach(([flightId, services]) => {
                  (services as any[]).forEach(serviceSelection => {
                    if (serviceSelection.quantity > 0) {
                      emergencySelections.push({
                        id: serviceSelection.serviceId,
                        serviceId: serviceSelection.serviceId,
                        name: `Service ${serviceSelection.serviceId}`,
                        price: 0,
                        quantity: serviceSelection.quantity
                      });
                    }
                  });
                });
              }
              
              if (emergencySelections.length > 0) {
                console.log(`🚨 EMERGENCY FIX: Found ${emergencySelections.length} services in store, using them for ADD`);
                currentUISelections = emergencySelections;
              } else {
                console.error(`🚨 FATAL: No services found anywhere! ADD step will be SKIPPED!`);
              }
            }
            
            // CRITICAL DEBUG: Log the exact parameters being passed to delta flow
            console.log(`🔄 === DELTA FLOW PARAMETERS DEBUG ===`);
            console.log(`📋 Checkout ID: "${checkoutData.checkoutId}"`);
            console.log(`🗑️ Previous service IDs (${previousServiceIds.length}):`, previousServiceIds);
            console.log(`➕ Current UI selections (${currentUISelections.length}):`, currentUISelections);
            console.log(`👤 Selected passenger: "${selectedPassenger}"`);
            console.log(`📑 Current active tab: "${currentActiveTab}"`);
            console.log(`⚙️ Config: { enableLogging: true, maxRetries: 2 }`);
            console.log(`🔄 === END DELTA FLOW PARAMETERS ===`);
            
            console.log(`🚀 === EXECUTING DELTA FLOW API CALLS ===`);
            console.log(`📤 DELETE IDs:`, previousServiceIds);
            console.log(`📤 ADD Services:`, currentUISelections);
            
            // Execute delta flow: DELETE active tab services only → ADD current selections
            const deltaResult = await ServiceDeltaUtils.executeServiceDeltaFlow(
              currentUISelections,
              previousAPIResponse, // Now passing full response for tab-aware filtering
              checkoutData.checkoutId,
              selectedPassenger
            );
            
            console.log(`🔄 === DELTA FLOW RESULT DEBUG ===`);
            console.log(`✅ Delta result success: ${deltaResult.success}`);
            console.log(`📊 Delta result finalState: ${deltaResult.finalState}`);
            console.log(`📊 Delta result error: ${deltaResult.error || 'none'}`);
            console.log(`📊 Delta result finalResponse: ${deltaResult.finalResponse ? 'exists' : 'null'}`);
            console.log(`🔄 === END DELTA FLOW RESULT ===`);
            
            if (deltaResult.success) {
              console.log(`✅ === DELTA FLOW SUCCESS ===`);
              const response = deltaResult.finalResponse;
              
              console.log(`🛒 === ADDING SERVICES TO CART AFTER API SUCCESS ===`);
              console.log(`📦 Services being added to cart:`, currentUISelections);
              console.log(`📋 API response for cart:`, response);
              
              // Store the response in the services store
              const { storeAPIResponse } = await import('../../store/servicesStore');
              storeAPIResponse(activeTab, response);
              
              console.log(`📦 === DELTA FLOW RESPONSE STORED ===`);
              console.log(`📊 Final response:`, JSON.stringify(response, null, 2));
              
              // CRITICAL FIX: Set services confirmed globally and confirm THIS specific tab
              setServicesConfirmedInCart(true);
              
              // DIRECTLY ADD SERVICES TO CONFIRMED STORE FOR CART (DELTA)
              console.log('🛒 === ADDING SERVICES TO CONFIRMED STORE FOR CART (DELTA) ===');
              const servicesStoreState = useServicesStore.getState();
              const passengerServices = servicesStoreState.selectedServices[selectedPassenger] || {};
              
              if (Object.keys(passengerServices).length > 0) {
                const convertedServices = {
                  passengerId: selectedPassenger,
                  meals: [],
                  wifi: [],
                  others: [],
                  bundles: [],
                  baggage: []
                };
                
                Object.entries(passengerServices).forEach(([flightId, services]) => {
                  (services as any[]).forEach(service => {
                    if (service.quantity > 0) {
                      const serviceItem = {
                        id: service.serviceId,
                        name: service.serviceName || service.name || 'Unknown Service',
                        price: service.price || 0,
                        unitType: service.unitType || currentActiveTab,
                        flightId: flightId,
                        legIndex: 0,
                        serviceCategory: service.unitType || currentActiveTab
                      };
                      
                      if (currentActiveTab === 'meals' || currentActiveTab === 'meal') {
                        convertedServices.meals.push(serviceItem);
                      } else if (currentActiveTab === 'wifi') {
                        convertedServices.wifi.push(serviceItem);
                      } else if (currentActiveTab === 'baggage') {
                        convertedServices.baggage.push(serviceItem);
                      } else {
                        convertedServices.others.push(serviceItem);
                      }
                    }
                  });
                });
                
                // Update confirmed services store directly
                const seatServiceStore = useSeatServiceStore.getState();
                const currentConfirmed = seatServiceStore.confirmedPassengerServices || {};
                useSeatServiceStore.setState({ 
                  confirmedPassengerServices: {
                    ...currentConfirmed,
                    [selectedPassenger]: convertedServices
                  }
                });
                console.log(`🛒 Added services to confirmed store for ${selectedPassenger} (DELTA)`);
              }
              
              // SUCCESS FLOW: Move to next passenger or next tab
              await handleSuccessFlow(passengers, selectedPassenger, currentActiveTab);
            } else {
              throw new Error(`Delta flow failed: ${deltaResult.error}`);
            }
            
          } else {
            console.log(`📈 === STANDARD FLOW (FIRST TIME) ===`);
            console.log(`💡 FIRST TIME selection for this tab - using standard add flow`);
            
            console.log(`🚀 === CALLING ADD SERVICES API (FIRST TIME) ===`);
            console.log(`📤 Request - CheckoutId: ${checkoutData.checkoutId}`);
            console.log(`📤 Request - Passenger: ${selectedPassenger}`);
            console.log(`📤 Request - Tab: ${currentActiveTab}`);
            console.log(`📤 Request - Services:`, currentUISelections);
            console.log(`⚠️ CRITICAL: Only sending services for CURRENT PASSENGER (${selectedPassenger}) and CURRENT TAB (${currentActiveTab})`);
            
            const { makeServicesAPICall } = await import('../../store/servicesStore');
            
            // API call starting
            
            // CRITICAL FIX: Only send services for the currently selected passenger and active tab
            console.log(`⚠️ === CRITICAL API CALL PARAMETERS ===`);
            console.log(`📍 CheckoutId: ${checkoutData.checkoutId}`);
            console.log(`👥 Passengers: [${selectedPassenger}]`);
            console.log(`📋 Active Tab (filter): ${currentActiveTab}`);
            console.log(`⚠️ API MUST filter services to ONLY include ${currentActiveTab} tab services`);
            console.log(`⚠️ API MUST NOT include services from other tabs (meals, wifi, others, etc.)`);
            
            const response = await makeServicesAPICall(checkoutData.checkoutId, [selectedPassenger], currentActiveTab);
            
            // API call success
            
            // SUCCESS LOGGING AND RESPONSE STORAGE
            console.log(`✅ === SERVICES API RESPONSE SUCCESS ===`);
            console.log(`⏰ Success time: ${new Date().toISOString()}`);
            console.log(`📈 Raw response structure:`, JSON.stringify(response, null, 2));
            console.log(`📦 Request was for tab: ${activeTab}`);
            console.log(`👤 Request was for passenger: ${selectedPassenger}`);
            console.log(`📋 CheckoutId used: ${checkoutData.checkoutId}`);
            
            console.log(`🛒 === ADDING SERVICES TO CART AFTER API SUCCESS ===`);
            console.log(`📦 Services being added to cart:`, currentUISelections);
            console.log(`📋 API response for cart:`, response);
            
            // 🛒 CRITICAL FIX: Set services as confirmed in cart AND confirm passenger services
            console.log('🛒 Setting services as confirmed in cart');
            setServicesConfirmedInCart(true);
            
            // DIRECTLY ADD SERVICES TO CONFIRMED STORE FOR CART (STANDARD)
            console.log('🛒 === ADDING SERVICES TO CONFIRMED STORE FOR CART (STANDARD) ===');
            const servicesStoreState = useServicesStore.getState();
            const passengerServices = servicesStoreState.selectedServices[selectedPassenger] || {};
            
            if (Object.keys(passengerServices).length > 0 || currentUISelections.length > 0) {
              const convertedServices = {
                passengerId: selectedPassenger,
                meals: [],
                wifi: [],
                others: [],
                bundles: [],
                baggage: []
              };
              
              // Add from services store if available
              if (Object.keys(passengerServices).length > 0) {
                Object.entries(passengerServices).forEach(([flightId, services]) => {
                  (services as any[]).forEach(service => {
                    if (service.quantity > 0) {
                      const serviceItem = {
                        id: service.serviceId,
                        name: service.serviceName || service.name || 'Unknown Service',
                        price: service.price || 0,
                        unitType: service.unitType || currentActiveTab,
                        flightId: flightId,
                        legIndex: 0,
                        serviceCategory: service.unitType || currentActiveTab
                      };
                      
                      if (currentActiveTab === 'meals' || currentActiveTab === 'meal') {
                        convertedServices.meals.push(serviceItem);
                      } else if (currentActiveTab === 'wifi') {
                        convertedServices.wifi.push(serviceItem);
                      } else if (currentActiveTab === 'baggage') {
                        convertedServices.baggage.push(serviceItem);
                      } else {
                        convertedServices.others.push(serviceItem);
                      }
                    }
                  });
                });
              }
              
              // Add from currentUISelections as fallback
              if (Object.keys(passengerServices).length === 0 && currentUISelections.length > 0) {
                currentUISelections.forEach(service => {
                  const serviceItem = {
                    id: service.id || service.serviceId,
                    name: service.name || 'Unknown Service',
                    price: service.price || 0,
                    unitType: service.unitType || currentActiveTab,
                    flightId: 'unknown',
                    legIndex: 0,
                    serviceCategory: service.unitType || currentActiveTab
                  };
                  
                  if (currentActiveTab === 'meals' || currentActiveTab === 'meal') {
                    convertedServices.meals.push(serviceItem);
                  } else if (currentActiveTab === 'wifi') {
                    convertedServices.wifi.push(serviceItem);
                  } else if (currentActiveTab === 'baggage') {
                    convertedServices.baggage.push(serviceItem);
                  } else {
                    convertedServices.others.push(serviceItem);
                  }
                });
              }
              
              // Update confirmed services store directly
              const seatServiceStore = useSeatServiceStore.getState();
              const currentConfirmed = seatServiceStore.confirmedPassengerServices || {};
              useSeatServiceStore.setState({ 
                confirmedPassengerServices: {
                  ...currentConfirmed,
                  [selectedPassenger]: convertedServices
                }
              });
              console.log(`🛒 Added services to confirmed store for ${selectedPassenger} (STANDARD)`);
            }
            
            // Services confirmed in cart flag set
            
            console.log('✅ === SERVICES SUCCESSFULLY ADDED TO CART (STANDARD FLOW) ===');
            
            // Store the response in the services store
            const { storeAPIResponse } = await import('../../store/servicesStore');
            storeAPIResponse(activeTab, response);
            
            console.log(`🎯 === API SUCCESS → CART DATA TRANSFER ===`);
            console.log(`👤 Passenger ID being passed to cart: "${selectedPassenger}"`);
            console.log(`📋 Tab being passed to cart: "${currentActiveTab}"`);
            console.log(`📦 Current UI selections (services to confirm):`, currentUISelections);
            
            // Log what's currently in passengerSelections before confirmation
            const { getPassengerSelection } = useSeatServiceStore.getState();
            const currentPassengerData = getPassengerSelection(selectedPassenger);
            console.log(`📊 Passenger selection data BEFORE confirmation:`, currentPassengerData);
            console.log(`📊 Available service categories:`, currentPassengerData ? Object.keys(currentPassengerData).filter(k => k !== 'passengerId') : []);
            
            // REMOVED: confirmPassengerServices call - services should only go to cart
            
            // ALERT 5: Services confirmed for passenger
            const passengerData = getPassengerSelection(selectedPassenger);
            // confirmPassengerServices called
            
            // Log what's in confirmedPassengerServices after confirmation
            const { getConfirmedPassengerSelections: getConfirmedStandard } = useSeatServiceStore.getState();
            const confirmedData = getConfirmedStandard();
            
            // Cart confirmation result
            
            console.log(`✅ === CART CONFIRMATION RESULT ===`);
            console.log(`🎯 Total confirmed passengers: ${confirmedData.length}`);
            confirmedData.forEach((passenger, index) => {
              console.log(`👤 Confirmed Passenger ${index + 1}: ${passenger.passengerId}`);
              console.log(`  📊 Service counts:`);
              console.log(`    🍽️ Meals: ${(passenger.meals || []).length} items`);
              console.log(`    📶 WiFi: ${(passenger.wifi || []).length} items`);
              console.log(`    🎁 Others: ${(passenger.others || []).length} items`);
              console.log(`    📦 Bundles: ${(passenger.bundles || []).length} items`);
              console.log(`    🧳 Baggage: ${(passenger.baggage || []).length} items`);
              if (passenger.meals && passenger.meals.length > 0) {
                console.log(`  🍽️ Meal details:`, passenger.meals.map(m => ({ name: m.name, price: m.price })));
              }
            });
            console.log(`🎯 === END CART CONFIRMATION ===`);
            
            // 🔍 DEBUG: Check cart state after confirming services
            const { debugCartState: debugCartAfterConfirm } = await import('../../utils/cart-debug');
            debugCartAfterConfirm('AFTER confirmPassengerServices - STANDARD FLOW');
            
            console.log(`✅ === SERVICES SUCCESSFULLY ADDED TO CART ===`);
            console.log(`✅ === TAB ${currentActiveTab.toUpperCase()} CONFIRMED FOR PASSENGER ${selectedPassenger} ===`);
            
            // CRITICAL BAGGAGE DEBUGGING: Log exactly what's being confirmed
            console.log(`🧳 === BAGGAGE CONFIRMATION TRACE ===`);
            console.log(`📋 Current active tab: "${currentActiveTab}"`);
            console.log(`👤 Selected passenger: "${selectedPassenger}"`);
            console.log(`📊 Current UI selections being confirmed:`, currentUISelections.map(s => ({ 
              name: s.name || 'unnamed', 
              id: s.id || s.serviceId || 'no-id',
              unitType: s.unitType || 'no-unittype' 
            })));
            
            // Check if this is baggage tab
            if (currentActiveTab.toLowerCase().includes('baggage') || currentActiveTab.toLowerCase() === 'others') {
              console.log(`🧳 BAGGAGE TAB DETECTED - Checking confirmation flow`);
              console.log(`🧳 Services count being confirmed: ${currentUISelections.length}`);
              
              // CRITICAL: Force baggage confirmation even if tab name mapping is off
              console.log(`🧳 === FORCING BAGGAGE CONFIRMATION ===`);
              const { confirmPassengerServices: forceConfirm, getPassengerSelection } = useSeatServiceStore.getState();
              
              // Try multiple possible tab names to ensure baggage confirmation
              const baggageTabNames = ['baggage', 'baggages', 'others', 'bags', 'luggage'];
              baggageTabNames.forEach(tabName => {
                console.log(`🧳 Attempting confirmation with tab name: "${tabName}"`);
                forceConfirm(selectedPassenger, tabName);
              });
              
              // Verify what got confirmed
              const confirmedData = getPassengerSelection(selectedPassenger);
              console.log(`🧳 === BAGGAGE CONFIRMATION VERIFICATION ===`);
              console.log(`🧳 Confirmed data keys:`, Object.keys(confirmedData || {}));
              baggageTabNames.forEach(key => {
                const services = confirmedData?.[key];
                if (services && Array.isArray(services) && services.length > 0) {
                  console.log(`✅ CONFIRMED: ${services.length} services under "${key}"`);
                } else {
                  console.log(`❌ EMPTY: No services under "${key}"`);
                }
              });
            }
            
            // ENHANCED: Log current cart confirmation status
            const { getConfirmedPassengerSelections: getCurrentConfirmedStandard } = useSeatServiceStore.getState();
            const currentConfirmed = getCurrentConfirmedStandard();
            console.log(`🔍 === CART STATUS AFTER ${currentActiveTab} CONFIRMATION ===`);
            currentConfirmed.forEach(passenger => {
              console.log(`👤 Passenger ${passenger.passengerId}:`);
              console.log(`  🍽️ Meals: ${(passenger.meals || []).length} items`);
              console.log(`  📶 WiFi: ${(passenger.wifi || []).length} items`);
              console.log(`  🎁 Others: ${(passenger.others || []).length} items`);
              console.log(`  📦 Bundles: ${(passenger.bundles || []).length} items`);
              console.log(`  🏠 HomeServices: ${(passenger.homeServices || []).length} items`);
              console.log(`  🧳 Baggage: ${(passenger.baggage || []).length} items`);
            });
            
            // SUCCESS FLOW: Move to next passenger or next tab
            await handleSuccessFlow(passengers, selectedPassenger, currentActiveTab);
          }
          
        } else {
          console.log(`💺 === SEATS TAB - CHECKING ADD SEAT API CALL ===`);
          console.log(`🎯 Skip Add Seat API flag: ${skipAddSeatAPI}`);
          
          if (skipAddSeatAPI) {
            console.log(`⏭️ === SKIPPING ADD SEAT API ===`);
            console.log(`💡 Reason: Seat was updated via UpdateSeat API, no need for AddSeat API`);
            console.log(`✅ === SEATS FLOW COMPLETED (UPDATE PATH) ===`);
          } else {
            console.log(`💺 === SEATS TAB - CALLING ADD SEAT API ===`);
            console.log(`🔗 AddSeat API Endpoint: /api/add-seat`);
            console.log(`🎯 Target API: ${process.env.API_BASE_URL}${process.env.ADD_SEAT_AND_SERVICES_API_URL}`);
            console.log(`📋 CheckoutId: ${checkoutData.checkoutId}`);
            console.log(`⏰ Call time: ${new Date().toISOString()}`);
            
            const { AddSeat } = await import('@/shared/services/addSeat');
            const { selectedSeats: currentSelectedSeats } = useSeatMapStore.getState();
            
            console.log(`🪑 Selected seats before API call:`, currentSelectedSeats);
            
            if (Object.keys(currentSelectedSeats).length > 0) {
              // Get confirmed seats to validate passengers
              const { confirmedSeats: seatchecking } = useSeatMapStore.getState();
              // Transform selected seats to addSeat API format, filtering out individual seats that are already confirmed
              const travellers = Object.entries(currentSelectedSeats)
                .map(([passengerId, passengerSeats]) => {
                  // Filter out seats for flights where passenger already has confirmed seats
                  const availableSeats = Object.entries(passengerSeats as any)
                    .filter(([flightId, seatInfo]) => {
                      const hasConfirmedSeat = seatchecking?.[passengerId]?.[flightId]; 
                      if (hasConfirmedSeat) {
                        return false;
                      }
                      return true;
                    })
                    .map(([flightId, seatInfo]) => ({
                      flightId,
                      seat: (seatInfo as any).seatNumber
                    }));
                  
                  return {
                    id: passengerId,
                    seat: availableSeats
                  };
                })
                .filter(traveller => traveller.seat.length > 0); // Only include passengers who have at least one unconfirmed seat
              
              const requestData = {
                checkoutId: checkoutData.checkoutId,
                traveller: travellers
              };
              const response = await AddSeat.addSeat(requestData);
              
              const { setConfirmedSeats } = useSeatMapStore.getState();
              setConfirmedSeats(currentSelectedSeats, response);
              
              console.warn(`⚠️ No selected seats found to confirm. Selected seats:`, currentSelectedSeats);
            }
          }
        }
        
      } catch (error) {
        console.error(`🚨 Error submitting ${isServiceTab ? 'service' : 'seat'} selections:`, error);
        const apiErr = error instanceof Error ? (error as Error & { headers?: Record<string, string> }) : null;
        if (apiErr?.message && apiErr.message.includes('No services selected')) {
          console.warn(`⚠️ Validation error: User hasn't selected any services yet`);
          console.warn(`💡 This is expected behavior when no services are selected`);
        } else {
          console.error(`🔥 Unexpected API error occurred:`, error);
          const errorMessage = apiErr?.message ?? 'Unknown error occurred';
          setApiError(`Failed to submit ${isServiceTab ? 'services' : 'seats'}: ${errorMessage}`);
        }
        
        // Continue with the flow even if API submission fails
      }
      
      const nextTab = getNextTab();
      if (nextTab) {
        setCurrentFlightIndex(0);
        if (flightLegData.length > 0) {
          const firstFlight = flightLegData[0];
          const { setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore.getState();
          setActiveBoundIndex(firstFlight.boundIndex);
          setActiveSegmentIndex(firstFlight.flightIndex);
        }
        setActiveTab(nextTab);
        if (nextTab === "seats" && flightLegData.length > 0) {
          const firstFlight = flightLegData[0];
          const { useGlobalStore } = await import('@/common/store/globalStore')
          const { checkoutData } = useGlobalStore.getState()
          const { setCachedSeatMap } = useSeatMapStore.getState();
          try {
            const seatMapResponse = await SeatMapService.fetchSeatMap(checkoutData.checkoutId, firstFlight.flightId);
            if (seatMapResponse) {
              setCachedSeatMap(firstFlight.flightId, seatMapResponse);
            }
          } catch (error) {
            console.error('🚨 Error loading seat map:', error);
          }
        }
        setIsLastSegment(false);
      }
      return;
    }
    const nextFlightIndex = currentFlightIndex + 1;
    const nextFlight = flightLegData[nextFlightIndex];
    if (nextFlight) {
      const { setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore.getState();
      setActiveBoundIndex(nextFlight.boundIndex);
      setActiveSegmentIndex(nextFlight.flightIndex);
      setCurrentFlightIndex(nextFlightIndex);
      setIsLastSegment(nextFlightIndex >= flightLegData.length - 1);
    }
  };

  return (
    <div className={styles.viewTotal}>
        {/* Error Toaster - Always rendered for API error notifications */}
        <Toaster
          variant="error"
          content={apiError || ""}
          position="top-right"
          timer={5000}
          showToaster={showToaster}
          onClose={handleToasterClose}
        />
        
        <div className={styles.totalrow}>
          <span>Total Price:&nbsp;</span>
          <span data-testid={"totalamt"}>{formatCurrency(finalTotalWithServices, currencyCode)}</span>
        </div>
        {flightLegData.length > 0 && (
          <div className={styles.applybutton}>
            <Button
                variant="secondary"
                size="medium"
                loading={isLoading}
                testId="Next Flight"
                onClick={() => {
                  console.log('🖱️ === CONTINUE BUTTON CLICK DETECTED ===');
                  console.log('⏰ Click timestamp:', new Date().toISOString());
                  console.log('🔄 Button state - isLoading:', isLoading);
                  console.log('🎯 About to call handleContinue()');
                  handleContinue();
                }}
            >
               {(() => {
                 // Helper function to determine button text with multi-passenger flow support
                 const getButtonText = () => {
                   // Check if we're on the last flight leg for proper button text
                   // BAGGAGE TAB FIX: For baggage tabs, use bounds-based logic instead of individual flight logic
                   let isOnLastFlightLeg;
                   if (activeTab === 'baggage' || activeTab === 'bag' || activeTab === 'others') {
                     // For baggage/extras tabs: currentFlightIndex represents bound index, check against bounds.length
                     isOnLastFlightLeg = currentFlightIndex >= bounds.length - 1;
                     console.log('🎒 Baggage tab button text logic:', {
                       currentFlightIndex,
                       boundsLength: bounds.length,
                       isOnLastFlightLeg,
                       activeTab
                     });
                   } else {
                     // For other tabs: use original individual flight logic
                     isOnLastFlightLeg = currentFlightIndex >= flightLegData.length - 1;
                     console.log('🛩️ Regular tab button text logic:', {
                       currentFlightIndex,
                       flightLegDataLength: flightLegData.length,
                       isOnLastFlightLeg,
                       activeTab
                     });
                   }
                   
                   console.log('🎯 Button text determination:', {
                     currentFlightIndex,
                     flightLegDataLength: flightLegData.length,
                     boundsLength: bounds.length,
                     isOnLastFlightLeg,
                     activeTab,
                     hasMultiPassengerButtonState: !!multiPassengerButtonState
                   });
                   
                   // Priority 1: Multi-passenger flow for services (not seats)
                   if (multiPassengerButtonState && activeTab !== 'seats') {
                     console.log('🎯 Multi-passenger flow - original button text:', multiPassengerButtonState.buttonText);
                     
                     // FIXED: For services tabs, override button text based on actual flight position
                     if (isOnLastFlightLeg) {
                       // On last flight leg for services, check if this should be Continue or move to next tab
                       const nextTab = getNextTab();
                       if (nextTab) {
                         console.log('🎯 Last flight leg with next tab available: Continue (move to next tab)');
                         return 'Continue';
                       } else {
                         console.log('🎯 Last flight leg, no next tab: Continue (complete flow)');
                         return 'Continue';
                       }
                     } else {
                       console.log('🎯 Not last flight leg: Next Flight');
                       return 'Next Flight';
                     }
                   }
                   
                   // Priority 2: Check for confirmed seat update scenario when not loading
                   if (activeTab === 'seats' && flightLegData.length > 0) {
                     try {
                       const { useSeatServiceStore } = require('../../store/seat-service-store');
                       const { selectedPassenger } = useSeatServiceStore.getState();
                       const { confirmedSeats } = useSeatMapStore.getState();
                       const currentFlightId = flightLegData[currentFlightIndex]?.flightId;
                       
                       if (selectedPassenger && currentFlightId && 
                           checkPassengerHasConfirmedSeat(confirmedSeats, selectedPassenger, currentFlightId)) {
                         return `Update Seat (Flight ${currentFlightIndex + 1})`;
                       }
                       if (selectedPassenger && currentFlightId && 
                                !checkPassengerHasConfirmedSeat(confirmedSeats, selectedPassenger, currentFlightId) &&
                                confirmedSeats && Object.keys(confirmedSeats).length > 0) {
                         return `Add Seat (Flight ${currentFlightIndex + 1})`;
                       }
                     } catch (error) {
                       console.warn('Error checking confirmed seat status for button text:', error);
                     }
                   }
                   
                   // Priority 3: Enhanced default flight navigation with better logic
                   console.log('🎯 Using default flight navigation logic');
                   
                   // FIXED: Better logic for combined flight legs and service tabs
                   if (isOnLastFlightLeg) {
                     const nextTab = getNextTab();
                     if (nextTab) {
                       console.log('🎯 Last flight, has next tab: Continue');
                       return 'Continue';
                     } else {
                       console.log('🎯 Last flight, no next tab: Continue');
                       return 'Continue';
                     }
                   } else {
                     console.log('🎯 Not last flight: Next Flight');
                     return 'Next Flight';
                   }
                 };
                 
                 return getButtonText();
               })()}
            </Button>
          </div>
        )}
      </div>
  )
}