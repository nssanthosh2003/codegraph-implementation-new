/**
 * Edit button tracking and delete service utilities
 * Handles edit/delete operations with proper API calls
 * File size: <300 lines, Functions: <50 lines each
 */

import { ServicesDelete } from '../services/deleteServices';
import { servicesCartDelete } from './services-cart-functions';

export interface EditClickTrackingData {
  buttonType: 'edit' | 'remove' | 'modify' | 'delete';
  serviceInfo: any;
  passengerInfo?: any;
  flightInfo?: any;
  timestamp: string;
}

export interface DeleteServiceParams {
  serviceInfo: any;
  passengerInfo?: any;
  flightInfo?: any;
  checkoutId: string;
}

/**
 * Tracks edit button click without console logging
 * @param buttonType - Type of edit action performed
 * @param serviceInfo - Service being edited
 * @param passengerInfo - Optional passenger context
 * @param flightInfo - Optional flight context
 */
export function trackEditButtonClick(
  buttonType: 'edit' | 'remove' | 'modify' | 'delete',
  serviceInfo: any,
  passengerInfo?: any,
  flightInfo?: any
): void {
  // Silent tracking - no console logs
  const trackingData: EditClickTrackingData = {
    buttonType,
    serviceInfo,
    passengerInfo,
    flightInfo,
    timestamp: new Date().toISOString()
  };
  
  // Store or process tracking data if needed
}

/**
 * Logs delete button click with service details and calls enhanced delete API
 * @param params - Delete operation parameters
 * @returns Promise with delete operation result
 */
export async function handleDeleteButtonClick(
  params: DeleteServiceParams
): Promise<{ success: boolean; message?: string }> {
  const { serviceInfo, passengerInfo, flightInfo, checkoutId } = params;
  
  console.log('========== Services Editing (ENHANCED) ==========');
  console.log('🗑️ === DELETE BUTTON CLICKED (REDIRECTING TO NEW FUNCTION) ===');
  console.log('⏰ Timestamp:', new Date().toISOString());
  
  if (serviceInfo) {
    console.log('📊 DELETE TARGET:');
    console.log('  - Service ID:', serviceInfo.id || serviceInfo.serviceId || 'N/A');
    console.log('  - Service Name:', serviceInfo.name || 'N/A');
    console.log('  - Service Type:', serviceInfo.type || serviceInfo.unitType || 'N/A');
    console.log('  - Price:', serviceInfo.price || 'N/A');
  }
  
  if (passengerInfo) {
    console.log('👤 PASSENGER:');
    console.log('  - Passenger ID:', passengerInfo.id || 'N/A');
    console.log('  - Passenger Name:', passengerInfo.name || 'Unknown');
  }
  
  if (flightInfo) {
    console.log('✈️ FLIGHT:');
    console.log('  - Flight Number:', flightInfo.number || 'N/A');
    console.log('  - Flight Bound:', flightInfo.bound || 'N/A');
  }

  // Try to use enhanced delete function if we have enough parameters
  if (serviceInfo && passengerInfo && flightInfo && checkoutId) {
    console.log('🔄 === REDIRECTING TO ENHANCED DELETE FUNCTION ===');
    
    try {
      const result = await servicesCartDelete(
        serviceInfo.id || serviceInfo.serviceId,
        passengerInfo.id,
        flightInfo.number || flightInfo.id || flightInfo.flightId,
        serviceInfo.type || serviceInfo.unitType || 'services',
        checkoutId
      );
      
      return {
        success: result.success,
        message: result.error || 'Service processed with enhanced delete function'
      };
      
    } catch (error) {
      console.log('❌ Enhanced delete failed, falling back to legacy method');
      // Fall back to legacy delete if enhanced fails
      return deleteService(serviceInfo, checkoutId);
    }
  } else {
    console.log('⚠️ Insufficient parameters for enhanced delete, using legacy method');
    // Fall back to legacy delete
    return deleteService(serviceInfo, checkoutId);
  }
}

/**
 * Deletes a single service using the deleteservices API
 * @param serviceInfo - Service to delete
 * @param checkoutId - Checkout ID for the operation
 * @returns Promise with operation result
 */
export async function deleteService(
  serviceInfo: any,
  checkoutId: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const serviceId = serviceInfo.id || serviceInfo.serviceId;
    
    if (!serviceId) {
      console.log('❌ ERROR: No service ID found');
      return { success: false, message: 'No service ID found' };
    }
    
    console.log('🔄 Calling deleteservices API...');
    console.log('📋 Request Details:');
    console.log('  - Checkout ID:', checkoutId);
    console.log('  - Service ID:', serviceId);
    
    const deleteResponse = await ServicesDelete.deleteServices({
      checkoutId: checkoutId,
      serviceIds: [String(serviceId)]
    });
    
    console.log('✅ Delete Response:', deleteResponse);
    console.log('🎯 === DELETE OPERATION COMPLETE ===');
    
    return {
      success: deleteResponse.success,
      message: deleteResponse.message || 'Service deleted successfully'
    };
    
  } catch (error) {
    console.log('❌ Delete Error:', error);
    console.log('🎯 === DELETE OPERATION FAILED ===');
    
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Delete failed'
    };
  }
}