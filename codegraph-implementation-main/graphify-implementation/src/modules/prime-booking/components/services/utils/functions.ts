import { PassengerServiceSelection, ServiceSelectionItem } from '../lib/types'
import { createServiceSelectionWithTabName } from './cart-service-utils'

/**
 * Service Management Utilities
 * Comprehensive functions for managing passenger service selections
 */

/**
 * Get the first eligible passenger for service selection (excluding INF passengers)
 * @param passengers Array of passengers
 * @returns First non-INF passenger or null if none found
 */
export function getFirstEligiblePassengerForServices(passengers: any[]): any | null {
  if (!passengers || passengers.length === 0) return null;
  
  // Find first passenger that is not INF type
  const eligiblePassenger = passengers.find((passenger: any) => {
    return passenger.type !== 'INF' && passenger.type !== 'infant';
  });
  
  console.log('🎯 Getting first eligible passenger for services:', {
    totalPassengers: passengers.length,
    allPassengerTypes: passengers.map(p => ({ id: p.id, type: p.type })),
    eligiblePassenger: eligiblePassenger ? { id: eligiblePassenger.id, type: eligiblePassenger.type } : null
  });
  
  return eligiblePassenger;
}

/**
 * Get eligible passenger ID for service operations, with fallback handling
 * @param selectedPassenger Currently selected passenger ID
 * @param passengers Array of passengers to choose from
 * @param fallbackId Optional fallback ID if no eligible passenger found
 * @returns Eligible passenger ID or fallback
 */
export function getEligiblePassengerIdForServices(
  selectedPassenger: string | null, 
  passengers: any[], 
  fallbackId: string = 'EXN-1-EXN'
): string {
  // If selectedPassenger exists and is not INF, use it
  if (selectedPassenger) {
    const selectedPassengerData = passengers.find(p => p.id === selectedPassenger);
    if (selectedPassengerData && selectedPassengerData.type !== 'INF' && selectedPassengerData.type !== 'infant') {
      return selectedPassenger;
    }
  }
  
  // Get first eligible passenger
  const eligiblePassenger = getFirstEligiblePassengerForServices(passengers);
  if (eligiblePassenger) {
    return eligiblePassenger.id;
  }
  
  // Last resort fallback
  console.log('⚠️ No eligible passengers found, using fallback:', fallbackId);
  return fallbackId;
}

// Add service selection to passenger with detailed information and proper tab name
export function addServiceSelection(
  passengerSelections: PassengerServiceSelection, 
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  service: { id: string, name: string, price: number, unitType?: string },
  legIndex: number,
  flightId: string, // Flight ID to identify which flight this service belongs to
  currentTabName?: string // Add optional tab name parameter for proper cart display
): PassengerServiceSelection {
  // Use new cart utility to create service selection with proper tab name
  const newSelection = createServiceSelectionWithTabName(
    service,
    serviceType,
    legIndex,
    flightId,
    currentTabName
  )
  
  const updatedSelections = { ...passengerSelections }

  // Ensure arrays exist
  if (!updatedSelections.meals) updatedSelections.meals = []
  if (!updatedSelections.wifi) updatedSelections.wifi = []
  if (!updatedSelections.others) updatedSelections.others = []
  if (!updatedSelections.bundles) updatedSelections.bundles = []
  
  // CHANGED: Remove duplicate prevention to allow multiple instances of same service
  updatedSelections[serviceType].push(newSelection)
  
  return updatedSelections
}

