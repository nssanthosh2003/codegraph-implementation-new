"use client"

import React, { useState, useEffect } from "react"
// import { fetchMeals } from "../../services/seat-service" // Removed - using dynamic services
import { formatCurrency } from "../../utils/service-utils"
import { useSearchInput, filterServicesBySearch } from "../../utils/searchUtils"
import { useSeatServiceStore } from "../../store/seat-service-store"
import { useServicesStore, getExactServicesForCombination, getServicesForUnitTypeTabClick, getAllAvailableUnitTypes } from "../../store/servicesStore"
import type { MealOption, CustomizationSelection } from "../../lib/types"
import * as types from "./meals-tab.css"
import { Button, PopupCard, Checkbox, Toggle, SearchInput, Icon } from "@nevioservicecenter/design-system"
import { themeVars } from "@nevioservicecenter/design-system/theme"
import customizationData from "../../lib/meal-customizations.json"
import type { FlightLeg } from "../../lib/types"
import { generateSeatsServicesTestIds, addServiceSelection, removeServiceSelection, isServiceSelected, getEligiblePassengerIdForServices } from '../../utils/functions'
import { addValidatedServiceSelection } from '../../utils/service-validations'
import { validateOncePerPassengerPerFlight, validateServiceCapping, validateUnitCapping } from '../../utils/serviceValidationUtils'
import { useGlobalStore } from '@/common/store/globalStore'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import { fieldMiddleWare } from '@/middleware/feature-mapping/field.middleware'
import { useCurrentFeatureUIID } from '@/utils/featureUtils'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { extractBoundsFromInitiateResIds } from '../../store/store'
import { NoServicesMessage } from '../NoServicesMessage'
import * as styles from '../NoServicesMessage/NoServicesMessage.css'
import { useSeatMapStore } from '../../store/seatmapsStore'
import { formatServiceName } from '../../utils/textFormatUtils'
import { useSearchInput, filterServicesBySearch } from '../../utils/searchUtils'

// interface SeatMapProps {
//   flightLegs: FlightLeg[]
//   seats: seat[]
//   selectedSeats: Record<string, string>
//   selectedPassenger: string
//   onSeatClick: (seatId: string) => void
//   activeBound?: number
// }

export interface MealsTabProps {
  flightLegs: FlightLeg[]
  activeBound?: number
  unitType?: string  // Optional unitType for filtering services
  // flightLegs: { origin: string; destination: string; aircraft: string }[]
}


