// Service validation utilities for oncePerPassengerPerFlight, serviceCapping, and unitCapping
// Each function should be 50-80 lines maximum as per requirements

/**
 * Validates if a service should be disabled based on oncePerPassengerPerFlight rule
 * If service has oncePerPassengerPerFlight=true and is already selected on SAME flight, disable it
 * Same passenger can select same service on DIFFERENT flights
 */
export const validateOncePerPassengerPerFlight = (
  serviceId: string,
  currentPassengerId: string,
  currentFlightId: string,
  currentUnitType: string
): { shouldDisable: boolean; reason?: string } => {
  console.log('========== oncePerpassenger ==========');
  console.log(`🔒 Validating oncePerPassengerPerFlight for service: ${serviceId}`);
  console.log(`👤 Current context: Passenger=${currentPassengerId}, Flight=${currentFlightId}, Tab=${currentUnitType}`);
  
  try {
    // Dynamic import to avoid circular dependencies
    const { useServicesStore } = require('../store/servicesStore');
    const { getExactServicesForCombination } = require('../store/servicesStore');
    
    const { selectedServices, boundLevelServices, flightLevelServices } = useServicesStore.getState();
    
    // Get service details to check oncePerPassengerPerFlight flag
    const serviceResult = getExactServicesForCombination(currentPassengerId, currentFlightId, currentUnitType);
    const targetService = serviceResult.services.find((s: any) => s.id === serviceId);
    
    if (!targetService?.oncePerPassengerPerFlight) {
      console.log(`✅ Service ${serviceId} does NOT have oncePerPassengerPerFlight restriction`);
      return { shouldDisable: false };
    }
    
    console.log(`🔍 Service ${serviceId} HAS oncePerPassengerPerFlight=true, checking for conflicts on SAME flight...`);
    
    // Check if service is already selected for SAME passenger on SAME flight
    const passengerFlights = selectedServices[currentPassengerId];
    if (passengerFlights && passengerFlights[currentFlightId]) {
      const flightServices = passengerFlights[currentFlightId];
      if (Array.isArray(flightServices)) {
        const existingService = flightServices.find((service: any) => 
          service.serviceId === serviceId && service.quantity > 0 && service.status !== 'delete'
        );
        
        // Also check if there's a service marked for deletion (to log this)
        const deletedService = flightServices.find((service: any) => 
          service.serviceId === serviceId && service.status === 'delete'
        );
        
        if (deletedService) {
          console.log(`  📝 Note: Service ${serviceId} found with delete status (qty: ${deletedService.quantity}) - NOT blocking re-selection`);
        }
        
        if (existingService) {
          const reason = `Service already selected for passenger ${currentPassengerId} on flight ${currentFlightId}`;
          console.log(`🚫 CONFLICT: ${reason}`);
          return { shouldDisable: true, reason };
        }
      }
    }
    
    console.log(`✅ Service ${serviceId} is AVAILABLE - not yet selected on this flight`);
    console.log(`ℹ️  Note: Same service can be selected on different flights for same passenger`);
    return { shouldDisable: false };
    
  } catch (error) {
    console.error('❌ Error in validateOncePerPassengerPerFlight:', error);
    return { shouldDisable: false };
  }
};

/**
 * Validates if services should be disabled based on serviceCapping limits per serviceCategory
 * Checks serviceRanking and serviceCapping to determine if limit is reached for the category
 */
