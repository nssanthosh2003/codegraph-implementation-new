import { PassengerServiceSelection, ServiceSelectionItem } from '../lib/types'
import { createServiceSelectionWithTabName } from './cart-service-utils'

export function formatCurrency(amount: number | null | undefined, currency = "€"): string {
  if (amount == null || isNaN(amount)) {
    return `${currency} 0.00`
  }
  
  const formatted = `${currency} ${amount.toFixed(2)}`;
  return formatted;
}

export function filterMealsByCategory(meals: any[], category?: string): any[] {
  if (!category) return meals
  return meals.filter((meal) => meal.category === category)
}

export function searchServices(services: any[], query: string): any[] {
  if (!query) return services
  const lowerQuery = query.toLowerCase()
  return services.filter(
    (service) =>
      service.name.toLowerCase().includes(lowerQuery) ||
      (service.description && service.description.toLowerCase().includes(lowerQuery)),
  )
}

export function calculateTotalServiceCost(selections: any[]): number {
  return selections.reduce((total, selection) => total + (selection.price || 0), 0)
}

/**
 * Enhanced service selection management with proper tab context
 */
export function addServiceSelectionEnhanced(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage',
  service: { id: string, name: string, price: number, unitType?: string },
  legIndex: number,
  flightId: string, // Flight ID to identify which flight this service belongs to
  activeTabName: string // The actual tab name (e.g., "Meals", "WiFi", "Extras")
): PassengerServiceSelection {
  // Determine console message based on tab name
  const tabMessage = getTabConsoleMessage(activeTabName);
  console.log(tabMessage);
  console.log(`📋 Adding service: ${service.name} (Price: ${formatCurrency(service.price)})`);
  console.log(`👤 Passenger: ${passengerSelections.passengerId}`);
  console.log(`✈️ Flight Leg: ${legIndex}`);
  
  // Create service with proper tab context
  const newSelection = createServiceSelectionWithTabName(
    service,
    serviceType,
    legIndex,
    flightId,
    activeTabName // Use active tab name for display
  )
  
  console.log(`✅ Service created with display name: ${newSelection.tabName}`);
  
  const updatedSelections = { ...passengerSelections }
  
  // Ensure arrays exist
  if (!updatedSelections.meals) updatedSelections.meals = []
  if (!updatedSelections.wifi) updatedSelections.wifi = []
  if (!updatedSelections.others) updatedSelections.others = []
  if (!updatedSelections.bundles) updatedSelections.bundles = []
  if (!updatedSelections.baggage) updatedSelections.baggage = []
  
  // Add to appropriate array
  updatedSelections[serviceType].push(newSelection)
  
  console.log(`📊 Total ${serviceType} services: ${updatedSelections[serviceType].length}`);
  
  return updatedSelections
}

/**
 * Remove service selection with proper cleanup
 */
export function removeServiceSelectionEnhanced(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage',
  serviceId: string,
  legIndex: number,
  activeTabName: string
): PassengerServiceSelection {
  const tabMessage = getTabConsoleMessage(activeTabName, false);
  console.log(tabMessage.replace('Selecting', 'Removing'));
  console.log(`🗑️ Removing service: ${serviceId}`);
  
  const updatedSelections = { ...passengerSelections }
  
  if (updatedSelections[serviceType]) {
    updatedSelections[serviceType] = updatedSelections[serviceType].filter(
      item => item.id !== serviceId || item.legIndex !== legIndex
    )
  }
  
  console.log(`📊 Remaining ${serviceType} services: ${updatedSelections[serviceType]?.length || 0}`);
  
  return updatedSelections
}

/**
 * Check if service is currently selected
 */
export function isServiceSelectedEnhanced(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage',
  serviceId: string,
  legIndex: number
): boolean {
  if (!passengerSelections[serviceType]) return false
  
  return passengerSelections[serviceType].some(
    item => item.id === serviceId && item.legIndex === legIndex
  )
}

/**
 * Get console message for different tabs
 */
function getTabConsoleMessage(tabName: string, isAdding: boolean = true): string {
  const action = isAdding ? 'Selecting' : 'Removing';
  
  switch (tabName.toLowerCase()) {
    case 'meals':
    case 'meal':
      return `========== ${action} Values From Meals ==========`;
    case 'wifi':
    case 'wi-fi':
      return `========== ${action} Values From WiFi ==========`;
    case 'extras':
      return `========== ${action} Values From Extras ==========`;
    case 'bundles':
    case 'bundle':
      return `========== ${action} Values From Bundles ==========`;
    default:
      return `========== ${action} Values From ${tabName} ==========`;
  }
}

/**
 * Store service selection response data
 */
export function storeServiceResponse(
  passengerId: string,
  flightId: string,
  tabName: string,
  responseData: any
): void {
  console.log(`========== Storing Response Data ==========`);
  console.log(`👤 Passenger: ${passengerId}`);
  console.log(`✈️ Flight: ${flightId}`);
  console.log(`🏷️ Tab: ${tabName}`);
  console.log(`📦 Response:`, responseData);
  
  // Store in localStorage or state management as needed
  const storageKey = `service_response_${passengerId}_${flightId}_${tabName}`;
  localStorage.setItem(storageKey, JSON.stringify(responseData));
  
  console.log(`✅ Response stored successfully`);
}
