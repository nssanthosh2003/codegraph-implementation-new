import { ServiceSelectionItem, PassengerServiceSelection } from '../lib/types'
import { servicestabs } from './services-tabs-utils'

/**
 * Cart Service Utilities
 * Functions to properly map service types to tab names and handle cart display
 */

/**
 * Gets the actual tab order from the same utility used by the UI
 * This ensures cart ordering exactly matches UI tab sequence
 * @param passengerId - Optional passenger ID to filter services
 * @returns Array of service types in UI tab order (excluding seats which is handled separately)
 */
export function getActualTabOrder(passengerId?: string): Array<'baggage' | 'meals' | 'wifi' | 'others' | 'bundles'> {
  console.log('🎯 === GETTING ACTUAL TAB ORDER FROM UI ===')
  
  try {
    // Get dynamic tabs from same servicestabs utility as UI
    const uiTabs = servicestabs(passengerId)
    console.log('📋 UI tabs from servicestabs utility:', uiTabs)
    
    // Convert UI tab names to service types (match UI → API mapping)
    const serviceTypeOrder: Array<'baggage' | 'meals' | 'wifi' | 'others' | 'bundles'> = []
    
    uiTabs.forEach(tabName => {
      const lowerTab = tabName.toLowerCase()
      
      // Map UI tab names to service types 
      if (lowerTab === 'baggage') {
        serviceTypeOrder.push('baggage')
      } else if (lowerTab === 'meals') {
        serviceTypeOrder.push('meals')
      } else if (lowerTab === 'wifi') {
        serviceTypeOrder.push('wifi')
      } else if (lowerTab === 'extras') {
        serviceTypeOrder.push('others') // Extras maps to 'others' service type
      } else if (lowerTab === 'bundles') {
        serviceTypeOrder.push('bundles')
      }
      
      console.log(`🔄 Mapped UI tab "${tabName}" to service type processing`)
    })
    
    console.log('✅ Final service type processing order:', serviceTypeOrder)
    return serviceTypeOrder
    
  } catch (error) {
    console.warn('⚠️ Error getting dynamic tab order, falling back to defaults:', error)
    // Fallback to reasonable defaults if servicestabs fails
    return ['baggage', 'meals', 'wifi', 'others', 'bundles']
  }
}

/**
 * Maps unitType from API to human-readable tab name for cart display
 * @param unitType - The raw unitType from the API (e.g., 'Wifi', 'Meals', 'Baggage')
 * @returns Proper display name for the cart
 */
export function mapUnitTypeToTabName(unitType: string | undefined): string {
  if (!unitType) return 'Others'
  
  const lowerType = unitType.toLowerCase()
  
  // Direct mapping based on actual API unitTypes
  const unitTypeMap: { [key: string]: string } = {
    'meals': 'Meals',
    'meal': 'Meals', 
    'wifi': 'WiFi',
    'wi-fi': 'WiFi',
    'baggage': 'Baggage',
    'extras': 'Extras',
    'bundles': 'Bundles',
    'bundle': 'Bundles',
    'others': 'Others', // Keep as 'Others' to prevent confusion with Baggage
  }
  
  // Check for exact matches first
  if (unitTypeMap[lowerType]) {
    return unitTypeMap[lowerType]
  }
  
  // Check for partial matches
  if (lowerType.includes('meal')) return 'Meals'
  if (lowerType.includes('wifi') || lowerType.includes('wi-fi')) return 'WiFi'  
  if (lowerType.includes('baggage') || lowerType.includes('bag')) return 'Baggage'
  if (lowerType.includes('bundle')) return 'Bundles'
  
  // If no match found, use the original unitType as capitalized display name
  return unitType.charAt(0).toUpperCase() + unitType.slice(1)
}

/**
 * Maps service type category to proper tab name for cart display
 * @param serviceType - The service category ('meals', 'wifi', 'others', 'bundles', 'baggage')
 * @param unitType - Optional unitType from the service for more specific mapping
 * @returns Proper display name for the cart
 */
export function mapServiceTypeToTabName(
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage', 
  unitType?: string
): string {
  // If we have a unitType, use it for more specific mapping
  if (unitType) {
    return mapUnitTypeToTabName(unitType)
  }
  
  // Fall back to service type mapping
  const serviceTypeMap: { [key in typeof serviceType]: string } = {
    'meals': 'Meals',
    'wifi': 'WiFi', 
    'others': 'Others', // Keep as 'Others' to prevent baggage confusion
    'bundles': 'Bundles',
    'baggage': 'Baggage' // ADDED: Support for baggage service type
  }
  
  return serviceTypeMap[serviceType]
}

