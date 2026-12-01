import { useServicesStore } from '../store/servicesStore'
import { AddSeatsAndServices } from '../services/addSeatsAndServices/addSeatsAndServices'
import { SeatServicesResponse } from '../services/addSeatsAndServices/api.models'
import { buildCompleteAPIRequestWithSeats, getSelectedServices, filterServicesByActiveTab } from '../store/subModels/servicesModels'

// Simplified cart item interface
export interface CartServiceItem {
  passengerId: string
  flightId: string
  id: string // serviceId
  quantity: number
  serviceInfo: {
    name: string
    price: number
    currencyCode: string
    level: string
  }
}

/**
 * Add selected services to API request and get response
 * @param checkoutId - Checkout session ID
 * @param passengerIds - Optional array of passenger IDs to process
 * @param activeTab - Optional active tab for filtering
 * @returns API response from addServices call
 */
export async function servicesAddToCart(
  checkoutId: string,
  passengerIds?: string[],
  activeTab?: string
): Promise<any> {
  console.log('========== NEW SERVICES VJ servicesAddToCart ==========')
  console.log('🔍 Function Input Data:')
  // window.alert('servicesaddtocart function', checkoutId, passengerIds, activeTab)
  console.log('   - checkoutId:', checkoutId)
  console.log('   - passengerIds:', passengerIds || 'all passengers')
  console.log('   - activeTab:', activeTab || 'all tabs')

  try {
    // Get selected services from store
    const { selectedServices } = useServicesStore.getState()
    
    console.log('📊 Selected Services from Store:')
    console.log(JSON.stringify(selectedServices, null, 2))

    // Build API request payload with previous response filtering
    const store = useServicesStore.getState();
    
    console.log('🔍 === SERVICE FILTERING DEBUG ===');
    console.log('   - Has previous API response:', !!store.getAPIResponse('services'));
    const previousResponse = store.getAPIResponse('services');
    if (previousResponse) {
      console.log('   - Previous response structure:', JSON.stringify(previousResponse, null, 2));
    }
    console.log('   - Selected services count:', Object.keys(selectedServices).length);
    
    // ✅ Get store data for activeTab filtering
    const { boundLevelServices, flightLevelServices } = useServicesStore.getState();
    
    console.log('🎯 === PREPARING ACTIVE TAB FILTERING ===');
    console.log('   - activeTab provided:', activeTab || 'NOT_PROVIDED');
    console.log('   - boundLevelServices available:', !!boundLevelServices);
    console.log('   - flightLevelServices available:', !!flightLevelServices);
    
    const apiRequest = buildCompleteAPIRequestWithSeats(
      selectedServices,
      null, // no seats in this case  
      checkoutId,
      passengerIds,
      previousResponse, // ✅ Pass previous response to filter existing services
      activeTab, // ✅ NEW: Pass activeTab for filtering
      boundLevelServices, // ✅ NEW: Pass for service lookup
      flightLevelServices // ✅ NEW: Pass for service lookup
    );
    
    console.log('📋 === POST-FILTERING RESULTS ===');
    console.log('   - Final API request travellers:', apiRequest.traveller?.length || 0);
    apiRequest.traveller?.forEach((traveller: any, index: number) => {
      console.log(`   - Traveller ${index + 1} (${traveller.id}): ${traveller.services?.length || 0} NEW services to add`);
    });

    console.log('📋 Built API Request Payload:')
    console.log(JSON.stringify(apiRequest, null, 2))
    
    console.log('🚀 === API REQUEST VALUES BEING SENT ===')
    console.log('📡 API Endpoint: /api/add-seat-and-services')
    console.log('📦 Request Payload Details:')
    console.log('   - Checkout ID:', apiRequest.checkoutId)
    console.log('   - Number of Travellers:', apiRequest.traveller?.length || 0)
    
    apiRequest.traveller?.forEach((traveller: any, index: number) => {
      console.log(`   - Traveller ${index + 1}:`)
      console.log(`     └── ID: ${traveller.id}`)
      console.log(`     └── Services Count: ${traveller.services?.length || 0}`)
      
      traveller.services?.forEach((service: any, serviceIndex: number) => {
        console.log(`         └── Service ${serviceIndex + 1}: ID=${service.id}, Qty=${service.quantity}`)
      })
    })
    console.log('🚀 === CALLING AddSeatsAndServices API ===')
    // window.alert('check console')

    // Call addServices API
    const response = await AddSeatsAndServices.addSeatsandServices(apiRequest)
    
    console.log('✅ === API RESPONSE RECEIVED ===')
    console.log('📊 Response Status:', response ? 'Success' : 'Failed')
    
    // ✅ ENHANCED ERROR HANDLING: Check for API response errors
    if (response?.errors && response.errors.length > 0) {
      console.error('⚠️ === API RETURNED ERRORS ===')
      response.errors.forEach((error: any, index: number) => {
        console.error(`❌ Error ${index + 1}:`, error)
      })
      console.warn('⚠️ Services may not have been added - check errors above')
      
      // Still try to process response if there's partial data
      if (!response?.data) {
        console.log('🛒 === CART PROCESSING SKIPPED DUE TO API ERRORS ===')
        return response
      }
    }
    
    if (response?.data) {
      console.log('📈 Services Added:', response.data.services?.length || 0)
      console.log('🪑 Seats Added:', response.data.seats?.length || 0)
    }
    console.log('📊 Full API Response:')
    console.log(JSON.stringify(response, null, 2))

    // Store API response in store
    if (response?.data) {
      useServicesStore.getState().storeAPIResponse('services', response)
      console.log('💾 API Response stored in store successfully')
      
      // 🛒 === CART INTEGRATION - SUCCESS FLOW ===
      console.log('🛒 === API SUCCESS - PROCESSING CART ITEMS ===')
      console.log('🔄 Extracting selected services for cart display...')
      
      // Generate cart items for all selected services
      const allCartItems = getAllSelectedServicesAsCartItems(checkoutId)
      
      console.log('🛒 === CART PROCESSING COMPLETE ===')
      console.log('📊 Total cart items generated:', allCartItems.length)
      console.log('💰 Cart items summary:')
      
      let totalCartValue = 0
      allCartItems.forEach((item, index) => {
        console.log(`   ${index + 1}. ${item.serviceInfo.name}`)
        console.log(`      └── Passenger: ${item.passengerId}`)
        console.log(`      └── Flight: ${item.flightId}`)  
        console.log(`      └── Qty: ${item.quantity} x ${item.serviceInfo.currencyCode} ${item.serviceInfo.price}`)
        console.log(`      └── Level: ${item.serviceInfo.level}`)
        totalCartValue += (item.quantity * item.serviceInfo.price)
      })
      
      console.log(`💰 Total Cart Value: ${allCartItems[0]?.serviceInfo.currencyCode || 'EUR'} ${totalCartValue}`)
      console.log('🛒 === CART ITEMS READY FOR UI DISPLAY ===')
      
      // ✅ CART INTEGRATION: Update global store with services
      try {
        console.log('🔄 === UPDATING GLOBAL STORE WITH SERVICES ===')
        
        // Import global store
        const { useGlobalStore } = await import('@/common/store/globalStore')
        const globalStore = useGlobalStore.getState()
        
        // Create service items for global cart in the expected format
        const serviceCartItems = allCartItems.map(item => ({
          type: 'service',
          serviceId: item.id,
          passengerId: item.passengerId,
          flightId: item.flightId,
          quantity: item.quantity,
          name: item.serviceInfo.name,
          price: item.serviceInfo.price,
          currencyCode: item.serviceInfo.currencyCode,
          level: item.serviceInfo.level,
          checkoutId: checkoutId
        }))
        
        // Update global store orderDetails with service information
        const updatedOrderDetails = {
          ...globalStore.orderDetails,
          services: serviceCartItems,
          totalServiceValue: totalCartValue,
          serviceCurrency: allCartItems[0]?.serviceInfo.currencyCode || 'EUR',
          lastServiceUpdate: new Date().toISOString()
        }
        
        globalStore.setRetrieveOrderDetails(updatedOrderDetails)
        
        console.log('✅ === GLOBAL STORE UPDATED WITH SERVICES ===')
        console.log(`📦 Added ${serviceCartItems.length} service items to order details`)
        console.log(`💰 Total service value: ${updatedOrderDetails.serviceCurrency} ${totalCartValue}`)
        
      } catch (error) {
        console.error('❌ === CART INTEGRATION FAILED ===')
        console.error('💥 Error updating global store:', error)
        console.warn('⚠️ Services added to API but cart display not updated')
      }

    }

    console.log('========== NEW SERVICES VJ servicesAddToCart END ==========')
    return response

  } catch (error) {
    console.error('❌ === API REQUEST FAILED ===')
    console.error('💥 Error Details:', error)
    console.error('🔍 Failed Request CheckoutId:', checkoutId)
    console.error('🔍 Failed Request PassengerIds:', passengerIds)
    console.log('🛒 === CART PROCESSING SKIPPED DUE TO API FAILURE ===')
    console.log('========== NEW SERVICES VJ servicesAddToCart ERROR END ==========')
    return null
  }
}

