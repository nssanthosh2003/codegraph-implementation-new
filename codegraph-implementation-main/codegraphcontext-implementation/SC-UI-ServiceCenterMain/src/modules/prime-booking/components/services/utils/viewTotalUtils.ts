import { getFirstEligiblePassengerForServices } from './functions';

// Export validation functions for easy access
export { 
  validateOncePerPassengerPerFlight, 
  validateServiceCapping, 
  validateUnitCapping, 
  validateServiceSelection 
} from './serviceValidationUtils';

export const handleSuccessFlow = async (
  passengers: any[],
  currentPassengerId: string,
  activeTab: string
) => {
  // alert(`🔍 DEBUG: viewTotalUtils.handleSuccessFlow called! Current tab: ${activeTab}`);
  
  // After successful cart operation, switch to next tab only - NO passenger switching
  const tabSequence = ['meals', 'wifi', 'others'];
  const currentTabIndex = tabSequence.indexOf(activeTab);
  
  // alert(`🔍 Current tab index: ${currentTabIndex}, Next tab index: ${currentTabIndex + 1}`);
  
  if (currentTabIndex !== -1 && currentTabIndex < tabSequence.length - 1) {
    const nextTab = tabSequence[currentTabIndex + 1];
    // alert(`✅ SWITCHING TAB: ${activeTab} → ${nextTab}`);
    
    const { useSeatServiceStore } = await import('../store/seat-service-store');
    const { setActiveTab } = useSeatServiceStore.getState();
    setActiveTab(nextTab);
    
    // 🔧 Preserve edit context flight leg if in edit mode, otherwise reset to 0
    const serviceEditContext = (globalThis as any).serviceEditContext;
    const targetBound = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
    const targetActiveBound = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex + 1 : 1;
    const targetFlightLeg = (serviceEditContext?.legIndex !== undefined) ? serviceEditContext.legIndex : 0;
    
    const { useSeatMapsStore } = await import('../store/seatmapsStore');
    const { setActiveBound } = useSeatMapsStore.getState();
    setActiveBound(targetBound);
    
    // Also set other flight leg variables for complete synchronization
    const seatMapStore = useSeatMapsStore.getState();
    seatMapStore.setActiveBoundIndex(targetBound);
    seatMapStore.setActiveSegmentIndex(targetBound);
    
    // Set seat service store variables (reuse the already imported store)
    const seatServiceStore = useSeatServiceStore.getState();
    seatServiceStore.setActiveBound(targetActiveBound);
    seatServiceStore.setSelectedFlightLeg(targetFlightLeg);
    
    console.log(`🛠️ viewTotalUtils: ALL flight leg variables set - bound: ${targetActiveBound}, index: ${targetBound}, segment: ${targetBound}, leg: ${targetFlightLeg} (edit mode: ${serviceEditContext?.legIndex !== undefined})`);
    // alert(`✅ TAB SWITCHED TO: ${nextTab} & All flight legs set to ${targetBound}`);
  } else {
    // alert(`❌ NO TAB SWITCH: Either invalid tab or last tab reached`);
  }
};
export const calculateTotalPrice = (selectedSeats: Record<string, Record<string, { seatNumber: string; price: number; flightId?: string }>>): number => {
  let total = 0;
  Object.values(selectedSeats).forEach(passengerSeats => {
    Object.values(passengerSeats).forEach(seatData => {
      total += seatData.price || 0;
    });
  });
  return total;
};
export const getSkipButtonText = (activeServiceType?: string): string => {
  switch (activeServiceType?.toLowerCase()) {
    case 'wifi':
      return 'Skip Wifi';
    case 'seats':
    case 'seat':
      return 'Skip Seat Selection';
    case 'meals':
    case 'meal':
      return 'Skip Meal Selection';
    case 'others':
    case 'other':
      return 'Skip Other ';
    case 'extras':
    case 'extra':
      return 'Skip Extras ';
    default:
      return 'Skip Services';
  }
};
export const formatCurrencyAmount = (amount: number, currencyCode?: string): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode || 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

// Enhanced function to calculate selected services prices for immediate display  
export const calculateSelectedServicesPrice = (): number => {
  console.log('🔧 === IMMEDIATE SERVICES PRICE CALCULATION ===');
  
  try {
    // Get immediate passenger selections from seat-service-store (contains prices)
    const { useSeatServiceStore } = require('../store/seat-service-store');
    const seatServiceState = useSeatServiceStore.getState();
    const { getAllPassengerSelections } = seatServiceState;
    
    let servicesTotal = 0;
    let servicesCount = 0;
    
    // Get all passenger selections (immediate selections with prices)
    const allSelections = getAllPassengerSelections();
    console.log(`👥 Total passengers with selections: ${allSelections.length}`);
    
    allSelections.forEach((selection: any) => {
      console.log(`👤 Processing passenger: ${selection.passengerId || 'unknown'}`);
      
      // Calculate from all service categories with immediate prices
      const serviceCategories = ['meals', 'wifi', 'others', 'bundles', 'homeServices', 'baggage'];
      
      serviceCategories.forEach(category => {
        const services = selection[category] || [];
        if (Array.isArray(services) && services.length > 0) {
          console.log(`  📦 ${category}: ${services.length} services`);
          
          services.forEach((service: any, index: number) => {
            const servicePrice = service.price || 0;
            servicesTotal += servicePrice;
            servicesCount++;
            console.log(`    ✅ IMMEDIATE: ${service.name || `Service ${index + 1}`} - $${servicePrice}`);
          });
        }
      });
    });
    
    console.log('🔧 === IMMEDIATE CALCULATION RESULT ===');
    console.log(`📊 Total services: ${servicesCount}`);
    console.log(`💰 Immediate total price: $${servicesTotal}`);
    console.log(`🚀 Shows immediately when user selects, no API dependency`);
    
    return servicesTotal;
    
  } catch (error) {
    console.error('❌ Error in immediate services price calculation:', error);
    return 0;
  }
};