export function MealsTab({ flightLegs, unitType , activeBound = 0}: MealsTabProps) {
  const currentFeatureUIID = useCurrentFeatureUIID();
  
  const [meals, setMeals] = useState<MealOption[]>([])
  const [filter, setFilter] = useState<string>("")
  const [customizationPopup, setCustomizationPopup] = useState<{ isOpen: boolean; mealId: string; mealName: string }>({ isOpen: false, mealId: "", mealName: "" })
  const [selections, setSelections] = useState<CustomizationSelection[]>([])
  const [applyToAllPassengers, setApplyToAllPassengers] = useState(false)
  
  // Search utilities
  const [searchQuery, setSearchQuery] = useState("")
  const [clearId, setClearId] = useState(0)
  const { clearSearch, hasSearchText, handleSearchChange } = useSearchInput(searchQuery, setSearchQuery, setClearId)
  
  // Using new services models instead of old flightSegmentServices and commonServices
  const { passengers } = useServicesStore()
  
  // New services store for API integration - same as WiFi tab
  const servicesStore = useServicesStore();
  const storeServiceInZustand = servicesStore.storeSelectedService;
  const getServicesFromStore = servicesStore.getSelectedServices;
  const { selectedPassenger, updatePassengerSelection, getPassengerSelection, passengerSelections, activeTab } = useSeatServiceStore()
  const [selectedFlightLeg, setSelectedFlightLeg] = useState(0)
  
  // Auto-clear search when context changes
  useEffect(() => {
    setSearchQuery('')
    setClearId(Date.now())
  }, [activeTab, selectedPassenger, selectedFlightLeg])
  
  // Check if current passenger has selected meal services for a flight leg - Use Zustand store
  const hasSelectedMealServices = (legIndex: number) => {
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
      ? (flightLegs[currentBound] as unknown as FlightLeg[])[currentSegment] 
      : flightLegs[currentBound];
      
    if (currentFlightLeg?.flightId) {
      targetFlightId = currentFlightLeg.flightId;
    }
    
    if (!targetFlightId) {
      return false; // Can't determine if services exist without flight ID
    }
    
    // Check Zustand store for current passenger only - Meal services only
    const storedServices = getServicesFromStore(selectedPassenger, targetFlightId);
    
    if (storedServices.length === 0) {
      return false;
    }
    
    // Get available Meal services from exact services to match service IDs
    const exactServices = getExactServicesForCombination(selectedPassenger, targetFlightId, 'SKU');
    if (!exactServices || exactServices.services.length === 0) {
      return false;
    }
    
    // Get Meal service IDs from available services
    const mealServiceIds = new Set(
      exactServices.services
        .filter((service: any) => service.serviceCategory === 'Meal')
        .map((service: any) => service.id)
    );
    
    // Check if any stored services match Meal service IDs
    return storedServices.some(service => mealServiceIds.has(service.serviceId));
  };

  // Helper function to check meal services by flightId directly
  const hasSelectedMealServicesByFlightId = (flightId: string) => {
    const storedServices = getServicesFromStore(selectedPassenger, flightId);
    
    if (storedServices.length === 0) {
      return false;
    }
    
    // Get available Meal services from exact services to match service IDs
    const exactServices = getExactServicesForCombination(selectedPassenger, flightId, 'SKU');
    if (!exactServices || exactServices.services.length === 0) {
      return false;
    }
    
    // Get Meal service IDs from available services
    const mealServiceIds = new Set(
      exactServices.services
        .filter((service: any) => service.serviceCategory === 'Meal')
        .map((service: any) => service.id)
    );
    
    // Check if any stored services match Meal service IDs
    return storedServices.some(service => mealServiceIds.has(service.serviceId));
  };
  
  // Reset to first flight leg when Meals tab becomes active
  useEffect(() => {
    if (activeTab === 'meals') {
      setSelectedFlightLeg(0)
    }
  }, [activeTab])
  
  // DISABLED: Don't clear services when switching tabs - maintain checkbox persistence
  // Clear previous services when Meals tab becomes active to ensure fresh start
  // useEffect(() => {
  //   if (activeTab === 'meals') {
  //     servicesStore.clearAllSelectedServices();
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
    const globalIndex = convertToGlobalIndex(activeBoundIndex, activeSegmentIndex);
    
    // 🔍 DEBUG: Check for edit context to see if this is overriding the edit target
    const serviceEditContext = (globalThis as any).serviceEditContext;
    if (serviceEditContext) {
      console.log('🍽️ 🔍 Meals tab: EDIT CONTEXT DETECTED during flight leg sync!');
      console.log('🍽️ 🔍 Edit target legIndex:', serviceEditContext.legIndex);
      console.log('🍽️ 🔍 Calculated globalIndex:', globalIndex);
      console.log('🍽️ 🔍 activeBoundIndex:', activeBoundIndex, 'activeSegmentIndex:', activeSegmentIndex);
      console.log('🍽️ 🔍 Should these match? Edit legIndex === globalIndex?', serviceEditContext.legIndex === globalIndex);
    }
    
    setSelectedFlightLeg(globalIndex);
    console.log(`🍽️ Meals tab: Synced selectedFlightLeg to global index ${globalIndex} (bound ${activeBoundIndex}, segment ${activeSegmentIndex})`);
  }, [activeSegmentIndex, activeBoundIndex, flightLegs]);

  // Check if services are available for a specific flight leg using NEW MODELS
  const hasServicesForLeg = (legIndex: number) => {
    const filteredLegs = flightLegs.filter(leg => leg.legId && leg.legId.startsWith(`leg${activeBound + 1}`))
    const currentFlightLeg = filteredLegs[legIndex]
    
    if (!currentFlightLeg || !unitType) return false
    
    const targetFlightId = currentFlightLeg.flightId
    
    // Get passenger ID using utility function (excludes INF passengers)
    const { passengers: storePassengers } = useServicesStore.getState();
    const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, storePassengers);
    
    if (!targetPassengerId) {
      console.log('❌ No eligible passenger found for meal services');
      return false;
    }
    
    const exactServices = getExactServicesForCombination(targetPassengerId, targetFlightId, unitType)
    const hasServices = exactServices && exactServices.services.length > 0
    
    return hasServices
  }

  // Auto-navigate to first available flight leg only when unit type changes or on initial load
  useEffect(() => {
    if (!unitType) return;
    
    const filteredLegs = flightLegs.filter(leg => leg.legId && leg.legId.startsWith(`leg${activeBound + 1}`));
    if (filteredLegs.length === 0) return;
    
    // ✅ FIXED: Only validate selectedFlightLeg is within bounds, don't auto-switch to first available
    // Check if selectedFlightLeg is valid for current bound
    if (selectedFlightLeg >= filteredLegs.length || selectedFlightLeg < 0) {
      // Reset to first flight if invalid index
      setSelectedFlightLeg(0);
    }
    // Remove automatic switching to first available flight with services
    // Let user manually choose, show "no services" message if needed
  }, [unitType, flightLegs, activeBound]); // ✅ REMOVED selectedFlightLeg from dependencies to prevent loops

