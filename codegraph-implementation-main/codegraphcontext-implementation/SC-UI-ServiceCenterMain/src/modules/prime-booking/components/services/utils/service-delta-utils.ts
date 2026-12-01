/**
 * Service Delta Utils
 * Central utilities for handling service delta operations and flow management
 * Provides compatibility layer for ViewTotal component
 */

import { ServicesDelete } from '../services/deleteServices/deleteServices';
import { AddSeatsAndServices } from '../services/addSeatsAndServices/addSeatsAndServices';
import { 
  shouldExecuteDeltaFlow, 
  compareServiceSelections 
} from './service-delta-decision-utils';

/**
 * Extract previous service details from stored API response for proper delete format
 * @param storedAPIResponse - The stored response from previous API calls  
 * @returns Array of service objects with details for delete API
 */
export function extractPreviousServiceDetails(storedAPIResponse: any): Array<{id: string, serviceId: string, name: string, price: number, quantity: number}> {
  console.log('Services Editing Extracting previous service details from stored response');
  
  if (!storedAPIResponse) {
    console.log('Services Editing No stored API response - returning empty array');
    return [];
  }
  
  try {
    // Handle different response structures
    let services: any[] = [];
    
    // Check if response has seatsAndServices structure
    if (storedAPIResponse.seatsAndServices) {
      services = storedAPIResponse.seatsAndServices;
    }
    // Check if response has services array directly
    else if (Array.isArray(storedAPIResponse.services)) {
      services = storedAPIResponse.services;
    }
    // Check if response is directly an array
    else if (Array.isArray(storedAPIResponse)) {
      services = storedAPIResponse;
    }
    // Check if response has data property
    else if (storedAPIResponse.data && Array.isArray(storedAPIResponse.data.services)) {
      services = storedAPIResponse.data.services;
    }
    
    // Extract service details for delete API format
    const serviceDetails = services
      .map((service: any) => {
        const serviceId = service.id || service.serviceId || service.seatServiceId;
        if (!serviceId) return null;
        
        return {
          id: serviceId,
          serviceId: serviceId,
          name: service.name || service.serviceName || `Service ${serviceId}`,
          price: service.price || service.amount || 0,
          quantity: service.quantity || 1
        };
      })
      .filter((item): item is { id: string; serviceId: string; name: string; price: number; quantity: number } => item !== null);
      
    console.log('Services Editing Extracted service details:', serviceDetails);
    return serviceDetails;
    
  } catch (error) {
    console.error('Services Editing Error extracting service details:', error); 
    return [];
  }
}

/**
 * Extract service IDs that need to be deleted (were selected before but not in current selections)
 * @param storedAPIResponse - The stored response from previous API calls
 * @param currentSelections - Current UI selections user wants to keep
 * @returns Array of service IDs that should be deleted
 */
export function extractServicesToDelete(storedAPIResponse: any, currentSelections: any[]): string[] {
  console.log('🗑️ Services Editing === EXTRACTING SERVICES TO DELETE ===');
  console.log('🗑️ Services Editing Current selections count:', currentSelections?.length || 0);
  
  if (!storedAPIResponse) {
    console.log('🗑️ Services Editing No stored API response - returning empty array');
    return [];
  }
  
  try {
    // Handle different response structures
    let previousServices: any[] = [];
    
    // Check if response has seatsAndServices structure
    if (storedAPIResponse.seatsAndServices) {
      previousServices = storedAPIResponse.seatsAndServices;
    }
    // Check for API response data.services structure (common API response format)  
    else if (storedAPIResponse.data?.services && Array.isArray(storedAPIResponse.data.services)) {
      previousServices = storedAPIResponse.data.services;
    }
    // Check if response has services array directly
    else if (Array.isArray(storedAPIResponse.services)) {
      previousServices = storedAPIResponse.services;
    }
    // Check if response is directly an array
    else if (Array.isArray(storedAPIResponse)) {
      previousServices = storedAPIResponse;
    }
    // Check if response has data property
    else if (storedAPIResponse.data && Array.isArray(storedAPIResponse.data.services)) {
      previousServices = storedAPIResponse.data.services;
    }
    // Check for addSeatServices response structure  
    else if (storedAPIResponse.addSeatServices?.data?.services && Array.isArray(storedAPIResponse.addSeatServices.data.services)) {
      previousServices = storedAPIResponse.addSeatServices.data.services;
    }
    // Check for nested addSeatServices response structure
    else if (storedAPIResponse.data?.addSeatServices?.data?.services && Array.isArray(storedAPIResponse.data.addSeatServices.data.services)) {
      previousServices = storedAPIResponse.data.addSeatServices.data.services;
    }
    
    // Extract previous service IDs
    const previousServiceIds = previousServices
      .map((service: any) => {
        // Handle different service ID field names in API responses  
        return service.id || service.serviceId || service.seatServiceId;
      })
      .filter(Boolean);
      
    // Extract current selection IDs
    const currentServiceIds = currentSelections
      .map((service: any) => service.id || service.serviceId || service.seatServiceId)
      .filter(Boolean);
    
    // Find services that were selected before but are NOT in current selections (these need to be deleted)
    const servicesToDelete = previousServiceIds.filter(prevId => !currentServiceIds.includes(prevId));
    
    console.log('🗑️ Services Editing Previous service IDs:', previousServiceIds);
    console.log('🗑️ Services Editing Current service IDs:', currentServiceIds);
    console.log('🗑️ Services Editing Services to DELETE (unselected):', servicesToDelete);
    
    return servicesToDelete;
    
  } catch (error) {
    console.log('🗑️ Services Editing Error extracting services to delete:', error);
    return [];
  }
}

