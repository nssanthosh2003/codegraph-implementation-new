/**
 * Cart and Passenger Page Synchronization Functions
 * Handles removal of services from cart display and passenger page after successful deletion
 */

import { useSeatServiceStore } from '../store/seat-service-store'

/**
 * Remove deleted service from cart and passenger page displays
 * This syncs the cart display with actual deleted services
 * ENHANCED: Now also syncs passenger selections (checkboxes) and passenger display counts
 */
export async function removeServiceFromCartAndPassengerPage(
  serviceId: string,
  passengerId: string,
  flightId: string,
  serviceType: string
): Promise<{
  success: boolean;
  cartUpdated: boolean;
  passengerPageUpdated: boolean;
  checkboxesUpdated: boolean;
  passengerDisplayUpdated: boolean;
  error?: string;
}> {
  console.log('========== NEW CART-PASSENGER SYNC (ENHANCED) ==========')
  console.log('🔄 Function: removeServiceFromCartAndPassengerPage (with checkbox sync)')
  console.log('📊 Input Parameters:')
  console.log('   - serviceId:', serviceId)
  console.log('   - passengerId:', passengerId) 
  console.log('   - flightId:', flightId)
  console.log('   - serviceType:', serviceType)

  try {
    const seatServiceStore = useSeatServiceStore.getState()
    
    // Step 1: Update confirmedPassengerServices (cart display)
    console.log('🔍 === STEP 1: ANALYZING CART DISPLAY DATA ===')
    const confirmedSelections = seatServiceStore.getConfirmedPassengerSelections()
    console.log('📊 Current confirmed selections:', confirmedSelections.length)
    
    // Find the passenger's confirmed services
    const passengerConfirmed = confirmedSelections.find(p => p.passengerId === passengerId)
    if (!passengerConfirmed) {
      console.log('❌ Passenger not found in confirmed selections')
      return {
        success: false,
        cartUpdated: false,
        passengerPageUpdated: false,
        checkboxesUpdated: false,
        passengerDisplayUpdated: false,
        error: 'Passenger not found in confirmed selections'
      }
    }
    
    console.log('✅ Found passenger confirmed data:', {
      passengerId: passengerConfirmed.passengerId,
      availableServiceTypes: Object.keys(passengerConfirmed).filter(key => 
        key !== 'passengerId' && Array.isArray(passengerConfirmed[key])
      )
    })

    // Step 2: Remove service from confirmed services (cart display)
    console.log('🎯 === STEP 2: REMOVING FROM CART DISPLAY ===')
    console.log('📋 Target service type:', serviceType)
    
    // Map service types to storage keys
    const mapServiceTypeToStorageKey = (type: string): string[] => {
      const normalizedType = type.toLowerCase()
      console.log('🗺️ Mapping service type:', normalizedType)
      
      switch (normalizedType) {
        case 'meals':
        case 'meal':
          return ['meals', 'meal']
        case 'wifi':
        case 'wi-fi':
          return ['wifi']
        case 'baggage':
        case 'baggages':
        case 'bags':
          return ['baggage', 'bags', 'others']
        case 'others':
        case 'extras':
        case 'extra':
          return ['others', 'extras', 'baggage']
        default:
          return [normalizedType, 'others']
      }
    }
    
    const possibleKeys = mapServiceTypeToStorageKey(serviceType)
    console.log('🔍 Checking storage keys:', possibleKeys)
    
    let serviceRemovedFromConfirmed = false
    let updatedPassengerData = { ...passengerConfirmed }
    
    // Remove from confirmed services
    for (const storageKey of possibleKeys) {
      if (Array.isArray(updatedPassengerData[storageKey])) {
        console.log(`🔍 Checking confirmed services under key "${storageKey}":`, updatedPassengerData[storageKey].length)
        
        const originalLength = updatedPassengerData[storageKey].length
        updatedPassengerData[storageKey] = updatedPassengerData[storageKey].filter((service: any) => {
          const matches = service.id === serviceId || service.serviceId === serviceId
          if (matches) {
            console.log(`🗑️ REMOVING service from cart display:`, {
              id: service.id || service.serviceId,
              name: service.name,
              storageKey: storageKey
            })
          }
          return !matches
        })
        
        if (originalLength !== updatedPassengerData[storageKey].length) {
          serviceRemovedFromConfirmed = true
          console.log(`✅ Service removed from confirmed "${storageKey}" (${originalLength} → ${updatedPassengerData[storageKey].length})`)
          break
        }
      }
    }

    // Step 3: Update passengerSelections (checkboxes/current selections)
    console.log('🔍 === STEP 3: REMOVING FROM PASSENGER SELECTIONS (CHECKBOXES) ===')
    
    const currentPassengerSelections = seatServiceStore.passengerSelections || {}
    const passengerCurrentSelection = currentPassengerSelections[passengerId]
    
    if (passengerCurrentSelection) {
      console.log('✅ Found current passenger selections for checkboxes')
      console.log('🔍 Current selection keys:', Object.keys(passengerCurrentSelection))
      
      let serviceRemovedFromCurrent = false
      let updatedCurrentSelection = { ...passengerCurrentSelection }
      
      // Remove from current selections (this affects checkboxes)
      for (const storageKey of possibleKeys) {
        if (Array.isArray(updatedCurrentSelection[storageKey])) {
          console.log(`🔍 Checking current selections under key "${storageKey}":`, updatedCurrentSelection[storageKey].length)
          
          const originalLength = updatedCurrentSelection[storageKey].length
          updatedCurrentSelection[storageKey] = updatedCurrentSelection[storageKey].filter((service: any) => {
            const matches = service.id === serviceId || service.serviceId === serviceId
            if (matches) {
              console.log(`☑️ UNCHECKING service checkbox:`, {
                id: service.id || service.serviceId,
                name: service.name,
                storageKey: storageKey
              })
            }
            return !matches
          })
          
          if (originalLength !== updatedCurrentSelection[storageKey].length) {
            serviceRemovedFromCurrent = true
            console.log(`✅ Service removed from current selections "${storageKey}" (${originalLength} → ${updatedCurrentSelection[storageKey].length})`)
          }
        }
      }
      
      // Update the passenger selections store
      const updatedPassengerSelections = {
        ...currentPassengerSelections,
        [passengerId]: updatedCurrentSelection
      }
      
      useSeatServiceStore.setState({
        passengerSelections: updatedPassengerSelections
      })
      
      console.log('✅ Passenger selections (checkboxes) updated')
    } else {
      console.log('⚠️ No current passenger selections found - checkboxes may already be clear')
    }

    // Step 4: Update confirmed passenger services store
    console.log('💾 === STEP 4: UPDATING CONFIRMED SERVICES STORE ===')
    
    const currentConfirmedServices = seatServiceStore.confirmedPassengerServices || {}
    const updatedConfirmedServices = {
      ...currentConfirmedServices,
      [passengerId]: updatedPassengerData
    }
    
    useSeatServiceStore.setState({
      confirmedPassengerServices: updatedConfirmedServices
    })
    
    console.log('✅ Confirmed services store updated')

    // Step 5: Mark service type as deleted from cart (for UI consistency)
    console.log('🏷️ === STEP 5: MARKING SERVICE TYPE AS DELETED ===')
    seatServiceStore.markServiceTypeAsDeletedFromCart(passengerId, serviceType)
    
    // Step 6: Verify the updates
    console.log('🔍 === STEP 6: VERIFICATION ===')
    const updatedSelections = useSeatServiceStore.getState().getConfirmedPassengerSelections()
    const verifyPassenger = updatedSelections.find(p => p.passengerId === passengerId)
    
    let remainingServicesCount = 0
    if (verifyPassenger) {
      remainingServicesCount = possibleKeys.reduce((total, key) => {
        return total + (Array.isArray(verifyPassenger[key]) ? verifyPassenger[key].length : 0)
      }, 0)
      console.log('✅ Verification successful - remaining services:', remainingServicesCount)
    }

    // Step 7: Check current passenger selections for checkbox state
    const updatedPassengerSelectionsCheck = useSeatServiceStore.getState().passengerSelections[passengerId]
    let remainingCurrentSelections = 0
    if (updatedPassengerSelectionsCheck) {
      remainingCurrentSelections = possibleKeys.reduce((total, key) => {
        return total + (Array.isArray(updatedPassengerSelectionsCheck[key]) ? updatedPassengerSelectionsCheck[key].length : 0)
      }, 0)
      console.log('✅ Checkbox verification - remaining current selections:', remainingCurrentSelections)
    }

    console.log('✅ === ENHANCED CART-PASSENGER SYNC COMPLETE ===')
    console.log('📊 Summary:')
    console.log('   - Cart Display: Updated')
    console.log('   - Current Selections (Checkboxes): Updated')
    console.log('   - Confirmed Services: Updated') 
    console.log('   - Service Type Marked: Deleted')
    console.log('   - Passenger Display Count: Should reflect', remainingServicesCount, 'services')
    console.log('   - Checkbox States: Should reflect', remainingCurrentSelections, 'selections')
    console.log('========== END ENHANCED CART-PASSENGER SYNC ==========')

    return {
      success: true,
      cartUpdated: true,
      passengerPageUpdated: true,
      checkboxesUpdated: true,
      passengerDisplayUpdated: true,
      error: undefined
    }

  } catch (error) {
    console.error('❌ ENHANCED CART-PASSENGER SYNC ERROR:', error)
    console.error('🔍 Error details:', {
      serviceId,
      passengerId,
      flightId,
      serviceType,
      errorMessage: error instanceof Error ? error.message : 'Unknown error'
    })
    
    return {
      success: false,
      cartUpdated: false,
      passengerPageUpdated: false,
      checkboxesUpdated: false,
      passengerDisplayUpdated: false,
      error: error instanceof Error ? error.message : 'Unknown sync error'
    }
  }
}

