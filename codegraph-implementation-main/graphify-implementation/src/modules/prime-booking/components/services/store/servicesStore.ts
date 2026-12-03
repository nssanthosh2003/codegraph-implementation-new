// servicesStore.ts
// Store and model for services API response

import { create } from 'zustand';
import { transformToBoundAndFlightServices } from './store';
import { 
  ServiceItem, 
  BoundLevelServices, 
  FlightLevelServices,
  SelectedServices,
  ServicesResponse,
  SelectedServiceItem,
  ServiceAPIRequest,
  CompleteAPIRequest,
  TravellerInput,
  TravellerServiceInput,
  TravellerSeatInput,
  ServiceInput,
  // Existing functions
  storeSelectedService,
  getSelectedServices,
  clearSelectedServices,
  buildServiceAPIRequest,
  buildCompleteAPIRequest,
  buildCompleteAPIRequestWithSeats,
  storeServiceResponse,
  getServiceResponse,
  clearServiceResponses,
  // Service status management functions (will use store methods instead)
  ServiceStatus,
  // Import the actual helper functions
  markServicesAsConfirmed,
  removeSelectedService,
  getServicesForAPI,
  getServicesByStatus,
  cleanupAfterAPISuccess,
  // Edit mode interfaces and functions
  EditModeSession,
  ChangesSummary,
  initializeEditMode,
  calculateEditModeChanges,
  getEditModeChanges,
  isInEditMode,
  exitEditMode,
  updateEditModeSelection,
  // NEW: Active tab filtering function
  filterServicesByActiveTab
} from './subModels/servicesModels';
// Import delete services API
import { ServicesDelete } from '../services/deleteServices';
import type { DeleteSeatServicesInput } from '../services/deleteServices/api.models';
export type UnitType = string;

export type UnitServiceCategory = {
  [passengerId: string]: Array<{
    id: string; // Service ID from API (e.g., "63", "17", etc.)
    serviceCategory: string;
    name: string;
    price?: number;
    unitType?: string;
    level?: string;
    oncePerPassengerPerFlight: boolean;
    unitRanking: number;
    unitCapping: number;
    serviceRanking: number;
    serviceCapping: number;
  }>;
};

// Seat and Services API request passing values
// CheckoutId model
export type CheckoutIdModel = {
  checkoutId: string;
};

// Input model
export type InputModel = {
  checkoutId: string;
  flightId: string;
};
// Whole Services Store data and model types
interface ServicesStore {
  servicesData: any;
  passengers: Passenger[];
  unitTypes: UnitType[];
  unitServiceCategory: UnitServiceCategory;
  commonServices: { [passengerId: string]: CommonService[] };
  flightSegmentServices: { [passengerId: string]: FlightSegmentService[] };
  // New level-based service models - API-only values
  boundLevelServices: BoundLevelServices;
  flightLevelServices: FlightLevelServices;
  // New selected services and API response storage
  selectedServices: SelectedServices;
  servicesResponse: ServicesResponse;
  // Edit mode session tracking
  editModeSession: EditModeSession;
  setServicesData: (data: any) => void;
  setCheckoutId: (checkoutId: string) => void;
  setInputModel: (input: InputModel) => void;
  checkoutIdModel: CheckoutIdModel | null;
  inputModel: InputModel | null;
  // Existing actions for selected services
  storeSelectedService: (passengerId: string, flightId: string, serviceId: string, quantity: number, inputs?: any[], status?: 'confirmed' | 'delete' | 'edit') => void;
  getSelectedServices: (passengerId: string, flightId: string) => SelectedServiceItem[];
  clearSelectedServices: (passengerId: string, flightId: string) => void;
  clearAllSelectedServices: () => void;
  buildAPIRequest: (passengerId: string, flightId: string) => ServiceAPIRequest | null;
  buildCompleteAPIRequest: (checkoutId: string, passengerIds?: string[], activeTab?: string) => any;
  buildCompleteAPIRequestWithSeats: (checkoutId: string, passengerIds?: string[], previousAPIResponse?: any) => any;
  storeAPIResponse: (unitTypeName: string, response: any) => void;
  getAPIResponse: (unitTypeName: string) => any;
  clearAllResponses: () => void;
  clearAPIResponse: (unitTypeName: string) => void;
  // Service status management actions
  markServicesAsConfirmed: (passengerId: string, flightId: string, serviceIds?: string[]) => void;
  removeSelectedService: (passengerId: string, flightId: string, serviceId: string) => void;
  getServicesForAPI: (passengerId: string, flightId: string) => SelectedServiceItem[];
  getServicesByStatus: (passengerId: string, flightId: string, status: 'confirmed' | 'delete' | 'edit') => SelectedServiceItem[];
  cleanupAfterAPISuccess: (passengerId: string, flightId: string) => void;
  cleanupAllDeletedServices: () => number;
  // Edit mode actions
  startEditMode: (passengerId: string, flightId: string, sourceTab?: string, confirmedServices?: SelectedServiceItem[]) => void;
  updateSelectionInEditMode: (passengerId: string, flightId: string, serviceId: string, quantity: number, sourceTab?: string) => void;
  getEditModeChanges: (passengerId: string, flightId: string) => ChangesSummary;
  isInEditMode: (passengerId: string, flightId: string) => boolean;
  exitEditMode: (passengerId: string, flightId: string) => void;
  processEditModeChanges: (passengerId: string, flightId: string, checkoutId: string) => Promise<boolean>;
  // NEW: Handle DELETE-FIRST workflow for continue button (when not in formal edit mode)
  processDeleteFirstWorkflow: (passengerId: string, flightId: string, checkoutId: string) => Promise<boolean>;
}

