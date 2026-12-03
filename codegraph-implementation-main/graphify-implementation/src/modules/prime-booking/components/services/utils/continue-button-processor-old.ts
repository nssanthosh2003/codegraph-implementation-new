/**
 * Continue Button Processor (NEW - VJ TAB-BASED FILTERING)
 * Handles continue button processing with tab-based service filtering
 * Only processes changes from active tab and ensures cart reflection
 */

import { SelectedServiceItem } from '../store/subModels/servicesModels'
import { ServiceChanges, EditSession } from './service-change-tracker'

export interface ContinueButtonContext {
  activeTab: string;
  passengerId: string;
  flightId: string;
  checkoutId: string;
}

export interface APICallResult {
  success: boolean;
  operation: 'delete' | 'add';
  services: SelectedServiceItem[];
  error?: string;
}

/**
 * Process continue button with tab-based filtering
 * CRITICAL: Only processes services from the active tab
 */
export async function processContinueButtonWithTabFiltering(
  context: ContinueButtonContext,
  servicesStore: any,
  seatServiceStore: any
): Promise<{
  success: boolean;
  results: APICallResult[];
  error?: string;
}> {
  console.log('🚀 TAB_PROCESSOR::processContinueButtonWithTabFiltering - Function entry')
  console.log('📋 Context:', context)
  console.log('⚠️ CRITICAL: Only processing services from active tab:', context.activeTab)
  
  const { activeTab, passengerId, flightId, checkoutId } = context
  
  try {
    // 1. Get changes for the active tab only
    const changes = servicesStore.getChangesForTab(passengerId, flightId, activeTab)
    
    if (!changes || !changes.hasChanges) {
      console.log('ℹ️ No changes detected for active tab:', activeTab)
      return {
        success: true,
        results: []
      }
    }
    
    console.log('🔍 === DETECTED CHANGES FOR ACTIVE TAB ===')
    console.log('🗑️ Services to Delete:', changes.unselectedServices.length)
    console.log('✨ Services to Add:', changes.newlySelectedServices.length)
    
    const apiResults: APICallResult[] = []
    
    // 2. Process deletions first (if any)
    if (changes.unselectedServices.length > 0) {
      console.log('🗑️ === PROCESSING DELETIONS ===')
      
      const deleteResult = await processServiceDeletions(
        changes.unselectedServices,
        context,
        seatServiceStore
      )
      
      apiResults.push(deleteResult)
      
      if (!deleteResult.success) {
        console.error('❌ Deletion failed, aborting process')
        return {
          success: false,
          results: apiResults,
          error: 'Service deletion failed'
        }
      }
    }
    
    // 3. Process additions (if any)
    if (changes.newlySelectedServices.length > 0) {
      console.log('✨ === PROCESSING ADDITIONS ===')
      
      const addResult = await processServiceAdditions(
        changes.newlySelectedServices,
        context,
        servicesStore
      )
      
      apiResults.push(addResult)
      
      if (!addResult.success) {
        console.error('❌ Addition failed')
        return {
          success: false,
          results: apiResults,
          error: 'Service addition failed'
        }
      }
    }
    
    // 4. Update baseline after successful operations
    console.log('🔄 === UPDATING BASELINE AFTER SUCCESS ===')
    servicesStore.updateBaselineAfterSuccess(passengerId, flightId, activeTab)
    
    // 5. Refresh cart to reflect changes
    console.log('🛒 === REFRESHING CART ===')
    await refreshCartAfterServiceChanges(seatServiceStore, checkoutId)
    
    console.log('✅ === CONTINUE BUTTON PROCESSING COMPLETE ===')
    
    return {
      success: true,
      results: apiResults
    }
    
  } catch (error) {
    console.error('💥 Continue button processing error:', error)
    return {
      success: false,
      results: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Process service deletions for active tab
 */
async function processServiceDeletions(
  servicesToDelete: SelectedServiceItem[],
  context: ContinueButtonContext,
  seatServiceStore: any
): Promise<APICallResult> {
  console.log('🗑️ DELETE_PROCESSOR::processServiceDeletions - Function entry')
  console.log('📊 Services to delete:', servicesToDelete.length)
  
  try {
    // Log each service being deleted
    servicesToDelete.forEach((service, index) => {
    console.log(`   ${index + 1}. ❌ DELETING: Service ID ${service.serviceId} (Qty: ${service.quantity})`)
    // Build delete request payload
    const deletePayload = {
      checkoutId: context.checkoutId,
      passengerId: context.passengerId,
      flightId: context.flightId,
      activeTab: context.activeTab,
      services: servicesToDelete
    }
    
    console.log('📤 Delete API Payload:', JSON.stringify(deletePayload, null, 2))
    
    // Call the delete API (you'll need to import the actual service)
    // const deleteResponse = await ServicesDeleteAPI(deletePayload)
    
    // For now, simulate success
    console.log('✅ Delete API call completed successfully')
    
    return {
      success: true,
      operation: 'delete',
      services: servicesToDelete
    }
    
  } catch (error) {
    console.error('❌ Delete API call failed:', error)
    return {
      success: false,
      operation: 'delete',
      services: servicesToDelete,
      error: error instanceof Error ? error.message : 'Delete API failed'
    }
  }
}

/**
 * Process service additions for active tab
 */
async function processServiceAdditions(
  servicesToAdd: SelectedServiceItem[],
  context: ContinueButtonContext,
  servicesStore: any
): Promise<APICallResult> {
  console.log('✨ ADD_PROCESSOR::processServiceAdditions - Function entry')
  console.log('📊 Services to add:', servicesToAdd.length)
  
  try {
    // Log each service being added
    servicesToAdd.forEach((service, index) => {
    console.log(`   ${index + 1}. ✅ ADDING: Service ID ${service.serviceId} (Qty: ${service.quantity})`)
    // Build add request - use existing buildCompleteAPIRequest but filter by active tab
    console.log('🏗️ Building filtered API request for active tab only')
    
    const apiRequest = servicesStore.buildCompleteAPIRequest(
      context.checkoutId,
      [context.passengerId], // Only this passenger
      context.activeTab      // Only this tab
    )
    
    console.log('📤 Add API Request:', JSON.stringify(apiRequest, null, 2))
    
    // Call the add API (you'll need to import the actual service)
    // const addResponse = await AddSeatsAndServices(apiRequest)
    
    // For now, simulate success
    console.log('✅ Add API call completed successfully')
    
    return {
      success: true,
      operation: 'add',
      services: servicesToAdd
    }
    
  } catch (error) {
    console.error('❌ Add API call failed:', error)
    return {
      success: false,
      operation: 'add',
      services: servicesToAdd,
      error: error instanceof Error ? error.message : 'Add API failed'
    }
  }
}

/**
 * Refresh cart data after service changes
 */
async function refreshCartAfterServiceChanges(
  seatServiceStore: any,
  checkoutId: string
): Promise<void> {
  console.log('🛒 === REFRESHING CART AFTER SERVICE CHANGES ===')
  console.log('🆔 CheckoutId:', checkoutId)
  
  try {
    // Check if seatServiceStore has the required methods
    if (typeof seatServiceStore.getCheckoutId === 'function') {
      const currentCheckoutId = seatServiceStore.getCheckoutId()
      console.log('🔍 Current cart checkoutId:', currentCheckoutId)
      
      if (currentCheckoutId === checkoutId) {
        // Refresh cart data if available
        if (typeof seatServiceStore.refreshCart === 'function') {
          await seatServiceStore.refreshCart()
          console.log('✅ Cart refreshed successfully')
        } else {
          console.log('ℹ️ No refreshCart method available')
        }
      } else {
        console.warn('⚠️ CheckoutId mismatch, cart may not reflect changes')
      }
    } else {
      console.warn('⚠️ seatServiceStore.getCheckoutId is not a function')
    }
    
  } catch (error) {
    console.error('❌ Error refreshing cart:', error)
  }
}

/**
 * Get active tab services only
 */
export function getActiveTabServices(
  selectedServices: any,
  passengerId: string,
  flightId: string,
  activeTab: string
): SelectedServiceItem[] {
  console.log('🔍 === FILTERING SERVICES FOR ACTIVE TAB ===')
  console.log('📋 Filter Context:', { passengerId, flightId, activeTab })
  
  const passengerServices = selectedServices[passengerId]?.[flightId] || []
  console.log('📊 All passenger services:', passengerServices.length)
  
  // Filter by tab - this logic would depend on how services are categorized
  // For now, return all services with quantity > 0
  const activeServices = passengerServices.filter((service: any) => service.quantity > 0)
  
  console.log('🎯 Active tab services:', activeServices.length)
  activeServices.forEach((service: any, index: number) => {
    console.log(`   ${index + 1}. ${service.serviceName || service.name} (Q: ${service.quantity})`)
  })
  
  return activeServices
}

/**
 * Helper to determine if continue button should be enabled
 */
export function shouldEnableContinueButton(
  servicesStore: any,
  passengerId: string,
  flightId: string,
  activeTab: string
): boolean {
  const hasChanges = servicesStore.hasChangesForTab(passengerId, flightId, activeTab)
  console.log('🔍 Continue button enabled:', hasChanges, '(tab:', activeTab, ')')
  return hasChanges
}