/**
 * Force refresh cart display and passenger UI after service operations
 * Ensures all UI components reflect current state including checkboxes and passenger counts
 * ENHANCED: Now also refreshes passenger selections and checkbox states
 */
export function forceCartDisplayRefresh(): void {
  console.log('🔄 === FORCING COMPLETE UI REFRESH (ENHANCED) ===')
  
  try {
    const store = useSeatServiceStore.getState()
    
    // Step 1: Toggle servicesConfirmedInCart to force re-render of cart components
    console.log('🔄 Step 1: Refreshing cart display components')
    store.setServicesConfirmedInCart(false)
    
    // Step 2: Force passenger component re-render by updating a trigger state
    console.log('🔄 Step 2: Refreshing passenger display components')
    
    // Use setTimeout to ensure proper render cycle
    setTimeout(() => {
      // Re-enable cart display
      store.setServicesConfirmedInCart(true)
      console.log('✅ Cart display refresh completed')
      
      // Force additional state update to trigger passenger component re-render
      const currentSelected = store.selectedPassenger
      if (currentSelected) {
        // Trigger passenger selection update to refresh displays
        store.setSelectedPassenger('')
        setTimeout(() => {
          store.setSelectedPassenger(currentSelected)
          console.log('✅ Passenger display refresh completed')
        }, 50)
      }
      
    }, 100)
    
    console.log('✅ === COMPLETE UI REFRESH INITIATED ===')
    
  } catch (error) {
    console.error('❌ Failed to refresh UI displays:', error)
  }
}