export const useServicesStore = create<ServicesStore>((set, get) => ({
  servicesData: null,
  passengers: [],
  unitTypes: [],
  unitServiceCategory: {},
  commonServices: {},
  flightSegmentServices: {},
  // Initialize new level-based service models
  boundLevelServices: {},
  flightLevelServices: {},
  // Initialize new selected services and responses
  selectedServices: {},
  servicesResponse: {},
  // Initialize edit mode session tracking
  editModeSession: {},
  checkoutIdModel: null,
  inputModel: null,
  setServicesData: (data: any) => {
    // 🔍 === ENTIRE API RESPONSE BEING STORED ===
    console.log('🔍 === STORING SERVICES API RESPONSE ===');
    console.log('📦 Complete API Response Data Structure:');
    console.log(JSON.stringify(data, null, 2));
    console.log('🔍 === END API RESPONSE STORAGE ===');
    
    // 🚨 === CRITICAL DEBUGGING: CHECK FLIGHT IDS IN RAW API RESPONSE ===
    const connections = data?.data?.getServicesCatalogue?.connections || [];
    console.log('🚨 === FLIGHT ID DEBUG: RAW API DATA ===');
    connections.forEach((connection: any, connIndex: number) => {
      console.log(`🔗 Connection ${connIndex + 1} (${connection.origin} → ${connection.destination}):`);
      connection.passengers?.forEach((passenger: any) => {
        console.log(`  👤 Passenger ${passenger.id}:`);
        passenger.segments?.forEach((segment: any, segIndex: number) => {
          console.log(`    ✈️ Segment ${segIndex + 1}: FlightID = "${segment.flightId}" | SKUs Count = ${segment.SKUs?.length || 0}`);
        });
      });
    });
    console.log('🚨 === END FLIGHT ID DEBUG ===');

    // 🛡️ === FIX: DEEP CLONE THE DATA TO PREVENT REFERENCE SHARING ===
    // This prevents JavaScript reference sharing that could cause Connection 2 to get Connection 1's data
    const clonedData = JSON.parse(JSON.stringify(data));
    const clonedConnections = clonedData?.data?.getServicesCatalogue?.connections || [];
    console.log('🛡️ === USING DEEP CLONED DATA TO PREVENT REFERENCE MUTATION ===');
    
    // Verify cloned data has correct flight IDs
    console.log('🔍 === VERIFYING CLONED DATA FLIGHT IDS ===');
    clonedConnections.forEach((connection: any, connIndex: number) => {
      console.log(`🔗 CLONED Connection ${connIndex + 1} (${connection.origin} → ${connection.destination}):`);
      connection.passengers?.forEach((passenger: any) => {
        console.log(`  👤 CLONED Passenger ${passenger.id}:`);
        passenger.segments?.forEach((segment: any, segIndex: number) => {
          console.log(`    ✈️ CLONED Segment ${segIndex + 1}: FlightID = "${segment.flightId}" | SKUs Count = ${segment.SKUs?.length || 0}`);
        });
      });
    });
    console.log('🔍 === END CLONED DATA VERIFICATION ===');
    
    let passengers: Passenger[] = [];
    let unitTypesSet = new Set<string>();
    let unitServiceCategory: UnitServiceCategory = {};
    let commonServices: { [passengerId: string]: CommonService[] } = {};
    let flightSegmentServices: { [passengerId: string]: FlightSegmentService[] } = {};

    clonedConnections.forEach((conn: any) => {
      (conn.passengers || []).forEach((p: any) => {
        // Passengers model
        const segments = (p.segments || []).map((seg: any) => ({
          flightId: seg.flightId,
          type: p.type,
        }));
        passengers.push({ id: p.id, type: p.type, segments });

        // CommonServices (SKUs at passenger level)
        commonServices[p.id] = (p.SKUs || []).map((sku: any) => {
          // Parse price from the correct structure: price.unitPrices[0].prices[0].totalAmount
          let price = 0;
          if (sku.price?.unitPrices && sku.price.unitPrices.length > 0) {
            const unitPrice = sku.price.unitPrices[0];
            if (unitPrice.prices && unitPrice.prices.length > 0) {
              price = unitPrice.prices[0].totalAmount || 0;
            }
          }
          unitTypesSet.add(sku.unitType);
          console.log(`📦 CommonService: ID="${sku.id}", Name="${sku.name}", Category="${sku.serviceCategory}"`);
          return {
            id: sku.id, // PRESERVE SERVICE ID FROM API
            name: sku.name,
            serviceCategory: sku.serviceCategory,
            price,
            unitType: sku.unitType,
            level: sku.level,
            oncePerPassengerPerFlight: sku.oncePerPassengerPerFlight || false,
            unitRanking: sku.unitRanking || 0,
            unitCapping: sku.unitCapping || 0,
            serviceRanking: sku.serviceRanking || 0,
            serviceCapping: sku.serviceCapping || 0,
          };
        });

        // FlightSegmentServices (SKUs at segment level)
        flightSegmentServices[p.id] = (p.segments || []).map((seg: any) => {
          return {
            flightId: seg.flightId,
            services: (seg.SKUs || []).map((sku: any) => {
              // Parse price from the correct structure: price.unitPrices[0].prices[0].totalAmount
              let price = 0;
              if (sku.price?.unitPrices && sku.price.unitPrices.length > 0) {
                const unitPrice = sku.price.unitPrices[0];
                if (unitPrice.prices && unitPrice.prices.length > 0) {
                  price = unitPrice.prices[0].totalAmount || 0;
                }
              }
              unitTypesSet.add(sku.unitType);
              console.log(`🛫 FlightSegmentService: ID="${sku.id}", Name="${sku.name}", Category="${sku.serviceCategory}", Flight="${seg.flightId}"`);
              return {
                id: sku.id, // PRESERVE SERVICE ID FROM API
                name: sku.name,
                serviceCategory: sku.serviceCategory,
                price,
                unitType: sku.unitType,
                level: sku.level,
                oncePerPassengerPerFlight: sku.oncePerPassengerPerFlight || false,
                unitRanking: sku.unitRanking || 0,
                unitCapping: sku.unitCapping || 0,
                serviceRanking: sku.serviceRanking || 0,
                serviceCapping: sku.serviceCapping || 0,
              };
            })
          };
        });

        // UnitServiceCategory model (all services for passenger)
        let services: Array<{ id: string; serviceCategory: string; name: string; price?: number; unitType?: string; level?: string; oncePerPassengerPerFlight: boolean; unitRanking: number; unitCapping: number; serviceRanking: number; serviceCapping: number }> = [];
        services.push(...commonServices[p.id]);
        flightSegmentServices[p.id].forEach((seg) => {
          services.push(...seg.services);
        });
        unitServiceCategory[p.id] = services;
      });
    });

    // Call new transformation function for BoundLevelServices and FlightLevelServices
    console.log('🔄 === CALLING NEW LEVEL-BASED TRANSFORMATION FUNCTION WITH CLONED DATA ===');
    const { boundLevelServices, flightLevelServices } = transformToBoundAndFlightServices(clonedData);
    
    set({
      servicesData: clonedData, // Use cloned data instead of original
      passengers,
      unitTypes: Array.from(unitTypesSet),
      unitServiceCategory,
      commonServices,
      flightSegmentServices,
      // Set new level-based service models - API-only values
      boundLevelServices,
      flightLevelServices,
    });
    
    // 📊 === SERVICES MODELS VALUES ===
    console.log('SERVICES MODELS VALUES');
    console.log('🎯 BoundLevelServices stored:', JSON.stringify(boundLevelServices, null, 2));
    console.log('🛩️ FlightLevelServices stored:', JSON.stringify(flightLevelServices, null, 2));
  },
  setCheckoutId: (checkoutId: string) => {
    set({ checkoutIdModel: { checkoutId } });
  },
  setInputModel: (input: InputModel) => {
    set({ inputModel: input });
  },
  
  // ===== NEW SELECTED SERVICES ACTIONS =====
  storeSelectedService: (passengerId: string, flightId: string, serviceId: string, quantity: number, inputs?: any[], status?: 'confirmed' | 'delete' | 'edit') => {
    const state = get();
    console.log('🔥 === STORE SELECTED SERVICE DEBUG ===');
    console.log(`📦 Before storage - Current selectedServices:`, JSON.stringify(state.selectedServices, null, 2));
    console.log(`📦 Storing: PassengerID="${passengerId}", FlightID="${flightId}", ServiceID="${serviceId}", Quantity=${quantity}, Status=${status || 'auto'}`);
    
    // Check if service previously existed with quantity > 0
    const existingServices = getSelectedServices(state.selectedServices, passengerId, flightId);
    const existingService = existingServices.find(service => service.serviceId === serviceId);
    const wasExisting = existingService && existingService.quantity > 0;
    
    console.log(`🔍 Existing service check: ServiceID=${serviceId}, WasExisting=${wasExisting}, PreviousQuantity=${existingService?.quantity || 0}`);
    
    // ✅ DELETE API CALL: When quantity becomes 0 and service existed before
    if (quantity === 0 && wasExisting && state.checkoutIdModel?.checkoutId) {
      console.log(`🗑️ === CALLING DELETE API FOR UNSELECTED SERVICE ===`);
      console.log(`🎯 Service being unselected: ${serviceId} for passenger ${passengerId}, flight ${flightId}`);
      
      // Prepare delete API input
      const deleteInput: DeleteSeatServicesInput = {
        checkoutId: state.checkoutIdModel.checkoutId,
        serviceIds: [serviceId]
      };
      
      console.log(`📡 DELETE API Request:`, deleteInput);
      console.log(`🎯 DELETE API will remove service: ${serviceId}`);
      
      // Call delete API asynchronously (don't block the UI)
      ServicesDelete.deleteServices(deleteInput)
        .then((response) => {
          console.log(`✅ DELETE API call successful for service ${serviceId}:`, response);
        })
        .catch((error) => {
          console.error(`❌ DELETE API call failed for service ${serviceId}:`, error);
        });
    } else if (quantity === 0 && !wasExisting) {
      console.log(`⏭️ SKIPPING DELETE API - Service ${serviceId} was not previously selected`);
    } else if (quantity === 0 && !state.checkoutIdModel?.checkoutId) {
      console.log(`⏭️ SKIPPING DELETE API - No checkoutId available`);
    }    // ✅ ENHANCED: Check if in edit mode and handle accordingly
    const inEditMode = isInEditMode(state.editModeSession, passengerId, flightId);
    console.log(`🔧 Edit mode check: ${inEditMode ? 'IN EDIT MODE' : 'NORMAL MODE'}`);
    
    // ✅ NEW: Auto-start edit mode if confirmed service is being unselected
    if (!inEditMode && quantity === 0 && existingService?.status === 'confirmed') {
      console.log(`🚨 === AUTO-STARTING EDIT MODE FOR CONFIRMED SERVICE UNSELECTION ===`);
      console.log(`🎯 Confirmed service ${serviceId} being unselected - starting edit mode automatically`);
      
      // Get confirmed services as baseline (use the current service as baseline)
      const confirmedServices = [existingService];
      
      // Start edit mode with confirmed service as baseline
      get().startEditMode(passengerId, flightId, 'auto-detected', confirmedServices);
      
      // Now redirect to edit mode handling
      console.log(`🔄 AUTO_EDIT_MODE: Redirecting to updateSelectionInEditMode`);
      get().updateSelectionInEditMode(passengerId, flightId, serviceId, quantity, 'auto-detected');
      
      console.log(`✅ AUTO_EDIT_MODE: Service unselection handled in edit mode`);
      return;
    }
    
    if (inEditMode) {
      console.log(`🔄 EDIT_MODE_INTEGRATION: Redirecting to updateSelectionInEditMode`);
      
      // Get source tab from service edit context
      const serviceEditContext = (globalThis as any).serviceEditContext;
      const sourceTab = serviceEditContext?.serviceTab || 'unknown';
      
      console.log(`📋 Source tab for edit mode: ${sourceTab}`);
      
      // Use edit mode function instead
      get().updateSelectionInEditMode(passengerId, flightId, serviceId, quantity, sourceTab);
      
      console.log(`✅ EDIT_MODE_INTEGRATION: Service selection updated in edit mode`);
      return;
    }
    
    // Normal mode - proceed with regular storage, now with status parameter
    console.log(`🔄 NORMAL_MODE: Proceeding with regular service storage`);
    const convertedInputs = inputs?.map(input => ({ code: input.code, value: input.value })) || [];
    const updated = storeSelectedService(state.selectedServices, passengerId, flightId, serviceId, quantity, convertedInputs, status);
    
    console.log(`📦 After storage - Updated selectedServices:`, JSON.stringify(updated, null, 2));
    if (inputs && inputs.length > 0) {
      console.log(`🔧 Service Inputs:`, JSON.stringify(inputs, null, 2));
    }
    
    set({ selectedServices: updated });
    
    // Verify the storage was successful
    const { selectedServices: verifyServices } = get();
    console.log(`🔍 Verification - Final store state:`, JSON.stringify(verifyServices, null, 2));
    console.log('🔥 === END STORE SERVICE DEBUG ===');
  },
  
  getSelectedServices: (passengerId: string, flightId: string): SelectedServiceItem[] => {
    const { selectedServices } = get();
    return getSelectedServices(selectedServices, passengerId, flightId);
  },
  
  clearSelectedServices: (passengerId: string, flightId: string) => {
    const { selectedServices } = get();
    const updated = clearSelectedServices(selectedServices, passengerId, flightId);
    console.log(`🗑️ CLEARED SERVICES: PassengerID="${passengerId}", FlightID="${flightId}"`);
    set({ selectedServices: updated });
  },
  
  buildAPIRequest: (passengerId: string, flightId: string): ServiceAPIRequest | null => {
    const { selectedServices } = get();
    const request = buildServiceAPIRequest(selectedServices, passengerId, flightId);
    if (request) {
      console.log(`🚀 API REQUEST BUILT: PassengerID="${passengerId}", FlightID="${flightId}", Services=${request.services.length}`);
      console.log('🔍 API Request Data:', JSON.stringify(request, null, 2));
    }
    return request;
  },
  
  storeAPIResponse: (unitTypeName: string, response: any) => {
    const { servicesResponse } = get();
    console.log(`💾 === STORING API RESPONSE ===`);
    console.log(`🔑 Storage key: "${unitTypeName}"`);
    console.log(`📊 Response to store:`, JSON.stringify(response, null, 2));
    console.log(`🕐 Storage time: ${new Date().toISOString()}`);
    
    const updated = storeServiceResponse(servicesResponse, unitTypeName, response);
    
    console.log(`✅ STORED API RESPONSE: UnitType="${unitTypeName}"`);
    console.log(`📋 Storage successful: ${updated ? 'YES' : 'NO'}`);
    console.log(`🗂️ Total stored responses: ${Object.keys(updated).length}`);
    console.log(`📦 All storage keys: [${Object.keys(updated).join(', ')}]`);
    
    set({ servicesResponse: updated });
  },
  
  getAPIResponse: (unitTypeName: string): any => {
    const { servicesResponse } = get();
    return getServiceResponse(servicesResponse, unitTypeName);
  },
  
  clearAllResponses: () => {
    const cleared = clearServiceResponses();
    console.log('🧹 CLEARED ALL API RESPONSES');
    set({ servicesResponse: cleared });
  },

  clearAPIResponse: (unitTypeName: string) => {
    const { servicesResponse } = get();
    const updated = { ...servicesResponse };
    delete updated[unitTypeName];
    console.log(`🧹 CLEARED API RESPONSE FOR: ${unitTypeName}`);
    console.log(`📋 Remaining responses: [${Object.keys(updated).join(', ')}]`);
    set({ servicesResponse: updated });
  },

  clearAllSelectedServices: () => {
    console.log('🧹 CLEARING ALL SELECTED SERVICES');
    console.log('📊 Before clear:', get().selectedServices);
    set({ selectedServices: {} });
    console.log('✅ All selected services cleared');
  },

  buildCompleteAPIRequest: (checkoutId: string, passengerIds?: string[], activeTab?: string) => {
    const { selectedServices, boundLevelServices, flightLevelServices } = get();
    const { buildCompleteAPIRequest } = require('./subModels/servicesModels');
    
    console.log('🚀 === BUILDING COMPLETE API REQUEST ===');
    console.log('📋 CheckoutID:', checkoutId);
    console.log('👥 Requested PassengerIDs:', passengerIds || 'ALL');
    console.log('📑 Active Tab Filter:', activeTab || 'NONE');
    console.log('⚠️ CRITICAL: Will filter services to ONLY include activeTab services');
    console.log('🛎️ Selected Services Keys:', Object.keys(selectedServices));
    
    const request = buildCompleteAPIRequest(selectedServices, checkoutId, passengerIds, activeTab, boundLevelServices, flightLevelServices);
    
    console.log('✈️ Final Request:');
    console.log('   - CheckoutID:', request.checkoutId);
    console.log('   - Travellers Count:', request.traveller.length);
    console.log('   - Passenger IDs:', request.traveller.map((t: any) => t.id));
    console.log('📊 Complete Request to API:', JSON.stringify(request, null, 2));
    
    // VERIFY FILTERING WORKED
    console.log('🔍 === VERIFYING ACTIVE TAB FILTERING ===');
    request.traveller.forEach((t: any, idx: number) => {
      console.log(`👤 Traveller ${idx + 1} (${t.id}): ${t.services?.length || 0} services`);
      if (t.services) {
        t.services.forEach((s: any) => {
          console.log(`   📦 Service ID: ${s.id}`);
        });
      }
    });
    console.log(`⚠️ All services above MUST be from "${activeTab}" tab ONLY`);
    
    return request;
  },

  buildCompleteAPIRequestWithSeats: (checkoutId: string, passengerIds?: string[]) => {
    const { selectedServices } = get();
    const { buildCompleteAPIRequestWithSeats } = require('./subModels/servicesModels');
    
    // Get selected seats from seat map store
    let selectedSeats = {};
    try {
      const { useSeatMapStore } = require('./seatmapsStore');
      selectedSeats = useSeatMapStore.getState().selectedSeats || {};
    } catch (error) {
      console.warn('Could not access seat store:', error);
    }
    
    console.log('🚀 === BUILDING COMPLETE API REQUEST WITH SEATS ===');
    console.log('📋 CheckoutID:', checkoutId);
    console.log('👥 Requested PassengerIDs:', passengerIds || 'ALL');
    console.log('🛎️ Selected Services:', JSON.stringify(selectedServices, null, 2));
    console.log('💺 Selected Seats:', JSON.stringify(selectedSeats, null, 2));
    
    const request = buildCompleteAPIRequestWithSeats(
      selectedServices, 
      selectedSeats, 
      checkoutId, 
      passengerIds,
      get().getAPIResponse('services') // ✅ Use stored previous response
    );
    
    console.log('✈️ Final Request with Seats:');
    console.log('   - CheckoutID:', request.checkoutId);
    console.log('   - Travellers Count:', request.traveller.length);
    console.log('   - Passenger IDs:', request.traveller.map((t: any) => t.id));
    console.log('📊 Complete Request:', JSON.stringify(request, null, 2));
    
    return request;
  },

  // ===== EDIT MODE ACTIONS =====
  
  startEditMode: (passengerId: string, flightId: string, sourceTab?: string, confirmedServices?: SelectedServiceItem[]) => {
    console.log(`🔧 SERVICES_STORE::startEditMode - Starting edit mode for passenger ${passengerId}, flight ${flightId}`);
    console.log(`🔍 Confirmed services provided:`, confirmedServices ? `YES (${confirmedServices.length})` : 'NO');
    
    const state = get();
    
    // ✅ NEW: If no confirmed services provided, try to get them from store/API response
    let baselineServices = confirmedServices;
    
    if (!baselineServices) {
      console.log(`🔄 SERVICES_STORE::startEditMode - No confirmed services provided, checking API responses...`);
      
      // Try to extract from stored API response
      const apiResponse = state.getAPIResponse('services');
      if (apiResponse?.data?.data?.servicesByPassengerId) {
        console.log(`📡 Found API response with servicesByPassengerId`);
        const passengerServices = apiResponse.data.data.servicesByPassengerId.find(
          (p: any) => p.id === passengerId
        );
        
        if (passengerServices?.services) {
          baselineServices = passengerServices.services.map((s: any) => ({
            serviceId: s.serviceId || s.id,
            quantity: s.quantity || 1,
            inputs: s.inputs || []
          }));
          console.log(`✅ Extracted ${baselineServices?.length || 0} services from API response as baseline`);
        }
      }
    }
    
    const updatedSession = initializeEditMode(
      state.editModeSession, 
      state.selectedServices, 
      passengerId, 
      flightId, 
      sourceTab,
      baselineServices // ✅ Pass confirmed services as baseline
    );
    
    set({ editModeSession: updatedSession });
    console.log(`✅ SERVICES_STORE::startEditMode - Edit mode started successfully with ${baselineServices?.length || 0} baseline services`);
  },

  updateSelectionInEditMode: (passengerId: string, flightId: string, serviceId: string, quantity: number, sourceTab?: string) => {
    console.log(`🔄 SERVICES_STORE::updateSelectionInEditMode - Updating selection: service ${serviceId}, quantity ${quantity}, tab ${sourceTab}`);
    const state = get();
    
    // ✅ ENHANCED: Determine proper status for edit mode operations (NO immediate DELETE API call)
    let serviceStatus: 'confirmed' | 'delete' | 'edit' = 'edit';
    
    // If quantity is 0, this is an unselection - mark as 'delete' status (don't call API yet)
    if (quantity === 0) {
      const existingServices = getSelectedServices(state.selectedServices, passengerId, flightId);
      const existingService = existingServices.find(service => service.serviceId === serviceId);
      
      if (existingService && (existingService.status === 'confirmed' || existingService.quantity > 0)) {
        serviceStatus = 'delete';
        console.log(`🗑️ EDIT_MODE: Service ${serviceId} will be marked for deletion (quantity: 0) - DELETE API will be called on continue`);
      } else {
        console.log(`⏭️ EDIT_MODE: Service ${serviceId} was never confirmed, will be removed entirely`);
      }
    } else {
      console.log(`✨ EDIT_MODE: Service ${serviceId} will be marked for addition/modification (quantity: ${quantity})`);
    }
    
    // Update the actual selected services with determined status (NO immediate API call)
    const updatedSelectedServices = storeSelectedService(
      state.selectedServices, 
      passengerId, 
      flightId, 
      serviceId, 
      quantity, 
      [], // inputs 
      serviceStatus // Use determined status
    );
    
    // Update edit mode tracking
    const updatedSession = updateEditModeSelection(state.editModeSession, updatedSelectedServices, passengerId, flightId, serviceId, quantity, sourceTab);
    
    set({ 
      selectedServices: updatedSelectedServices,
      editModeSession: updatedSession 
    });
    
    console.log(`✅ SERVICES_STORE::updateSelectionInEditMode - Selection updated and edit mode tracking calculated`);
  },

  getEditModeChanges: (passengerId: string, flightId: string) => {
    console.log(`🔍 SERVICES_STORE::getEditModeChanges - Getting changes for passenger ${passengerId}, flight ${flightId}`);
    const state = get();
    const changes = getEditModeChanges(state.editModeSession, passengerId, flightId);
    console.log(`📄 SERVICES_STORE::getEditModeChanges - Changes retrieved:`, changes);
    return changes;
  },

  isInEditMode: (passengerId: string, flightId: string) => {
    console.log(`❓ SERVICES_STORE::isInEditMode - Checking edit mode for passenger ${passengerId}, flight ${flightId}`);
    const state = get();
    const inEdit = isInEditMode(state.editModeSession, passengerId, flightId);
    console.log(`${inEdit ? '✅' : '❌'} SERVICES_STORE::isInEditMode - In edit mode: ${inEdit}`);
    return inEdit;
  },

  exitEditMode: (passengerId: string, flightId: string) => {
    console.log(`🚪 SERVICES_STORE::exitEditMode - Exiting edit mode for passenger ${passengerId}, flight ${flightId}`);
    const state = get();
    const updatedSession = exitEditMode(state.editModeSession, passengerId, flightId);
    set({ editModeSession: updatedSession });
    console.log(`✅ SERVICES_STORE::exitEditMode - Edit mode exited successfully`);
  },

  processEditModeChanges: async (passengerId: string, flightId: string, checkoutId: string) => {
    console.log(`🚀 SERVICES_STORE::processEditModeChanges - Processing changes for passenger ${passengerId}, flight ${flightId}`);
    
    const state = get();
    
    // 🔍 DEBUG: Check current selectedServices to see if any services have 'delete' status
    console.log(`🔍 === DEBUG: CURRENT SELECTED SERVICES STATE ===`);
    const currentServices = getSelectedServices(state.selectedServices, passengerId, flightId);
    console.log(`📦 Current selected services (${currentServices.length}):`, currentServices);
    currentServices.forEach((service, index) => {
      console.log(`   ${index + 1}. Service ID: ${service.serviceId}, Status: ${service.status}, Qty: ${service.quantity}`);
    });
    
    const changes = getEditModeChanges(state.editModeSession, passengerId, flightId);
    
    console.log(`📊 === EDIT MODE CHANGES ANALYSIS ===`);
    console.log(`🔍 Raw changes object:`, JSON.stringify(changes, null, 2));
    console.log(`📋 Has changes: ${changes.hasChanges}`);
    console.log(`🗑️ Services to DELETE: ${changes.toDelete.length}`);
    console.log(`✨ Services to ADD: ${changes.toAdd.length}`);
    
    // 🔍 DEBUG: Show detailed breakdown of what should be deleted vs added
    console.log(`🔍 === DETAILED DELETE/ADD ANALYSIS ===`);
    if (changes.toDelete.length > 0) {
      console.log(`🗑️ DELETE CANDIDATES (${changes.toDelete.length}):`);
      changes.toDelete.forEach((service, index) => {
        console.log(`   ${index + 1}. Service ID: ${service.serviceId}, Status: ${service.status || 'unknown'}, Qty: ${service.quantity}`);
      });
    } else {
      console.log(`🗑️ NO DELETE CANDIDATES FOUND`);
      console.log(`   - This could mean no services were marked for deletion`);
      console.log(`   - Check if services with status='delete' exist in selectedServices`);
    }
    
    if (changes.toAdd.length > 0) {
      console.log(`✨ ADD CANDIDATES (${changes.toAdd.length}):`);
      changes.toAdd.forEach((service, index) => {
        console.log(`   ${index + 1}. Service ID: ${service.serviceId}, Status: ${service.status || 'unknown'}, Qty: ${service.quantity}`);
      });
    } else {
      console.log(`✨ NO ADD CANDIDATES FOUND`);
    }
    
    if (!changes.hasChanges) {
      console.log(`ℹ️ SERVICES_STORE::processEditModeChanges - No changes to process`);
      return true;
    }
    
    // ✅ EXPLICIT VALIDATION: Ensure we have proper arrays
    if (!Array.isArray(changes.toDelete)) {
      console.error(`❌ VALIDATION ERROR: toDelete is not array:`, changes.toDelete);
      return false;
    }
    
    if (!Array.isArray(changes.toAdd)) {
      console.error(`❌ VALIDATION ERROR: toAdd is not array:`, changes.toAdd);
      return false;
    }
    
    console.log(`📋 === DETAILED SERVICES BREAKDOWN ===`);
    console.log(`🗑️ DELETE LIST (${changes.toDelete.length} services):`);
    changes.toDelete.forEach((service, index) => {
      console.log(`   ${index + 1}. Service ID: ${service.serviceId}, Qty: ${service.quantity}`);
    });
    
    console.log(`✨ ADD LIST (${changes.toAdd.length} services):`);
    changes.toAdd.forEach((service, index) => {
      console.log(`   ${index + 1}. Service ID: ${service.serviceId}, Qty: ${service.quantity}`);
    });
    
    try {
      // ✅ CRITICAL: Use ServicesDelete class from deleteServices.ts (not dynamic import)
      console.log(`🔎 === CHECKING FOR SERVICES TO DELETE FIRST ===`);
      
      // ✅ SCENARIO 1: Process deletions FIRST using proper DELETE API
      if (changes.toDelete.length > 0) {
        console.log(`🗑️ === CALLING DELETE SERVICES API FOR UNSELECTED SERVICES ===`);
        console.log(`🗑️ Unselected services count: ${changes.toDelete.length}`);
        console.log(`📡 Using ServicesDelete.deleteServices from deleteServices.ts`);
        
        // ✅ EXPLICIT FILTERING: Only extract service IDs from unselected services
        const serviceIdsToDelete = changes.toDelete.map(service => {
          console.log(`   🗑️ Preparing to DELETE: ${service.serviceId}`);
          return service.serviceId;
        });
        
        const deleteInput = {
          checkoutId,
          serviceIds: serviceIdsToDelete // ✅ Only unselected service IDs
        };
        
        console.log(`📡 DELETE SERVICES API Request:`, deleteInput);
        console.log(`🎯 DELETE API will remove ${serviceIdsToDelete.length} services:`, serviceIdsToDelete);
        
        // ✅ CRITICAL: Use ServicesDelete class method (not dynamic import)
        await ServicesDelete.deleteServices(deleteInput);
        console.log(`✅ DELETE SERVICES API call successful - ${serviceIdsToDelete.length} services removed`);
        
        // ✅ CLEANUP: Remove delete-marked services from store after successful API call
        console.log(`🧹 === CLEANING UP DELETE-MARKED SERVICES FROM STORE ===`);
        get().cleanupAfterAPISuccess(passengerId, flightId);
        console.log(`✅ Cleaned up ${serviceIdsToDelete.length} deleted services from store`);
      } else {
        console.log(`⏭️ SKIPPING DELETE API - No services to unselect`);
      }
      
      // ✅ SCENARIO 2: Process additions ONLY after successful deletions
      if (changes.toAdd.length > 0) {
        console.log(`✨ === CALLING ADD API FOR NEWLY SELECTED SERVICES ===`);
        console.log(`✨ Newly selected services count: ${changes.toAdd.length}`);
        
        // Import ADD API dynamically
        const { AddSeatsAndServices } = await import('../services/addSeatsAndServices/addSeatsAndServices');
        
        // ✅ EXPLICIT FILTERING: Only extract newly selected services
        const servicesToAdd = changes.toAdd.map(service => {
          console.log(`   ✨ Preparing to ADD: ${service.serviceId}, Qty: ${service.quantity}`);
          return {
            id: service.serviceId,
            quantity: service.quantity,
            inputs: service.inputs || null
          };
        });
        
        const addInput = {
          checkoutId,
          traveller: [{
            id: passengerId,
            services: servicesToAdd // ✅ Only newly selected services
          }]
        };
        
        console.log(`📡 ADD API Request:`, addInput);
        console.log(`🎯 ADD API will add ${servicesToAdd.length} NEW services:`);
        servicesToAdd.forEach((service, index) => {
          console.log(`   ${index + 1}. ID: ${service.id}, Qty: ${service.quantity}`);
        });
        
        const addResponse = await AddSeatsAndServices.addSeatsandServices(addInput);
        console.log(`✅ ADD API call successful - ${servicesToAdd.length} new services added`);
        
        // ✅ Mark services as confirmed after successful addition
        if (addResponse?.data) {
          console.log('✅ === MARKING ADDED SERVICES AS CONFIRMED ===');
          const addedServiceIds = servicesToAdd.map(service => service.id);
          get().markServicesAsConfirmed(passengerId, flightId, addedServiceIds);
          console.log(`✅ Marked ${addedServiceIds.length} services as confirmed:`, addedServiceIds);
        }
        
        // ✅ ENHANCED ERROR HANDLING: Check for API response errors
        if (addResponse?.errors && addResponse.errors.length > 0) {
          console.error('⚠️ === ADD API RETURNED ERRORS ===');
          addResponse.errors.forEach((error: any, index: number) => {
            console.error(`❌ Add Error ${index + 1}:`, error);
          });
          console.warn('⚠️ Some services may not have been added - check errors above');
          
          // Continue processing if there's partial success
          if (!addResponse?.data) {
            console.log('🛒 === CART PROCESSING SKIPPED DUE TO ADD API ERRORS ===');
            get().exitEditMode(passengerId, flightId);
            return false;
          }
        }
        
        // ✅ CART INTEGRATION: Process API response and update cart
        if (addResponse?.data) {
          console.log('🛒 === PROCESSING ADD RESPONSE FOR CART ===');
          
          try {
            // Store API response
            get().storeAPIResponse('edit-services', addResponse);
            
            // Update global store with services from response
            const { useGlobalStore } = await import('@/common/store/globalStore');
            const globalStore = useGlobalStore.getState();
            
            // Generate cart items for the added services
            const cartItems = servicesToAdd.map(service => {
              const responseService = addResponse.data?.services?.find(
                (s: any) => s.id === service.id
              );
              
              return {
                type: 'service',
                serviceId: service.id,
                passengerId: passengerId,
                flightId: flightId,
                quantity: service.quantity,
                name: (responseService as any)?.name || `Service ${service.id}`,
                price: (responseService as any)?.price?.totalAmount || 0,
                currencyCode: (responseService as any)?.price?.currencyCode || 'EUR',
                level: (responseService as any)?.level || 'Unknown',
                checkoutId: checkoutId
              };
            });
            
            const totalValue = cartItems.reduce((sum, item) => 
              sum + (item.quantity * item.price), 0
            );
            
            // Update order details with new services
            const updatedOrderDetails = {
              ...globalStore.orderDetails,
              services: deduplicateCartServices([
                ...(globalStore.orderDetails?.services || []),
                ...cartItems
              ], passengerId),
              totalServiceValue: calculateUpdatedTotalValue(globalStore.orderDetails?.services || [], cartItems, passengerId),
              serviceCurrency: cartItems[0]?.currencyCode || 'EUR',
              lastServiceUpdate: new Date().toISOString()
            };
            
            globalStore.setRetrieveOrderDetails(updatedOrderDetails);
            
            console.log('✅ === EDIT MODE: CART UPDATED WITH NEW SERVICES ===');
            console.log(`📦 Added ${cartItems.length} services to cart`);
            console.log(`💰 Added value: ${cartItems[0]?.currencyCode || 'EUR'} ${totalValue}`);
            
          } catch (error) {
            console.error('❌ === EDIT MODE: CART UPDATE FAILED ===');
            console.error('💥 Error:', error);
          }
        }
      } else {
        console.log(`⏭️ SKIPPING ADD API - No new services to add`);
      }
      
      console.log(`🎉 === API CALLS SUMMARY ===`);
      console.log(`🗑️ DELETE calls: ${changes.toDelete.length > 0 ? '1 call' : 'SKIPPED'}`);
      console.log(`✨ ADD calls: ${changes.toAdd.length > 0 ? '1 call' : 'SKIPPED'}`);
      console.log(`📊 Total services deleted: ${changes.toDelete.length}`);
      console.log(`📊 Total services added: ${changes.toAdd.length}`);
      
      // Exit edit mode after successful API calls
      get().exitEditMode(passengerId, flightId);
      
      console.log(`🎉 SERVICES_STORE::processEditModeChanges - All changes processed successfully`);
      return true;
      
    } catch (error) {
      console.error(`❌ SERVICES_STORE::processEditModeChanges - API call failed:`, error);
      return false;
    }
  },

  // ===== SERVICE STATUS MANAGEMENT ACTIONS =====
  
  markServicesAsConfirmed: (passengerId: string, flightId: string, serviceIds?: string[]) => {
    console.log(`✅ SERVICES_STORE::markServicesAsConfirmed - Marking services as confirmed for passenger ${passengerId}, flight ${flightId}`);
    if (serviceIds) {
      console.log(`🎯 Specific services to confirm: ${serviceIds.join(', ')}`);
    }
    
    const state = get();
    const updated = markServicesAsConfirmed(state.selectedServices, passengerId, flightId, serviceIds);
    
    set({ selectedServices: updated });
    console.log(`✅ Services marked as confirmed successfully`);
  },

  removeSelectedService: (passengerId: string, flightId: string, serviceId: string) => {
    console.log(`🗑️ SERVICES_STORE::removeSelectedService - Removing service ${serviceId} for passenger ${passengerId}, flight ${flightId}`);
    
    const state = get();
    
    // Check if service exists before removing
    const existingServices = getSelectedServices(state.selectedServices, passengerId, flightId);
    const existingService = existingServices.find(service => service.serviceId === serviceId);
    
    if (existingService && state.checkoutIdModel?.checkoutId) {
      console.log(`🗑️ === CALLING DELETE API FOR REMOVED SERVICE ===`);
      console.log(`🎯 Service being removed: ${serviceId} for passenger ${passengerId}, flight ${flightId}`);
      
      // Prepare delete API input
      const deleteInput: DeleteSeatServicesInput = {
        checkoutId: state.checkoutIdModel.checkoutId,
        serviceIds: [serviceId]
      };
      
      console.log(`📡 DELETE API Request:`, deleteInput);
      
      // Call delete API asynchronously
      ServicesDelete.deleteServices(deleteInput)
        .then((response) => {
          console.log(`✅ DELETE API call successful for removed service ${serviceId}:`, response);
        })
        .catch((error) => {
          console.error(`❌ DELETE API call failed for removed service ${serviceId}:`, error);
        });
    }
    
    const updated = removeSelectedService(state.selectedServices, passengerId, flightId, serviceId);
    
    set({ selectedServices: updated });
    console.log(`🗑️ Service removed successfully`);
  },

  getServicesForAPI: (passengerId: string, flightId: string): SelectedServiceItem[] => {
    console.log(`🔍 SERVICES_STORE::getServicesForAPI - Getting non-confirmed services for passenger ${passengerId}, flight ${flightId}`);
    
    const state = get();
    const services = getServicesForAPI(state.selectedServices, passengerId, flightId);
    
    console.log(`📦 Found ${services.length} services that need API calls`);
    return services;
  },

  getServicesByStatus: (passengerId: string, flightId: string, status: 'confirmed' | 'delete' | 'edit'): SelectedServiceItem[] => {
    console.log(`🔍 SERVICES_STORE::getServicesByStatus - Getting services with status '${status}' for passenger ${passengerId}, flight ${flightId}`);
    
    const state = get();
    const services = getServicesByStatus(state.selectedServices, passengerId, flightId, status);
    
    console.log(`📦 Found ${services.length} services with status '${status}'`);
    return services;
  },
  
  // ✅ NEW: Handle DELETE-FIRST workflow for continue button (when not in formal edit mode)
  processDeleteFirstWorkflow: async (passengerId: string, flightId: string, checkoutId: string) => {
    console.log(`🚀 SERVICES_STORE::processDeleteFirstWorkflow - Processing DELETE-FIRST for passenger ${passengerId}, flight ${flightId}`);
    
    const state = get();
    
    // Get all services that need to be deleted (status='delete')
    const allServices = getSelectedServices(state.selectedServices, passengerId, flightId);
    const servicesToDelete = allServices.filter(service => 
      service.status === 'delete'
    );
    
    console.log(`🔍 === DELETE-FIRST WORKFLOW ANALYSIS ===`);
    console.log(`📦 Total services: ${allServices.length}`);
    console.log(`🗑️ Services to DELETE: ${servicesToDelete.length}`);
    
    // Get baseline services from edit mode session to find original confirmed quantities
    const editSession = state.editModeSession?.[passengerId]?.[flightId];
    const baselineServices = editSession?.baselineSelections || [];
    
    console.log(`📋 Baseline services available: ${baselineServices.length}`);
    baselineServices.forEach((baseline, index) => {
      console.log(`   ${index + 1}. Baseline Service ID: ${baseline.serviceId}, Original Qty: ${baseline.quantity}`);
    });
    
    servicesToDelete.forEach((service, index) => {
      const baselineService = baselineServices.find(b => b.serviceId === service.serviceId);
      const originalQuantity = baselineService?.quantity || service.quantity;
      console.log(`   ${index + 1}. Service to DELETE: ${service.serviceId}, Status: ${service.status}, Current Qty: ${service.quantity}, Original Confirmed Qty: ${originalQuantity}`);
    });
    
    // Process deletions first if any exist
    if (servicesToDelete.length > 0) {
      console.log(`🗑️ === CALLING DELETE SERVICES API FIRST ===`);
      console.log(`📝 NOTE: DELETE API only needs serviceIds, not quantities. Quantities logged for tracking only.`);
      
      try {
        const serviceIdsToDelete = servicesToDelete.map(service => {
          const baselineService = baselineServices.find(b => b.serviceId === service.serviceId);
          const originalQuantity = baselineService?.quantity || service.quantity;
          
          console.log(`   🗑️ Preparing to DELETE: ${service.serviceId} (original confirmed qty: ${originalQuantity}, current qty: ${service.quantity})`);
          return service.serviceId;
        });
        
        const deleteInput = {
          checkoutId,
          serviceIds: serviceIdsToDelete
        };
        
        console.log(`📡 DELETE SERVICES API Request:`, deleteInput);
        console.log(`🎯 DELETE API will remove ${serviceIdsToDelete.length} services:`, serviceIdsToDelete);
        
        // Call DELETE API using ServicesDelete class
        await ServicesDelete.deleteServices(deleteInput);
        console.log(`✅ DELETE SERVICES API call successful - ${serviceIdsToDelete.length} services removed`);
        
        // ✅ IMMEDIATE CLEANUP: Remove delete-marked services from store RIGHT AFTER successful API call
        console.log(`🧹 === IMMEDIATE CLEANUP: Removing deleted services from store ===`);
        get().cleanupAfterAPISuccess(passengerId, flightId);
        console.log(`✅ Immediate cleanup completed for ${passengerId}/${flightId}`);
        
        // ✅ FORCE STORE UPDATE: Ensure state is immediately updated
        console.log(`🔄 Forcing store state update to reflect deletions`);
        const currentState = get();
        set({ 
          selectedServices: { ...currentState.selectedServices },
          editModeSession: { ...currentState.editModeSession }
        });
        console.log(`✅ Store state forcibly updated - deleted services should be gone`);
        
        return true;
      } catch (error) {
        console.error(`❌ DELETE SERVICES API call failed:`, error);
        return false;
      }
    } else {
      console.log(`⏭️ NO DELETE SERVICES FOUND - Proceeding to ADD API`);
      return true;
    }
  },

  cleanupAfterAPISuccess: (passengerId: string, flightId: string) => {
    console.log(`🧹 SERVICES_STORE::cleanupAfterAPISuccess - Cleaning up after successful API call for passenger ${passengerId}, flight ${flightId}`);
    
    const state = get();
    
    // 1. Clean up selected services (remove services with status='delete')
    const updatedSelectedServices = cleanupAfterAPISuccess(state.selectedServices, passengerId, flightId);
    
    // 2. Clean up edit mode session - remove services that were deleted from baseline
    let updatedEditModeSession = { ...state.editModeSession };
    if (updatedEditModeSession[passengerId]?.[flightId]) {
      const session = updatedEditModeSession[passengerId][flightId];
      
      // Get list of deleted service IDs from the current selected services
      const deletedServiceIds = state.selectedServices[passengerId]?.[flightId]
        ?.filter(service => service.status === 'delete')
        ?.map(service => service.serviceId) || [];
      
      if (deletedServiceIds.length > 0) {
        console.log(`🧹 Edit mode cleanup: Removing ${deletedServiceIds.length} deleted services from baseline`);
        
        // Remove deleted services from baseline selections
        session.baselineSelections = session.baselineSelections.filter(
          baseline => !deletedServiceIds.includes(baseline.serviceId)
        );
        
        // Remove deleted services from unselected values (they're now truly deleted)
        session.unselectedValues = session.unselectedValues.filter(
          unselected => !deletedServiceIds.includes(unselected.serviceId)
        );
        
        console.log(`✅ Edit mode baseline updated: ${session.baselineSelections.length} services remaining`);
      }
      
      // Clean up empty edit mode session
      if (session.baselineSelections.length === 0 && 
          session.unselectedValues.length === 0 && 
          session.newSelectedValues.length === 0) {
        console.log(`🧹 Removing empty edit mode session for ${passengerId}/${flightId}`);
        delete updatedEditModeSession[passengerId][flightId];
        
        if (Object.keys(updatedEditModeSession[passengerId] || {}).length === 0) {
          delete updatedEditModeSession[passengerId];
        }
      }
    }
    
    // 3. Update the store with cleaned data
    set({ 
      selectedServices: updatedSelectedServices,
      editModeSession: updatedEditModeSession
    });
    
    console.log(`✅ SERVICES_STORE::cleanupAfterAPISuccess - Cleanup completed successfully`);
  },

  // ✅ NEW: Comprehensive cleanup function to remove all services marked for deletion
  cleanupAllDeletedServices: () => {
    console.log(`🧹 === COMPREHENSIVE CLEANUP: Removing ALL deleted services from store ===`);
    
    const state = get();
    let totalDeleted = 0;
    let updatedSelectedServices = { ...state.selectedServices };
    let updatedEditModeSession = { ...state.editModeSession };
    
    // Process all passengers and flights
    for (const passengerId in state.selectedServices) {
      for (const flightId in state.selectedServices[passengerId]) {
        const services = state.selectedServices[passengerId][flightId];
        const deletedServices = services.filter(service => service.status === 'delete');
        
        if (deletedServices.length > 0) {
          console.log(`🗑️ Found ${deletedServices.length} deleted services for ${passengerId}/${flightId}`);
          
          deletedServices.forEach(service => {
            console.log(`   - Removing service ${service.serviceId} (status: ${service.status})`);
            totalDeleted++;
          });
          
          // Remove deleted services using existing cleanup function
          updatedSelectedServices = cleanupAfterAPISuccess(updatedSelectedServices, passengerId, flightId);
          
          // Clean up edit mode session
          if (updatedEditModeSession[passengerId]?.[flightId]) {
            const session = updatedEditModeSession[passengerId][flightId];
            const deletedServiceIds = deletedServices.map(s => s.serviceId);
            
            session.baselineSelections = session.baselineSelections.filter(
              baseline => !deletedServiceIds.includes(baseline.serviceId)
            );
            session.unselectedValues = session.unselectedValues.filter(
              unselected => !deletedServiceIds.includes(unselected.serviceId)
            );
          }
        }
      }
    }
    
    console.log(`✅ Comprehensive cleanup completed: Removed ${totalDeleted} deleted services from store`);
    
    set({ 
      selectedServices: updatedSelectedServices,
      editModeSession: updatedEditModeSession
    });
    
    return totalDeleted;
  },
}));

