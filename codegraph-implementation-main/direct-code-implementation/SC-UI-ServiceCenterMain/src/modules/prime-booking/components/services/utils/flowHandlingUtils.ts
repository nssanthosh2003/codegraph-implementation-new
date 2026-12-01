/**
 * Flow handling and navigation utility functions
 */

export interface Passenger {
  id: string;
  type: string;
}

/**
 * Helper function to get first eligible passenger for services (excluding INF passengers)
 */
export function getFirstEligiblePassengerForServices(passengers: Passenger[]): Passenger | null {
  return passengers.find(p => p.type !== 'INF') || null;
}

/**
 * Helper function to handle success flow after API response
 */
export async function handleSuccessFlow(
  passengers: Passenger[],
  currentPassengerId: string,
  activeTab: string
): Promise<void> {
  console.log('🎯 === SUCCESS FLOW HANDLER ===');
  console.log('👥 All passengers:', passengers);
  console.log('👤 Current passenger:', currentPassengerId);
  console.log('📑 Current tab:', activeTab);

  // Check if we're in service edit mode
  const serviceEditContext = (globalThis as any).serviceEditContext;
  console.log('🔍 Service edit context in success flow:', serviceEditContext);
  
  if (serviceEditContext && serviceEditContext.mode === 'edit') {
    console.log('🛠️ Service edit mode detected in success flow - returning to cart');
    console.log('📋 Service edit context details:', serviceEditContext);
    
    // Clear the service edit context
    (globalThis as any).serviceEditContext = null;
    console.log('🧹 Cleared service edit context');
    
    // Import and navigate back to cart
    const { useGlobalStore } = await import('@/common/store/globalStore');
    const { setBookingStep, setSection } = useGlobalStore.getState();
    
    // Navigate back to cart page
    setBookingStep('booking');
    setSection('booking-main');
    
    console.log('🛒 Navigated back to cart after successful service edit');
    return; // Exit early, don't continue normal flow
  }

  // Check if we're in seat edit mode 
  const seatEditContext = (globalThis as any).seatEditContext;
  if (seatEditContext && seatEditContext.mode === 'edit') {
    console.log('💺 Seat edit mode detected in success flow - returning to cart');
    
    // Clear the seat edit context
    (globalThis as any).seatEditContext = null;
    console.log('🧹 Cleared seat edit context');
    
    // Import and navigate back to cart
    const { useGlobalStore } = await import('@/common/store/globalStore');
    const { setBookingStep, setSection } = useGlobalStore.getState();
    
    // Navigate back to cart page
    setBookingStep('booking');
    setSection('booking-main');
    
    console.log('🛒 Navigated back to cart after successful seat edit');
    return; // Exit early, don't continue normal flow
  }

  // Continue with normal flow if not in edit mode - NO PASSENGER SWITCHING
  // alert(`🔍 DEBUG: flowHandlingUtils.handleSuccessFlow called! Current tab: ${activeTab}`);
  // console.log('✅ Success flow: Only switching tabs, keeping same passenger');
  
  // Define tab sequence  
  const tabSequence = ['meals', 'wifi', 'others', 'extras'];
  const currentTabIndex = tabSequence.indexOf(activeTab);
  
  // alert(`🔍 Flow Handler - Current tab index: ${currentTabIndex}, Next tab index: ${currentTabIndex + 1}`);
  
  if (currentTabIndex !== -1 && currentTabIndex < tabSequence.length - 1) {
    // Move to next tab only - NO passenger switching
    const nextTab = tabSequence[currentTabIndex + 1];
    // alert(`✅ FLOW HANDLER SWITCHING TAB: ${activeTab} → ${nextTab}`);
    // console.log('📑 Moving to next tab:', nextTab);
    
    const { useSeatServiceStore } = await import('../store/seat-service-store');
    const { setActiveTab } = useSeatServiceStore.getState();
    setActiveTab(nextTab);
    
    // 🔧 Preserve edit context flight leg if in edit mode, otherwise reset to 0
    const serviceEditContext = (globalThis as any).serviceEditContext;
    const targetBound = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
    const targetActiveBound = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex + 1 : 1;
    const targetFlightLeg = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
    
    const { useSeatMapsStore } = await import('../store/seatmapsStore');
    const seatMapsStore = useSeatMapsStore.getState();
    seatMapsStore.setActiveBound(targetBound);
    seatMapsStore.setActiveBoundIndex(targetBound);
    seatMapsStore.setActiveSegmentIndex(targetBound);
    
    // Also set seat service store variables for complete synchronization
    const seatServiceStore = useSeatServiceStore.getState();
    seatServiceStore.setActiveBound(targetActiveBound);
    seatServiceStore.setSelectedFlightLeg(targetFlightLeg);
    
    console.log(`🛠️ flowHandlingUtils: ALL flight leg variables set - bound: ${targetActiveBound}, index: ${targetBound}, segment: ${targetBound}, leg: ${targetFlightLeg} (edit mode: ${serviceEditContext?.legIndex !== undefined})`);
    // console.log('🔄 Switched to tab:', nextTab, '- keeping same passenger');
  } else {
    // console.log('🏁 All tabs completed!');
  }
  console.log('🎯 === END SUCCESS FLOW ===');
}