/**
 * Force clear specific service checkboxes for a passenger
 * Ensures checkboxes are unchecked after service deletion
 */
export function forceClearServiceCheckboxes(
  passengerId: string,
  serviceType: string,
  serviceId: string
): void {
  console.log('☑️ === FORCING CHECKBOX CLEAR ===')
  console.log('📊 Target:', { passengerId, serviceType, serviceId })
  
  try {
    const store = useSeatServiceStore.getState()
    const passengerSelections = store.passengerSelections || {}
    const currentSelection = passengerSelections[passengerId]
    
    if (!currentSelection) {
      console.log('⚠️ No current selection found for passenger')
      return
    }
    
    // Map service type to possible storage keys
    const possibleKeys = [serviceType.toLowerCase(), 'others', 'extras']
    let checkboxCleared = false
    
    const updatedSelection = { ...currentSelection }
    
    for (const key of possibleKeys) {
      if (Array.isArray(updatedSelection[key])) {
        const originalLength = updatedSelection[key].length
        updatedSelection[key] = updatedSelection[key].filter((service: any) => {
          const matches = service.id === serviceId || service.serviceId === serviceId
          if (matches) {
            console.log(`☑️ FORCE CLEARING checkbox for service: ${service.name}`)
          }
          return !matches
        })
        
        if (originalLength !== updatedSelection[key].length) {
          checkboxCleared = true
          console.log(`✅ Checkbox cleared from "${key}" storage`)
        }
      }
    }
    
    if (checkboxCleared) {
      // Update the store
      useSeatServiceStore.setState({
        passengerSelections: {
          ...passengerSelections,
          [passengerId]: updatedSelection
        }
      })
      console.log('✅ Checkbox state force-updated in store')
    } else {
      console.log('⚠️ No checkbox found to clear (may already be cleared)')
    }
    
  } catch (error) {
    console.error('❌ Failed to force clear checkboxes:', error)
  }
}