// NEW HELPER FUNCTIONS FOR UI COMPONENTS TO ACCESS SERVICES BY FLIGHT LEG

/**
 * Get services for a specific flight leg from the store
 * This is the main function UI components should use when a FlightLeg is clicked
 */
export const getServicesForFlightLeg = (
  flightId: string, 
  passengerId: string, 
  unitType?: string
) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  
  // Import the helper function from store
  const { getAllServicesForFlightLeg } = require('./store');
  
  return getAllServicesForFlightLeg(
    boundLevelServices,
    flightLevelServices,
    flightId,
    passengerId,
    unitType
  );
};

/**
 * Get enhanced service data for flight leg (includes flight details)
 * Use this when you need comprehensive information about the flight and its services
 */
export const getEnhancedServicesForFlightLeg = (
  flightId: string,
  passengerId: string,
  initiateResIds: any, // InitiateResIds from global store
  unitType?: string
) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  
  if (!initiateResIds) {
    console.warn('InitiateResIds not available - cannot provide flight details');
    return {
      flightDetails: null,
      flightLevelServices: null,
      boundLevelServices: null,
      hasServices: false
    };
  }
  
  const { getEnhancedFlightLegServiceData } = require('./store');
  
  return getEnhancedFlightLegServiceData(
    boundLevelServices,
    flightLevelServices,
    initiateResIds,
    flightId,
    passengerId,
    unitType
  );
};