/**
 * Dedicated function to add services to cart display system
 * Call this after successful API response to update UI cart
 * @param checkoutId - Checkout session ID
 * @param apiResponse - Successful API response
 * @returns Cart integration result
 */
export function addServicesToCartDisplay(
  checkoutId: string, 
  apiResponse: any
): { success: boolean; cartItems: CartServiceItem[]; totalValue: number } {
  console.log('🛒 === ADD SERVICES TO CART DISPLAY ===')
  console.log('📥 Input checkoutId:', checkoutId)
  console.log('📥 API Response provided:', !!apiResponse)
  
  try {
    // Generate cart items from current selections
    const cartItems = getAllSelectedServicesAsCartItems(checkoutId)
    
    console.log('📊 Cart items generated from selections:', cartItems.length)
    
    // Calculate total value
    let totalValue = 0
    cartItems.forEach(item => {
      totalValue += (item.quantity * item.serviceInfo.price)
    })
    
    console.log('💰 Total cart value calculated:', totalValue)
    console.log('🛒 Cart items ready for display system integration')
    
    // ✅ CART INTEGRATION: Update global store with services
    try {
      console.log('🔄 === UPDATING GLOBAL ORDER DETAILS ===')
      
      // Update global store using async import to avoid circular dependencies
      const updateGlobalCart = async () => {
        const { useGlobalStore } = await import('@/common/store/globalStore')
        const globalStore = useGlobalStore.getState()
        
        // Create service items for global cart
        const serviceCartItems = cartItems.map(item => ({
          type: 'service',
          serviceId: item.id,
          passengerId: item.passengerId,
          flightId: item.flightId,
          quantity: item.quantity,
          name: item.serviceInfo.name,
          price: item.serviceInfo.price,
          currencyCode: item.serviceInfo.currencyCode,
          level: item.serviceInfo.level,
          checkoutId: checkoutId
        }))
        
        // Update order details with services
        const updatedOrderDetails = {
          ...globalStore.orderDetails,
          services: serviceCartItems,
          totalServiceValue: totalValue,
          serviceCurrency: cartItems[0]?.serviceInfo.currencyCode || 'EUR',
          lastServiceUpdate: new Date().toISOString()
        }
        
        globalStore.setRetrieveOrderDetails(updatedOrderDetails)
        
        console.log('✅ === GLOBAL ORDER DETAILS UPDATED ===')
        console.log(`📦 Updated with ${serviceCartItems.length} services`)
        console.log(`💰 Total value: ${updatedOrderDetails.serviceCurrency} ${totalValue}`)
      }
      
      // Execute async update
      updateGlobalCart().catch(error => {
        console.error('❌ Error updating global cart:', error)
      })
      
    } catch (error) {
      console.error('❌ Cart integration failed:', error)
    }
    
    return { success: true, cartItems, totalValue }
    
  } catch (error) {
    console.error('❌ Error adding services to cart display:', error)
    return { success: false, cartItems: [], totalValue: 0 }
  }
}

