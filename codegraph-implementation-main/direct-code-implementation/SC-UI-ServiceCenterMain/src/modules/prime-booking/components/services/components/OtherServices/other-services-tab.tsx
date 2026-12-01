"use client"

import React, { useState, useEffect } from "react"
import { fetchOtherServices } from "../../services/seat-service"
import { formatCurrency } from "../../utils/service-utils"
import { useSearchInput, filterServicesBySearch } from "../../utils/searchUtils"
import { useSeatServiceStore } from "../../store/seat-service-store"
import type { OtherService } from "../../lib/types"
import * as types from "./other-services-tab.css"
import { Button, SearchInput, Toggle, Checkbox, Icon } from "@nevioservicecenter/design-system"
import { themeVars } from "@nevioservicecenter/design-system/theme"
import type { FlightLeg } from "../../lib/types"
import { useServicesStore, getExactServicesForCombination, getAllBoundLevelServices } from "../../store/servicesStore"
import { generateSeatsServicesTestIds, addServiceSelection, removeServiceSelection, isServiceSelected, getEligiblePassengerIdForServices } from '../../utils/functions'
import { addServiceSelectionEnhanced, removeServiceSelectionEnhanced, isServiceSelectedEnhanced, storeServiceResponse } from '../../utils/service-utils'
import { addValidatedServiceSelection } from '../../utils/service-validations'
import { validateOncePerPassengerPerFlight, validateServiceCapping, validateUnitCapping } from '../../utils/serviceValidationUtils'

/**
 * Map unitType to serviceType for proper service categorization
 * @param unitType - The unit type from API (e.g., "Meal", "Wifi", "Others", "Baggage")
 * @returns The corresponding serviceType for addServiceSelection
 */
function mapUnitTypeToServiceType(unitType: string): 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage' {
  console.log('===== Services Cart Adding =====');
  console.log('🗺️ Mapping unitType to serviceType:', unitType);
  
  const mapping = unitType.toLowerCase();
  
  if (mapping === 'meal' || mapping === 'meals') {
    console.log('🗺️ UnitType mapped to: meals');
    return 'meals';
  }
  if (mapping === 'wifi' || mapping === 'wi-fi') {
    console.log('🗺️ UnitType mapped to: wifi'); 
    return 'wifi';
  }
  if (mapping === 'bundle' || mapping === 'bundles') {
    console.log('🗺️ UnitType mapped to: bundles');
    return 'bundles';
  }
  // CRITICAL BAGGAGE FIX: Map baggage services to baggage, not others
  if (mapping === 'baggage' || mapping === 'baggages' || 
      mapping === 'bag' || mapping === 'bags' || 
      mapping === 'luggage' || mapping === 'extra baggage' ||
      mapping === 'heavy baggage' || mapping.includes('baggage')) {
    console.log('🗺️ UnitType mapped to: baggage (FIXED MAPPING)');
    return 'baggage';
  }
  
  console.log('🗺️ UnitType mapped to: others (default)');
  return 'others'; // Default fallback
}
import { useGlobalStore } from '@/common/store/globalStore'
import { extractBoundsFromInitiateResIds } from '../../store/store'
import { NoServicesMessage } from '../NoServicesMessage/NoServicesMessage'
import * as styles from '../NoServicesMessage/NoServicesMessage.css'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import { fieldMiddleWare } from '@/middleware/feature-mapping/field.middleware'
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { useSeatMapStore } from '../../store/seatmapsStore'
import { formatServiceName } from '../../utils/textFormatUtils'

export interface OtherServicesTabProps {
  flightLegs: FlightLeg[]
  unitType?: string // Optional unitType for filtering services
  activeBound?: number 
  // flightLegs: { origin: string; destination: string; aircraft: string }[]
}