/**
 * MAIN INTEGRATION FUNCTION: Create complete flight service mapping for UI
 * This is the primary function UI components should use to get service availability
 * @param initiateResIds - InitiateResIds from global store
 * @param passengerId - ID of the passenger
 * @returns Complete mapping of all flights and their service availability
 */
export const createCompleteFlightServiceMapping = (
  initiateResIds: any, // InitiateResIds from global store
  passengerId: string
) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  
  if (!initiateResIds) {
    console.warn('InitiateResIds not available - cannot create flight service mapping');
    return {};
  }
  
  const { createFlightServiceMapping } = require('./store');
  
  return createFlightServiceMapping(
    initiateResIds,
    boundLevelServices,
    flightLevelServices,
    passengerId
  );
};

/**
 * Get services organized by connection (journey segments)
 * Use this for UI components that display services by bound/connection
 */
export const getServicesOrganizedByConnection = (
  initiateResIds: any, // InitiateResIds from global store
  passengerId: string
) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  
  if (!initiateResIds) {
    console.warn('InitiateResIds not available');
    return [];
  }
  
  const { getServicesByConnection } = require('./store');
  
  return getServicesByConnection(
    initiateResIds,
    boundLevelServices,
    flightLevelServices,
    passengerId
  );
};

/**
 * Get all available flight IDs from the booking
 * Use this to populate flight leg tabs/selectors in UI
 */