// Remove service selection from passenger
export function removeServiceSelection(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage',
  serviceId: string,
  legIndex: number
): PassengerServiceSelection {
  const updatedSelections = { ...passengerSelections }

  if (!updatedSelections[serviceType]) return updatedSelections

  const removedService = updatedSelections[serviceType].find(
    item => item.id === serviceId && item.legIndex === legIndex
  )

  updatedSelections[serviceType] = updatedSelections[serviceType].filter(
    item => !(item.id === serviceId && item.legIndex === legIndex)
  )

  // Console logging for removal
  if (removedService) {
    if (serviceType === 'meals') {
      console.log(`🗑️ MEAL REMOVED:`, {
        passengerID: passengerSelections.passengerId,
        flightLegID: `leg-${legIndex}`,
        serviceName: removedService.name,
        servicePrice: removedService.price,
        remainingMealsForLeg: updatedSelections.meals.filter(m => m.legIndex === legIndex).length
      })
    } else if (serviceType === 'baggage') {
      console.log(`🗑️ BAGGAGE REMOVED:`, {
        passengerID: passengerSelections.passengerId,
        flightLegID: `leg-${legIndex}`,
        serviceName: removedService.name,
        servicePrice: removedService.price,
        remainingBaggageForLeg: updatedSelections.baggage.filter(b => b.legIndex === legIndex).length
      })
    } else {
      console.log(`🗑️ ${serviceType.toUpperCase()} SERVICE REMOVED:`, {
        passengerID: passengerSelections.passengerId,
        flightLegID: `leg-${legIndex}`,
        serviceName: removedService.name,
        servicePrice: removedService.price
      })
    }
  }

  return updatedSelections
}