/**
 * Convert selected services to cart items for specific passenger and flight
 * @param passengerId - Passenger identifier
 * @param flightId - Flight identifier (or "bound" for bound-level services)
 * @param checkoutId - Checkout session ID
 * @returns Array of formatted cart items
 */
export function addToCart(
  passengerId: string,
  flightId: string,
  checkoutId: string
): CartServiceItem[] {
  console.log('========== NEW SERVICES VJ addToCart ==========')
  console.log('🔍 Function Input Data:')
  console.log('   - passengerId:', passengerId)
  console.log('   - flightId:', flightId)
  console.log('   - checkoutId:', checkoutId)

  // Get selected services for specific passenger/flight
  const { selectedServices, boundLevelServices, flightLevelServices } = useServicesStore.getState()
  const services = getSelectedServices(selectedServices, passengerId, flightId)
  
  console.log('📊 Selected Services for Passenger/Flight:')
  console.log(JSON.stringify(services, null, 2))

  // Transform to simplified cart format
  const cartItems: CartServiceItem[] = services.map(selectedService => {
    // Find service details from API response data
    let serviceDetails = null
    
    // Search in bound level services
    if (boundLevelServices[passengerId]?.connections) {
      for (const connection of boundLevelServices[passengerId].connections) {
        for (const unitType in connection.services) {
          for (const category in connection.services[unitType]) {
            serviceDetails = connection.services[unitType][category].find(
              service => service.id === selectedService.serviceId
            )
            if (serviceDetails) break
          }
          if (serviceDetails) break
        }
        if (serviceDetails) break
      }
    }
    
    // Search in flight level services if not found in bound
    if (!serviceDetails && flightLevelServices[passengerId]?.connections) {
      for (const connection of flightLevelServices[passengerId].connections) {
        if (connection.flightSegments[flightId]) {
          const flightServices = connection.flightSegments[flightId].services
          for (const unitType in flightServices) {
            for (const category in flightServices[unitType]) {
              serviceDetails = flightServices[unitType][category].find(
                service => service.id === selectedService.serviceId
              )
              if (serviceDetails) break
            }
            if (serviceDetails) break
          }
        }
        if (serviceDetails) break
      }
    }

    const cartItem: CartServiceItem = {
      passengerId,
      flightId,
      id: selectedService.serviceId,
      quantity: selectedService.quantity,
      serviceInfo: {
        name: serviceDetails?.name || `Service ${selectedService.serviceId}`,
        price: serviceDetails?.price?.totalAmount || 0,
        currencyCode: serviceDetails?.price?.currencyCode || 'EUR',
        level: serviceDetails?.level || 'Unknown'
      }
    }

    return cartItem
  })

  console.log('🛒 Generated Cart Items:')
  console.log(JSON.stringify(cartItems, null, 2))
  console.log('📈 Total Items Generated:', cartItems.length)
  console.log('========== NEW SERVICES VJ addToCart END ==========')

  return cartItems
}

