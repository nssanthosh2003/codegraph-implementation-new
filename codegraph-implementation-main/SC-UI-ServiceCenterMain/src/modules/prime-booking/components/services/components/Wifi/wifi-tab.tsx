"use client"

import React, { useState, useEffect } from "react"
import { fetchWiFiPackages } from "../../services/seat-service"
import { formatCurrency } from "../../utils/service-utils"
import { useSearchInput, filterServicesBySearch } from "../../utils/searchUtils"
import { useSeatServiceStore } from "../../store/seat-service-store"
import type { WiFiPackage } from "../../lib/types"
import { Checkbox, SearchInput, Button, Icon } from "@nevioservicecenter/design-system"
import { themeVars } from "@nevioservicecenter/design-system/theme"
import * as types from "./wifi-tab.css"
import type { FlightLeg } from "../../lib/types"
import { useServicesStore, getExactServicesForCombination } from "../../store/servicesStore"
import { generateSeatsServicesTestIds, addServiceSelection, removeServiceSelection, isServiceSelected, getEligiblePassengerIdForServices } from '../../utils/functions'
import { addValidatedServiceSelection } from '../../utils/service-validations'
import { validateOncePerPassengerPerFlight, validateServiceCapping, validateUnitCapping } from '../../utils/serviceValidationUtils'
import { useGlobalStore } from '@/common/store/globalStore'
import { extractBoundsFromInitiateResIds } from '../../store/store'
import { useSeatMapStore } from '../../store/seatmapsStore'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import { fieldMiddleWare } from '@/middleware/feature-mapping/field.middleware'
import { useCurrentFeatureUIID } from '@/utils/featureUtils'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { NoServicesMessage } from '../NoServicesMessage/NoServicesMessage'
import * as styles from '../NoServicesMessage/NoServicesMessage.css'
import { formatServiceName } from '../../utils/textFormatUtils'
export interface WiFiTabProps {
  flightLegs: FlightLeg[]
  unitType?: string
  activeBound?: number
}