export const validateServiceCapping = (
  serviceId: string,
  currentPassengerId: string,
  currentFlightId: string,
  currentUnitType: string
): { shouldDisable: boolean; reason?: string } => {
  console.log('========== Service Capping Limit ==========');
  console.log(`📊 Validating serviceCapping for service: ${serviceId}`);
  console.log(`👤 Current context: Passenger=${currentPassengerId}, Flight=${currentFlightId}, Tab=${currentUnitType}`);
  
  try {
    // Dynamic import to avoid circular dependencies
    const { useServicesStore } = require('../store/servicesStore');
    const { getExactServicesForCombination } = require('../store/servicesStore');
    
    const { selectedServices } = useServicesStore.getState();
    
    // Get all services for this combination to check categories and limits
    const serviceResult = getExactServicesForCombination(currentPassengerId, currentFlightId, currentUnitType);
    const allServices = serviceResult.services;
    const targetService = allServices.find((s: any) => s.id === serviceId);
    
    if (!targetService) {
      console.log(`❌ Service ${serviceId} not found`);
      return { shouldDisable: false };
    }
    
    const serviceCategory = targetService.serviceCategory;
    console.log(`🏷️ Target service category: ${serviceCategory}`);
    
    // Get all services in the same category for this context
    const categoryServices = allServices.filter((s: any) => s.serviceCategory === serviceCategory);
    const serviceCappingLimit = categoryServices[0]?.serviceCapping || 0;
    
    console.log(`📊 Category "${serviceCategory}" has ${categoryServices.length} services, capping limit: ${serviceCappingLimit}`);
    
    if (serviceCappingLimit === 0) {
      console.log(`✅ No serviceCapping limit for category: ${serviceCategory}`);
      return { shouldDisable: false };
    }
    
    // Count currently selected services in this category for SAME passenger on SAME flight
    let selectedInCategory = 0;
    let excludedFromCount = 0; // Track services excluded due to delete status
    
    const passengerFlights = selectedServices[currentPassengerId];
    if (passengerFlights?.[currentFlightId]) {
      const flightServices = passengerFlights[currentFlightId];
      if (Array.isArray(flightServices)) {
        flightServices.forEach((selectedService: any) => {
          // ✅ CRITICAL FIX: Exclude services marked for deletion from count
          if (selectedService.quantity > 0) {
            const selectedServiceDetails = allServices.find((s: any) => s.id === selectedService.serviceId);
            if (selectedServiceDetails?.serviceCategory === serviceCategory) {
              if (selectedService.status === 'delete') {
                excludedFromCount += selectedService.quantity;
                console.log(`  ⏭️ EXCLUDING service ${selectedService.serviceId} from count (status: delete, qty: ${selectedService.quantity})`);
              } else {
                selectedInCategory += selectedService.quantity;
              }
            }
          }
        });
      }
    }
    
    console.log(`📊 Currently selected in category "${serviceCategory}": ${selectedInCategory}/${serviceCappingLimit}`);
    if (excludedFromCount > 0) {
      console.log(`  📝 Note: ${excludedFromCount} services excluded from count (marked for deletion)`);
    }
    
    if (selectedInCategory >= serviceCappingLimit) {
      const reason = `Category "${serviceCategory}" limit reached (${selectedInCategory}/${serviceCappingLimit})`;
      console.log(`❌ Service ${serviceId} should be DISABLED: ${reason}`);
      return { shouldDisable: true, reason };
    } else {
      console.log(`✅ Service ${serviceId} is AVAILABLE - within category limit`);
      return { shouldDisable: false };
    }
    
  } catch (error) {
    console.error('❌ Error in validateServiceCapping:', error);
    return { shouldDisable: false };
  }
};

/**
 * Validates if services should be disabled based on unitCapping limits per unitType
 * Checks unitRanking and unitCapping to determine if limit is reached for the unit type
 */