/**
 * Get all selected services as cart items for all passengers and flights
 * @param checkoutId - Checkout session ID
 * @returns Array of all cart items
 */
export function getAllSelectedServicesAsCartItems(checkoutId: string): CartServiceItem[] {
  console.log('========== NEW SERVICES VJ getAllSelectedServicesAsCartItems ==========')
  console.log('🔍 Function Input Data:')
  console.log('   - checkoutId:', checkoutId)

  const { selectedServices } = useServicesStore.getState()
  const allCartItems: CartServiceItem[] = []

  console.log('📊 All Selected Services from Store:')
  console.log(JSON.stringify(selectedServices, null, 2))

  // Process each passenger
  Object.keys(selectedServices).forEach(passengerId => {
    Object.keys(selectedServices[passengerId]).forEach(flightId => {
      const cartItems = addToCart(passengerId, flightId, checkoutId)
      allCartItems.push(...cartItems)
    })
  })

  console.log('🛒 All Generated Cart Items:')
  console.log(JSON.stringify(allCartItems, null, 2))
  console.log('📈 Total Cart Items:', allCartItems.length)
  console.log('========== NEW SERVICES VJ getAllSelectedServicesAsCartItems END ==========')

  return allCartItems
}

/**
 * Integration function - Call this from UI components (Continue button, etc.)
 * @param checkoutId - Current checkout session ID
 * @param passengerIds - Optional specific passengers to process
 * @returns Success status, cart items, and enhanced result data
 */