/**
 * Legacy function for backward compatibility
 * @deprecated Use extractServicesToDelete instead
 */
export function extractPreviousServiceIds(storedAPIResponse: any): string[] {
  console.log('⚠️ Using legacy extractPreviousServiceIds - consider using extractServicesToDelete');
  return extractServicesToDelete(storedAPIResponse, []);
}

/**
 * ✅ NEW: Extract services to add - returns only newly selected services with correct format
 * This identifies services that are currently selected but weren't in the previous API response.
 */
export function extractServicesToAdd(
  previousAPIResponse: any,
  currentSelections: any[]
): { id: string; quantity: number; inputs?: any }[] {
  console.log('➕ Services Editing === EXTRACTING SERVICES TO ADD ===');
  console.log('➕ Services Editing Current selections count:', currentSelections?.length || 0);
  console.log('➕ Services Editing Current selections structure:', JSON.stringify(currentSelections, null, 2));
  
  console.log('🚨 === CRITICAL DEBUGGING FOR extractServicesToAdd ===');
  console.log('🔍 Previous API Response received:', previousAPIResponse ? 'YES' : 'NO');
  console.log('📊 Previous API Response type:', typeof previousAPIResponse);
  console.log('📋 Previous API Response structure:', JSON.stringify(previousAPIResponse, null, 2));
  
  if (!currentSelections || currentSelections.length === 0) {
    console.log('➕ Services Editing No current selections - returning empty array');
    return [];
  }
  
  // 🔧 CRITICAL FIX: If no previous API response exists (e.g., after cart deletion),
  // return ALL current selections as new services to add
  if (!previousAPIResponse) {
    console.log('🎯 === NO PREVIOUS API RESPONSE - RETURNING ALL SELECTIONS AS NEW ===');
    console.log('💡 This typically happens after cart deletion or first-time selection');
    
    const allServicesAsNew = currentSelections.map(selection => ({
      id: selection?.serviceId || selection?.id,
      quantity: selection.quantity || 1,
      inputs: selection.inputs || null
    })).filter(s => s.id); // Filter out any without IDs
    
    console.log('✅ Returning all', allServicesAsNew.length, 'selections as new services');
    return allServicesAsNew;
  }
  
  try {
    // Get existing service IDs from previous API response
    const existingServiceIds = new Set<string>();
    
    console.log('🔄 Processing previous API response for existing services...');
    
    let previousServices: any[] = [];
    
    console.log('📡 Checking response structures...');
    
    // Handle different response structures for previous services
    if (previousAPIResponse.seatsAndServices) {
      console.log('📡 Found seatsAndServices structure');
      previousServices = previousAPIResponse.seatsAndServices;
    } else if (previousAPIResponse.data?.services && Array.isArray(previousAPIResponse.data.services)) {
      console.log('📡 Found API response data.services structure');
      previousServices = previousAPIResponse.data.services;  
    } else if (Array.isArray(previousAPIResponse.services)) {
      console.log('📡 Found direct services array structure');
      previousServices = previousAPIResponse.services;
    } else if (Array.isArray(previousAPIResponse)) {
      console.log('📡 Found direct array structure');
      previousServices = previousAPIResponse;
    } else if (previousAPIResponse.data?.data?.servicesByPassengerId) {
      console.log('📡 Found GraphQL servicesByPassengerId structure');
      // Handle GraphQL response structure
      previousAPIResponse.data.data.servicesByPassengerId.forEach((passenger: any) => {
        console.log(`👤 Checking passenger in previous response: ${passenger?.id}`);
        if (passenger?.services) {
          console.log(`✅ Found ${passenger.services.length} services for passenger ${passenger.id}`);
          previousServices = [...previousServices, ...passenger.services];
        }
      });
    } else if (previousAPIResponse.addSeatServices?.data?.services && Array.isArray(previousAPIResponse.addSeatServices.data.services)) {
      console.log('📡 Found addSeatServices response structure');
      previousServices = previousAPIResponse.addSeatServices.data.services;
    } else if (previousAPIResponse.data?.addSeatServices?.data?.services && Array.isArray(previousAPIResponse.data.addSeatServices.data.services)) {
      console.log('📡 Found nested addSeatServices response structure');
      previousServices = previousAPIResponse.data.addSeatServices.data.services;
    } else {
      console.log(`❌ Unknown response structure, checking all properties:`);
      Object.keys(previousAPIResponse).forEach(key => {
        console.log(`   - ${key}: ${typeof previousAPIResponse[key]}`);
      });
    }
    
    console.log(`📦 Extracted ${previousServices.length} previous services:`, previousServices);
    
    // Extract existing service IDs
    previousServices.forEach((service, index) => {
      // Handle different service ID field names in API responses
      const id = service?.serviceId || service?.id || service?.seatServiceId;
      console.log(`🔍 Service ${index + 1}: serviceId=${service?.serviceId}, id=${service?.id}, seatServiceId=${service?.seatServiceId}, final id=${id}`);
      console.log(`   📋 Full service object:`, JSON.stringify(service, null, 2));
      if (id) {
        existingServiceIds.add(id);
        console.log(`➕ Added to existing IDs: ${id}`);
      }
    });
    
    console.log(`🎯 Final existing service IDs for filtering:`, Array.from(existingServiceIds));
    console.log(`📊 Total existing services to filter out: ${existingServiceIds.size}`);
    
    // ✅ CRITICAL FIX: If no existing services found but user expects filtering, 
    // this might indicate the previous API response is incorrect or empty
    if (existingServiceIds.size === 0 && currentSelections.length > 0) {
      console.log('⚠️ === POTENTIAL ISSUE DETECTED ===');
      console.log('⚠️ No existing services found to filter against, but there are current selections');
      console.log('⚠️ This might indicate:');
      console.log('   1. This is the first time services are being selected (normal)');
      console.log('   2. Previous API response is empty/incorrect (issue)');
      console.log('   3. Previous services were stored under a different key/structure');
      console.log('⚠️ If editing existing services, this might cause ALL services to be sent instead of only new ones');
      
      // 🔧 FIX: Return all selections as new since no previous services exist
      console.log('🎯 Returning ALL selections as new services (no previous services to filter)');
      return currentSelections.map(selection => ({
        id: selection?.serviceId || selection?.id,
        quantity: selection.quantity || 1,
        inputs: selection.inputs || null
      })).filter(s => s.id);
    }
    
    // Extract new services from current selections - only add services NOT in previous response
    const servicesToAdd: { id: string; quantity: number; inputs?: any }[] = [];
    
    console.log('🔍 === FILTERING CURRENT SELECTIONS ===');
    
    currentSelections.forEach((selection, index) => {
      const serviceId = selection?.serviceId || selection?.id;
      console.log(`   🔍 Selection ${index + 1}: serviceId=${selection?.serviceId}, id=${selection?.id}, final id=${serviceId}`);
      
      if (serviceId) {
        const isNotInExisting = !existingServiceIds.has(serviceId);
        console.log(`   📊 Service ${serviceId}: isNotInExisting=${isNotInExisting}`);
        
        if (isNotInExisting) {
          // ✅ CRITICAL: Use correct API format - only id, quantity, inputs
          servicesToAdd.push({
            id: serviceId,
            quantity: selection.quantity || 1,
            inputs: selection.inputs || null
          });
          console.log(`   ✅ ADDING new service: ${serviceId}`);
        } else {
          console.log(`   ⏭️ SKIPPING existing service: ${serviceId}`);
        }
      } else {
        console.log(`   ❌ Invalid service - no ID found`);
      }
    });
    
    console.log('🎯 === FILTERING SUMMARY ===');
    console.log('➕ Services Editing Previous service IDs:', Array.from(existingServiceIds));
    console.log('➕ Services Editing New services to ADD (correct format):', servicesToAdd);
    console.log(`📊 FINAL COUNT: ${servicesToAdd.length} new services out of ${currentSelections.length} current selections`);
    
    // ✅ EXTRA VALIDATION: Alert if all services are being added (might indicate filtering issue)
    if (servicesToAdd.length === currentSelections.length && existingServiceIds.size === 0 && currentSelections.length > 1) {
      console.log('🚨 === VALIDATION WARNING ===');
      console.log('🚨 ALL current selections are being added as new services!');
      console.log('🚨 This might be correct for first-time selection, but incorrect for editing existing services');  
      console.log('🚨 Expected behavior: Only newly selected services should be added, existing ones should be filtered out');
      console.log('🚨 If this is an editing operation, check if the previous API response is being stored/retrieved correctly');
    }

    // ✅ SUCCESS CASE: If some services are filtered out, this indicates working filter logic
    if (servicesToAdd.length < currentSelections.length) {
      console.log('✅ === FILTERING SUCCESS ===');
      console.log(`✅ Filtering is working correctly: ${currentSelections.length - servicesToAdd.length} existing services filtered out`);
      console.log(`✅ Only ${servicesToAdd.length} new services will be sent to API`);
    }
    
    return servicesToAdd;
    
  } catch (error) {
    console.log('➕ Services Editing Error extracting services to add:', error);
    return [];
  }
}