/**
 * Gets the proper tab name for a service selection item
 * @param service - Service selection item
 * @param serviceType - The category the service belongs to
 * @returns Proper tab name for cart display
 */
export function getServiceTabName(
  service: ServiceSelectionItem,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage'
): string {
  // First try to get tab name from stored tabName field (PRIORITY)
  if (service.tabName) {
    return service.tabName
  }
  
  // Then try unitType mapping
  if (service.unitType) {
    return mapUnitTypeToTabName(service.unitType)
  }
  
  // Fall back to service type mapping
  return mapServiceTypeToTabName(serviceType)
}

/**
 * Groups services by their proper tab names with counts
 * Uses dynamic tab order from UI to ensure cart matches actual tab sequence
 * @param passengerSelections - Passenger's service selections 
 * @param passengerId - Optional passenger ID to match UI tab order
 * @returns Array of service groups with proper tab names and counts
 */
export function groupServicesByTabName(
  passengerSelections: PassengerServiceSelection,
  passengerId?: string
): Array<{
  tabName: string
  count: number
  services: ServiceSelectionItem[]
}> {
  console.log('🔍 === GROUPING SERVICES BY TAB NAME (DYNAMIC ORDER) ===')
  console.log('📋 Input selections:', passengerSelections)
  console.log('👤 Passenger ID for ordering:', passengerId)
  
  const groups: { [tabName: string]: ServiceSelectionItem[] } = {}
  
  // Get dynamic service type order from same utility as UI tabs
  const serviceTypes = getActualTabOrder(passengerId)
  console.log('🎯 Using dynamic service type order from UI:', serviceTypes)
  
  serviceTypes.forEach(serviceType => {
    console.log(`🔍 Processing service type: "${serviceType}"`)
    console.log(`📊 Services in ${serviceType}:`, passengerSelections[serviceType])
    
    if (passengerSelections[serviceType] && passengerSelections[serviceType].length > 0) {
      console.log(`✅ Found ${passengerSelections[serviceType].length} services in ${serviceType}`)
      
      passengerSelections[serviceType].forEach((service, index) => {
        console.log(`🔍 Processing service ${index + 1}:`, service)
        
        let tabName: string
        
        // Special handling for baggage services to ensure proper cart display
        if (serviceType === 'baggage') {
          // Use stored tabName or map from unitType, fallback to 'Baggage'
          tabName = service.tabName || mapUnitTypeToTabName(service.unitType) || 'Baggage'
          console.log(`🧳 Baggage service mapped to tab: "${tabName}"`)
        } else {
          tabName = getServiceTabName(service, serviceType)
          console.log(`📋 Service mapped to tab: "${tabName}"`)
        }
        
        if (!groups[tabName]) {
          groups[tabName] = []
          console.log(`📂 Created new group: "${tabName}"`)
        }
        groups[tabName].push(service)
        console.log(`➕ Added service to "${tabName}" group. Total in group: ${groups[tabName].length}`)
      })
    } else {
      console.log(`❌ No services found in ${serviceType}`)
    }
  })
  
  console.log('🏷️ Final service groups:', groups)
  
  // Convert to array format with counts
  const result = Object.entries(groups).map(([tabName, services]) => ({
    tabName,
    count: services.length,
    services
  }))
  
  console.log('📊 Final grouped result:', result)
  return result
}

/**
 * Creates a cart display string for passenger services with proper tab names
 * Uses dynamic tab order to match UI sequence
 * @param passengerSelections - Passenger's service selections
 * @param passengerId - Optional passenger ID to match UI tab order
 * @returns Cart display string (e.g., "2 x Meals, 1 x WiFi")
 */
export function createCartDisplayString(
  passengerSelections: PassengerServiceSelection,
  passengerId?: string
): string {
  console.log('🛒 === CART DISPLAY STRING GENERATION (DYNAMIC ORDER) ===')
  console.log('📋 Input passenger selections:', passengerSelections)
  console.log('👤 Passenger ID for ordering:', passengerId)
  
  const serviceGroups = groupServicesByTabName(passengerSelections, passengerId)
  
  console.log('📊 Grouped services by tab name:', serviceGroups)
  
  if (serviceGroups.length === 0) {
    console.log('❌ No service groups found for cart display')
    return ''
  }
  
  const cartDisplayString = serviceGroups
    .map(group => `${group.count} x ${group.tabName}`)
    .join(', ')
  
  console.log('🛒 Final cart display string:', cartDisplayString)
  return cartDisplayString
}

/**
 * Enhanced function to create service selection with proper tab name context
 * @param service - Service data from API
 * @param serviceType - Service category
 * @param legIndex - Flight leg index
 * @param flightId - Flight ID to identify which flight this service belongs to
 * @param currentTabName - Current active tab name for context
 * @returns Service selection item with proper tab name
 */