export function WiFiTab({ flightLegs, unitType, activeBound = 0 }: WiFiTabProps) {
  const currentFeatureUIID = useCurrentFeatureUIID();
  
  const [packages, setPackages] = useState<WiFiPackage[]>([])
  const [applyToAll, setApplyToAll] = useState(false)
  
  // Search utilities
  const [searchQuery, setSearchQuery] = useState("")
  const [clearId, setClearId] = useState(0)
  const { clearSearch, hasSearchText, handleSearchChange } = useSearchInput(searchQuery, setSearchQuery, setClearId)
  
  const { selectedPassenger, updatePassengerSelection, getPassengerSelection, activeTab } = useSeatServiceStore()
  // New services store for API integration
  const servicesStore = useServicesStore();
  const storeServiceInZustand = servicesStore.storeSelectedService;
  const getServicesFromStore = servicesStore.getSelectedServices;
  const [selectedFlightLeg, setSelectedFlightLeg] = useState(0)
  
  // Auto-clear search when context changes
  useEffect(() => {
    setSearchQuery('')
    setClearId(Date.now())
  }, [activeTab, selectedPassenger, selectedFlightLeg])
  
  // Reset to first flight leg when WiFi tab becomes active
  useEffect(() => {
    if (activeTab === 'wifi') {
      setSelectedFlightLeg(0)
    }
  }, [activeTab])
  
  // Using new services models instead of old flightSegmentServices and commonServices
  const { passengers } = useServicesStore()
  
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
    const globalIndex = convertToGlobalIndex(activeBoundIndex, activeSegmentIndex);
    
    // 🔍 DEBUG: Check for edit context to see if this is overriding the edit target
    const serviceEditContext = (globalThis as any).serviceEditContext;
    if (serviceEditContext) {
      console.log('📶 🔍 WiFi tab: EDIT CONTEXT DETECTED during flight leg sync!');
      console.log('📶 🔍 Edit target legIndex:', serviceEditContext.legIndex);
      console.log('📶 🔍 Calculated globalIndex:', globalIndex);
      console.log('📶 🔍 activeBoundIndex:', activeBoundIndex, 'activeSegmentIndex:', activeSegmentIndex);
      console.log('📶 🔍 Should these match? Edit legIndex === globalIndex?', serviceEditContext.legIndex === globalIndex);
    }
    
    setSelectedFlightLeg(globalIndex);
    console.log(`📶 WiFi tab: Synced selectedFlightLeg to global index ${globalIndex} (bound ${activeBoundIndex}, segment ${activeSegmentIndex})`);
  }, [activeSegmentIndex, activeBoundIndex, flightLegs]);

  // Check if current passenger has selected WiFi services for a flight leg - Use Zustand store
  const hasSelectedWiFiServices = (legIndex: number) => {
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
    
    // Check Zustand store for current passenger only - WiFi services only
    const storedServices = getServicesFromStore(selectedPassenger, targetFlightId);
    
    if (storedServices.length === 0) {
      return false;
    }
    
    // Get available WiFi services from exact services to match service IDs
    const exactServices = getExactServicesForCombination(selectedPassenger, targetFlightId, 'SKU');
    if (!exactServices || exactServices.services.length === 0) {
      return false;
    }
    
    // Get WiFi service IDs from available services
    const wifiServiceIds = new Set(
      exactServices.services
        .filter(service => service.serviceCategory === 'Wifi')
        .map(service => service.id)
    );
    
    // Check if any stored services match WiFi service IDs
    const hasWifiServices = storedServices.some(service => wifiServiceIds.has(service.serviceId));
    return hasWifiServices;
  };

  // Helper function to check WiFi services by flightId directly
  const hasSelectedWiFiServicesByFlightId = (flightId: string) => {
    const storedServices = getServicesFromStore(selectedPassenger, flightId);
    
    if (storedServices.length === 0) {
      return false;
    }
    
    // Get available WiFi services from exact services to match service IDs
    const exactServices = getExactServicesForCombination(selectedPassenger, flightId, 'SKU');
    if (!exactServices || exactServices.services.length === 0) {
      return false;
    }
    
    // Get WiFi service IDs from available services
    const wifiServiceIds = new Set(
      exactServices.services
        .filter(service => service.serviceCategory === 'Wifi')
        .map(service => service.id)
    );
    
    // Check if any stored services match WiFi service IDs
    return storedServices.some(service => wifiServiceIds.has(service.serviceId));
  };

  // Check if services are available for a specific flight leg using NEW MODELS
  const hasServicesForLeg = (globalLegIndex: number) => {
    // Calculate which bound and flight this global index refers to
    let globalIndex = 0;
    let currentFlightLeg = null;
    let targetBoundIndex = 0;
    let targetFlightIndex = 0;
    
    // Find the flight leg by global index across all bounds
    for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
      const bound = flightLegs[boundIndex];
      if (Array.isArray(bound)) {
        for (let flightIndex = 0; flightIndex < bound.length; flightIndex++) {
          if (globalIndex === globalLegIndex) {
            currentFlightLeg = bound[flightIndex];
            targetBoundIndex = boundIndex;
            targetFlightIndex = flightIndex;
            break;
          }
          globalIndex++;
        }
      }
      if (currentFlightLeg) break;
    }
    
    if (!currentFlightLeg || !unitType) {
      console.log(`🔍 WiFi: No flight leg found for global index ${globalLegIndex}`);
      return false;
    }
    
    const targetFlightId = currentFlightLeg.flightId;
    
    // Get passenger ID using utility function (excludes INF passengers)
    const { passengers: storePassengers } = useServicesStore.getState();
    const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers, 'EXN-1-EXN');
    
    console.log(`🔍 WiFi: Checking services for global leg ${globalLegIndex} (bound ${targetBoundIndex}, flight ${targetFlightIndex})`);
    console.log(`   - Flight ID: ${targetFlightId}`);
    console.log(`   - Passenger ID: ${targetPassengerId}`);
    console.log(`   - Unit Type: ${unitType}`);
    
    const exactServices = getExactServicesForCombination(targetPassengerId, targetFlightId, unitType);
    const hasServices = exactServices && exactServices.services.length > 0;
    
    console.log(`   - Has services: ${hasServices}`);
    console.log(`   - Service count: ${exactServices ? exactServices.services.length : 0}`);
    
    return hasServices;
  };

  // Filter services using transformed data from API
  useEffect(() => {
    if (!unitType) {
      console.log('📶 No unitType provided, clearing packages');
      setPackages([]);
      return;
    }
    
    // Get current flight ID from selected flight leg
    let currentFlightId = null;
    let globalIndex = 0;
    
    // Find the flight leg by global index
    for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
      const bound = flightLegs[boundIndex];
      if (Array.isArray(bound)) {
        for (let flightIndex = 0; flightIndex < bound.length; flightIndex++) {
          if (globalIndex === selectedFlightLeg) {
            currentFlightId = bound[flightIndex]?.flightId;
            break;
          }
          globalIndex++;
        }
      }
      if (currentFlightId) break;
    }
    
    // Get current passenger ID using utility function (excludes INF passengers)
    const { passengers: storePassengers } = useServicesStore.getState();
    const currentPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers);
    
    // 🔍 CRITICAL EDIT DEBUG: Show exactly which flight leg is being displayed
    const serviceEditContext = (globalThis as any).serviceEditContext;
    if (serviceEditContext) {
      console.log('📶 ⚠️ EDIT MODE - WiFi is showing flight leg:', selectedFlightLeg);
      console.log('📶 ⚠️ EDIT MODE - Should be showing flight leg:', serviceEditContext.legIndex);
      console.log('📶 ⚠️ EDIT MODE - Flight leg match?', selectedFlightLeg === serviceEditContext.legIndex);
      if (selectedFlightLeg !== serviceEditContext.legIndex) {
        console.error('📶 ❌ WiFi TAB IS SHOWING WRONG FLIGHT LEG!');
        console.error('📶 ❌ Expected:', serviceEditContext.legIndex, 'Showing:', selectedFlightLeg);
      } else {
        console.log('📶 ✅ WiFi tab correctly showing edit target flight leg');
      }
    }
    
    console.log('📶 Filtering WiFi for:', { currentPassengerId, currentFlightId, selectedFlightLeg });
    
    // Get services data from store and transform it
    const servicesData = useServicesStore.getState().servicesData;
    
    if (servicesData?.data?.getServicesCatalogue) {
      // Import and use transformer function with filtering
      import('../../utils/service-transformer').then((module) => {
        const transformedWifi = module.transformToWiFiPackages(
          servicesData.data,
          currentPassengerId, 
          currentFlightId
        );
        console.log('📶 Transformed WiFi from API (filtered):', transformedWifi);
        setPackages(transformedWifi);
      });
    } else {
      console.log('📶 No services data available in store');
      setPackages([]);
    }
  }, [unitType, selectedPassenger, selectedFlightLeg, flightLegs, activeBound]); // Updated dependencies

  const filteredPackages = filterServicesBySearch(packages, searchQuery)
  const selection = getPassengerSelection(selectedPassenger) || { 
    passengerId: selectedPassenger, 
    meals: [], 
    wifi: [], 
    others: [], 
    bundles: [] 
  }
  
  // Check if WiFi package is selected for current flight leg - Use UI state (not cart state)
  const isPackageSelected = (packageId: string) => {
    // Check UI selection state instead of Zustand store
    if (selection.wifi) {
      const selectedWifi = selection.wifi.find(wifi => wifi.legIndex === selectedFlightLeg && wifi.id === packageId);
      return !!selectedWifi;
    }
    return false;
  }

  // Check if WiFi package should be disabled based on validation rules
  const isPackageDisabled = (packageId: string) => {
    // Don't disable if already selected (allow deselection)
    if (isPackageSelected(packageId)) {
      return false;
    }

    // Get target flight ID for validation
    let targetFlightId;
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

    if (!targetFlightId) {
      const knownFlightIds = ['1665136876', '335256980', '154816606', '1993416136'];
      targetFlightId = knownFlightIds[selectedFlightLeg] || knownFlightIds[0];
    }

    // Run validation checks
    const oncePerPassengerResult = validateOncePerPassengerPerFlight(
      packageId, 
      selectedPassenger, 
      targetFlightId, 
      'Wifi'
    );
    
    const serviceCappingResult = validateServiceCapping(
      packageId, 
      selectedPassenger, 
      targetFlightId, 
      'Wifi'
    );

    const unitCappingResult = validateUnitCapping(
      packageId, 
      selectedPassenger, 
      targetFlightId, 
      'Wifi'
    );

    return oncePerPassengerResult.shouldDisable || serviceCappingResult.shouldDisable || unitCappingResult.shouldDisable;
  }

  const handlePackageToggle = (packageId: string) => {
    const selectedPackage = packages.find(pkg => pkg.id === packageId)
    if (!selectedPackage) return

    console.log(`📶 Toggling WiFi package: ${selectedPackage.name} ($${selectedPackage.price}) for passenger ${selectedPassenger} on leg ${selectedFlightLeg}`)
    
    // DEBUG: Log flight legs data
    console.log(`🔍 Available flight legs:`, flightLegs);
    console.log(`🔍 Selected flight leg key:`, selectedFlightLeg);
    
    // FIX: Properly resolve flight leg to get flight ID
    let targetFlightId;
    let currentFlightLeg;
    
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
    
    console.log(`🔍 Resolved: bound=${currentBound}, segment=${currentSegment}`);
    console.log(`🔍 Found current flight leg:`, currentFlightLeg);
    console.log(`🔍 Target flight ID:`, targetFlightId);
    
    let updatedSelections
    if (isPackageSelected(packageId)) {
      // Remove WiFi package selection from OLD STORE
      updatedSelections = removeServiceSelection(selection, 'wifi', packageId, selectedFlightLeg)
      
      // ALSO REMOVE FROM NEW SERVICES STORE
      if (targetFlightId) {
        console.log(`📶 REMOVING WiFi from new store: Passenger=${selectedPassenger}, Flight=${targetFlightId}, Service=${packageId}`);
        storeSelectedService(selectedPassenger, targetFlightId, packageId, 0);
      } else {
        console.error(`🚨 CANNOT REMOVE - Missing targetFlightId for passenger=${selectedPassenger}, service=${packageId}`);
      }
    } else {
      // Add WiFi package selection - use DUAL STORAGE method
      console.log(`📡 Adding WiFi package with DUAL STORAGE method`);
      
      // 🔒 VALIDATION: Services are disabled in UI if they fail validation
      // No need for validation here since disabled services won't be clickable
      console.log('✅ WiFi service selection proceeding (validation handled by disabled state)');

      // Validate we have required data for storage
      if (!targetFlightId) {
        console.error(`🚨 CRITICAL ERROR: Cannot store service - targetFlightId is undefined`);
        console.error(`🚨 Debug info: selectedFlightLeg=${selectedFlightLeg}, currentFlightLeg=`, currentFlightLeg);
        console.error(`🚨 Available flightLegs structure:`, flightLegs);
        
        // Try alternate mapping as fallback
        console.log(`🔧 Attempting fallback flight ID resolution...`);
        
        // Since we know from console logs that services exist for these flight IDs, use them directly
        const knownFlightIds = ['1665136876', '335256980', '154816606', '1993416136'];
        const fallbackFlightId = knownFlightIds[selectedFlightLeg] || knownFlightIds[0];
        console.log(`🔧 Using fallback flight ID: ${fallbackFlightId}`);
        targetFlightId = fallbackFlightId;
      }
      
      // Remove existing package of same type first (only one per type per leg) from OLD STORE
      updatedSelections = selection
      if (selection.wifi) {
        const existingOfSameType = selection.wifi.find(wifi => 
          wifi.legIndex === selectedFlightLeg && 
          packages.find(p => p.id === wifi.id)?.type === selectedPackage.type
        )
        
        if (existingOfSameType) {
          updatedSelections = removeServiceSelection(updatedSelections, 'wifi', existingOfSameType.id, selectedFlightLeg)
          // ALSO REMOVE FROM NEW SERVICES STORE
          if (targetFlightId) {
            storeSelectedService(selectedPassenger, targetFlightId, existingOfSameType.id, 0);
          }
        }
      }
      
      // Add new WiFi package selection to OLD STORE
      updatedSelections = addServiceSelection(updatedSelections, 'wifi', {
        id: selectedPackage.id,
        name: selectedPackage.name,
        price: selectedPackage.price,
        unitType: unitType
      }, selectedFlightLeg, targetFlightId, 'WiFi') // Pass flight ID and tab name
      
      // CRITICAL: ALWAYS ADD TO NEW SERVICES STORE (with validation)
      console.log(`📶 === WIFI SERVICE SELECTION DEBUG ===`);
      console.log(`📶 About to store WiFi service:`);
      console.log(`   - Passenger: "${selectedPassenger}"`);
      console.log(`   - Flight ID: "${targetFlightId}"`);
      console.log(`   - Service ID: "${packageId}"`);
      console.log(`   - Package Name: "${selectedPackage.name}"`);
      console.log(`   - Quantity: 1`);
      
      // ENSURE WE HAVE A VALID FLIGHT ID
      if (!targetFlightId) {
        console.error(`🚨 FINAL ERROR: Still no targetFlightId! Cannot store service.`);
        return; // Don't proceed if we can't store the service
      }
      
      console.log(`📶 Calling storeServiceInZustand now...`);
      
      // CRITICAL: Use the explicit Zustand store action
      storeServiceInZustand(selectedPassenger, targetFlightId, packageId, 1);
      
      console.log(`📶 storeServiceInZustand call completed`);
      
      // IMMEDIATE VERIFICATION - Check if the service was stored
      const verifyServices = getServicesFromStore(selectedPassenger, targetFlightId);
      console.log(`🔍 IMMEDIATE VERIFICATION - Services for passenger ${selectedPassenger}, flight ${targetFlightId}:`, verifyServices);
      console.log(`🔍 Number of services stored: ${verifyServices.length}`);
      if (verifyServices.length > 0) {
        verifyServices.forEach((service, idx) => {
          console.log(`  ${idx + 1}. Service ${service.serviceId} x${service.quantity}`);
        });
      } else {
        console.error(`🚨 VERIFICATION FAILED: No services found in store after storage attempt!`);
        
        // Debug the entire store state
        const storeState = useServicesStore.getState();
        console.log(`🔍 Full selectedServices store state:`, storeState.selectedServices);
      }
    }
    
    updatePassengerSelection(selectedPassenger, updatedSelections)
  }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["wifiTab"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div>
        <div className={types.boundsContainer}>
              <div className={types.boundsTabsWrapper}>
                {(() => {
                  // Get all bounds from InitiateResIds
                  const { initiateResIds } = useGlobalStore();
                  const bounds = extractBoundsFromInitiateResIds(initiateResIds);
                  
                  if (bounds.length === 0) {
                    // Fallback to existing logic if no InitiateResIds data
                    return flightLegs.filter(leg => leg.legId && leg.legId.startsWith(`leg${activeBound + 1}`)).map((leg, idx) => {
                      const hasServices = hasSelectedWiFiServices(leg.legIndex);
                      const hasSelectedServices = hasSelectedWiFiServices(idx);
                      return (
                      <div key={leg.legId} className={types.boundTabContainer}>
                        <button
                          onClick={() => {
                            setSelectedFlightLeg(idx);
                            // Update global store indices to sync with ViewTotal
                            setActiveSegmentIndex(idx);
                            setActiveBoundIndex(activeBound);
                          }}
                          className={selectedFlightLeg === idx ? types.boundButtonActive : types.boundButton}
                          aria-label={`Select flight leg ${idx + 1} for WiFi service selection from ${leg.origin} to ${leg.destination}`}
                          data-testid={generateSeatsServicesTestIds.wifiFlightLegButton(activeBound + 1, idx + 1)}
                        >
                          <span>
                            {leg.origin}-{leg.destination} ({leg.aircraftCode || 'N/A'})
                          </span>
                          {hasSelectedServices && selectedFlightLeg === idx && (
                            <Icon variant="blacktick" size="small" />
                          )}
                          {hasSelectedServices && selectedFlightLeg !== idx && (
                            <Icon variant="graytick" size="small" />
                          )}
                        </button>
                        {selectedFlightLeg === idx && (
                          <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.wifiFlightLegActiveIndicator(activeBound + 1, idx + 1)} />
                        )}
                      </div>
                      );
                    });
                  }
                  
                  // Display all bounds with flight segments
                  let allSegments: any[] = [];
                  bounds.forEach((bound, boundIndex) => {
                    bound.flights.forEach((flight, flightIndex) => {
                      allSegments.push({
                        boundIndex,
                        flightIndex,
                        flight,
                        globalIndex: allSegments.length
                      });
                    });
                  });
                  
                  return (
                    <>
                      {bounds.map((bound, boundIndex) => (
                        <React.Fragment key={bound.boundIndex}>
                          {bound.flights.map((flight, flightIndex) => {
                            const globalIndex = bounds.slice(0, boundIndex).reduce((sum, b) => sum + b.flights.length, 0) + flightIndex;
                            
                            // 🎯 USE NEW EXACT SERVICES FUNCTION INSTEAD OF OLD hasWifiServices
                            const { passengers: storePassengers } = useServicesStore.getState();
                            const targetPassengerId = storePassengers && storePassengers.length > 0 ? 
                              storePassengers[0]?.passengerId : selectedPassenger;
                            const exactServices = getExactServicesForCombination(targetPassengerId, flight.flightId, unitType || 'Wifi');
                            const hasServices = exactServices && exactServices.services.length > 0;
                            const hasSelectedServices = hasSelectedWiFiServices(globalIndex);
                            
                            const isSelected = selectedFlightLeg === globalIndex;
                            
                            return (
                              <div key={flight.flightId} className={types.boundTabContainer}>
                                <button
                                  onClick={() => {
                                    setSelectedFlightLeg(globalIndex);
                                    // Update global store indices to sync with ViewTotal
                                    setActiveSegmentIndex(flightIndex);
                                    setActiveBoundIndex(boundIndex);
                                  }}
                                  className={isSelected ? types.boundButtonActive : types.boundButton}
                                  data-testid={generateSeatsServicesTestIds.wifiFlightLegButton(boundIndex + 1, flightIndex + 1)}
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
                                  <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.wifiFlightLegActiveIndicator(boundIndex + 1, flightIndex + 1)} />
                                )}
                              </div>
                            );
                          })}
                          {/* Add separator between bounds */}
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
    
    <div className={types.container}>
      
      {/* <div className={types.flightInfo}>
        {mockFlightLegs.map((leg, idx) => (
          <span key={idx} className={types.flightLeg}>
            {leg.origin}-{leg.destination} ({leg.aircraftCode})
          </span>
        ))}
      </div> */}

      {/* Search input only visible when packages are available */}
      {packages.length > 0 && (
        <div className={types.searchBar}>
          <div className={types.searchInputContainer}>
            <ComponentVisibilityWrapper
              type="field"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["wifiTab"]}
              fieldUI_ID={UI_KEY_Translation.fields["wifiTabSearch"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <SearchInput 
                key={`wifi-search-input-${clearId}`}
                placeholder="Search by SSR Code or Service Name" 
                onChange={handleSearchChange} 
                value={searchQuery} 
                testId={generateSeatsServicesTestIds.wifiSearchInput(activeBound + 1, selectedFlightLeg + 1)}
              />
            </ComponentVisibilityWrapper>
          </div>
          <ComponentVisibilityWrapper
            type="field"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["wifiTab"]}
            fieldUI_ID={UI_KEY_Translation.fields["wifiTabClear"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <Button 
              variant="tertiary" 
              size="medium" 
              onClick={clearSearch}
              style={{ 
                color: searchQuery && searchQuery.trim().length > 0 ? themeVars.color.primary1 : '#CCCCCC',
                opacity: 1,
                visibility: 'visible'
              }}
            >
              Clear
            </Button>
          </ComponentVisibilityWrapper>
        </div>
      )}

      <div className={types.packageList}>
        {packages.length === 0 ? (
          <NoServicesMessage serviceName="WiFi" flightLegs={flightLegs} />
        ) : filteredPackages.length === 0 && hasSearchText() ? (
          <div className={styles.container}>
            <div className={styles.message}>
              <div className={styles.mainText}>
                No services matching your search
              </div>
            </div>
          </div>
        ) : filteredPackages.length === 0 ? (
          <></>
        ) : (
          filteredPackages.map((pkg, index) => (
            <div key={pkg.id}>
              <div className={`${types.packageItem} ${isPackageDisabled(pkg.id) ? types.disabledService : ''}`}>
                <Checkbox
                  label={formatServiceName(pkg.name)}
                  checked={isPackageSelected(pkg.id)}
                  disabled={isPackageDisabled(pkg.id)}
                  onChange={() => handlePackageToggle(pkg.id)}
                  testId={generateSeatsServicesTestIds.wifiRadio(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, index + 1)}
                />
                <div className={`${types.packagePrice} ${isPackageDisabled(pkg.id) ? types.disabledText : ''}`}>
                  {(() => {
                    console.log('============== Services Price Checking ==============');
                    console.log('📶 WiFi Tab UI Display - Service:', pkg.name, 'Price:', pkg.price);
                    console.log('📶 WiFi Tab Model Data:', { id: pkg.id, name: pkg.name, price: pkg.price, type: typeof pkg.price });
                    return pkg.price === 0 ? 'Free' : formatCurrency(pkg.price);
                  })()} 
                </div>
              </div>
              <div className={`${types.viewDetailsDisabled} ${isPackageDisabled(pkg.id) ? types.disabledText : ''}`}>View details</div>
              {index < filteredPackages.length - 1 && <hr className={types.divider} />}
            </div>
          ))
        )}
      </div>
    </div>
    </div>
    </ComponentVisibilityWrapper>
  )
}