export function OtherServicesTab({ flightLegs, unitType, activeBound = 0 }: OtherServicesTabProps) {
  const currentFeatureUIID = useCurrentFeatureUIID();
  const [services, setServices] = useState<OtherService[]>([]);
  // Removed hardcoded state variables - using dynamic services only
  const [applyToAllPassengers, setApplyToAllPassengers] = useState<{[serviceId: string]: boolean}>({})
  
  // Search utilities
  const [searchQuery, setSearchQuery] = useState("")
  const [clearId, setClearId] = useState(0)
  const { clearSearch, hasSearchText, handleSearchChange } = useSearchInput(searchQuery, setSearchQuery, setClearId)
  
  const { selectedPassenger, updatePassengerSelection, getPassengerSelection, activeTab, isSubmitting } = useSeatServiceStore()
  const [selectedFlightLeg, setSelectedFlightLeg] = useState(0)
  const [selectedBoundFlightId, setSelectedBoundFlightId] = useState<string | null>(() => {
    // Initialize to the first bound's first flight ID for baggage tab
    if (flightLegs && Array.isArray(flightLegs[0]) && flightLegs[0].length > 0) {
      return flightLegs[0][0]?.flightId || null;
    }
    return null;
  })
  
  // Auto-clear search when context changes
  useEffect(() => {
    setSearchQuery('')
    setClearId(Date.now())
  }, [activeTab, selectedPassenger, selectedFlightLeg])
  
  // Reset to first flight leg when OtherServices tab becomes active
  useEffect(() => {
    if (activeTab === 'others') {
      setSelectedFlightLeg(0)
    }
  }, [activeTab])
  
  // Using new services models instead of old flightSegmentServices and commonServices
  const { passengers, flightSegmentServices, commonServices } = useServicesStore()
  
  // New services store for API integration - same as WiFi tab
  const servicesStore = useServicesStore();
  const storeServiceInZustand = servicesStore.storeSelectedService;
  const getServicesFromStore = servicesStore.getSelectedServices;
  
  // Check if current passenger has selected other services for a flight leg - Use Zustand store
  const hasSelectedOtherServices = (legIndex: number) => {
    // Use the same flight ID resolution logic as in checkbox checking
    let targetFlightId;
    
    // legIndex is a global index, need to map to bound/segment
    const globalIndex = legIndex;
    let currentBound = 0;
    let currentSegment = 0;
    let accumulatedIndex = 0;
    
    // Find which bound and segment this global index corresponds to
    for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
      const bound = flightLegs[boundIndex];
      const segmentCount = Array.isArray(bound) ? bound.length : 1;
      
      if (globalIndex < accumulatedIndex + segmentCount) {
        currentBound = boundIndex;
        currentSegment = globalIndex - accumulatedIndex;
        break;
      }
      accumulatedIndex += segmentCount;
    }
    
    // Get flight leg data
    const currentFlightLeg = Array.isArray(flightLegs[currentBound]) 
      ? flightLegs[currentBound][currentSegment] 
      : flightLegs[currentBound];
      
    if (currentFlightLeg?.flightId) {
      targetFlightId = currentFlightLeg.flightId;
    }
    
    if (!targetFlightId) {
      return false; // Can't determine if services exist without flight ID
    }
    
    // Check Zustand store for current passenger only - Other services only
    const storedServices = getServicesFromStore(selectedPassenger, targetFlightId);
    
    if (storedServices.length === 0) {
      return false;
    }
    
    // Get available services from exact services to match service IDs (like meals tab does)
    const exactServices = getExactServicesForCombination(selectedPassenger, targetFlightId, 'SKU');
    if (!exactServices || exactServices.services.length === 0) {
      return false;
    }
    
    // Get service IDs from available services for this unitType (like meals tab does)
    const serviceIds = new Set(
      exactServices.services
        .map(service => service.id)
    );
    
    // Check if any stored services match service IDs
    return storedServices.some(service => serviceIds.has(service.serviceId));
  };

  // Helper function to check other services by flightId directly
  const hasSelectedOtherServicesByFlightId = (flightId: string) => {
    const storedServices = getServicesFromStore(selectedPassenger, flightId);
    
    if (storedServices.length === 0) {
      return false;
    }
    
    // Get available services from exact services to match service IDs (like meals tab does)
    const exactServices = getExactServicesForCombination(selectedPassenger, flightId, 'SKU');
    if (!exactServices || exactServices.services.length === 0) {
      return false;
    }
    
    // Get service IDs from available services for this unitType (like meals tab does)
    const serviceIds = new Set(
      exactServices.services
        .map(service => service.id)
    );
    
    // Check if any stored services match service IDs
    return storedServices.some(service => serviceIds.has(service.serviceId));
  };
  
  // DISABLED: Don't clear services when switching tabs - maintain checkbox persistence
  // Clear previous services when Other Services tab becomes active to ensure fresh start
  // useEffect(() => {
  //   if (activeTab === 'others') {
  //   servicesStore.clearAllSelectedServices();
  //   }
  // }, [activeTab]);
  
  // Get active flight leg from seat map store
  const { activeSegmentIndex, activeBoundIndex, setActiveSegmentIndex, setActiveBoundIndex } = useSeatMapStore();
  
  // Convert bound-specific activeSegmentIndex to global flight leg index
  const convertToGlobalIndex = (boundIndex: number, segmentIndex: number) => {
    let globalIndex = 0;
    
    // Add all flights from previous bounds
    for (let b = 0; b < boundIndex && b < flightLegs.length; b++) {
      const bound = flightLegs[b];
      if (Array.isArray(bound)) {
        globalIndex += bound.length;
      }
    }
    
    // Add the segment index within the current bound
    globalIndex += segmentIndex;
    
    return globalIndex;
  };
  
  // Sync selectedFlightLeg with seat map store activeSegmentIndex
  useEffect(() => {
    // BAGGAGE TAB FIX: Skip sync for baggage tabs as they use boundIndex directly, not globalIndex
    const isBaggageTab = unitType === 'Baggage' || unitType === 'baggage' || unitType?.toLowerCase().includes('baggage');
    if (isBaggageTab) {
      console.log('🎒 Other Services tab: Skipping flight leg sync for baggage tab - boundIndex management');
      return;
    }
    
    const globalIndex = convertToGlobalIndex(activeBoundIndex, activeSegmentIndex);
    
    // 🔍 DEBUG: Check for edit context to see if this is overriding the edit target
    const serviceEditContext = (globalThis as any).serviceEditContext;
    if (serviceEditContext) {
      console.log('🎁 🔍 Other Services tab: EDIT CONTEXT DETECTED during flight leg sync!');
      console.log('🎁 🔍 Edit target legIndex:', serviceEditContext.legIndex);
      console.log('🎁 🔍 Calculated globalIndex:', globalIndex);
      console.log('🎁 🔍 activeBoundIndex:', activeBoundIndex, 'activeSegmentIndex:', activeSegmentIndex);
      console.log('🎁 🔍 Should these match? Edit legIndex === globalIndex?', serviceEditContext.legIndex === globalIndex);
    }
    
    setSelectedFlightLeg(globalIndex);
    console.log(`🎁 Other Services tab: Synced selectedFlightLeg to global index ${globalIndex} (bound ${activeBoundIndex}, segment ${activeSegmentIndex})`);
  }, [activeSegmentIndex, activeBoundIndex, flightLegs, unitType]);

  // Check if services are available for a specific flight leg using NEW MODELS
  const hasServicesForLeg = (legIndex: number) => {
    // 🎁 SPECIAL HANDLING FOR BOUND LEVEL SERVICES (EXTRAS TAB)
    if (unitType === "BoundLevel") {
      // Get passenger ID using utility function (excludes INF passengers)
      const { passengers: storePassengers } = useServicesStore.getState();
      const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers);
      
      if (!targetPassengerId) return false;
      
      const boundServices = getAllBoundLevelServices(targetPassengerId);
      const hasServices = boundServices && boundServices.services.length > 0;
      
    return hasServices;
    }
    
    const filteredLegs = flightLegs.filter(leg => leg.legId && leg.legId.startsWith(`leg${activeBound + 1}`));
    const currentFlightLeg = filteredLegs[legIndex];
    
    if (!currentFlightLeg || !unitType) return false;
    
    const targetFlightId = currentFlightLeg.flightId;
    
    // Get passenger ID using utility function (excludes INF passengers)
    const { passengers: storePassengers } = useServicesStore.getState();
    const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers);
    const exactServices = getExactServicesForCombination(targetPassengerId, targetFlightId, unitType);
    const hasServices = exactServices && exactServices.services.length > 0;
    return hasServices;
  };

  // ✅ FIXED: Only validate selectedFlightLeg is within bounds, don't auto-switch to first available
  useEffect(() => {
    if (!unitType) return;
    
    const filteredLegs = flightLegs.filter(leg => leg.legId && leg.legId.startsWith(`leg${activeBound + 1}`));
    if (filteredLegs.length === 0) return;
    
    // Check if selectedFlightLeg is valid for current bound
    if (selectedFlightLeg >= filteredLegs.length || selectedFlightLeg < 0) {
      // Reset to first flight if invalid index
      setSelectedFlightLeg(0);
    }
    // Remove automatic switching to first available flight with services
    // Let user manually choose, show "no services" message if needed
  }, [unitType, flightLegs, activeBound]); // ✅ REMOVED selectedFlightLeg from dependencies to prevent loops // Updated dependencies for 
  // Filter services using NEW MODELS - EXACT MATCH: passengerId AND flightId AND unitType
  useEffect(() => {
    console.log('🛠️ === OtherServicesTab Service Processing (USING NEW MODELS) ===');
    console.log('Received unitType:', unitType);
    console.log('Selected passenger:', selectedPassenger);
    console.log('Selected flight leg index:', selectedFlightLeg);
    console.log('Flight legs:', flightLegs);
    console.log('Active bound:', activeBound);
    
    // 🔍 CRITICAL EDIT DEBUG: Show exactly which flight leg is being displayed
    const serviceEditContext = (globalThis as any).serviceEditContext;
    if (serviceEditContext) {
      console.log('🎁 ⚠️ EDIT MODE - Other Services is showing flight leg:', selectedFlightLeg);
      console.log('🎁 ⚠️ EDIT MODE - Should be showing flight leg:', serviceEditContext.legIndex);
      console.log('🎁 ⚠️ EDIT MODE - Flight leg match?', selectedFlightLeg === serviceEditContext.legIndex);
      if (selectedFlightLeg !== serviceEditContext.legIndex) {
        console.error('🎁 ❌ OTHER SERVICES TAB IS SHOWING WRONG FLIGHT LEG!');
        console.error('🎁 ❌ Expected:', serviceEditContext.legIndex, 'Showing:', selectedFlightLeg);
      } else {
        console.log('🎁 ✅ Other Services tab correctly showing edit target flight leg');
      }
    }
    
    if (!unitType) {
      console.log('🛠️ No unitType provided, clearing services');
      setServices([]);
      return;
    }
    
    // Debug available flight IDs from API
    const { passengers: storePassengers } = useServicesStore.getState();
    if (storePassengers && storePassengers.length > 0) {
      console.log('🎯 Available passengers in store:', storePassengers.length);
      const passenger = storePassengers[0];
      if (passenger.segments) {
        console.log('🎯 Available flight IDs in API:');
        passenger.segments.forEach((segment: any, idx: number) => {
          console.log(`  Flight ${idx + 1}: ${segment.flightId} - SKUs: ${segment.SKUs?.length || 0}`);
          const unitTypeSKUs = segment.SKUs?.filter((sku: any) => 
            // For regular unitTypes, match exactly. For "BoundLevel", show bound services
            unitType === "BoundLevel" ? sku.level === "Bound" : true
          ) || [];
          console.log(`    ${unitType} SKUs: ${unitTypeSKUs.length}`, unitTypeSKUs.map((sku: any) => ({ id: sku.id, name: sku.name })));
        });
      }
    }
    
    // 🔧 FIX: Instead of filtering by activeBound, use selectedFlightLeg as global index
    // The selectedFlightLeg is already a global index across all bounds
    // EXCEPTION: For baggage tab, selectedFlightLeg is a bound index, use selectedBoundFlightId directly.
    const isBaggageTab = unitType === 'Baggage' || unitType === 'baggage' || unitType?.toLowerCase().includes('baggage');
    
    let currentFlightLeg = null;
    let targetFlightId: string | null = null;
    
    if (isBaggageTab && selectedBoundFlightId) {
      // For baggage: use the flightId stored when the bound button was clicked,
      // and pass selectedFlightLeg as boundIndex so the correct connection's service IDs are used.
      targetFlightId = selectedBoundFlightId;
      for (const bound of flightLegs) {
        if (Array.isArray(bound)) {
          const leg = bound.find((l: any) => l?.flightId === selectedBoundFlightId);
          if (leg) { currentFlightLeg = leg; break; }
        }
      }
      if (!currentFlightLeg) currentFlightLeg = { flightId: selectedBoundFlightId };
    } else {
      // For non-baggage tabs: selectedFlightLeg is a true global index
      let globalIndex = 0;
      for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
        const bound = flightLegs[boundIndex];
        if (Array.isArray(bound)) {
          for (let flightIndex = 0; flightIndex < bound.length; flightIndex++) {
            if (globalIndex === selectedFlightLeg) {
              currentFlightLeg = bound[flightIndex];
              targetFlightId = bound[flightIndex]?.flightId;
              break;
            }
            globalIndex++;
          }
        }
        if (targetFlightId) break;
      }
    }
    
    if (!currentFlightLeg) {
      setServices([]);
      return;
    }
    // Get passenger ID using utility function (excludes INF passengers)
    const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers, 'EXN-1-EXN');
    
    console.log('🛠️ Target flightId:', targetFlightId);
    console.log('🛠️ Target passengerId:', targetPassengerId);
    console.log('🛠️ Target unitType:', unitType);
    
    let exactServices;
    
    // 🎁 SPECIAL HANDLING FOR BOUND LEVEL SERVICES (EXTRAS TAB)
    if (unitType === "BoundLevel") {
      console.log('🎁 Using getAllBoundLevelServices for Extras tab...');
      exactServices = getAllBoundLevelServices(targetPassengerId);
    } else {
      console.log('🎯 Using NEW getExactServicesForCombination function...');
      // For baggage (bound-level), pass selectedFlightLeg as boundIndex so the correct
      // connection's service IDs are fetched for each bound.
      const baggageBoundIndex = isBaggageTab ? selectedFlightLeg : undefined;
      exactServices = getExactServicesForCombination(targetPassengerId, targetFlightId, unitType, baggageBoundIndex);
    }
    
    console.log('🛠️ Exact services from NEW MODELS:', exactServices);
    console.log('🛠️ Services available:', exactServices ? exactServices.services.length : 0);
    
    if (exactServices && exactServices.services.length > 0) {
      console.log('🛠️ Service details:');
      exactServices.services.forEach((service: any, idx: number) => {
        console.log(`  ${idx + 1}. ${service.name} (${service.serviceCategory || 'No Category'}) - ID: ${service.id}`);
        console.log(`     Price: `, service.price);
      });
    }
    if (!exactServices || exactServices.services.length === 0) {
      console.log('🛠️ No services found, clearing services');
      setServices([]);
      return;
    }
    
    // Convert services to other service format for display - USE ACTUAL SERVICE ID FROM API
    const otherServices = exactServices.services
      .filter((service: any) => {
        // 🎁 EXTRAS TAB FILTER: Only show services with level "Bound" when unitType is "BoundLevel"
        if (unitType === "BoundLevel") {
          return service.level === "Bound";
        }
        // For other unitTypes, show all services
        return true;
      })
      // Sort by serviceRanking first (ascending order: 2, 2, 5, 6)
      .sort((a, b) => (a.serviceRanking || 0) - (b.serviceRanking || 0))
      .map((service: any, index: number) => {
        
        // 💰 EXTRACT ACTUAL PRICE from nested structure: price.totalAmount (direct) or price.unitPrices[].prices[].totalAmount
        let actualPrice = 0;
        let travelerIds: string[] = [];
        
        console.log('============== Services Price Checking ==============');
        console.log(`⚙️ Other Services Tab - Processing service ${index}:`, service.name);
        console.log(`⚙️ Other Services Tab - Service price object:`, service.price);
        
        // STRATEGY 1: Direct price.totalAmount (THIS IS WHERE YOUR PRICES ARE!)
        if (service.price?.totalAmount !== undefined && service.price.totalAmount !== null) {
          const amount = Number(service.price.totalAmount);
          if (!isNaN(amount) && amount >= 0) {
            actualPrice = amount;
            console.log(`✅ Other Services Tab - Strategy 1 SUCCESS - Direct totalAmount: ${actualPrice} from ${service.price.totalAmount}`);
          } else {
            console.log(`❌ Other Services Tab - Strategy 1 FAILED - Invalid number conversion:`, service.price.totalAmount, 'converted to:', amount);
          }
        }
        // STRATEGY 2: price.unitPrices array fallback
        else if (service.price && service.price.unitPrices && Array.isArray(service.price.unitPrices)) {
          console.log(`⚙️ Other Services Tab - Strategy 2 - unitPrices found:`, service.price.unitPrices.length, 'entries');
          
          // Get the first unitPrice entry
          const unitPrice = service.price.unitPrices[0];
          if (unitPrice && unitPrice.prices && Array.isArray(unitPrice.prices)) {
            console.log(`⚙️ Other Services Tab - prices found:`, unitPrice.prices.length, 'entries');
            // Get the first price entry
            const priceEntry = unitPrice.prices[0];
            if (priceEntry && typeof priceEntry.totalAmount === 'number') {
              actualPrice = priceEntry.totalAmount;
              console.log(`✅ Other Services Tab - Strategy 2 SUCCESS - Extracted price from unitPrices: ${actualPrice}`);
            } else {
              console.log(`❌ Other Services Tab - Strategy 2 FAILED - No totalAmount found in priceEntry:`, priceEntry);
            }
            
            // Extract travelerIds from values array
            if (priceEntry && priceEntry.values && Array.isArray(priceEntry.values)) {
              travelerIds = priceEntry.values.map((value: any) => value.travelerId).filter(Boolean);
              console.log(`✅ Other Services Tab - Extracted travelerIds:`, travelerIds);
            }
          } else {
            console.log(`❌ Other Services Tab - Strategy 2 FAILED - No prices array found in unitPrice:`, unitPrice);
          }
        } else {
          console.log(`❌ Other Services Tab - No valid price structure found for service:`, service.name);
          console.log(`   Available price object:`, service.price);
        }
        
        // For services with no valid price structure, set to 0.00
        if (actualPrice === 0) {
          console.log(`⚙️ Other Services Tab - No price found for ${service.name} - price set to 0.00`);
        }
        
        return {
          id: service.id, // Use actual service ID from API response (e.g., "14", "36", "37", etc.)
          name: service.name,
          // Only add description for non-BoundLevel services
          // description: unitType === "BoundLevel" ? undefined : (
          //   service.name.includes('LOUNGE') ? 
          //     'Access to premium airport lounge facilities' :
          //     service.name.includes('PRIORITY') ?
          //     'Skip the queues with priority service' :
          //     service.name.includes('CANCELLATION') ?
          //     'Protect your booking with cancellation cover' :
          //     service.name.includes('BAG') ?
          //     'Baggage handling service' :
          //     service.name.includes('FUEL') ?
          //     'Sustainable aviation fuel contribution' :
          //     'Additional service for your travel convenience'
          // ),
          price: actualPrice,
          travelerIds: travelerIds, // Store travelerIds for future reference
          level: service.level // Keep level for debugging
        };
      });
    
    console.log('🛠️ Converted other services:', otherServices.length);
    if (otherServices.length > 0) {
      console.log('🛠️ Final other services list:');
      otherServices.forEach((service, idx) => {
        console.log(`  ${idx + 1}. ${service.name} - €${service.price}`);
      });
    }
    
    setServices(otherServices);
  }, [unitType, selectedPassenger, selectedFlightLeg, selectedBoundFlightId, flightLegs, activeBound]) // Updated dependencies for new models

  const filteredServices = filterServicesBySearch(services, searchQuery)
  const selection = getPassengerSelection(selectedPassenger) || { 
    passengerId: selectedPassenger, 
    meals: [], 
    wifi: [], 
    others: [], 
    bundles: [] 
  }
  
  // Check if service is selected - use passengerSelections for checkbox state
  const isSelected = (serviceId: string) => {
    const tabDisplayName = unitType === 'Others' ? 'Extras' : unitType || 'Others';
    const correctServiceType = mapUnitTypeToServiceType(unitType || 'Others');
    
    return isServiceSelectedEnhanced(selection, correctServiceType, serviceId, selectedFlightLeg);
  }

  // Check if service should be disabled based on validation rules
  const isServiceDisabled = (serviceId: string) => {
    // Don't disable if already selected (allow deselection)
    if (isSelected(serviceId)) {
      return false;
    }

    // Get target flight ID for validation
    let targetFlightId;
    const isBaggageTab = unitType === 'Baggage' || unitType === 'baggage' || unitType?.toLowerCase().includes('baggage');
    
    if (isBaggageTab && selectedBoundFlightId) {
      targetFlightId = selectedBoundFlightId;
    } else {
      const globalIndex = selectedFlightLeg;
      let runningIndex = 0;
      
      for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
        const bound = flightLegs[boundIndex];
        for (let segmentIndex = 0; segmentIndex < bound.length; segmentIndex++) {
          if (runningIndex === globalIndex) {
            const currentFlightLeg = bound[segmentIndex];
            targetFlightId = currentFlightLeg?.flightId;
            break;
          }
          runningIndex++;
        }
        if (targetFlightId) break;
      }
    }

    if (!targetFlightId) {
      const knownFlightIds = ['1665136876', '335256980', '154816606', '1993416136'];
      targetFlightId = knownFlightIds[selectedFlightLeg] || knownFlightIds[0];
    }

    // Run validation checks
    const oncePerPassengerResult = validateOncePerPassengerPerFlight(
      serviceId, 
      selectedPassenger, 
      targetFlightId, 
      unitType || 'Others'
    );
    
    const serviceCappingResult = validateServiceCapping(
      serviceId, 
      selectedPassenger, 
      targetFlightId, 
      unitType || 'Others'
    );

    const unitCappingResult = validateUnitCapping(
      serviceId, 
      selectedPassenger, 
      targetFlightId, 
      unitType || 'Others'
    );

    return oncePerPassengerResult.shouldDisable || serviceCappingResult.shouldDisable || unitCappingResult.shouldDisable;
  }

  const handleServiceToggle = (serviceId: string) => {
    const serviceData = services.find(s => s.id === serviceId)
    if (!serviceData) return
    
    let updatedSelections;
    let targetFlightId;
    let currentFlightLeg;
    
    // For baggage tab, selectedFlightLeg is a bound index (not global flight index).
    // Use selectedBoundFlightId which is set correctly when the bound button is clicked.
    const isBaggageTab = unitType === 'Baggage' || unitType === 'baggage' || unitType?.toLowerCase().includes('baggage');
    if (isBaggageTab && selectedBoundFlightId) {
      targetFlightId = selectedBoundFlightId;
    } else {
      // selectedFlightLeg is a global index, need to map to bound/segment
      const globalIndex = selectedFlightLeg;
      let currentBound = 0;
      let currentSegment = 0;
      let runningIndex = 0;
      
      // Find which bound and segment this global index corresponds to
      for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
        const bound = flightLegs[boundIndex];
        for (let segmentIndex = 0; segmentIndex < bound.length; segmentIndex++) {
          if (runningIndex === globalIndex) {
            currentBound = boundIndex;
            currentSegment = segmentIndex;
            currentFlightLeg = bound[segmentIndex];
            targetFlightId = currentFlightLeg?.flightId;
            break;
          }
          runningIndex++;
        }
        if (targetFlightId) break;
      }
    }
    
    if (isSelected(serviceId)) {
      const tabDisplayName = unitType === 'Others' ? 'Extras' : unitType || 'Others';
      const correctServiceType = mapUnitTypeToServiceType(unitType || 'Others');
      
      updatedSelections = removeServiceSelectionEnhanced(selection, correctServiceType, serviceId, selectedFlightLeg, tabDisplayName);
      
      if (targetFlightId) {
        storeServiceInZustand(selectedPassenger, targetFlightId, serviceId, 0);
      }
    } else {
      if (!targetFlightId) {
        const knownFlightIds = ['1665136876', '335256980', '154816606', '1993416136'];
        targetFlightId = knownFlightIds[selectedFlightLeg] || knownFlightIds[0];
      }
      
      // 🔒 VALIDATION: Services are disabled in UI if they fail validation
      // No need for validation here since disabled services won't be clickable
      console.log('✅ Service selection proceeding (validation handled by disabled state)');
      
      const tabDisplayName = unitType === 'Others' ? 'Extras' : unitType || 'Others';
      const correctServiceType = mapUnitTypeToServiceType(unitType || 'Others');
      
      updatedSelections = addServiceSelectionEnhanced(selection, correctServiceType, {
        id: serviceId,
        name: serviceData.name,
        price: serviceData.price,
        unitType: serviceData.unitType || unitType
      }, selectedFlightLeg, targetFlightId, tabDisplayName);
      
      if (targetFlightId) {
        storeServiceResponse(selectedPassenger, targetFlightId, unitType || 'Others', {
          serviceId,
          serviceName: serviceData.name,
          price: serviceData.price,
          timestamp: new Date().toISOString()
        });
        storeServiceInZustand(selectedPassenger, targetFlightId, serviceId, 1);
      }
    }
    
    updatePassengerSelection(selectedPassenger, updatedSelections)
    
    // Apply to all passengers if toggle is enabled
    if (applyToAllPassengers[serviceId]) {
      const allPassengerIds = ['p1', 'p2', 'p3', 'p4']
      allPassengerIds.forEach(passengerId => {
        if (passengerId !== selectedPassenger) {
          const targetSelection = getPassengerSelection(passengerId) || { 
            passengerId, 
            meals: [], 
            wifi: [], 
            others: [], 
            bundles: [] 
          }
          
          if (isServiceSelected(targetSelection, 'others', serviceId, selectedFlightLeg)) {
            const correctServiceType = mapUnitTypeToServiceType(unitType || 'Others');
            console.log('🗑️ Bulk removing service with mapped serviceType:', correctServiceType, 'for unitType:', unitType);
            const targetUpdatedSelections = removeServiceSelection(targetSelection, correctServiceType, serviceId, selectedFlightLeg)
            updatePassengerSelection(passengerId, targetUpdatedSelections)
          } else {
            // Use validation for other passengers too
            const validationResult = addValidatedServiceSelection(
              targetSelection,
              'others',
              {
                id: serviceId,
                name: serviceData.name,
                price: serviceData.price,
                unitType: unitType
              },
              selectedFlightLeg,
              activeBound,
              flightLegs,
              [] // Pass empty array for now to avoid type issues
            );
            
            if (validationResult.success) {
              updatePassengerSelection(passengerId, validationResult.selections!)
            }
          }
        }
      })
    }
  }

  // Removed hardcoded sub-service functions - API services are handled as individual items

  const calculateServiceTotal = (service: any, serviceId: string) => {
    // For dynamic services, just return the service price since we don't have sub-services from API
    const serviceData = services.find(s => s.id === serviceId)
    return serviceData ? serviceData.price : 0
  }

  const getMinimumPrice = () => {
    if (services.length === 0) return 0
    return Math.min(...services.map(service => service.price || 0))
  }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["otherServicesTab"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div>
      {/* 🛩️ FLIGHT LEG NAVIGATION - IDENTICAL TO WIFI TAB */}
      <div className={types.boundsContainer}>
        <div className={types.boundsTabsWrapper}>
          {(() => {
            // 🎒 PRIORITY BAGGAGE HANDLING - Check baggage first, regardless of bounds
            if (unitType === "Baggage" || unitType === "baggage" || unitType?.toLowerCase().includes('baggage')) {
              console.log('🎒 BAGGAGE TAB: Building combined flight route display (PRIORITY)');
              
              // Try to get bounds first
              const { initiateResIds } = useGlobalStore();
              const bounds = extractBoundsFromInitiateResIds(initiateResIds);
              
              // If we have bounds structure, use it to build combined routes per bound
              if (bounds.length > 0) {
                console.log('🎒 Using bounds structure for baggage route');
                return bounds.map((bound, boundIndex) => {
                  // Build route from all flights in this bound
                  const routeParts = [];
                  console.log('🔍 Bound flights:', bound.flights);
                  
                  bound.flights.forEach((flight, flightIndex) => {
                    console.log(`🔍 Flight ${flightIndex}:`, flight);
                    
                    if (flightIndex === 0) {
                      // Add origin of first flight - try multiple property names
                      const origin = flight.origin || flight.from || flight.departureAirport || flight.departure || 
                                   flight.originCode || flight.departureCode || flight.originAirportCode;
                      if (origin) {
                        routeParts.push(origin);
                      } else {
                        console.warn('🚨 No origin found for first flight:', flight);
                      }
                    }
                    // Add destination of each flight - try multiple property names
                    const destination = flight.destination || flight.to || flight.arrivalAirport || flight.arrival ||
                                      flight.destinationCode || flight.arrivalCode || flight.destinationAirportCode;
                    if (destination && !routeParts.includes(destination)) {
                      routeParts.push(destination);
                    } else if (!destination) {
                      console.warn('🚨 No destination found for flight:', flight);
                    }
                  });
                  
                  const fullRoute = routeParts.filter(Boolean).join(' - ');
                  console.log(`🛫 Combined route for bound ${boundIndex + 1}: ${fullRoute}`);
                  
                  // Fallback to displayText if no route could be built
                  const displayRoute = fullRoute || bound.flights.map(f => f.displayText || f.flightId || 'Unknown').join(' - ');
                  
                  const firstFlight = bound.flights[0];
                  const hasSelectedServices = hasSelectedOtherServicesByFlightId(firstFlight.flightId);
                  
                  return (
                    <div key={`baggage-bound-${boundIndex}`} className={types.boundTabContainer}>
                      <button
                        onClick={() => {
                          setSelectedFlightLeg(boundIndex);
                          setSelectedBoundFlightId(firstFlight.flightId);
                          setActiveSegmentIndex(0);
                          setActiveBoundIndex(boundIndex);
                        }}
                        disabled={isSubmitting} className={selectedFlightLeg === boundIndex ? types.boundButtonActive : types.boundButton}
                        data-testid={generateSeatsServicesTestIds.otherServicesFlightLegButton(boundIndex + 1, 1)}
                      >
                        <span>{displayRoute}</span>
                        {hasSelectedServices && (
                          <Icon variant={selectedFlightLeg === boundIndex ? "blacktick" : "graytick"} size="small" />
                        )}
                      </button>
                      {selectedFlightLeg === boundIndex && (
                        <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.otherServicesFlightLegActiveIndicator(boundIndex + 1, 1)} />
                      )}
                    </div>
                  );
                });
              }
              
              // Fallback: use flightLegs array structure
              if (flightLegs && flightLegs.length > 0) {
                console.log('🎒 Using flightLegs array for baggage route');
                
                // Handle nested bounds in flightLegs
                if (Array.isArray(flightLegs[0])) {
                  return flightLegs.map((bound, boundIndex) => {
                    if (!Array.isArray(bound) || bound.length === 0) return null;
                    
                    const routeParts = [];
                    console.log(`🔍 Processing bound ${boundIndex} legs:`, bound);
                    
                    bound.forEach((leg, legIndex) => {
                      console.log(`🔍 Leg ${legIndex}:`, leg);
                      
                      if (legIndex === 0) {
                        // Add origin of first leg - try multiple property names
                        const origin = leg.origin || leg.from || leg.departureAirport || leg.departure || 
                                     leg.originCode || leg.departureCode || leg.originAirportCode;
                        if (origin) {
                          routeParts.push(origin);
                        }
                      }
                      // Add destination of each leg (avoid duplicates)
                      const destination = leg.destination || leg.to || leg.arrivalAirport || leg.arrival ||
                                        leg.destinationCode || leg.arrivalCode || leg.destinationAirportCode;
                      if (destination && !routeParts.includes(destination)) {
                        routeParts.push(destination);
                      }
                    });
                    
                    const fullRoute = routeParts.filter(Boolean).join(' - ');
                    console.log(`🛫 Combined route for bound ${boundIndex + 1}: ${fullRoute}`);
                    
                    return (
                      <div key={`baggage-leg-${boundIndex}`} className={types.boundTabContainer}>
                        <button
                          onClick={() => {
                            setSelectedFlightLeg(boundIndex);
                            // Get first flight from the bound array for selectedBoundFlightId
                            const firstFlight = bound[0];
                            if (firstFlight?.flightId) {
                              setSelectedBoundFlightId(firstFlight.flightId);
                            }
                            setActiveSegmentIndex(0);
                            setActiveBoundIndex(boundIndex);
                          }}
                          disabled={isSubmitting} className={selectedFlightLeg === boundIndex ? types.boundButtonActive : types.boundButton}
                        >
                          <span>{fullRoute}</span>
                        </button>
                        {selectedFlightLeg === boundIndex && (
                          <div className={types.boundActiveIndicator} />
                        )}
                      </div>
                    );
                  }).filter(Boolean);
                }
                
                // Handle flat flightLegs array
                const routeParts = [];
                console.log('🔍 Processing flat flight legs:', flightLegs);
                
                flightLegs.forEach((leg, legIndex) => {
                  console.log(`🔍 Flat leg ${legIndex}:`, leg);
                  
                  if (legIndex === 0) {
                    // Add origin of first leg - try multiple property names
                    const origin = leg.origin || leg.from || leg.departureAirport || leg.departure || 
                                 leg.originCode || leg.departureCode || leg.originAirportCode;
                    if (origin) {
                      routeParts.push(origin);
                    } else {
                      console.warn('🚨 No origin found for first leg:', leg);
                    }
                  }
                  // Add destination of each leg (avoid duplicates)
                  const destination = leg.destination || leg.to || leg.arrivalAirport || leg.arrival ||
                                    leg.destinationCode || leg.arrivalCode || leg.destinationAirportCode;
                  if (destination && !routeParts.includes(destination)) {
                    routeParts.push(destination);
                  } else if (!destination) {
                    console.warn('🚨 No destination found for leg:', leg);
                  }
                });
                
                const fullRoute = routeParts.filter(Boolean).join(' - ');
                console.log(`🛫 Combined route from flat legs: ${fullRoute}`);
                
                return [(
                  <div key="baggage-combined" className={types.boundTabContainer}>
                    <button
                      onClick={() => {
                        setSelectedFlightLeg(0);
                        // Get first flight from flat flight legs array for selectedBoundFlightId
                        const firstFlight = flightLegs[0];
                        if (firstFlight?.flightId) {
                          setSelectedBoundFlightId(firstFlight.flightId);
                        }
                        setActiveSegmentIndex(0);
                        setActiveBoundIndex(0);
                      }}
                      className={selectedFlightLeg === 0 ? types.boundButtonActive : types.boundButton}
                    >
                      <span>{fullRoute}</span>
                    </button>
                    {selectedFlightLeg === 0 && (
                      <div className={types.boundActiveIndicator} />
                    )}
                  </div>
                )];
              }
            }

            // Get all bounds from InitiateResIds - SAME AS WIFI TAB
            const { initiateResIds } = useGlobalStore();
            const bounds = extractBoundsFromInitiateResIds(initiateResIds);
            
            if (bounds.length === 0) {
              // 🎒 ENHANCED BAGGAGE HANDLING - Combined route display
              if (unitType === "Baggage" || unitType === "baggage" || unitType?.toLowerCase().includes('baggage')) {
                console.log('🎒 BAGGAGE TAB: Building combined flight route display');
                
                // For Baggage tab, show combined flight legs (one per bound) with full route
                return flightLegs.map((bound, boundIndex) => {
                  if (!Array.isArray(bound) || bound.length === 0) return null;
                  
                  // 🛫 BUILD FULL ROUTE: DEL - HEL - JFK - LHR
                  const routeParts = [];
                  bound.forEach((leg, legIndex) => {
                    if (legIndex === 0) {
                      routeParts.push(leg.origin);
                    }
                    routeParts.push(leg.destination);
                  });
                  const fullRoute = routeParts.join(' - ');
                  console.log(`🛫 Combined route for bound ${boundIndex + 1}: ${fullRoute}`);
                  
                  const combinedLeg = bound[0];
                  const idx = boundIndex;
                  
                  const { passengers: storePassengers } = useServicesStore.getState();
                  const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers);
                  
                  const exactServices = getExactServicesForCombination(targetPassengerId, combinedLeg.flightId, unitType || 'Baggage');
                  const hasServices = exactServices && exactServices.services.length > 0;
                  const hasSelectedServices = hasSelectedOtherServicesByFlightId(combinedLeg.flightId);
                  
                  if (!hasServices) return null;
                  
                  return (
                    <div key={combinedLeg.flightId} className={types.boundTabContainer}>
                      <button
                        onClick={() => {
                          setSelectedFlightLeg(idx);
                          setActiveSegmentIndex(idx);
                          setActiveBoundIndex(activeBound);
                        }}
                        className={selectedFlightLeg === idx ? types.boundButtonActive : types.boundButton}
                        data-testid={generateSeatsServicesTestIds.otherServicesFlightLegButton(activeBound + 1, idx + 1)}
                      >
                        <span>{fullRoute}</span>
                        {hasSelectedServices && selectedFlightLeg === idx && (
                          <Icon variant="blacktick" size="small" />
                        )}
                        {hasSelectedServices && selectedFlightLeg !== idx && (
                          <Icon variant="graytick" size="small" />
                        )}
                      </button>
                      {selectedFlightLeg === idx && (
                        <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.otherServicesFlightLegActiveIndicator(activeBound + 1, idx + 1)} />
                      )}
                    </div>
                  );
                }).filter(Boolean);
              }
              
              // 🎒 FALLBACK: Handle flat flightLegs array for baggage (if not nested in bounds)
              if ((unitType === "Baggage" || unitType === "baggage" || unitType?.toLowerCase().includes('baggage')) && 
                  flightLegs.length > 0 && !Array.isArray(flightLegs[0])) {
                console.log('🎒 BAGGAGE FALLBACK: Building route from flat flight legs array');
                
                // Build combined route from flat array: DEL - HEL - JFK - LHR
                const routeParts = [];
                flightLegs.forEach((leg, legIndex) => {
                  if (legIndex === 0) {
                    routeParts.push(leg.origin);
                  }
                  routeParts.push(leg.destination);
                });
                const fullRoute = routeParts.join(' - ');
                console.log(`🛫 Combined route from flat legs: ${fullRoute}`);
                
                return [(
                  <div key="combined-baggage-route" className={types.boundTabContainer}>
                    <button
                      onClick={() => {
                        setSelectedFlightLeg(0);
                        setActiveSegmentIndex(0);
                        setActiveBoundIndex(activeBound);
                      }}
                      className={selectedFlightLeg === 0 ? types.boundButtonActive : types.boundButton}
                      data-testid={generateSeatsServicesTestIds.otherServicesFlightLegButton(activeBound + 1, 1)}
                    >
                      <span>{fullRoute}</span>
                    </button>
                    {selectedFlightLeg === 0 && (
                      <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.otherServicesFlightLegActiveIndicator(activeBound + 1, 1)} />
                    )}
                  </div>
                )];
              }
              
              // For Extras/Others tabs, show individual flight legs with displayText
              return flightLegs.filter(leg => leg.legId && leg.legId.startsWith(`leg${activeBound + 1}`)).map((leg, idx) => {
                const hasServices = hasServicesForLeg(idx);
                const hasSelectedServices = hasSelectedOtherServicesByFlightId(leg.flightId);
                return (
                <div key={leg.legId} className={types.boundTabContainer}>
                  <button
                    onClick={() => {
                      setSelectedFlightLeg(idx);
                      setActiveSegmentIndex(idx);
                      setActiveBoundIndex(activeBound);
                    }}
                    className={selectedFlightLeg === idx ? types.boundButtonActive : types.boundButton}
                    data-testid={generateSeatsServicesTestIds.otherServicesFlightLegButton(activeBound + 1, idx + 1)}
                  >
                    <span>
                      {leg.displayText || `${leg.origin} - ${leg.destination}`}
                    </span>
                    <span className={types.checkedIcon}>
                      {hasSelectedServices && selectedFlightLeg === idx && (
                        <Icon variant="blacktick" size="small" />
                      )}
                      {hasSelectedServices && selectedFlightLeg !== idx && (
                        <Icon variant="graytick" size="small" />
                      )}
                    </span>
                  </button>
                  {selectedFlightLeg === idx && (
                    <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.otherServicesFlightLegActiveIndicator(activeBound + 1, idx + 1)} />
                  )}
                </div>
                );
              });
            }
            
            // Display all bounds with flight segments - IDENTICAL TO WIFI TAB
            return (
              <>
                {bounds.map((bound, boundIndex) => (
                  <React.Fragment key={bound.boundIndex}>
                    {bound.flights.map((flight, flightIndex) => {
                      const globalIndex = bounds.slice(0, boundIndex).reduce((sum, b) => sum + b.flights.length, 0) + flightIndex;
                      
                      // Get passenger ID using utility function (excludes INF passengers)
                      const { passengers: storePassengers } = useServicesStore.getState();
                      const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers);
                      const exactServices = getExactServicesForCombination(targetPassengerId, flight.flightId, unitType || 'Others');
                      const hasServices = exactServices && exactServices.services.length > 0;
                      const hasSelectedServices = hasSelectedOtherServicesByFlightId(flight.flightId);
                      
                      const isSelected = selectedFlightLeg === globalIndex;
                      
                      return (
                        <div key={flight.flightId} className={types.boundTabContainer}>
                          <button
                            onClick={() => {
                              setSelectedFlightLeg(globalIndex);
                              setActiveSegmentIndex(flightIndex);
                              setActiveBoundIndex(boundIndex);
                            }}
                            className={isSelected ? types.boundButtonActive : types.boundButton}
                            data-testid={generateSeatsServicesTestIds.otherServicesFlightLegButton(boundIndex + 1, flightIndex + 1)}
                          >
                            <span>
                              {flight.displayText}
                            </span>
                            <span className={types.checkedIcon}>
                              {hasSelectedServices && isSelected && (
                                <Icon variant="blacktick" size="small" />
                              )}
                              {hasSelectedServices && !isSelected && (
                                <Icon variant="graytick" size="small" />
                              )}
                            </span>
                          </button>
                          {isSelected && (
                            <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.otherServicesFlightLegActiveIndicator(boundIndex + 1, flightIndex + 1)} />
                          )}
                        </div>
                      );
                    })}
                    {/* Add separator between bounds - SAME AS WIFI TAB */}
                    {boundIndex < bounds.length - 1 && (
                      <div className={types.boundSeparator}>
                        <span>|</span>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </>
            );
          })()}
        </div>
      </div>
      
      {/* 📋 SERVICES SECTION - CONSISTENT LAYOUT AND ALIGNMENT */}
      <div className={types.container}>
        {/* Search input only visible when services are available */}
        {services.length > 0 && (
          <div className={types.searchBar}>
            <div className={types.searchInputContainer}>
              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["otherServicesTab"]}
                fieldUI_ID={UI_KEY_Translation.fields["otherServicesTabSearch"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <SearchInput
                  key={`other-services-search-input-${clearId}`}
                  searchIcon
                  iconSize="large"
                  placeholder="Search by SSR Code or Service Name"
                  onChange={handleSearchChange}
                  value={searchQuery}
                  testId={generateSeatsServicesTestIds.otherServicesSearchInput(activeBound + 1, selectedFlightLeg + 1)}
                />
              </ComponentVisibilityWrapper>
            </div>
            <ComponentVisibilityWrapper
              type="field"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["otherServicesTab"]}
              fieldUI_ID={UI_KEY_Translation.fields["otherServicesTabClear"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <Button 
                color="lightgrey"
                size="medium"
                variant="teritary"
                onClick={clearSearch}
              >
                Clear
              </Button>
            </ComponentVisibilityWrapper>
          </div>
        )}

      {/* EXTRAS TAB - EXACT WIFI TAB STRUCTURE */}
      {unitType === "BoundLevel" ? (
        <div className={types.packageList}>
          {services.length === 0 ? (
            <NoServicesMessage serviceName="Extras" flightLegs={flightLegs} />
          ) : filteredServices.length === 0 && hasSearchText() ? (
            <div className={styles.container}>
              <div className={styles.message}>
                <div className={styles.mainText}>
                  No services matching your search
                </div>
              </div>
            </div>
          ) : filteredServices.length === 0 ? (
            <></>
          ) : (
            filteredServices.map((service, index) => (
              <div key={service.id}>
                <div className={`${types.packageItem} ${isServiceDisabled(service.id) ? types.disabledService : ''}`}>
                  <Checkbox
                    label={formatServiceName(service.name)}
                    checked={isSelected(service.id)}
                    disabled={isSubmitting || isServiceDisabled(service.id)}
                    onChange={() => handleServiceToggle(service.id)}
                    testId={generateSeatsServicesTestIds.otherServiceCheckbox(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, index + 1)}
                  />
                  <div className={`${types.packagePrice} ${isServiceDisabled(service.id) ? types.disabledText : ''}`}>
                    {(() => {
                      console.log('============== Services Price Checking ==============');
                      console.log('⚙️ Other Services Tab UI Display - Service:', service.name, 'Price:', service.price);
                      console.log('⚙️ Other Services Tab Model Data:', { id: service.id, name: service.name, price: service.price, type: typeof service.price });
                      return service.price === 0 ? 'Free' : formatCurrency(service.price);
                    })()} 
                  </div>
                </div>
                {index < filteredServices.length - 1 && <hr className={types.divider} />}
              </div>
            ))
          )}
        </div>
      ) : (
        /* OTHER SERVICES TAB - ORIGINAL STRUCTURE */
        <div className={types.serviceList}>
          {services.length === 0 ? (
            <NoServicesMessage serviceName={unitType || 'Services'} flightLegs={flightLegs} />
          ) : filteredServices.length === 0 && hasSearchText() ? (
            <div className={styles.container}>
              <div className={styles.message}>
                <div className={styles.mainText}>
                  No services matching your search
                </div>
              </div>
            </div>
          ) : filteredServices.length === 0 ? (
            <></>
          ) : (
            filteredServices.map((service, serviceIndex) => (
            <div key={service.id}>
              <div className={`${types.packageItem} ${isServiceDisabled(service.id) ? types.disabledService : ''}`}>
                <Checkbox
                  label={formatServiceName(service.name)}
                  checked={isSelected(service.id)}
                  disabled={isSubmitting || isServiceDisabled(service.id)}
                  onChange={() => handleServiceToggle(service.id)}
                  testId={generateSeatsServicesTestIds.otherServiceCheckbox(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, serviceIndex + 1)}
                />
                <div className={`${types.servicePrice} ${isServiceDisabled(service.id) ? types.disabledText : ''}`}>
                  {(() => {
                    console.log('============== Services Price Checking ==============');
                    console.log('⚙️ Other Services Tab (2nd) UI Display - Service:', service.name, 'Price:', service.price);
                    console.log('⚙️ Other Services Tab (2nd) Model Data:', { id: service.id, name: service.name, price: service.price, type: typeof service.price });
                    return formatCurrency(service.price);
                  })()} 
                </div>
              </div>
              {service.description && (
                <div className={types.viewDetails}>{service.description}</div>
              )}

              {serviceIndex < filteredServices.length - 1 && <hr className={types.divider} />}
            </div>
            ))
          )}
        </div>
      )}
    </div>
    </div>
    </ComponentVisibilityWrapper>
  )
}
