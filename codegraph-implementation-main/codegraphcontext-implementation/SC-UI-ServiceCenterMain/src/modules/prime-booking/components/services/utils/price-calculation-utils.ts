import { useSeatMapStore } from '../store/seatmapsStore'
import { useSeatServiceStore } from '../store/seat-service-store'

/**
 * Calculate total price including seats and services for all passengers - DYNAMIC version using service models
 * @param passengers - Array of passengers (filtered to exclude INF)
 * @param dynamicTabsData - Dynamic service types from servicestabs utility
 * @returns Total price for seats and services
 */
export function calculateTotalPrice(
  passengers: any[], 
  dynamicTabsData: { tabName: string; rawUnitType: string }[]
): number {
  // Get all eligible passengers (non-infants) 
  const eligiblePassengers = passengers.filter(p => p.type !== "INF");
  
  let totalPrice = 0;
  
  eligiblePassengers.forEach((passenger: any) => {
    // Get seat price for this passenger
    const seatPrice = useSeatMapStore.getState().getPassengerTotalPrice(passenger.id) || 0;
    
    // Get service prices for this passenger using DYNAMIC service types from models
    const selection = useSeatServiceStore.getState().getPassengerSelection(passenger.id);
    let servicePrice = 0;
    
    if (selection) {
      // Get available service types from servicestabs utility (dynamic from API)
      const availableServiceTypes = dynamicTabsData.map(tab => tab.rawUnitType);
      
      availableServiceTypes.forEach(unitType => {
        // DYNAMIC storage key - use the actual unitType from models, properly formatted
        // Convert unitType to storage key format: capitalize first letter and make plural if needed
        const storageKey = unitType.toLowerCase(); // Use unitType directly as storage key
        
        console.log(`🔧 ✅ USING UTILITY FUNCTIONS - NO HARDCODES: unitType "${unitType}" → storageKey "${storageKey}" (from servicestabs utility)`);
        
        // Try to access the service items using the dynamic key from models
        const serviceItems = selection[storageKey as keyof typeof selection];
        if (Array.isArray(serviceItems)) {
          servicePrice += serviceItems.reduce((sum: number, service: any) => sum + (service.price || 0), 0);
        }
      });
    }
    
    totalPrice += seatPrice + servicePrice;
  });
  
  return totalPrice;
}