export async function handleServicesSubmission(
  checkoutId: string, 
  passengerIds?: string[]
): Promise<{ 
  success: boolean; 
  cartItems: CartServiceItem[]; 
  error?: string;
  totalValue?: number;
  apiResponse?: any;
}> {
  console.log('========== NEW SERVICES VJ handleServicesSubmission ==========')
  console.log('🎯 UI Integration Function Called')
  console.log('📥 Received from UI:')
  console.log('   - checkoutId:', checkoutId)
  console.log('   - passengerIds:', passengerIds || 'all')

  try {
    // Step 1: Submit services to API
    const apiResponse = await servicesAddToCart(checkoutId, passengerIds)
    
    if (!apiResponse || (apiResponse.errors && apiResponse.errors.length > 0)) {
      const errorMsg = apiResponse?.errors?.[0]?.message || 'API call failed'
      console.log('❌ API Submission Failed:', errorMsg)
      console.log('🛒 === CART PROCESSING SKIPPED DUE TO API FAILURE ===')
      console.log('========== NEW SERVICES VJ handleServicesSubmission FAILED ==========')
      return { success: false, cartItems: [], error: errorMsg }
    }

    // Step 2: Add to cart display system (this will automatically call getAllSelectedServicesAsCartItems)
    console.log('🛒 === INTEGRATING WITH CART DISPLAY SYSTEM ===')
    const cartResult = addServicesToCartDisplay(checkoutId, apiResponse)
    
    if (!cartResult.success) {
      console.log('❌ Cart Integration Failed')
      console.log('========== NEW SERVICES VJ handleServicesSubmission CART_ERROR ==========')
      return { success: false, cartItems: [], error: 'Cart integration failed' }
    }

    console.log('✅ === COMPLETE INTEGRATION SUCCESS ===')
    console.log('📊 API Response: Success')
    console.log('🛒 Cart Integration: Success')  
    console.log('📊 Cart Items Generated:', cartResult.cartItems.length)
    console.log('💰 Total Value:', cartResult.totalValue)
    console.log('👥 Passengers Processed:', new Set(cartResult.cartItems.map(item => item.passengerId)).size)
    
    console.log('🎉 === ALL FUNCTIONS EXECUTED SUCCESSFULLY ===')
    console.log('   ✅ servicesAddToCart() - API call')
    console.log('   ✅ getAllSelectedServicesAsCartItems() - Cart items generation')  
    console.log('   ✅ addToCart() - Individual item processing')
    console.log('   ✅ addServicesToCartDisplay() - Cart integration')
    
    console.log('========== NEW SERVICES VJ handleServicesSubmission SUCCESS ==========')

    return { 
      success: true, 
      cartItems: cartResult.cartItems, 
      error: undefined,
      totalValue: cartResult.totalValue,
      apiResponse
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('❌ Handle Services Submission Error:', errorMessage)
    console.log('========== NEW SERVICES VJ handleServicesSubmission ERROR ==========')
    return { success: false, cartItems: [], error: errorMessage }
  }
}

/**
 * Delete selected service from cart popup 
 * Handles API call, store updates, and cart refresh
 * @param serviceId - Service ID to delete
 * @param passengerId - Passenger identifier
 * @param flightId - Flight identifier  
 * @param tabName - Service tab name (meals, wifi, others, etc.)
 * @param checkoutId - Checkout session ID
 * @returns Delete operation result with updated cart
 */
export async function servicesCartDelete(
  serviceId: string,
  passengerId: string, 
  flightId: string,
  tabName: string,
  checkoutId: string
): Promise<{
  success: boolean;
  updatedCartItems: CartServiceItem[];
  shouldClosePopup: boolean;
  error?: string;
}> {
  console.log('========== NEW SERVICES VJ servicesCartDelete ==========')
  console.log('🗑️ Function Input Data:')
  console.log('   - serviceId:', serviceId)
  console.log('   - passengerId:', passengerId)
  console.log('   - flightId:', flightId)
  console.log('   - tabName:', tabName)
  console.log('   - checkoutId:', checkoutId)

  try {
    // Step 1: Get current service details before deletion
    const { selectedServices } = useServicesStore.getState()
    console.log('🔍 === DEBUGGING STORE DATA ===');
    console.log('📊 Full selectedServices store:', JSON.stringify(selectedServices, null, 2));
    console.log('🔍 Looking for passengerId:', passengerId);
    console.log('🔍 Looking for flightId (alphanumeric supported):', flightId);
    
    // Use flightId as-is (supports both numeric and alphanumeric)
    let currentServices = getSelectedServices(selectedServices, passengerId, flightId);
    console.log('📊 Services found with provided flightId:', currentServices.length);
    
    if (currentServices.length === 0) {
      console.log('🔍 === SEARCHING ALL AVAILABLE FLIGHT IDS ===');
      
      // Try to find the correct flightId by checking all available flight keys
      const passengerData = selectedServices[passengerId];
      if (passengerData) {
        const availableFlightIds = Object.keys(passengerData);
        console.log('🔍 Available flightIds for passenger:', availableFlightIds);
        
        // Try each available flight ID to find services
        for (const availableFlightId of availableFlightIds) {
          const servicesForFlight = getSelectedServices(selectedServices, passengerId, availableFlightId);
          console.log(`🔍 Services for flightId ${availableFlightId}:`, servicesForFlight.length);
          
          if (servicesForFlight.length > 0) {
            // Check if our target service exists in this flight
            const targetService = servicesForFlight.find(s => s.serviceId === serviceId);
            if (targetService) {
              // Found the service, use this flightId  
              flightId = availableFlightId;
              currentServices = servicesForFlight;
              console.log('✅ FOUND service in flightId:', flightId);
              console.log('✅ Using flightId for delete operation:', flightId);
              break;
            }
          }
        }
      }
    }
    
    const serviceToDelete = currentServices.find(s => s.serviceId === serviceId)
    
    console.log('🔍 === PRE-DELETE SERVICE ANALYSIS ===')
    console.log('📊 Current services for passenger/flight:', currentServices.length)
    console.log('🎯 Service to delete found:', !!serviceToDelete)
    if (serviceToDelete) {
      console.log('   └── Service ID:', serviceToDelete.serviceId)
      console.log('   └── Quantity:', serviceToDelete.quantity)
    }
    
    if (!serviceToDelete) {
      console.log('❌ Service not found in selected services store');
      console.log('🔍 Service search details:');
      console.log('   - Searching for serviceId:', serviceId);
      console.log('   - In passengerId:', passengerId); 
      console.log('   - Under flightId:', flightId);
      console.log('🔍 Available data in store:');
      console.log('   - Passenger exists:', !!selectedServices[passengerId]);
      if (selectedServices[passengerId]) {
        console.log('   - Available flightIds:', Object.keys(selectedServices[passengerId]));
        Object.keys(selectedServices[passengerId]).forEach(fId => {
          const services = getSelectedServices(selectedServices, passengerId, fId);
          console.log(`   - FlightId ${fId}: ${services.length} services`);
          services.forEach(s => {
            console.log(`     └── Service: ${s.serviceId} (${(s as any).name || 'unnamed'})`);  
          });
        });
      }
      console.log('💡 TIP: Service may have been deleted already or was added with different flightId');
      console.log('========== NEW SERVICES VJ servicesCartDelete ERROR ==========')
      return {
        success: false,
        updatedCartItems: [],
        shouldClosePopup: false,
        error: 'Service not found in current selections. It may have been already removed or was not properly added to cart.'
      }
    }

    // Step 2: Call Delete Service API
    console.log('🚀 === CALLING DELETE SERVICE API ===')
    console.log('📡 API Endpoint: /api/delete-seat-services')
    console.log('📦 Delete Request Details:')
    console.log('   - Checkout ID:', checkoutId)  
    console.log('   - Service ID to delete:', serviceId)
    console.log('🚀 === API CALL START ===')
    
    // Import and call the delete service API
    const { ServicesDelete } = await import('../services/deleteServices/deleteServices')
    
    const deleteResponse = await ServicesDelete.deleteServices({
      checkoutId: checkoutId,
      serviceIds: [serviceId]
    })
    
    console.log('✅ === DELETE API RESPONSE RECEIVED ===')
    console.log('📊 Response Status:', deleteResponse ? 'Success' : 'Failed')
    console.log('📊 Delete Response:', JSON.stringify(deleteResponse, null, 2))
    
    if (!deleteResponse || !deleteResponse.success) {
      console.log('❌ Delete API call failed')
      console.log('========== NEW SERVICES VJ servicesCartDelete API_ERROR ==========')
      return {
        success: false,
        updatedCartItems: [],
        shouldClosePopup: false,
        error: deleteResponse?.message || 'Delete API call failed'
      }
    }

    // Step 3: Update Store - Remove from selected services
    console.log('🔄 === UPDATING STORE - REMOVING SERVICE ===')
    const store = useServicesStore.getState()
    
    // Use the correctly mapped flightId for store update
    console.log('🎯 Using flightId for store update:', flightId);
    // Remove service by setting quantity to 0 (this removes it from selected services)
    store.storeSelectedService(passengerId, flightId, serviceId, 0)
    
    console.log('💾 === STORE UPDATE COMPLETE ===')
    console.log('📊 Service removed from store successfully')
    console.log('🔍 Updated selected services for passenger/flight:', 
      getSelectedServices(store.selectedServices, passengerId, flightId).length)

    // Step 4: Generate updated cart items
    console.log('🛒 === GENERATING UPDATED CART ITEMS ===')
    const updatedCartItems = getAllSelectedServicesAsCartItems(checkoutId)
    
    console.log('📊 Updated cart items count:', updatedCartItems.length)
    console.log('🛒 Updated cart items details:', JSON.stringify(updatedCartItems, null, 2))

    // Step 5: Check if popup should close (no services left for this passenger/flight/tab)
    const remainingServicesForTab = updatedCartItems.filter(item => 
      item.passengerId === passengerId && 
      item.flightId === flightId
      // Add tab filtering logic based on service category if needed
    )
    
    const shouldClosePopup = remainingServicesForTab.length === 0
    
    console.log('🏁 === POPUP CLOSE DECISION ===')
    console.log('📊 Remaining services for this passenger/flight:', remainingServicesForTab.length) 
    console.log('🔒 Should close popup:', shouldClosePopup)

    console.log('✅ === DELETE OPERATION COMPLETE ===')
    console.log('📊 Summary:')
    console.log('   - API Delete: Success')
    console.log('   - Store Updated: Success')
    console.log('   - Cart Refreshed: Success')
    console.log('   - Services Remaining:', updatedCartItems.length)
    console.log('   - Popup Action:', shouldClosePopup ? 'CLOSE' : 'KEEP_OPEN')
    console.log('========== NEW SERVICES VJ servicesCartDelete SUCCESS ==========')

    return {
      success: true,
      updatedCartItems,
      shouldClosePopup,
      error: undefined
    }

  } catch (error) {
    console.error('❌ === DELETE OPERATION FAILED ===')
    console.error('💥 Error Details:', error)
    console.error('🔍 Failed Delete Parameters:')
    console.error('   - serviceId:', serviceId)
    console.error('   - passengerId:', passengerId) 
    console.error('   - flightId:', flightId)
    console.error('   - tabName:', tabName)
    console.error('   - checkoutId:', checkoutId)
    console.log('========== NEW SERVICES VJ servicesCartDelete ERROR ==========')
    
    return {
      success: false,
      updatedCartItems: [],
      shouldClosePopup: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