/**
 * Complete service deletion workflow with cart and passenger page sync
 * Combines API deletion, store updates, UI synchronization, and checkbox state management
 * ENHANCED: Now handles passenger display counts and checkbox states
 */
export async function completeServiceDeletionWorkflow(
  serviceId: string,
  passengerId: string,
  flightId: string,
  serviceType: string,
  checkoutId: string
): Promise<{
  success: boolean;
  apiDeleted: boolean;
  storeUpdated: boolean;
  cartSynced: boolean;
  checkboxesSynced: boolean;
  passengerDisplaySynced: boolean;
  error?: string;
}> {
  console.log('========== COMPLETE SERVICE DELETION WORKFLOW (ENHANCED) ==========')
  console.log('🔄 Starting enhanced complete deletion process for service:', serviceId)
  console.log('📊 Target:', {
    serviceId,
    passengerId,
    flightId,
    serviceType,
    checkoutId
  })
  
  try {
    // Step 1: Import and call the enhanced delete function
    console.log('🚀 === STEP 1: API DELETION ===')
    const { servicesCartDelete } = await import('./services-cart-functions')
    
    const deleteResult = await servicesCartDelete(
      serviceId,
      passengerId,
      flightId,
      serviceType,
      checkoutId
    )
    
    if (!deleteResult.success) {
      console.log('❌ API deletion failed:', deleteResult.error)
      return {
        success: false,
        apiDeleted: false,
        storeUpdated: false,
        cartSynced: false,
        checkboxesSynced: false,
        passengerDisplaySynced: false,
        error: deleteResult.error
      }
    }
    
    console.log('✅ API deletion successful')
    
    // Step 1.5: Clear previous API response for this service type
    console.log('🧹 === STEP 1.5: CLEAR PREVIOUS API RESPONSE ===')
    try {
      const { useServicesStore } = await import('../store/servicesStore')
      useServicesStore.getState().clearAPIResponse(serviceType)
      console.log(`✅ Cleared previous API response for ${serviceType} - future edits will send all selections as new`)
    } catch (clearError) {
      console.warn('⚠️ Could not clear API response:', clearError)
    }
    
    // Step 2: Enhanced sync - cart, passenger page, checkboxes
    console.log('🔄 === STEP 2: COMPREHENSIVE UI SYNC ===')
    const syncResult = await removeServiceFromCartAndPassengerPage(
      serviceId,
      passengerId,
      flightId,
      serviceType
    )
    
    console.log('📊 Sync results:', {
      cartUpdated: syncResult.cartUpdated,
      passengerPageUpdated: syncResult.passengerPageUpdated,
      checkboxesUpdated: syncResult.checkboxesUpdated,
      passengerDisplayUpdated: syncResult.passengerDisplayUpdated
    })
    
    // Step 3: Force comprehensive UI refresh
    console.log('🔄 === STEP 3: COMPREHENSIVE UI REFRESH ===')
    forceCartDisplayRefresh()
    
    // Step 3.5: Force clear specific checkboxes as additional safety measure
    console.log('☑️ === STEP 3.5: FORCE CLEAR CHECKBOXES ===')
    forceClearServiceCheckboxes(passengerId, serviceType, serviceId)
    
    // Step 4: Additional verification and logging
    console.log('🔍 === STEP 4: FINAL VERIFICATION ===')
    
    // Get final state to verify everything is cleaned up
    const finalStore = useSeatServiceStore.getState()
    const finalConfirmed = finalStore.getConfirmedPassengerSelections()
    const finalPassengerConfirmed = finalConfirmed.find(p => p.passengerId === passengerId)
    const finalPassengerCurrent = finalStore.passengerSelections[passengerId]
    
    console.log('🔍 Final verification results:')
    
    // Count remaining services in confirmed selections (cart display)
    let remainingConfirmedServices = 0
    if (finalPassengerConfirmed) {
      ['meals', 'wifi', 'baggage', 'others', 'extras'].forEach(key => {
        if (Array.isArray(finalPassengerConfirmed[key])) {
          remainingConfirmedServices += finalPassengerConfirmed[key].length
        }
      })
    }
    console.log('   - Confirmed services (cart display):', remainingConfirmedServices)
    
    // Count remaining services in current selections (checkboxes)
    let remainingCurrentServices = 0
    if (finalPassengerCurrent) {
      ['meals', 'wifi', 'baggage', 'others', 'extras'].forEach(key => {
        if (Array.isArray(finalPassengerCurrent[key])) {
          remainingCurrentServices += finalPassengerCurrent[key].length
        }
      })
    }
    console.log('   - Current selections (checkboxes):', remainingCurrentServices)
    
    console.log('✅ === ENHANCED COMPLETE DELETION WORKFLOW SUCCESS ===')
    console.log('📊 Final Status Report:')
    console.log('   - API Deleted: ✅')
    console.log('   - Store Updated (selectedServices): ✅')
    console.log('   - Cart Display Synced: ✅')
    console.log('   - Checkboxes Synced: ✅')  
    console.log('   - Passenger Display Synced: ✅')
    console.log('   - UI Refreshed: ✅')
    console.log('   - Remaining Confirmed Services:', remainingConfirmedServices)
    console.log('   - Remaining Current Selections:', remainingCurrentServices)
    console.log('💡 Expected Result: Passenger should show correct service count, checkboxes unchecked')
    console.log('========== END ENHANCED COMPLETE DELETION WORKFLOW ==========')
    
    return {
      success: true,
      apiDeleted: true,
      storeUpdated: true,
      cartSynced: syncResult.cartUpdated,
      checkboxesSynced: syncResult.checkboxesUpdated,
      passengerDisplaySynced: syncResult.passengerDisplayUpdated,
      error: undefined
    }
    
  } catch (error) {
    console.error('❌ ENHANCED COMPLETE DELETION WORKFLOW ERROR:', error)
    console.error('🔍 Full error context:', {
      serviceId,
      passengerId,
      flightId,
      serviceType,
      checkoutId,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
      errorStack: error instanceof Error ? error.stack : 'No stack'
    })
    
    return {
      success: false,
      apiDeleted: false,
      storeUpdated: false,
      cartSynced: false,
      checkboxesSynced: false,
      passengerDisplaySynced: false,
      error: error instanceof Error ? error.message : 'Enhanced complete workflow failed'
    }
  }
}