export const getAvailableFlightIds = (initiateResIds: any) => {
  if (!initiateResIds) {
    console.warn('InitiateResIds not available');
    return [];
  }
  
  const { getAllFlightIds } = require('./store');
  return getAllFlightIds(initiateResIds);
};

/**
 * Check if services are available for a specific flight leg
 */
export const hasServicesForFlightLeg = (
  flightId: string,
  passengerId: string,
  unitType?: string
): boolean => {
  const services = getServicesForFlightLeg(flightId, passengerId, unitType);
  return services.length > 0;
};

/**
 * Get services by category for a flight leg
 */
export const getServicesByCategory = (
  flightId: string,
  passengerId: string,
  unitType: string
) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  const { getBoundLevelServicesForPassenger, getFlightLevelServicesForLeg } = require('./store');
  
  // Get bound-level services for this unit type
  const boundServices = getBoundLevelServicesForPassenger(
    boundLevelServices,
    passengerId,
    unitType
  );
  
  // Get flight-level services for this unit type and flight
  const flightServices = getFlightLevelServicesForLeg(
    flightLevelServices,
    passengerId,
    flightId,
    unitType
  );
  
  return {
    boundServices: boundServices?.[unitType] || {},
    flightServices: flightServices?.[unitType] || {}
  };
};

/**
 * Get exact services for specific combination
 * Shows services that match EXACTLY: passengerId + flightId + unitType
 * This is the most precise filter for when all three criteria are selected
 */
export const getExactServicesForCombination = (
  passengerId: string,
  flightId: string,
  unitType: string,
  boundIndex?: number
) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  const { getExactServices } = require('./store');
  
  return getExactServices(boundLevelServices, flightLevelServices, passengerId, flightId, unitType, boundIndex);
};

/**
 * Get all services from BoundLevelServices for the Extras tab
 * Returns all bound-level services regardless of unitType
 */