export function createServiceSelectionWithTabName(
  service: { id: string, name: string, price: number, unitType?: string },
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles' | 'baggage',
  legIndex: number,
  flightId: string,
  currentTabName?: string
): ServiceSelectionItem {
  // Determine the best tab name to store
  let tabName: string
  
  if (currentTabName) {
    // Use the active tab name if provided
    tabName = currentTabName
  } else if (service.unitType) {
    // Map from unitType
    tabName = mapUnitTypeToTabName(service.unitType)
  } else {
    // Fall back to service type mapping
    tabName = mapServiceTypeToTabName(serviceType)
  }
  
  console.log('🔧 Creating service selection with flight ID:', {
    serviceId: service.id,
    serviceName: service.name,
    legIndex: legIndex,
    flightId: flightId,
    unitType: service.unitType,
    tabName: tabName
  });
  
  const serviceSelectionModel = {
    id: service.id,
    name: service.name,
    price: service.price,
    legIndex: legIndex,
    flightId: flightId,
    unitType: service.unitType || tabName,
    tabName: tabName
  };
  
  console.log('📋 === SERVICE SELECTION MODEL STORED ===');
  console.log('🎯 Complete ServiceSelectionItem model values:');
  console.log('   📌 ID:', serviceSelectionModel.id);
  console.log('   📌 Name:', serviceSelectionModel.name);
  console.log('   📌 Price:', serviceSelectionModel.price);
  console.log('   📌 Leg Index:', serviceSelectionModel.legIndex);
  console.log('   📌 Flight ID:', serviceSelectionModel.flightId);
  console.log('   📌 Unit Type:', serviceSelectionModel.unitType);
  console.log('   📌 Tab Name:', serviceSelectionModel.tabName);
  console.log('🔍 Full model object:', JSON.stringify(serviceSelectionModel, null, 2));
  console.log('================================================');
  
  // Show service selection model values in alert
//   window.alert(`🎯 SERVICE SELECTION MODEL STORED 🎯

// 📌 Service ID: ${serviceSelectionModel.id}
// 📌 Service Name: ${serviceSelectionModel.name}
// 📌 Price: ${serviceSelectionModel.price}
// 📌 Leg Index: ${serviceSelectionModel.legIndex}
// 📌 Flight ID: ${serviceSelectionModel.flightId}
// 📌 Unit Type: ${serviceSelectionModel.unitType}
// 📌 Tab Name: ${serviceSelectionModel.tabName}

// ✅ Service successfully stored with FlightId tracking!`);
  
  return serviceSelectionModel;
}

/**
 * Get services by flight ID for a specific passenger
 * @param passengerSelections - Passenger's service selections
 * @param flightId - Flight ID to filter services by
 * @returns Array of services for the specified flight ID
 */
export function getServicesByFlightId(
  passengerSelections: PassengerServiceSelection,
  flightId: string
): ServiceSelectionItem[] {
  console.log('🔍 === GETTING SERVICES BY FLIGHT ID ===');
  console.log('👤 Passenger ID:', passengerSelections.passengerId);
  console.log('✈️ Flight ID:', flightId);
  
  const allServices: ServiceSelectionItem[] = [
    ...(passengerSelections.meals || []),
    ...(passengerSelections.wifi || []),
    ...(passengerSelections.others || []),
    ...(passengerSelections.bundles || []),
    ...(passengerSelections.baggage || [])
  ];
  
  const servicesForFlight = allServices.filter(service => service.flightId === flightId);
  
  console.log(`🔍 Found ${servicesForFlight.length} services for flight ${flightId}:`);
  servicesForFlight.forEach((service, index) => {
    console.log(`   ${index + 1}. ${service.name} (${service.tabName}) - ${service.id}`);
  });
  
  return servicesForFlight;
}

/**
 * Get all flight IDs from passenger selections
 * @param passengerSelections - Passenger's service selections  
 * @returns Array of unique flight IDs
 */
export function getFlightIdsFromSelections(
  passengerSelections: PassengerServiceSelection
): string[] {
  console.log('🔍 === EXTRACTING FLIGHT IDS FROM SELECTIONS ===');
  
  const allServices: ServiceSelectionItem[] = [
    ...(passengerSelections.meals || []),
    ...(passengerSelections.wifi || []),
    ...(passengerSelections.others || []),
    ...(passengerSelections.bundles || []),
    ...(passengerSelections.baggage || [])
  ];
  
  const flightIds = [...new Set(allServices.map(service => service.flightId))];
  
  console.log(`🔍 Found services for ${flightIds.length} unique flights:`, flightIds);
  
  return flightIds;
}