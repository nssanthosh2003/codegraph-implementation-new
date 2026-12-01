/**
 * Cart Integration Verification Utility
 * Use this to test and verify that services are properly added to cart
 */

/**
 * Test the cart integration by checking global store
 * Call this after services are added to verify cart state
 * 
 * @returns Cart verification result
 */
export async function verifyCartIntegration(): Promise<{
  success: boolean;
  servicesInCart: number;
  totalValue: number;
  currency: string;
  details: any;
}> {
  console.log('🔍 === VERIFYING CART INTEGRATION ===');
  
  try {
    // Import global store
    const { useGlobalStore } = await import('@/common/store/globalStore');
    const globalStore = useGlobalStore.getState();
    
    // Check order details for services
    const orderDetails = globalStore.orderDetails;
    console.log('📊 Order Details:', orderDetails);
    
    const servicesInCart = orderDetails?.services?.length || 0;
    const totalValue = orderDetails?.totalServiceValue || 0;
    const currency = orderDetails?.serviceCurrency || 'EUR';
    const lastUpdate = orderDetails?.lastServiceUpdate;
    
    console.log('🛒 === CART VERIFICATION RESULTS ===');
    console.log(`📦 Services in Cart: ${servicesInCart}`);
    console.log(`💰 Total Value: ${currency} ${totalValue}`);
    console.log(`⏰ Last Update: ${lastUpdate}`);
    
    if (servicesInCart > 0) {
      console.log('✅ VERIFICATION PASSED: Services found in cart');
      console.log('📋 Service Details:');
      orderDetails.services.forEach((service: any, index: number) => {
        console.log(`   ${index + 1}. ${service.name} (${service.quantity}x) - ${service.currencyCode} ${service.price}`);
      });
    } else {
      console.log('❌ VERIFICATION FAILED: No services found in cart');
    }
    
    return {
      success: servicesInCart > 0,
      servicesInCart,
      totalValue,
      currency,
      details: orderDetails
    };
    
  } catch (error) {
    console.error('❌ Cart verification failed:', error);
    return {
      success: false,
      servicesInCart: 0,
      totalValue: 0,
      currency: 'EUR',
      details: null
    };
  }
}

/**
 * Debug helper: Print current cart state
 */
export async function debugCartState(): Promise<void> {
  console.log('🐛 === DEBUG: CURRENT CART STATE ===');
  
  try {
    const { useGlobalStore } = await import('@/common/store/globalStore');
    const globalStore = useGlobalStore.getState();
    
    console.log('📊 Global Store State:');
    console.log('   - orderDetails:', !!globalStore.orderDetails);
    console.log('   - cartItems (legacy):', globalStore.cartItems?.length || 0);
    console.log('   - bounds:', globalStore.bounds?.length || 0);
    
    if (globalStore.orderDetails) {
      console.log('📋 Order Details Structure:');
      console.log(JSON.stringify(globalStore.orderDetails, null, 2));
    }
    
    console.log('🐛 === DEBUG COMPLETE ===');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  }
}

/**
 * Manual cart update function for testing
 * Use this to manually add test services to cart
 */
export async function addTestServiceToCart(
  checkoutId: string,
  testService: {
    id: string;
    name: string;
    price: number;
    passengerId: string;
    flightId: string;
  }
): Promise<boolean> {
  console.log('🧪 === ADDING TEST SERVICE TO CART ===');
  
  try {
    const { useGlobalStore } = await import('@/common/store/globalStore');
    const globalStore = useGlobalStore.getState();
    
    const testCartItem = {
      type: 'service',
      serviceId: testService.id,
      passengerId: testService.passengerId,
      flightId: testService.flightId,
      quantity: 1,
      name: testService.name,
      price: testService.price,
      currencyCode: 'EUR',
      level: 'Test',
      checkoutId: checkoutId
    };
    
    const updatedOrderDetails = {
      ...globalStore.orderDetails,
      services: [...(globalStore.orderDetails?.services || []), testCartItem],
      totalServiceValue: (globalStore.orderDetails?.totalServiceValue || 0) + testService.price,
      serviceCurrency: 'EUR',
      lastServiceUpdate: new Date().toISOString()
    };
    
    globalStore.setRetrieveOrderDetails(updatedOrderDetails);
    
    console.log('✅ Test service added to cart');
    return true;
    
  } catch (error) {
    console.error('❌ Failed to add test service:', error);
    return false;
  }
}