export const getAllBoundLevelServices = (passengerId: string) => {
  const { boundLevelServices } = useServicesStore.getState();
  
  console.log('🎁 === GETTING ALL BOUND LEVEL SERVICES FOR EXTRAS TAB ===');
  console.log('🎁 Input passengerId:', passengerId);
  
  if (!boundLevelServices[passengerId]) {
    console.log('🎁 No bound level services found for passenger:', passengerId);
    return { services: [] };
  }
  
  const allBoundServices: any[] = [];
  
  // Collect all services from all connections and all unitTypes
  boundLevelServices[passengerId].connections.forEach((connection, connIndex) => {
    console.log(`🎁 Processing connection ${connIndex + 1}:`, connection);
    
    if (connection.services && typeof connection.services === 'object') {
      Object.entries(connection.services).forEach(([unitType, servicesData]) => {
        // Check if services is organized by categories (object) or direct array
        if (Array.isArray(servicesData)) {
          // Direct array of services
          console.log(`🎁 Found ${servicesData.length} services for unitType "${unitType}"`);
          
          servicesData.forEach(service => {
            allBoundServices.push({
              ...service,
              unitType, // Add unitType to service for reference
              connectionIndex: connIndex
            });
          });
        } else if (typeof servicesData === 'object' && servicesData !== null) {
          // Services organized by categories (e.g., Extra Baggage, Heavy Baggage)
          console.log(`🎁 Found categorized services for unitType "${unitType}":`, Object.keys(servicesData));
          
          Object.entries(servicesData).forEach(([category, categoryServices]) => {
            if (Array.isArray(categoryServices)) {
              console.log(`🎁 Processing category "${category}" with ${categoryServices.length} services`);
              
              categoryServices.forEach(service => {
                allBoundServices.push({
                  ...service,
                  unitType, // Add unitType to service for reference
                  category, // Add category to service for reference
                  connectionIndex: connIndex
                });
              });
            } else {
              console.log(`🎁 Warning: category "${category}" services is not an array:`, categoryServices);
            }
          });
        } else {
          console.log(`🎁 Warning: services for unitType "${unitType}" is not an array or object:`, servicesData);
        }
      });
    } else {
      console.log(`🎁 Warning: connection.services is not an object:`, connection.services);
    }
  });
  
  console.log('🎁 Total bound level services collected:', allBoundServices.length);
  console.log('🎁 Bound services:', allBoundServices);
  console.log('🎁 === END BOUND LEVEL SERVICES COLLECTION ===');
  
  return { services: allBoundServices };
};

/**
 * Get services for unit type tab click
 * Shows all services for a specific unit type across all flights
 */
export const getServicesForUnitTypeTabClick = (unitType: string) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  const { getServicesForUnitTypeTab } = require('./store');
  
  return getServicesForUnitTypeTab(boundLevelServices, flightLevelServices, unitType);
};

/**
 * Get available unit types (service categories)
 * Returns all available service types like "Seats", "Meals", "WiFi", etc.
 */
export const getAllAvailableUnitTypes = () => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  const unitTypesSet = new Set<string>();
  
  // Extract from BoundLevelServices
  Object.values(boundLevelServices).forEach(passengerData => {
    passengerData.connections.forEach(connection => {
      Object.keys(connection.services).forEach(unitType => {
        unitTypesSet.add(unitType);
      });
    });
  });
  
  // Extract from FlightLevelServices  
  Object.values(flightLevelServices).forEach(passengerData => {
    passengerData.connections.forEach(connection => {
      Object.values(connection.flightSegments).forEach(flightSegment => {
        Object.keys(flightSegment.services).forEach(unitType => {
          unitTypesSet.add(unitType);
        });
      });
    });
  });
  
  return Array.from(unitTypesSet);
};

/**
 * Comprehensive function to manage model values with hierarchical checks
 * Checks: passengerId → unitType → flightId (if all exist, returns data)
 * Returns detailed information about what exists and the actual data
 */
export const getModelDataWithHierarchicalCheck = (
  passengerId?: string,
  unitType?: string,
  flightId?: string
) => {
  const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
  
  console.log('🔍 === MODEL DATA HIERARCHICAL CHECK ===');
  console.log('📝 Input Parameters:', { passengerId, unitType, flightId });
  
  const result = {
    checks: {
      passengerExists: false,
      unitTypeExists: false,
      flightIdExists: false
    },
    availableData: {
      passengers: [] as string[],
      unitTypes: [] as string[],
      flightIds: [] as string[]
    },
    matchingServices: {
      boundLevel: [] as ServiceItem[],
      flightLevel: [] as ServiceItem[]
    },
    summary: {
      totalServices: 0,
      hasExactMatch: false,
      dataSource: null as 'bound' | 'flight' | 'both' | null
    }
  };

  // Step 1: Check if passengerId exists
  if (!passengerId) {
    console.log('❌ No passengerId provided');
    result.availableData.passengers = [
      ...Object.keys(boundLevelServices),
      ...Object.keys(flightLevelServices)
    ].filter((id, index, array) => array.indexOf(id) === index); // Remove duplicates
    
    console.log('👥 Available passengers:', result.availableData.passengers);
    return result;
  }

  const passengerInBound = boundLevelServices[passengerId];
  const passengerInFlight = flightLevelServices[passengerId];
  
  if (!passengerInBound && !passengerInFlight) {
    console.log(`❌ Passenger ${passengerId} not found in models`);
    return result;
  }
  
  result.checks.passengerExists = true;
  console.log(`✅ Passenger ${passengerId} exists`);

  // Collect all available unitTypes for this passenger
  const unitTypesSet = new Set<string>();
  
  if (passengerInBound?.connections) {
    passengerInBound.connections.forEach(connection => {
      Object.keys(connection.services).forEach(ut => unitTypesSet.add(ut));
    });
  }
  
  if (passengerInFlight?.connections) {
    passengerInFlight.connections.forEach(connection => {
      Object.values(connection.flightSegments).forEach(segment => {
        Object.keys(segment.services).forEach(ut => unitTypesSet.add(ut));
      });
    });
  }
  
  result.availableData.unitTypes = Array.from(unitTypesSet);
  console.log('🏷️ Available unitTypes for passenger:', result.availableData.unitTypes);

  // Step 2: Check if unitType exists
  if (!unitType) {
    console.log('❌ No unitType provided');
    return result;
  }

  const unitTypeExists = result.availableData.unitTypes.includes(unitType);
  if (!unitTypeExists) {
    console.log(`❌ UnitType ${unitType} not found for passenger ${passengerId}`);
    return result;
  }
  
  result.checks.unitTypeExists = true;
  console.log(`✅ UnitType ${unitType} exists for passenger`);

  // Collect all available flightIds for this passenger and unitType
  const flightIdsSet = new Set<string>();
  
  if (passengerInFlight?.connections) {
    passengerInFlight.connections.forEach(connection => {
      Object.values(connection.flightSegments).forEach(segment => {
        if (segment.services[unitType]) {
          flightIdsSet.add(segment.flightId);
        }
      });
    });
  }
  
  result.availableData.flightIds = Array.from(flightIdsSet);
  console.log('✈️ Available flightIds for unitType:', result.availableData.flightIds);

  // Collect bound-level services for this unitType
  if (passengerInBound?.connections) {
    passengerInBound.connections.forEach(connection => {
      if (connection.services[unitType]) {
        Object.values(connection.services[unitType]).forEach(serviceArray => {
          result.matchingServices.boundLevel.push(...serviceArray);
        });
      }
    });
  }

  // Step 3: Check if flightId exists (only for flight-level services)
  if (!flightId) {
    console.log('❌ No flightId provided - returning bound-level services only');
    result.summary.totalServices = result.matchingServices.boundLevel.length;
    result.summary.hasExactMatch = false;
    result.summary.dataSource = result.matchingServices.boundLevel.length > 0 ? 'bound' : null;
    
    console.log(`📊 Found ${result.matchingServices.boundLevel.length} bound-level services`);
    return result;
  }

  const flightIdExists = result.availableData.flightIds.includes(flightId);
  if (!flightIdExists) {
    console.log(`❌ FlightId ${flightId} not found for unitType ${unitType}`);
    result.summary.totalServices = result.matchingServices.boundLevel.length;
    result.summary.hasExactMatch = false;
    result.summary.dataSource = result.matchingServices.boundLevel.length > 0 ? 'bound' : null;
    return result;
  }
  
  result.checks.flightIdExists = true;
  console.log(`✅ FlightId ${flightId} exists for unitType`);

  // Collect flight-level services for this specific flightId
  if (passengerInFlight?.connections) {
    passengerInFlight.connections.forEach(connection => {
      Object.values(connection.flightSegments).forEach(segment => {
        if (segment.flightId === flightId && segment.services[unitType]) {
          Object.values(segment.services[unitType]).forEach(serviceArray => {
            result.matchingServices.flightLevel.push(...serviceArray);
          });
        }
      });
    });
  }

  // Final result compilation
  result.summary.totalServices = result.matchingServices.boundLevel.length + result.matchingServices.flightLevel.length;
  result.summary.hasExactMatch = result.checks.passengerExists && result.checks.unitTypeExists && result.checks.flightIdExists;
  
  if (result.matchingServices.boundLevel.length > 0 && result.matchingServices.flightLevel.length > 0) {
    result.summary.dataSource = 'both';
  } else if (result.matchingServices.flightLevel.length > 0) {
    result.summary.dataSource = 'flight';
  } else if (result.matchingServices.boundLevel.length > 0) {
    result.summary.dataSource = 'bound';
  } else {
    result.summary.dataSource = null;
  }

  console.log('🎯 === FINAL RESULTS ===');
  console.log('✅ All checks passed:', result.checks);
  console.log('📊 Total services found:', result.summary.totalServices);
  console.log('🎯 Exact match achieved:', result.summary.hasExactMatch);
  console.log('📍 Data source:', result.summary.dataSource);
  console.log('🌐 Bound-level services:', result.matchingServices.boundLevel.length);
  console.log('✈️ Flight-level services:', result.matchingServices.flightLevel.length);
  
  return result;
};

// Usage:
// useServicesStore.getState().setServicesData(response)
// Then use passengers, unitTypes, unitServiceCategory from the store and pass as props to UI