// Check if service is selected for specific flight leg
export function isServiceSelected(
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

// Get services by specific flight leg
export function getServicesByLeg(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  legIndex: number
): ServiceSelectionItem[] {
  if (!passengerSelections[serviceType]) return []
  
  return passengerSelections[serviceType].filter(item => item.legIndex === legIndex)
}

// Calculate total service price for passenger
export function calculateServicePrice(passengerSelections: PassengerServiceSelection): number {
  if (!passengerSelections) return 0

  let totalPrice = 0

  // Add seat price if selected
  if (passengerSelections.seatPrice) {
    totalPrice += passengerSelections.seatPrice
  }

  // Add service prices
  const serviceTypes: Array<'meals' | 'wifi' | 'others' | 'bundles'> = ['meals', 'wifi', 'others', 'bundles']
  
  serviceTypes.forEach(serviceType => {
    if (passengerSelections[serviceType]) {
      passengerSelections[serviceType].forEach(service => {
        totalPrice += service.price
      })
    }
  })

  return totalPrice
}

// Get detailed price breakdown by service type and flight leg
export function getServicePriceBreakdown(passengerSelections: PassengerServiceSelection): {
  seatPrice: number
  mealsByLeg: { [legIndex: number]: ServiceSelectionItem[] }
  wifiByLeg: { [legIndex: number]: ServiceSelectionItem[] }  
  othersByLeg: { [legIndex: number]: ServiceSelectionItem[] }
  bundlesByLeg: { [legIndex: number]: ServiceSelectionItem[] }
  totalPrice: number
} {
  const breakdown = {
    seatPrice: passengerSelections?.seatPrice || 0,
    mealsByLeg: {} as { [legIndex: number]: ServiceSelectionItem[] },
    wifiByLeg: {} as { [legIndex: number]: ServiceSelectionItem[] },
    othersByLeg: {} as { [legIndex: number]: ServiceSelectionItem[] },
    bundlesByLeg: {} as { [legIndex: number]: ServiceSelectionItem[] },
    totalPrice: 0
  }

  if (!passengerSelections) return breakdown

  // Group services by leg
  const serviceTypes: Array<'meals' | 'wifi' | 'others' | 'bundles'> = ['meals', 'wifi', 'others', 'bundles']
  const breakdownKeys = ['mealsByLeg', 'wifiByLeg', 'othersByLeg', 'bundlesByLeg'] as const

  serviceTypes.forEach((serviceType, index) => {
    const breakdownKey = breakdownKeys[index]
    if (passengerSelections[serviceType]) {
      passengerSelections[serviceType].forEach(service => {
        if (!breakdown[breakdownKey][service.legIndex]) {
          breakdown[breakdownKey][service.legIndex] = []
        }
        breakdown[breakdownKey][service.legIndex].push(service)
      })
    }
  })

  breakdown.totalPrice = calculateServicePrice(passengerSelections)

  return breakdown
}

/**
 * Test ID generator for Seats and Services components
 * Provides consistent test-id naming across all selectable items
 */

export const generateSeatsServicesTestIds = {
  // Bound Navigation
  boundButton: (boundIndex: number) => `bound-${boundIndex}-button`,
  boundActiveIndicator: (boundIndex: number) => `bound-${boundIndex}-active-indicator`,
  
  // Service Tabs
  serviceTabButton: (boundIndex: number, tabId: string) => `bound-${boundIndex}-service-tab-${tabId}`,
  filterBarIcon: (boundIndex: number) => `bound-${boundIndex}-filter-bar-icon`,
  
  // Seat Map - Flight Leg Selection
  seatMapFlightLegButton: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-seatmap-leg-${legIndex}-button`,
  seatMapFlightLegActiveIndicator: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-seatmap-leg-${legIndex}-active-indicator`,
  
  // Seat Map - Seats
  seat: (boundIndex: number, legIndex: number, passengerId: string, seatNumber: string) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-seat-${seatNumber}`,
  
  // Passenger List
  passengerCard: (boundIndex: number, passengerId: string) => `bound-${boundIndex}-passenger-${passengerId}-card`,
  skipServicesButton: (boundIndex: number) => `bound-${boundIndex}-skip-services-button`,
  applyAddToCartButton: (boundIndex: number) => `bound-${boundIndex}-apply-add-to-cart-button`,
  
  // Meals Tab
  mealsFlightLegButton: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-meals-leg-${legIndex}-button`,
  mealsFlightLegActiveIndicator: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-meals-leg-${legIndex}-active-indicator`,
  mealRadio: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-meal-row-${rowIndex}-radio`,
  mealCustomizeButton: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-meal-row-${rowIndex}-customize-button`,
  mealClearButton: (boundIndex: number, passengerId: string) => `bound-${boundIndex}-${passengerId}-meal-clear-button`,
  mealSearchInput: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-leg-${legIndex}-meal-search-input`,
  mealApplyAllToggle: (boundIndex: number, legIndex: number, passengerId: string) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-meal-apply-all-toggle`,
  customizationPopup: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-meal-row-${rowIndex}-customization-popup`,
  customizationItemCheckbox: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number, itemIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-meal-row-${rowIndex}-item-${itemIndex}-checkbox`,
  customizationQuantityDecrement: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number, itemIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-meal-row-${rowIndex}-item-${itemIndex}-qty-decrement`,
  customizationQuantityIncrement: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number, itemIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-meal-row-${rowIndex}-item-${itemIndex}-qty-increment`,
  
  // Wi-Fi Tab
  wifiFlightLegButton: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-wifi-leg-${legIndex}-button`,
  wifiFlightLegActiveIndicator: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-wifi-leg-${legIndex}-active-indicator`,
  wifiRadio: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-wifi-row-${rowIndex}-radio`,
  wifiSearchInput: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-leg-${legIndex}-wifi-search-input`,
  wifiApplyAllToggle: (boundIndex: number, legIndex: number, passengerId: string) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-wifi-apply-all-toggle`,
  
  // Other Services Tab
  otherServicesFlightLegButton: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-other-services-leg-${legIndex}-button`,
  otherServicesFlightLegActiveIndicator: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-other-services-leg-${legIndex}-active-indicator`,
  otherServiceCheckbox: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-service-row-${rowIndex}-checkbox`,
  otherServiceApplyAllToggle: (boundIndex: number, legIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-leg-${legIndex}-${passengerId}-service-row-${rowIndex}-apply-all-toggle`,
  otherServicesSearchInput: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-leg-${legIndex}-other-services-search-input`,
  otherServicesClearButton: (boundIndex: number, legIndex: number) => `bound-${boundIndex}-leg-${legIndex}-other-services-clear-button`,
  
  // Bundles Tab
  bundleCard: (boundIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-${passengerId}-bundle-row-${rowIndex}-card`,
  bundleSelectButton: (boundIndex: number, passengerId: string, rowIndex: number) => `bound-${boundIndex}-${passengerId}-bundle-row-${rowIndex}-select-button`,
}