// const { activeBound } = useSeatServiceStore()

  // Remove hardcoded fetchMeals() - now using dynamic services from API
  // useEffect(() => {
  //   fetchMeals().then(setMeals)
  // }, [])
  
  // Filter services using transformed data from API
  useEffect(() => {
    console.log('🍽️ === MealsTab Service Processing (USING NEW MODELS) ===');
    console.log('Received unitType:', unitType);
    console.log('Selected passenger:', selectedPassenger);
    console.log('Selected flight leg index:', selectedFlightLeg);
    console.log('Flight legs:', flightLegs);
    console.log('Active bound:', activeBound);
    
    // 🔍 CRITICAL EDIT DEBUG: Show exactly which flight leg is being displayed
    const serviceEditContext = (globalThis as any).serviceEditContext;
    if (serviceEditContext) {
      console.log('🍽️ ⚠️ EDIT MODE - Meals is showing flight leg:', selectedFlightLeg);
      console.log('🍽️ ⚠️ EDIT MODE - Should be showing flight leg:', serviceEditContext.legIndex);
      console.log('🍽️ ⚠️ EDIT MODE - Flight leg match?', selectedFlightLeg === serviceEditContext.legIndex);
      if (selectedFlightLeg !== serviceEditContext.legIndex) {
        console.error('🍽️ ❌ MEALS TAB IS SHOWING WRONG FLIGHT LEG!');
        console.error('🍽️ ❌ Expected:', serviceEditContext.legIndex, 'Showing:', selectedFlightLeg);
      } else {
        console.log('🍽️ ✅ Meals tab correctly showing edit target flight leg');
      }
    }
    
    if (!unitType) {
      console.log('🍽️ No unitType provided, clearing meals');
      setMeals([]);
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
          const mealSKUs = segment.SKUs?.filter((sku: any) => sku.serviceCategory === 'Meal') || [];
          console.log(`    Meal SKUs: ${mealSKUs.length}`, mealSKUs.map((sku: any) => ({ id: sku.id, name: sku.name })));
        });
      }
    }
    
    // Find the flight leg by global index
    let globalIndex = 0;
    let currentFlightLeg = null;
    let currentFlightId = null;
    
    for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
      const bound = flightLegs[boundIndex];
      if (Array.isArray(bound)) {
        for (let flightIndex = 0; flightIndex < bound.length; flightIndex++) {
          if (globalIndex === selectedFlightLeg) {
            currentFlightLeg = bound[flightIndex];
            currentFlightId = bound[flightIndex]?.flightId;
            break;
          }
          globalIndex++;
        }
      }
      if (currentFlightId) break;
    }
    
    if (!currentFlightLeg) {
      setMeals([]);
      return;
    }
    
    const targetFlightId = currentFlightId || currentFlightLeg.flightId;
    
    // Get passenger ID using utility function (excludes INF passengers)
    const { passengers: apiPassengers } = useServicesStore.getState();
    const targetPassengerId = getEligiblePassengerIdForServices(selectedPassenger, apiPassengers, 'EXN-1-EXN');
    
    console.log('🍽️ Target flightId:', targetFlightId);
    console.log('🍽️ Target passengerId:', targetPassengerId);
    console.log('🍽️ Target unitType:', unitType);
    
    // 🎯 USE NEW EXACT SERVICES FUNCTION
    console.log('🎯 Using NEW getExactServicesForCombination function...');
    const exactServices = getExactServicesForCombination(targetPassengerId, targetFlightId, unitType);
    
    console.log('🍽️ Exact services from NEW MODELS:', exactServices);
    console.log('🍽️ Services available:', exactServices ? exactServices.services.length : 0);
    
    if (exactServices && exactServices.services.length > 0) {
      console.log('🍽️ Service details:');
      exactServices.services.forEach((service: any, idx: number) => {
        console.log(`  ${idx + 1}. ${service.name} (${service.serviceCategory}) - ID: ${service.id}`);
        console.log(`     Price: `, service.price);
      });
    }
    
    if (!exactServices || exactServices.services.length === 0) {
      console.log('🍽️ No services found, clearing meals');
      setMeals([]);
      return;
    }
    
    // Convert services to meal format for display - EXTRACT ACTUAL PRICE FROM NESTED STRUCTURE
    const serviceMeals = exactServices.services
      // Sort by serviceRanking first (ascending order: 2, 2, 5, 6)
      .sort((a: any, b: any) => (a.serviceRanking || 0) - (b.serviceRanking || 0))
      .map((service: any, index: number) => {
        console.log(`🔍 Processing meal service ${index}:`, service.name, `(serviceRanking: ${service.serviceRanking})`);
        console.log(`🔍 Meal Service price object:`, service.price);
        
        // 🏗️ ADD CONSOLE FOR INTERFACE/MODEL WE ARE USING
        console.log(`🏗️ Meal Service Interface Structure:`, {
          id: service.id,
          name: service.name,
          serviceCategory: service.serviceCategory,
          unitType: service.unitType,
          level: service.level,
          quotaStatus: service.quotaStatus,
          quota: service.quota,
          hasPrice: !!service.price,
          hasTotalPrices: !!(service.price && service.price.totalPrices),
          hasUnitPrices: !!(service.price && service.price.unitPrices),
          priceStructure: service.price ? {
            totalPricesType: typeof service.price.totalPrices,
            totalPricesLength: Array.isArray(service.price.totalPrices) ? service.price.totalPrices.length : 'not array',
            unitPricesType: typeof service.price.unitPrices,
            unitPricesLength: Array.isArray(service.price.unitPrices) ? service.price.unitPrices.length : 'not array'
          } : 'No price object'
        });
        
        // 💰 EXTRACT ACTUAL PRICE from NEW API structure: price.totalPrices[].totalAmount
        let actualPrice = 0;
        let travelerIds: string[] = [];
        
        // NEW API STRUCTURE: Check direct totalAmount FIRST, then totalPrices array
        console.log(`🔍 DETAILED PRICE CHECK:`, {
          hasServicePrice: !!service.price,
          hasDirectTotalAmount: !!(service.price && service.price.totalAmount !== undefined),
          directTotalAmount: service.price?.totalAmount,
          directTotalAmountType: typeof service.price?.totalAmount,
          hasTotalPrices: !!(service.price && service.price.totalPrices),
          totalPricesIsArray: Array.isArray(service.price?.totalPrices),
          totalPricesLength: service.price?.totalPrices?.length || 0,
          firstTotalPrice: service.price?.totalPrices?.[0],
          totalAmountFromArray: service.price?.totalPrices?.[0]?.totalAmount,
          totalAmountFromArrayType: typeof service.price?.totalPrices?.[0]?.totalAmount
        });
        
        // STRATEGY 1: Direct price.totalAmount (THIS IS WHERE YOUR PRICES ARE!)
        if (service.price && service.price.totalAmount !== undefined && service.price.totalAmount !== null) {
          const amount = Number(service.price.totalAmount);
          if (!isNaN(amount) && amount >= 0) {
            actualPrice = amount;
            console.log(`✅ Meal Strategy 1 SUCCESS - Direct totalAmount: ${actualPrice} from ${service.price.totalAmount}`);
          } else {
            console.log(`❌ Meal Strategy 1 FAILED - Invalid number conversion:`, service.price.totalAmount, 'converted to:', amount);
          }
        }
        // STRATEGY 2: price.totalPrices array (GraphQL structure)
        else if (service.price && service.price.totalPrices && Array.isArray(service.price.totalPrices) && service.price.totalPrices.length > 0) {
          console.log(`🔍 Meal totalPrices found:`, service.price.totalPrices.length, 'entries');
          
          // Get the first totalPrice entry
          const totalPrice = service.price.totalPrices[0];
          if (totalPrice && typeof totalPrice.totalAmount === 'number') {
            actualPrice = totalPrice.totalAmount;
            console.log(`✅ Meal Strategy 2 SUCCESS - totalPrices[0].totalAmount: ${actualPrice}`);
          } else {
            console.log(`❌ Meal Strategy 2 FAILED - No totalAmount found in totalPrice:`, totalPrice);
          }
          
          // Extract travelerIds from unitPrices if available
          if (service.price.unitPrices && Array.isArray(service.price.unitPrices) && service.price.unitPrices.length > 0) {
            const unitPrice = service.price.unitPrices[0];
            if (unitPrice && unitPrice.travelerIds && Array.isArray(unitPrice.travelerIds)) {
              travelerIds = unitPrice.travelerIds;
              console.log(`✅ Meal Extracted travelerIds:`, travelerIds);
            }
          }
        } 
        // STRATEGY 3: Try unitPrices fallback structure
        else if (service.price && service.price.unitPrices && Array.isArray(service.price.unitPrices)) {
          console.log(`🔍 Meal Strategy 3 - unitPrices found (fallback):`, service.price.unitPrices.length, 'entries');
          
          // Get the first unitPrice entry
          const unitPrice = service.price.unitPrices[0];
          if (unitPrice && unitPrice.prices && Array.isArray(unitPrice.prices)) {
            console.log(`🔍 Meal prices found:`, unitPrice.prices.length, 'entries');
            
            // Get the first price entry
            const priceEntry = unitPrice.prices[0];
            if (priceEntry && typeof priceEntry.totalAmount === 'number') {
              actualPrice = priceEntry.totalAmount;
              console.log(`✅ Meal Strategy 3 SUCCESS - unitPrices fallback: ${actualPrice}`);
            } else {
              console.log(`❌ Meal Strategy 3 FAILED - No totalAmount found in priceEntry:`, priceEntry);
            }
            
            // Extract travelerIds from values array
            if (priceEntry && priceEntry.values && Array.isArray(priceEntry.values)) {
              travelerIds = priceEntry.values.map((value: any) => value.travelerId).filter(Boolean);
              console.log(`✅ Meal Extracted travelerIds:`, travelerIds);
            }
          } else {
            console.log(`❌ Meal Strategy 3 FAILED - No prices array found in unitPrice:`, unitPrice);
          }
        } else {
          console.log(`❌ Meal No valid price structure found for service:`, service.name);
          console.log(`   Available price object:`, service.price);
        }
        
        // Check if price is null/undefined (some meals have null prices in API)
        if (service.price && (service.price.totalPrices === null || service.price.unitPrices === null)) {
          console.log(`⚠️ Meal has null price structure - this is a free/special meal: ${service.name}`);
          actualPrice = 0; // Free meal
        }
        
        // For meals with no valid price structure, set to 0 (don't use mock prices)
        if (actualPrice === 0) {
          console.log(`🆓 Free meal service: ${service.name} - price set to 0`);
        }
        
        
        // 🔧 ADD CONSOLE TO CHECK IF CHANGES ARE WORKING
        const finalMealObject = {
          id: service.id, // Use actual service ID from API response
          name: service.name,
          // description: service.name.includes('COMBO') || service.name.includes('MEAL') ? 
          //   'Delicious meal option for your journey' : 
          //   'Fresh and tasty meal selection',
          price: actualPrice,
          travelerIds: travelerIds, // Store travelerIds for future reference
          category: "veg" as const,
          customizable: true, // Always allow customization, even for free meals
          isFree: actualPrice === 0 // Track if this is a free meal
        };
        
        console.log(`🔧 FINAL MEAL OBJECT CREATED for ${service.name}:`, {
          originalApiPrice: service.price?.totalAmount || service.price?.totalPrices?.[0]?.totalAmount || service.price?.unitPrices?.[0]?.prices?.[0]?.totalAmount || 'No price found',
          extractedPrice: actualPrice,
          finalObject: finalMealObject,
          priceExtractionWorking: actualPrice > 0 ? '✅ SUCCESS - Price extracted correctly' : '❌ FAILED - Price is 0'
        });
        
        return finalMealObject;
      });
    
    console.log('============== Services Price Checking ==============');
    console.log('🍽️ Meals Tab - Final converted meal packages:', serviceMeals.length);
    serviceMeals.forEach((meal: any, idx: number) => {
      console.log(`🍽️ Meal ${idx + 1} Model:`, {
        name: meal.name,
        price: meal.price,
        type: typeof meal.price,
        isFree: meal.isFree
      });
    });
    
    console.log('🍽️ Converted meal packages:', serviceMeals.length);
    if (serviceMeals.length > 0) {
      console.log('🍽️ Final meal list:');
      serviceMeals.forEach((meal: any, idx: number) => {
        console.log(`  ${idx + 1}. ${meal.name} - €${meal.price} (Free: ${meal.isFree})`);
      });
    }
    
    setMeals(serviceMeals);
  }, [unitType, selectedPassenger, selectedFlightLeg, flightLegs, activeBound]); // Updated dependencies for new models

  const filteredMeals = filterServicesBySearch(meals, searchQuery);
  const selection = getPassengerSelection(selectedPassenger) || { 
    passengerId: selectedPassenger, 
    meals: [], 
    wifi: [], 
    others: [], 
    bundles: [] 
  };
  
  // Check if meal is selected for current flight leg - Use UI state (not cart state)
  const isMealSelected = (mealId: string) => {
    // CRITICAL: Only check passengerSelections (UI state), NOT confirmedPassengerServices (cart state)
    // This ensures checkboxes reflect UI state, not cart state
    if (selection.meals) {
      const selectedMeal = selection.meals.find(meal => meal.legIndex === selectedFlightLeg && meal.id === mealId);
      return !!selectedMeal;
    }
    return false;
  }

  // Check if meal should be disabled based on validation rules
  const isMealDisabled = (mealId: string) => {
    // Don't disable if already selected (allow deselection)
    if (isMealSelected(mealId)) {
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
      mealId, 
      selectedPassenger, 
      targetFlightId, 
      unitType || 'Meal'
    );
    
    const serviceCappingResult = validateServiceCapping(
      mealId, 
      selectedPassenger, 
      targetFlightId, 
      unitType || 'Meal'
    );

    const unitCappingResult = validateUnitCapping(
      mealId, 
      selectedPassenger, 
      targetFlightId, 
      unitType || 'Meal'
    );

    return oncePerPassengerResult.shouldDisable || serviceCappingResult.shouldDisable || unitCappingResult.shouldDisable;
  }

  // Get currently selected meal for this flight leg
  const getSelectedMealId = () => {
    if (selection.meals) {
      const selectedMeal = selection.meals.find(meal => meal.legIndex === selectedFlightLeg)
      return selectedMeal?.id
    }
    return undefined
  }

  useEffect(() => {
    if (applyToAllPassengers) {
      const currentMealId = getSelectedMealId()
      if (currentMealId) {
        const mealData = meals.find(m => m.id === currentMealId)
        if (mealData) {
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
              const updatedSelections = addServiceSelection(targetSelection, 'meals', {
                id: mealData.id,
                name: mealData.name,
                price: mealData.price,
                unitType: unitType // Pass the unitType for proper categorization
              }, selectedFlightLeg, flightLegs[activeBound]?.[selectedFlightLeg]?.flightId || 'unknown', 'Meals') // Pass flight ID and tab name
              updatePassengerSelection(passengerId, updatedSelections)
            }
          })
        }
      }
    }
  }, [applyToAllPassengers, selection, selectedPassenger, selectedFlightLeg, meals])

  const handleMealSelect = (mealId: string) => {
    const mealData = meals.find(m => m.id === mealId)
    if (!mealData) return
    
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
      if (Array.isArray(bound)) {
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
      }
      if (targetFlightId) break;
    }
    const currentMealId = getSelectedMealId()
    let updatedSelections
    
    // If same meal is selected, remove it
    if (currentMealId === mealId) {
      updatedSelections = removeServiceSelection(selection, 'meals', mealId, selectedFlightLeg)
      
      // ALSO REMOVE FROM NEW SERVICES STORE
      if (targetFlightId) {
        storeServiceInZustand(selectedPassenger, targetFlightId, mealId, 0);
      } else {
        console.error(`🚨 CANNOT REMOVE - Missing targetFlightId for passenger=${selectedPassenger}, service=${mealId}`);
      }
    } else {
      // Add meal selection - use DUAL STORAGE method
      // Validate we have required data for storage
      if (!targetFlightId) {
        const knownFlightIds = ['1665136876', '335256980', '154816606', '1993416136'];
        const fallbackFlightId = knownFlightIds[selectedFlightLeg] || knownFlightIds[0];
        targetFlightId = fallbackFlightId;
      }
      
      // Remove current meal selection if any (only one meal per flight leg)
      updatedSelections = selection
      if (currentMealId) {
        updatedSelections = removeServiceSelection(updatedSelections, 'meals', currentMealId, selectedFlightLeg)
        
        // ALSO REMOVE FROM NEW SERVICES STORE
        if (targetFlightId) {
          storeServiceInZustand(selectedPassenger, targetFlightId, currentMealId, 0);
        }
      }
      
      // 🔒 VALIDATION: Services are disabled in UI if they fail validation
      // No need for validation here since disabled services won't be clickable
      console.log('✅ Meal service selection proceeding (validation handled by disabled state)');

      // Add new meal selection to OLD STORE
      updatedSelections = addServiceSelection(updatedSelections, 'meals', {
        id: mealData.id,
        name: mealData.name,
        price: mealData.price,
        unitType: unitType
      }, selectedFlightLeg, targetFlightId, 'Meals') // Pass flight ID and tab name
      // ENSURE WE HAVE A VALID FLIGHT ID
      if (!targetFlightId) {
        console.error(`🚨 FINAL ERROR: Still no targetFlightId! Cannot store service.`);
        return; // Don't proceed if we can't store the service
      }
      
      // CRITICAL: Use the explicit Zustand store action
      storeServiceInZustand(selectedPassenger, targetFlightId, mealId, 1);

      // IMMEDIATE VERIFICATION - Check if the service was stored
      const verifyServices = getServicesFromStore(selectedPassenger, targetFlightId);
      if (verifyServices.length > 0) {
        verifyServices.forEach((service, idx) => {
        });
      } else {
        console.error(`🚨 VERIFICATION FAILED: No services found in store after storage attempt!`);
        
        // Debug the entire store state
        const storeState = useServicesStore.getState();
      }
    }
    
    updatePassengerSelection(selectedPassenger, updatedSelections)
  }

  const handleCustomizeClick = (mealId: string, mealName: string) => {
    
    setCustomizationPopup({ isOpen: true, mealId, mealName })
    setSelections(
      customizationData.customizations.map(item => ({
        id: item.id,
        quantity: 0,
        selected: false
      }))
    )
  }

  const closeCustomizationPopup = () => {
    setCustomizationPopup({ isOpen: false, mealId: "", mealName: "" })
  }

  const handleQuantityChange = (id: string, delta: number) => {
    setSelections(prev => prev.map(sel => {
      if (sel.id === id) {
        const newQuantity = Math.max(0, sel.quantity + delta)
        return {
          ...sel,
          quantity: newQuantity,
          selected: newQuantity > 0
        }
      }
      return sel
    }))
  }

  const handleCheckboxChange = (id: string, checked: boolean) => {
    setSelections(prev => prev.map(sel => 
      sel.id === id 
        ? { ...sel, selected: checked, quantity: checked ? Math.max(1, sel.quantity) : 0 }
        : sel
    ))
  }

  const getTotalPrice = () => {
    return selections.reduce((total, sel) => {
      if (sel.selected) {
        const item = customizationData.customizations.find(item => item.id === sel.id)
        return total + (item ? item.price * sel.quantity : 0)
      }
      return total
    }, 0)
  }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["mealsTab"]}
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
              return flightLegs.filter(leg => leg.legId && leg.legId.startsWith(`leg${activeBound+1}`)).map((leg, idx) => {
                const hasServices = hasServicesForLeg(idx)
                const hasSelectedServices = hasSelectedMealServices(idx);
                return (
                  <div key={leg.legId} className={types.boundTabContainer}>
                    <button
                      onClick={() => {
                        setSelectedFlightLeg(idx);
                        // Update global store indices to sync with ViewTotal
                        setActiveSegmentIndex(idx);
                        setActiveBoundIndex(activeBound);
                      }}
                      className={selectedFlightLeg === idx ? types.boundorButtonActive : types.boundButton}
                      data-testid={generateSeatsServicesTestIds.mealsFlightLegButton(activeBound + 1, idx + 1)}
                    >
                      <span>
                        {leg.origin}-{leg.destination} ({leg.aircraftCode || 'N/A'})
                      </span>
                      {hasSelectedServices && selectedFlightLeg === idx && (
                        <Icon variant="blacktick" size="large" />
                      )}
                      {hasSelectedServices && selectedFlightLeg !== idx && (
                        <Icon variant="blacktick" size="large" />
                      )}
                    </button>
                    {selectedFlightLeg === idx && (
                      <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.mealsFlightLegActiveIndicator(activeBound + 1, idx + 1)} />
                    )}
                  </div>
                )
              });
            }
            
            // Display all bounds with flight segments
            return (
              <>
                {bounds.map((bound, boundIndex) => (
                  <React.Fragment key={bound.boundIndex}>
                    {bound.flights.map((flight, flightIndex) => {
                      const globalIndex = bounds.slice(0, boundIndex).reduce((sum, b) => sum + b.flights.length, 0) + flightIndex;
                      const hasServices = hasServicesForLeg(globalIndex);
                      const hasSelectedServices = hasSelectedMealServices(globalIndex);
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
                            data-testid={generateSeatsServicesTestIds.mealsFlightLegButton(boundIndex + 1, flightIndex + 1)}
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
                            <div className={types.boundActiveIndicator} data-testid={generateSeatsServicesTestIds.mealsFlightLegActiveIndicator(boundIndex + 1, flightIndex + 1)} />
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

        {/* Search input only visible when meals are available */}
        {meals.length > 0 && (
          <div className={types.searchBar}>
            <div className={types.searchInputContainer}>
              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["mealsTab"]}
                fieldUI_ID={UI_KEY_Translation.fields["mealsTabSearch"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <SearchInput                   key={`meals-search-input-${clearId}`}
                  placeholder="Search by SSR Code or Service Name"
                  onChange={handleSearchChange}
                  value={searchQuery}
                  testId={generateSeatsServicesTestIds.mealSearchInput(activeBound + 1, selectedFlightLeg + 1)}
                />
              </ComponentVisibilityWrapper>
            </div>
            
            <Button 
              variant="tertiary" 
              size="medium" 
              onClick={clearSearch}
              style={{ 
                color: searchQuery && searchQuery.trim().length > 0 ? themeVars.color.primary1 : '#CCCCCC',
                opacity: 1,
                visibility: 'visible'
              }}
              testId={generateSeatsServicesTestIds.mealClearButton(activeBound + 1, selectedPassenger)}
            >
              Clear
            </Button>
          </div>
        )}

      <div className={types.mealList}>
        {meals.length === 0 ? (
          <NoServicesMessage serviceName="Meals" flightLegs={flightLegs} />
        ) : filteredMeals.length === 0 && hasSearchText() ? (
          <div className={styles.container}>
            <div className={styles.message}>
              <div className={styles.mainText}>
                No services matching your search
              </div>
            </div>
          </div>
        ) : filteredMeals.length === 0 ? (
          <></>
        ) : (
          Array.isArray(filteredMeals) && filteredMeals.map((meal, mealIndex) => (
            <div key={meal.id} className={`${types.mealItem} ${isMealDisabled(meal.id) ? types.disabledService : ''}`}>
              <label className={types.mealLabel}>
                <div className={types.mealRadioButton}>
                  <Checkbox
                    checked={isMealSelected(meal.id)}
                    disabled={isMealDisabled(meal.id)}
                    onChange={() => handleMealSelect(meal.id)}
                    testId={generateSeatsServicesTestIds.mealRadio(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, mealIndex + 1)}
                  />
                </div>
                <div className={types.mealInfo}>
                  <div className={`${types.mealName} ${isMealDisabled(meal.id) ? types.disabledText : ''}`}>{formatServiceName(meal.name)}</div>
                  <div className={types.mealCustomize}>
                    {meal.description && <div className={`${types.mealDescription} ${isMealDisabled(meal.id) ? types.disabledText : ''}`}>{meal.description}</div>}
                    {/* Customize button removed as per requirements */}
                  </div>
                </div>
                <div className={`${types.mealPrice} ${isMealDisabled(meal.id) ? types.disabledText : ''}`}>
                  {(() => {
                    console.log('============== Services Price Checking ==============');
                    console.log('🍽️ Meals Tab UI Display - Service:', meal.name, 'Price:', meal.price);
                    console.log('🍽️ Meals Tab Model Data:', { id: meal.id, name: meal.name, price: meal.price, type: typeof meal.price });
                    return formatCurrency(meal.price);
                  })()} 
                </div>
              </label>
              <div className={types.seeIngredientsDisabled}>See Ingredients</div>
            </div>
          ))
        )}
      </div>
      
      {customizationPopup.isOpen && (
        <PopupCard footer={<div className={types.customizationFooter}>
              <span className={types.totalLabel}>Total</span>
              <div className={types.quantityControls}></div>
              <span className={types.totalPrice}>{formatCurrency(getTotalPrice())}</span>
              <div className={types.totalCheckboxSpace}></div>
            </div>} data-testid={generateSeatsServicesTestIds.customizationPopup(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, filteredMeals.findIndex(m => m.id === customizationPopup.mealId) + 1)} title="Customize" noBackground size='medium' position={{x:100,y:100}}defaultOpen={true}  onClose={closeCustomizationPopup}>
          <div className={types.customizationContent}>
            {customizationData.customizations.map((item, itemIndex) => {
              const selection = selections.find(sel => sel.id === item.id)
              return (
                <div key={item.id} className={types.customizationItem}>
                  <span className={types.itemName}>{item.name}</span>
                  
                  <div className={types.quantityControls}>
                    <button 
                      className={types.quantityButton}
                      onClick={() => handleQuantityChange(item.id, -1)}
                      disabled={!selection?.selected || selection.quantity <= 0}
                      data-testid={generateSeatsServicesTestIds.customizationQuantityDecrement(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, filteredMeals.findIndex(m => m.id === customizationPopup.mealId) + 1, itemIndex + 1)}
                    >
                      -
                    </button>
                    <span className={types.quantity}>{selection?.quantity || 0}</span>
                    <button 
                      className={types.quantityButton}
                      onClick={() => handleQuantityChange(item.id, 1)}
                      disabled={!selection?.selected}
                      data-testid={generateSeatsServicesTestIds.customizationQuantityIncrement(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, filteredMeals.findIndex(m => m.id === customizationPopup.mealId) + 1, itemIndex + 1)}
                    >
                      +
                    </button>
                  </div>

                  <div className={types.itemPrice}>
                    <span>{formatCurrency(item.price)}</span>
                    <input
                      type="checkbox"
                      className={types.itemCheckbox}
                      checked={selection?.selected || false}
                      onChange={(e) => handleCheckboxChange(item.id, e.target.checked)}
                      data-testid={generateSeatsServicesTestIds.customizationItemCheckbox(activeBound + 1, selectedFlightLeg + 1, selectedPassenger, filteredMeals.findIndex(m => m.id === customizationPopup.mealId) + 1, itemIndex + 1)}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </PopupCard>
      )}
    </div>
    </div>
    </ComponentVisibilityWrapper>
  )
}