// COMPREHENSIVE USAGE EXAMPLES FOR UI COMPONENTS:
/*

=== INTEGRATION WITH FLIGHTLEG UI COMPONENTS ===

1. SETTING UP THE DATA:
// First, make sure both API responses are processed and stored:

// Step 1: Process checkout initiate response to get InitiateResIds
const checkoutResponse = await fetchCheckoutInitiate();
const initiateResIds = extractInitiateResIds(checkoutResponse);

// Step 2: Process services response to populate BoundLevelServices and FlightLevelServices  
const servicesResponse = await fetchServicesData();
useServicesStore.getState().setServicesData(servicesResponse);

2. FLIGHTLEG CLICK HANDLER:
// When user clicks on a FlightLeg tab/button in UI:

const handleFlightLegClick = (flightId: string, passengerId: string) => {
  console.log('🎯 Flight leg clicked:', flightId);
  
  // Get all services for this flight leg
  const services = getServicesForFlightLeg(flightId, passengerId);
  
  // Get enhanced data with flight details
  const enhancedData = getEnhancedServicesForFlightLeg(
    flightId, 
    passengerId, 
    initiateResIds // Pass from global store/context
  );
  
  console.log('Available services:', services);
  console.log('Flight details:', enhancedData.flightDetails);
  console.log('Has services:', enhancedData.hasServices);
  
  // Update UI state to show services for this flight
  setSelectedFlightLeg(flightId);
  setDisplayedServices(services);
};

3. UNIT TYPE FILTERING (MEALS, WIFI, ETC.):
// When user clicks on specific service type tabs:

const handleMealsTabClick = (flightId: string, passengerId: string) => {
  const mealServices = getServicesForFlightLeg(flightId, passengerId, 'Meal');
  console.log('Available meal services:', mealServices);
  
  // Get organized by category
  const { boundServices, flightServices } = getServicesByCategory(
    flightId, 
    passengerId, 
    'Meal'
  );
  
  // Display bound-level meals (available for entire journey)
  displayBoundServices('Meal', boundServices);
  
  // Display flight-specific meals (only for this leg)
  displayFlightServices('Meal', flightServices);
};

4. INITIAL UI SETUP - FLIGHT SERVICE MAPPING:
// Use this to determine which flights have services and populate UI:

const initializeFlightUI = (passengerId: string) => {
  // Get complete mapping of all flights and their services
  const flightServiceMapping = createCompleteFlightServiceMapping(
    initiateResIds, // From global store
    passengerId
  );
  
  // Use mapping to configure UI
  Object.entries(flightServiceMapping).forEach(([flightId, data]) => {
    console.log(`Flight ${flightId}:`, {
      origin: data.flightDetails.departureCode,
      destination: data.flightDetails.arrivalCode,
      hasServices: data.hasFlightServices || data.hasBoundServices,
      serviceCount: data.serviceCount.total,
      availableTypes: data.availableUnitTypes
    });
    
    // Show service indicator badge if services available
    if (data.serviceCount.total > 0) {
      showServicesBadge(flightId, data.serviceCount.total);
    }
    
    // Enable/disable service tabs based on availability
    data.availableUnitTypes.forEach(unitType => {
      enableServiceTab(flightId, unitType);
    });
  });
};

5. CONNECTION-BASED UI (BOUND/JOURNEY ORGANIZATION):
// Use this for UI that organizes services by connection/bound:

const displayServicesByConnection = (passengerId: string) => {
  const connectionServices = getServicesOrganizedByConnection(
    initiateResIds,
    passengerId
  );
  
  connectionServices.forEach((connection, index) => {
    console.log(`Connection ${index}: ${connection.originLocationCode} → ${connection.destinationLocationCode}`);
    console.log(`Has services: ${connection.hasAnyServices}`);
    
    // Display bound-level services (apply to entire connection)
    if (connection.boundServices) {
      displayConnectionBoundServices(connection);
    }
    
    // Display each flight's services
    connection.flights.forEach(flight => {
      if (flight.hasServices) {
        console.log(`Flight ${flight.flightId} has services`);
        displayFlightInConnection(flight);
      }
    });
  });
};

6. SERVICE AVAILABILITY CHECK:
// Use this to conditionally show/hide UI elements:

const shouldShowServicesSection = (flightId: string, passengerId: string) => {
  return hasServicesForFlightLeg(flightId, passengerId);
};

const shouldShowUnitTypeTab = (flightId: string, passengerId: string, unitType: string) => {
  return hasServicesForFlightLeg(flightId, passengerId, unitType);
};

7. COMPLETE INTEGRATION EXAMPLE:
// React component that uses FlightLeg services:

import { getServicesForFlightLeg, createCompleteFlightServiceMapping } from '@/modules/prime-booking/components/services/utils/service-utils';

const FlightServicesPanel = ({ passengerId, initiateResIds }) => {
  const [selectedFlightId, setSelectedFlightId] = useState(null);
  const [displayedServices, setDisplayedServices] = useState([]);
  const [flightMapping, setFlightMapping] = useState({});
  
  useEffect(() => {
    // Initialize flight service mapping
    const mapping = createCompleteFlightServiceMapping(initiateResIds, passengerId);
    setFlightMapping(mapping);
    
    // Auto-select first flight with services
    const firstFlightWithServices = Object.keys(mapping).find(
      flightId => mapping[flightId].serviceCount.total > 0
    );
    if (firstFlightWithServices) {
      handleFlightLegClick(firstFlightWithServices);
    }
  }, [passengerId, initiateResIds]);
  
  const handleFlightLegClick = (flightId) => {
    setSelectedFlightId(flightId);
    const services = getServicesForFlightLeg(flightId, passengerId);
    setDisplayedServices(services);
  };
  
  return (
    <div>
      // Flight leg tabs
      {Object.keys(flightMapping).map(flightId => (
        <button 
          key={flightId}
          onClick={() => handleFlightLegClick(flightId)}
          className={selectedFlightId === flightId ? 'active' : ''}
        >
          {flightMapping[flightId].flightDetails.departureCode} → 
          {flightMapping[flightId].flightDetails.arrivalCode}
          {flightMapping[flightId].serviceCount.total > 0 && (
            <span className="service-badge">
              {flightMapping[flightId].serviceCount.total}
            </span>
          )}
        </button>
      ))}
      
      // Services display
      <div>
        {displayedServices.map(service => (
          <div key={service.id}>
            {service.name} - {service.price} {service.unitType}
            <span>{service.level === 'Flight' ? '(Flight-specific)' : '(Journey-wide)'}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

=== KEY BENEFITS OF THIS INTEGRATION ===

1. FLIGHTID-BASED LINKING: 
   - FlightLeg UI components can directly use flightId to get services
   - No manual mapping or complex lookups needed

2. API-ONLY VALUES:
   - All data comes directly from API responses
   - No hardcoded fallbacks or default values

3. LEVEL-AWARE SERVICES:
   - Bound-level services (apply to entire journey)
   - Flight-level services (specific to flight leg)
   - UI can show difference to user

4. COMPREHENSIVE INTEGRATION:
   - Links checkout initiate response (flight info) with services response
   - Provides flight details alongside service data
   - Supports all service filtering and organization needs

5. PERFORMANCE OPTIMIZED:
   - Functions use efficient lookups
   - Data is pre-organized in store
   - Minimal computation required at UI level

*/

// ===== SAMPLE USAGE FOR NEW SELECTED SERVICES FUNCTIONALITY =====

/**
 * Example: How to use the new selected services functionality
 * 
 * // 1. Store a selected service
 * const { storeSelectedService } = useServicesStore();
 * storeSelectedService('PAX001', 'FLIGHT123', 'MEAL01', 2);
 * 
 * // 2. Get selected services for a passenger and flight
 * const { getSelectedServices } = useServicesStore();
 * const services = getSelectedServices('PAX001', 'FLIGHT123');
 * // Returns: [{ serviceId: 'MEAL01', quantity: 2 }]
 * 
 * // 3. Build API request
 * const { buildAPIRequest } = useServicesStore();
 * const request = buildAPIRequest('PAX001', 'FLIGHT123');
 * // Returns: { passengerId: 'PAX001', flightId: 'FLIGHT123', services: [...] }
 * 
 * // 4. Make API call and store response
 * const { storeAPIResponse } = useServicesStore();
 * const response = await AddSeatsAndServices.addSeatsandServices(request);
 * storeAPIResponse('meals', response);
 * 
 * // 5. Retrieve stored response
 * const { getAPIResponse } = useServicesStore();
 * const mealsResponse = getAPIResponse('meals');
 */

// ===== API HELPER FUNCTIONS =====

/**
 * Make API call with selected services only (no seats)
 * Use this for service tabs Continue button
 * REPLACED WITH NEW ENHANCED FUNCTION - Uses services-cart-functions.ts
 */
export const makeServicesAPICall = async (checkoutId: string, passengerIds?: string[], activeTab?: string) => {
  // Import and use the new enhanced function with detailed logging
  const { servicesAddToCart } = await import('../utils/services-cart-functions');
  
  console.log('🔄 === LEGACY FUNCTION REDIRECT ===');
  console.log('📍 makeServicesAPICall called - redirecting to NEW servicesAddToCart function');
  console.log('📥 Legacy parameters:', { checkoutId, passengerIds, activeTab });
  console.log('🔄 === CALLING NEW FUNCTION ===');
  
  return await servicesAddToCart(checkoutId, passengerIds, activeTab);
}

/**
 * @deprecated - Use servicesAddToCart from services-cart-functions.ts instead
 * Make API call with selected services only (no seats) - OLD IMPLEMENTATION
 * Use this for service tabs Continue button
 */
export const makeServicesAPICallOld = async (checkoutId: string, passengerIds?: string[], activeTab?: string) => {
  const store = useServicesStore.getState();
  
  try {
    console.log('⚠️ === USING DEPRECATED OLD FUNCTION ===');
    console.log('🚀 === MAKING SERVICES API CALL (ACTIVE TAB ONLY) ===');
    console.log('📋 Input checkoutId:', checkoutId);
    console.log('👥 Input passengerIds:', passengerIds);
    console.log('📑 Input activeTab:', activeTab);
    console.log('🎯 === CRITICAL: ONLY SERVICES FROM ACTIVE TAB WILL BE SENT ===');
    
    // Validate inputs
    if (!checkoutId) {
      console.error('❌ VALIDATION FAILED: No checkoutId provided');
      throw new Error('checkoutId is required');
    }
    
    // Validate active tab
    if (!activeTab) {
      console.warn('⚠️ WARNING: No activeTab provided - all services will be sent');
    } else {
      console.log(`✅ FILTERING: Only "${activeTab}" services will be included`);
      const allowedTabs = ['meals', 'wifi', 'others', 'extras'];
      if (!allowedTabs.includes(activeTab.toLowerCase())) {
        console.warn(`⚠️ WARNING: "${activeTab}" is not a recognized service tab`);
      }
    }
    
    // Build the API request with tab filtering
    const builtRequest = store.buildCompleteAPIRequest(checkoutId, passengerIds, activeTab);
    
    // Create the correct API format
    const request = {
      checkoutId: checkoutId,
      traveller: builtRequest.traveller || []
    };
    
    console.log('📊 Built filtered request:', JSON.stringify(request, null, 2));
    console.log('👥 Request traveller count:', request.traveller?.length || 0);
    console.log('🎯 === VALIDATING FILTERED REQUEST ===');
    
    // Enhanced validation logging
    if (request.traveller && request.traveller.length > 0) {
      request.traveller.forEach((traveller: any, index: number) => {
        console.log(`👤 Traveller ${index + 1} (${traveller.id}): ${traveller.services?.length || 0} services`);
        if (traveller.services && traveller.services.length > 0) {
          traveller.services.forEach((service: any) => {
            console.log(`   📦 Service ID: ${service.id}, Quantity: ${service.quantity}`);
          });
        }
      });
    }
    
    // Validate we have services to send
    if (!request.traveller || request.traveller.length === 0) {
      console.error('❌ VALIDATION FAILED: No services to send');
      console.error('📊 Request structure:', JSON.stringify(request, null, 2));
      console.error('🔍 Store selectedServices state:', JSON.stringify(store.selectedServices, null, 2));
      throw new Error('No services selected for any passengers');
    }
    
    console.log('✅ Validation passed, making actual API call...');
    console.log('📋 === FINAL API REQUEST STRUCTURE ===');
    console.log('🔍 Request matches sample format:');
    console.log(`{
  "checkoutId": "${request.checkoutId}",
  "traveller": [
    ${request.traveller?.map((t: any) => `{
      "id": "${t.id}",
      "services": [${t.services?.map((s: any) => `{
        "id": "${s.id}",
        "quantity": ${s.quantity}
      }`).join(', ')}]
    }`).join(',\n    ')}
  ]
}`);
    console.log('📊 Actual request object:', JSON.stringify(request, null, 2));
    console.log('✅ === API CALL INITIATED ===');
    
    // Make the API call
    const { AddSeatsAndServices } = await import('../services/addSeatsAndServices/addSeatsAndServices');
    const response = await AddSeatsAndServices.addSeatsandServices(request);
    
    // Store the response
    store.storeAPIResponse('services', response);
    
    console.log('✅ === SERVICES API RESPONSE SUCCESS ===');
    console.log('⏰ Success time:', new Date().toISOString());
    console.log('📈 Raw response structure:', JSON.stringify(response, null, 2));
    console.log('📦 Request was for tab:', activeTab);
    console.log('👤 Request was for passenger:', passengerIds);
    console.log('📋 CheckoutId used:', checkoutId);
    console.log('🔍 Response validation:');
    console.log('  - Has data:', response ? 'YES' : 'NO');
    console.log('  - Response type:', typeof response);
    console.log('  - Response keys:', response ? Object.keys(response) : 'none');
    
    // Verify storage using store method
    const storedResponse = store.getAPIResponse(activeTab || 'services');
    console.log('📦 === RESPONSE STORED IN MODEL VERIFICATION ===');
    console.log('🔄 Storage key:', activeTab);
    console.log('💾 Stored successfully:', storedResponse ? 'YES' : 'NO');
    console.log('📊 Stored response matches sent:', JSON.stringify(storedResponse) === JSON.stringify(response) ? 'YES' : 'NO');
    console.log('🗂️ Current store state for', activeTab, ':', JSON.stringify(storedResponse, null, 2));
    console.log('✅ === END SUCCESS LOGGING ===');
    
    return response;
  } catch (error) {
    console.error('❌ === SERVICES API CALL FAILED ===');
    console.error('💥 Error:', error);
    throw error;
  }
};