/**
 * Execute service delta flow - handles deletion of previous services and addition of new ones
 * @param currentSelections - Current service selections from UI
 * @param previousAPIResponse - Previous API response containing old services
 * @param checkoutId - Checkout ID for API calls
 * @param passengerId - Current passenger ID
 * @returns Promise with success status and updated data
 */
export async function executeServiceDeltaFlow(
  currentSelections: any[],
  previousAPIResponse: any,
  checkoutId: string,
  passengerId?: string
): Promise<{ success: boolean; message?: string; data?: any }> {
  
  console.log('Services Editing === EXECUTING SERVICE DELTA FLOW ===');
  console.log('Services Editing Current selections:', currentSelections?.length || 0);
  console.log('Services Editing Previous API response provided:', !!previousAPIResponse);
  console.log('Services Editing Checkout ID:', checkoutId);
  
  try {
    // STEP 1: Get only the services that need to be deleted (unselected ones)
    const servicesToDelete = extractServicesToDelete(previousAPIResponse, currentSelections);
    console.log('🗑️ Services Editing Services to delete (unselected only):', servicesToDelete);
    
    // STEP 2: Delete only unselected services if any exist
    if (servicesToDelete.length > 0) {
      console.log('🗑️ Services Editing Deleting unselected services only...');
      const deleteResponse = await ServicesDelete.deleteServices({
        checkoutId: checkoutId,
        serviceIds: servicesToDelete
      });
      
      if (!deleteResponse.success) {
        console.log('❌ Services Editing Delta flow - delete failed:', deleteResponse.message);
        return { success: false, message: `Failed to delete unselected services: ${deleteResponse.message}` };
      }
      
      console.log('✅ Services Editing Unselected services deleted successfully');
    } else {
      console.log('ℹ️ Services Editing No services to delete (no unselected services)');
    }

    // STEP 3: Add only newly selected services if any exist
    const servicesToAdd = extractServicesToAdd(previousAPIResponse, currentSelections);
    console.log('➕ Services Editing Services to add (newly selected only):', servicesToAdd);
    
    if (servicesToAdd && servicesToAdd.length > 0) {
      console.log('➕ Services Editing Adding newly selected services...');
      
      // 🔧 FIX: Format request according to correct API structure
      if (!passengerId) {
        console.log('❌ Services Editing PassengerId is required for adding services');
        return { success: false, message: 'PassengerId is required for adding services' };
      }
      
      // 🔧 CRITICAL FIX: Use correct API format exactly as specified
      const addInput = {
        checkoutId: checkoutId,
        traveller: [{
          id: passengerId,
          services: servicesToAdd // Already in correct format from extractServicesToAdd
        }]
      };
      
      console.log('📋 Services Editing Formatted add request:', JSON.stringify(addInput, null, 2));
      
      const addResponse = await AddSeatsAndServices.addSeatsandServices(addInput);
      
      // 🔧 FIX: Handle correct API response structure  
      if (!addResponse?.data || (addResponse.errors && addResponse.errors.length > 0)) {
        const errorMessage = addResponse?.errors?.map(e => e?.message).join(', ') || 'Unknown error';
        console.log('❌ Services Editing Delta flow - add failed:', errorMessage);
        return { success: false, message: `Failed to add newly selected services: ${errorMessage}` };
      }
      
      console.log('✅ Services Editing Newly selected services added successfully');
      
      console.log('✅ Services Editing Newly selected services added successfully');
      
      // Return success with data
      return {
        success: true,
        message: 'Services successfully updated',
        data: addResponse.data
      };
    } else {
      console.log('ℹ️ Services Editing No services to add (no newly selected services)');
    }

    // No new services to add, but deletion may have been successful
    console.log('Services Editing Delta flow completed - only deletions performed');
    return { 
      success: true, 
      message: 'Previous services deleted successfully' 
    };
    
  } catch (error) {
    console.log('Services Editing Error in executeServiceDeltaFlow:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Delta flow failed' 
    };
  }
}

/**
 * ServiceDeltaUtils object for compatibility with existing ViewTotal component
 * Provides the same interface that ViewTotal.tsx expects
 */
export const ServiceDeltaUtils = {
  extractPreviousServiceIds,
  executeServiceDeltaFlow,
  shouldExecuteDeltaFlow,
  compareServiceSelections
};