export const validateUnitCapping = (
  serviceId: string,
  currentPassengerId: string,
  currentFlightId: string,
  currentUnitType: string
): { shouldDisable: boolean; reason?: string } => {
  console.log('========== Unit Capping Limit ==========');
  console.log(`📦 Validating unitCapping for service: ${serviceId}`);
  console.log(`👤 Current context: Passenger=${currentPassengerId}, Flight=${currentFlightId}, Tab=${currentUnitType}`);
  
  try {
    // Dynamic import to avoid circular dependencies
    const { useServicesStore } = require('../store/servicesStore');
    const { getExactServicesForCombination } = require('../store/servicesStore');
    
    const { selectedServices } = useServicesStore.getState();
    
    // Get all services for this combination to check unit types and limits
    const serviceResult = getExactServicesForCombination(currentPassengerId, currentFlightId, currentUnitType);
    const allServices = serviceResult.services;
    const targetService = allServices.find((s: any) => s.id === serviceId);
    
    if (!targetService) {
      console.log(`❌ Service ${serviceId} not found`);
      return { shouldDisable: false };
    }
    
    console.log(`🏷️ Target unitType: ${currentUnitType}`);
    
    // Get all services in the same unitType for this context
    const unitServices = allServices.filter((s: any) => s.unitType === currentUnitType);
    const unitCappingLimit = unitServices[0]?.unitCapping || 0;
    
    console.log(`📦 UnitType "${currentUnitType}" has ${unitServices.length} services, capping limit: ${unitCappingLimit}`);
    
    if (unitCappingLimit === 0) {
      console.log(`✅ No unitCapping limit for unitType: ${currentUnitType}`);
      return { shouldDisable: false };
    }
    
    // Count currently selected services in this unitType for SAME passenger on SAME flight
    let selectedInUnit = 0;
    let excludedFromUnitCount = 0; // Track services excluded due to delete status
    
    const passengerFlights = selectedServices[currentPassengerId];
    if (passengerFlights?.[currentFlightId]) {
      const flightServices = passengerFlights[currentFlightId];
      if (Array.isArray(flightServices)) {
        flightServices.forEach((selectedService: any) => {
          // ✅ CRITICAL FIX: Exclude services marked for deletion from count
          if (selectedService.quantity > 0) {
            const selectedServiceDetails = allServices.find((s: any) => s.id === selectedService.serviceId);
            if (selectedServiceDetails?.unitType === currentUnitType) {
              if (selectedService.status === 'delete') {
                excludedFromUnitCount += selectedService.quantity;
                console.log(`  ⏭️ EXCLUDING service ${selectedService.serviceId} from unit count (status: delete, qty: ${selectedService.quantity})`);
              } else {
                selectedInUnit += selectedService.quantity;
              }
            }
          }
        });
      }
    }
    
    console.log(`📦 Currently selected in unitType "${currentUnitType}": ${selectedInUnit}/${unitCappingLimit}`);
    if (excludedFromUnitCount > 0) {
      console.log(`  📝 Note: ${excludedFromUnitCount} services excluded from unit count (marked for deletion)`);
    }
    
    if (selectedInUnit >= unitCappingLimit) {
      const reason = `UnitType "${currentUnitType}" limit reached (${selectedInUnit}/${unitCappingLimit})`;
      console.log(`❌ Service ${serviceId} should be DISABLED: ${reason}`);
      return { shouldDisable: true, reason };
    } else {
      console.log(`✅ Service ${serviceId} is AVAILABLE - within unit limit`);
      return { shouldDisable: false };
    }
    
  } catch (error) {
    console.error('❌ Error in validateUnitCapping:', error);
    return { shouldDisable: false };
  }
};

/**
 * Combined validation function that checks all service limitations
 * Returns overall validation result with individual check results
 */
export const validateServiceSelection = (
  serviceId: string,
  currentPassengerId: string,
  currentFlightId: string,
  currentUnitType: string
): { 
  shouldDisable: boolean; 
  oncePerPassenger: any; 
  serviceCapping: any; 
  unitCapping: any; 
} => {
  console.log(`🔍 === COMPREHENSIVE SERVICE VALIDATION ===`);
  console.log(`Service: ${serviceId}, Passenger: ${currentPassengerId}, Flight: ${currentFlightId}, UnitType: ${currentUnitType}`);
  
  const oncePerPassenger = validateOncePerPassengerPerFlight(serviceId, currentPassengerId, currentFlightId, currentUnitType);
  const serviceCapping = validateServiceCapping(serviceId, currentPassengerId, currentFlightId, currentUnitType);
  const unitCapping = validateUnitCapping(serviceId, currentPassengerId, currentFlightId, currentUnitType);
  
  const shouldDisable = oncePerPassenger.shouldDisable || serviceCapping.shouldDisable || unitCapping.shouldDisable;
  
  console.log(`🎯 Final validation result: ${shouldDisable ? 'DISABLED' : 'AVAILABLE'}`);
  
  return {
    shouldDisable,
    oncePerPassenger,
    serviceCapping,
    unitCapping
  };
};