/**
 * Make API call with both selected services and seats  
 * Use this for seats tab Continue button or when both are needed
 * ENHANCED WITH NEW LOGGING FUNCTION
 */
export const makeCompleteAPICall = async (checkoutId: string, passengerIds?: string[]) => {
  // Import and use the new enhanced function with seats support
  const { handleServicesSubmission } = await import('../utils/services-cart-functions');
  
  console.log('🔄 === ENHANCED COMPLETE API CALL ===');
  console.log('📍 makeCompleteAPICall called - using NEW handleServicesSubmission function');
  console.log('📥 Parameters:', { checkoutId, passengerIds });
  console.log('🔄 === CALLING NEW ENHANCED FUNCTION ===');
  
  const result = await handleServicesSubmission(checkoutId, passengerIds);
  
  if (result.success) {
    console.log('✅ === COMPLETE API CALL SUCCESS (NEW FUNCTION) ===');
    console.log('🛒 Generated Cart Items:', result.cartItems.length);
    return result; // Return the enhanced result structure
  } else {
    console.error('❌ === COMPLETE API CALL FAILED (NEW FUNCTION) ===');
    throw new Error(result.error || 'API call failed');
  }
}

/**
 * @deprecated - Use handleServicesSubmission from services-cart-functions.ts instead
 * Make API call with both selected services and seats - OLD IMPLEMENTATION
 * Use this for seats tab Continue button or when both are needed
 */
export const makeCompleteAPICallOld = async (checkoutId: string, passengerIds?: string[]) => {
  const store = useServicesStore.getState();
  
  try {
    console.log('🚀 === MAKING COMPLETE API CALL (SERVICES + SEATS) ===');
    
    // Build the API request with both services and seats
    const request = store.buildCompleteAPIRequestWithSeats(
      checkoutId, 
      passengerIds,
      store.getAPIResponse('services') // ✅ Pass previous response for filtering
    );
    
    // Validate we have something to send
    if (!request.traveller || request.traveller.length === 0) {
      throw new Error('No services or seats selected for any passengers');
    }
    
    // Make the API call
    const { AddSeatsAndServices } = await import('../services/addSeatsAndServices/addSeatsAndServices');
    const response = await AddSeatsAndServices.addSeatsandServices(request);
    
    // Store the response
    store.storeAPIResponse('complete', response);
    
    console.log('✅ === COMPLETE API CALL SUCCESS ===');
    console.log('📊 Response:', JSON.stringify(response, null, 2));
    
    return response;
  } catch (error) {
    console.error('❌ === COMPLETE API CALL FAILED ===');
    console.error('💥 Error:', error);
    throw error;
  }
};

// Export store functions for external use
export const storeAPIResponse = (unitTypeName: string, response: any) => {
  const store = useServicesStore.getState();
  return store.storeAPIResponse(unitTypeName, response);
};

export const getAPIResponse = (unitTypeName: string) => {
  const store = useServicesStore.getState();
  return store.getAPIResponse(unitTypeName);
};

// Export new service status management functions for external use
export const markServicesAsConfirmedStore = (passengerId: string, flightId: string, serviceIds?: string[]) => {
  const store = useServicesStore.getState();
  return store.markServicesAsConfirmed(passengerId, flightId, serviceIds);
};

export const removeSelectedServiceStore = (passengerId: string, flightId: string, serviceId: string) => {
  const store = useServicesStore.getState();
  return store.removeSelectedService(passengerId, flightId, serviceId);
};

export const getServicesForAPIStore = (passengerId: string, flightId: string) => {
  const store = useServicesStore.getState();
  return store.getServicesForAPI(passengerId, flightId);
};

export const getServicesByStatusStore = (passengerId: string, flightId: string, status: 'confirmed' | 'delete' | 'edit') => {
  const store = useServicesStore.getState();
  return store.getServicesByStatus(passengerId, flightId, status);
};

export const cleanupAfterAPISuccessStore = (passengerId: string, flightId: string) => {
  const store = useServicesStore.getState();
  return store.cleanupAfterAPISuccess(passengerId, flightId);
};

// ✅ NEW: Export cleanup all deleted services function for external use
export const cleanupAllDeletedServicesStore = () => {
  const store = useServicesStore.getState();
  return store.cleanupAllDeletedServices();
};

// ✅ NEW: Export DELETE-FIRST workflow function for ViewTotal.tsx usage
export const processDeleteFirstWorkflowStore = async (checkoutId: string) => {
  console.log(`🗑️ === GLOBAL DELETE-FIRST WORKFLOW: Scanning ALL passengers/flights ===`);
  const store = useServicesStore.getState();
  
  // Scan all passengers and flights for services marked for deletion
  const { selectedServices, editModeSession } = store;
  let deletionsProcessed = false;
  
  // Process all passengers and flights
  for (const passengerId in selectedServices) {
    for (const flightId in selectedServices[passengerId]) {
      console.log(`🔍 Checking passenger ${passengerId}, flight ${flightId} for deletions`);
      
      const allServices = getSelectedServices(selectedServices, passengerId, flightId);
      const servicesToDelete = allServices.filter(service => service.status === 'delete');
      
      if (servicesToDelete.length > 0) {
        console.log(`🗑️ Found ${servicesToDelete.length} services to delete for ${passengerId}/${flightId}`);
        const result = await store.processDeleteFirstWorkflow(passengerId, flightId, checkoutId);
        if (result) {
          deletionsProcessed = true;
          console.log(`✅ DELETE-FIRST completed for ${passengerId}/${flightId}`);
        } else {
          console.error(`❌ DELETE-FIRST failed for ${passengerId}/${flightId}`);
        }
      }
    }
  }
  
  // ✅ ENHANCED: Perform comprehensive cleanup after all DELETE operations
  if (deletionsProcessed) {
    console.log(`🧹 === PERFORMING COMPREHENSIVE CLEANUP AFTER ALL DELETIONS ===`);
    const totalCleaned = store.cleanupAllDeletedServices();
    console.log(`✅ Final cleanup completed: Ensured ${totalCleaned} services were completely removed`);
    
    // ✅ VERIFICATION: Double-check that no deleted services remain
    console.log(`🔍 === VERIFICATION: Scanning for any remaining deleted services ===`);
    const currentState = useServicesStore.getState();
    let remainingDeletedServices = 0;
    
    for (const passengerId in currentState.selectedServices) {
      for (const flightId in currentState.selectedServices[passengerId]) {
        const services = getSelectedServices(currentState.selectedServices, passengerId, flightId);
        const stillDeleted = services.filter(service => service.status === 'delete');
        
        if (stillDeleted.length > 0) {
          remainingDeletedServices += stillDeleted.length;
          console.error(`❌ VERIFICATION FAILED: Found ${stillDeleted.length} services still marked as deleted for ${passengerId}/${flightId}`);
          stillDeleted.forEach(service => {
            console.error(`   - Service ${service.serviceId} still has status: ${service.status}`);
          });
        }
      }
    }
    
    if (remainingDeletedServices === 0) {
      console.log(`✅ VERIFICATION PASSED: No services with status='delete' remain in store`);
    } else {
      console.error(`❌ VERIFICATION FAILED: ${remainingDeletedServices} services still marked as deleted - forcing final cleanup`);
      store.cleanupAllDeletedServices();
    }
  } else {
    console.log(`⏭️ No services marked for deletion found across all passengers/flights`);
  }
  
  return deletionsProcessed;
};

// ===== CART DEDUPLICATION HELPER FUNCTIONS =====

/**
 * Remove duplicate services from cart for a specific passenger
 * Keeps the latest version of each service (by serviceId + passengerId)
 */
function deduplicateCartServices(allServices: any[], targetPassengerId: string) {
  // Group services by passenger and service ID
  const serviceMap = new Map();
  const otherServices: any[] = [];
  
  allServices.forEach(service => {
    if (service.type === 'service' && service.passengerId === targetPassengerId) {
      // For target passenger, keep latest version of each service
      const key = `${service.passengerId}-${service.serviceId}`;
      serviceMap.set(key, service);
    } else {
      // Keep all other services (different passengers or non-service items)
      otherServices.push(service);
    }
  });
  
  const deduplicatedServices = [...otherServices, ...Array.from(serviceMap.values())];
  
  console.log('🔄 === CART DEDUPLICATION ===');
  console.log(`📊 Original services count: ${allServices.length}`);
  console.log(`📊 Deduplicated services count: ${deduplicatedServices.length}`);
  console.log(`🗑️ Removed ${allServices.length - deduplicatedServices.length} duplicate services`);
  
  return deduplicatedServices;
}

/**
 * Calculate updated total value after deduplication
 * Only counts services for the target passenger in the new calculation
 */
function calculateUpdatedTotalValue(existingServices: any[], newServices: any[], targetPassengerId: string) {
  // First deduplicate to get accurate count
  const allServices = [...existingServices, ...newServices];
  const deduplicated = deduplicateCartServices(allServices, targetPassengerId);
  
  // Calculate total value from deduplicated services
  const totalValue = deduplicated
    .filter(service => service.type === 'service')
    .reduce((sum, service) => sum + (service.quantity * (service.price || 0)), 0);
  
  console.log('💰 === CART VALUE RECALCULATION ===');
  console.log(`💰 Updated total value: ${totalValue}`);
  
  return totalValue;
}

/**
 * Remove services for a specific passenger from cart (for delete operations)
 */
export function removeServicesFromCart(passengerId: string, serviceIds: string[]) {
  console.log('🗑️ === REMOVING SERVICES FROM CART ===');
  console.log(`🗑️ Passenger: ${passengerId}`);
  console.log(`🗑️ Services to remove: ${serviceIds.join(', ')}`);
  
  // This would be called during delete operations to clean up cart
  // Implementation can be added when needed for delete scenarios
}