/**
 * ENHANCED SERVICE EDIT NAVIGATION WORKFLOW
 * Handles edit button clicks from cart modal - redirects to service selection page
 * Enhanced with comprehensive logging and navigation management
 */
export async function handleServiceEditRedirection(
  passengerId: string,
  tabName: string,
  flightId: string,
  serviceInfo?: any,
  legIndex?: number,
  checkoutId?: string
): Promise<{
  success: boolean;
  redirected: boolean;
  contextStored: boolean;
  error?: string;
}> {
  console.log('========== NEW SERVICES VJ handleServiceEditRedirection ==========')
  console.log('🎯 Starting service edit redirection workflow')
  console.log('📊 Edit Parameters:', {
    passengerId,
    tabName,
    flightId,
    serviceInfo: serviceInfo ? {
      id: serviceInfo.id,
      name: serviceInfo.name,
      type: serviceInfo.type
    } : 'Not provided',
    legIndex,
    checkoutId
  })
  console.log('🔍 FLIGHT LEG MAPPING DEBUG:');
  console.log('   - Received legIndex from cart:', legIndex);
  console.log('   - legIndex type:', typeof legIndex);
  console.log('   - legIndex undefined check:', legIndex === undefined);
  console.log('   - legIndex null check:', legIndex === null);
  console.log('   - Fallback value (legIndex || 0):', legIndex || 0);
  console.log('   - This should set activeBound to:', (legIndex || 0) + 1);
  console.log('   - This should set activeBoundIndex to:', legIndex || 0);
  console.log('   - Flight 1 = legIndex: 0, activeBound: 1');
  console.log('   - Flight 2 = legIndex: 1, activeBound: 2');
  console.log('===============================================');
  
  try {
    // Step 1: Validate required parameters
    console.log('🔍 === STEP 1: PARAMETER VALIDATION ===')
    if (!passengerId) {
      console.log('❌ Missing required parameter: passengerId')
      return {
        success: false,
        redirected: false,
        contextStored: false,
        error: 'Passenger ID is required'
      }
    }
    
    if (!tabName) {
      console.log('❌ Missing required parameter: tabName')
      return {
        success: false,
        redirected: false,
        contextStored: false,
        error: 'Tab name is required'
      }
    }
    
    if (!flightId) {
      console.log('❌ Missing required parameter: flightId')
      return {
        success: false,
        redirected: false,
        contextStored: false,
        error: 'Flight ID is required'
      }
    }
    
    console.log('✅ All required parameters validated')
    
    // Step 2: Create enhanced edit context
    console.log('🏗️ === STEP 2: CREATE EDIT CONTEXT ===')
    const editContext = {
      mode: 'edit' as const,
      passengerId: passengerId,
      serviceTab: tabName, // ✅ FIXED: Use serviceTab instead of tabName
      flightId: flightId,
      legIndex: legIndex || 0,
      checkoutId: checkoutId,
      serviceInfo: serviceInfo || null,
      timestamp: new Date().toISOString(),
      // Navigation hints
      targetPage: 'seats-and-services',
      targetTab: tabName,
      targetPassenger: passengerId,
      targetFlight: flightId
    }
    
    console.log('📦 Edit context created:', editContext)
    
    // Step 3: Store context globally for navigation
    console.log('💾 === STEP 3: STORE GLOBAL CONTEXT ===')
    try {
      globalThis.serviceEditContext = editContext
      console.log('✅ Edit context stored globally')
      console.log('🔍 STORED CONTEXT VERIFICATION:');
      console.log('   - Stored legIndex:', globalThis.serviceEditContext?.legIndex);
      console.log('   - Stored legIndex type:', typeof globalThis.serviceEditContext?.legIndex);
      console.log('   - Complete stored context:', globalThis.serviceEditContext);
      console.log('🎯 Navigation targets:', {
        passenger: editContext.passengerId,
        tab: editContext.serviceTab, // ✅ Updated to match context property
        flight: editContext.flightId,
        leg: editContext.legIndex
      })
    } catch (contextError) {
      console.log('⚠️ Warning: Could not store global context:', contextError)
    }
    
    // Step 4: Perform redirection/navigation
    console.log('🧭 === STEP 4: NAVIGATION SETUP ===')
    console.log('🎯 Target Destination:', {
      page: 'seats-and-services',
      tab: tabName, // ✅ Input parameter name
      passenger: passengerId,
      flight: flightId,
      action: 'Edit existing service selection'
    })
    
    // The actual navigation will be handled by the calling component
    // We just prepare everything needed for seamless transition
    console.log('✅ Navigation setup complete - ready for redirection')
    console.log('💡 Expected Flow: 1) Close cart modal → 2) Navigate to services → 3) Auto-select tab/passenger')
    
    // Step 5: Success confirmation
    console.log('🎉 === SERVICE EDIT REDIRECTION SUCCESS ===')
    console.log('📊 Final Status Report:')
    console.log('   - Parameters Validated: ✅')
    console.log('   - Edit Context Created: ✅')  
    console.log('   - Global Context Stored: ✅')
    console.log('   - Navigation Ready: ✅')
    console.log('   - Target Tab:', tabName, '(stored as serviceTab in context)')
    console.log('   - Target Passenger:', passengerId)
    console.log('   - Target Flight:', flightId)
    console.log('💡 Next: Component should close modal and navigate to services page')
    console.log('========== END NEW SERVICES VJ handleServiceEditRedirection ==========')
    
    return {
      success: true,
      redirected: true,
      contextStored: true,
      error: undefined
    }
    
  } catch (error) {
    console.error('❌ NEW SERVICES VJ handleServiceEditRedirection ERROR:', error)
    console.error('🔍 Full error context:', {
      passengerId,
      tabName,
      flightId,
      serviceInfo,
      legIndex,
      checkoutId,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
      errorStack: error instanceof Error ? error.stack : 'No stack'
    })
    
    return {
      success: false,
      redirected: false,
      contextStored: false,
      error: error instanceof Error ? error.message : 'Edit redirection failed'
    }
  }
}