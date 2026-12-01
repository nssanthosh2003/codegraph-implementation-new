import { PassengerServiceSelection, ServiceSelectionItem } from '../lib/types';
import { ServiceItem } from '../store/subModels/servicesModels';

/**
 * Service Selection Validation Utilities
 * Handles validation logic for service selections based on business rules
 */

/**
 * Validates and handles oncePerPassengerPerFlight service selection logic
 * If a service has oncePerPassengerPerFlight=true, only one service with that name
 * can be selected per passenger per flight leg
 * 
 * @param passengerSelections - Current passenger service selections
 * @param serviceType - Type of service ('meals' | 'wifi' | 'others' | 'bundles')
 * @param newService - The new service being selected
 * @param legIndex - Flight leg index
 * @param availableServices - All available services for this selection to check oncePerPassengerPerFlight
 * @returns Updated passenger selections with proper oncePerPassengerPerFlight logic applied
 */
export function validateAndApplyOncePerPassengerPerFlight(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  newService: { id: string; name: string; price: number; unitType?: string },
  legIndex: number,
  availableServices: ServiceItem[]
): PassengerServiceSelection {
  
  // Find the service details from available services to check oncePerPassengerPerFlight
  const serviceDetails = availableServices.find(s => s.id === newService.id);
  
  if (!serviceDetails || !serviceDetails.oncePerPassengerPerFlight) {
    // If service not found or oncePerPassengerPerFlight is false, no special validation needed
    console.log(`✅ Service "${newService.name}" can be selected multiple times per flight`);
    return passengerSelections;
  }

  console.log(`🔒 Service "${newService.name}" has oncePerPassengerPerFlight=true - validating selection`);

  const updatedSelections = { ...passengerSelections };
  
  // Ensure arrays exist
  if (!updatedSelections[serviceType]) {
    updatedSelections[serviceType] = [];
  }

  // Find any existing service with the same name on the same flight leg
  const existingServiceIndex = updatedSelections[serviceType].findIndex(
    (item: ServiceSelectionItem) => 
      item.name === newService.name && item.legIndex === legIndex
  );

  if (existingServiceIndex !== -1) {
    // Remove the existing service with the same name on this flight leg
    const removedService = updatedSelections[serviceType][existingServiceIndex];
    updatedSelections[serviceType].splice(existingServiceIndex, 1);
    
    console.log(`🔄 Removed existing service "${removedService.name}" (ID: ${removedService.id}) from leg ${legIndex} due to oncePerPassengerPerFlight rule`);
  }

  // Add the new service
  const newSelection: ServiceSelectionItem = {
    id: newService.id,
    name: newService.name,
    price: newService.price,
    legIndex: legIndex,
    unitType: newService.unitType
  };

  updatedSelections[serviceType].push(newSelection);
  
  console.log(`✅ Added new service "${newService.name}" (ID: ${newService.id}) to leg ${legIndex}`);
  console.log(`📊 Current ${serviceType} selections for leg ${legIndex}:`, 
    updatedSelections[serviceType]
      .filter((item: ServiceSelectionItem) => item.legIndex === legIndex)
      .map((item: ServiceSelectionItem) => `${item.name} (${item.id})`)
  );

  return updatedSelections;
}

/**
 * Validates unitCapping constraint - limits selections per unitType per level (Flight or Bound)
 * 
 * @param passengerSelections - Current passenger service selections
 * @param serviceType - Type of service ('meals' | 'wifi' | 'others' | 'bundles')
 * @param newService - The new service being selected
 * @param legIndex - Flight leg index
 * @param boundIndex - Bound index (for bound-level services)
 * @param flightLegs - All flight legs to determine bound scope
 * @param availableServices - All available services for validation
 * @returns true if service can be selected without violating unitCapping, false otherwise
 */
export function validateUnitCapping(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  newService: { id: string; name: string; price: number; unitType?: string },
  legIndex: number,
  boundIndex: number,
  flightLegs: any[],
  availableServices: ServiceItem[]
): { canSelect: boolean; reason?: string; currentCount: number; maxAllowed: number } {
  
  const serviceDetails = availableServices.find(s => s.id === newService.id);
  
  if (!serviceDetails || !serviceDetails.unitType) {
    return { canSelect: true, currentCount: 0, maxAllowed: 0 };
  }

  const { unitType, unitCapping, level } = serviceDetails;
  
  console.log(`🔢 Validating unitCapping for:`, {
    unitType,
    unitCapping,
    level,
    legIndex,
    boundIndex
  });

  if (!passengerSelections[serviceType]) {
    return { canSelect: true, currentCount: 0, maxAllowed: unitCapping };
  }


  let currentSelections: ServiceSelectionItem[] = [];
  if (level === 'Bound') {
    // Count selections for this unitType across all legs in the bound
    // Assume flightLegs is an array of all legs, and boundIndex is the current bound
    // For each leg, determine if it belongs to the current bound
    const legsInBound: number[] = [];
    const legsPerBound = Math.max(1, Math.floor(flightLegs.length / 2));
    for (let i = 0; i < flightLegs.length; i++) {
      const legBoundIdx = Math.floor(i / legsPerBound);
      if (legBoundIdx === boundIndex) legsInBound.push(i);
    }
    currentSelections = passengerSelections[serviceType].filter(
      (item: ServiceSelectionItem) => legsInBound.includes(item.legIndex) && item.unitType === unitType
    );
  } else {
    // Flight level: only count for this leg
    currentSelections = passengerSelections[serviceType].filter(
      (item: ServiceSelectionItem) => item.legIndex === legIndex && item.unitType === unitType
    );
  }

  const currentCount = currentSelections.length;
  const canSelect = currentCount < unitCapping;

  console.log(`📊 UnitCapping validation result:`, {
    unitType,
    level,
    currentCount,
    unitCapping,
    canSelect,
    currentSelections: currentSelections.map(s => s.name)
  });

  return {
    canSelect,
    reason: canSelect ? undefined : `Maximum ${unitCapping} ${unitType} services allowed per ${level.toLowerCase()}`,
    currentCount,
    maxAllowed: unitCapping
  };
}

/**
 * Validates serviceCapping constraint - limits selections per serviceCategory per level (Flight or Bound)
 * 
 * @param passengerSelections - Current passenger service selections
 * @param serviceType - Type of service ('meals' | 'wifi' | 'others' | 'bundles')
 * @param newService - The new service being selected
 * @param legIndex - Flight leg index
 * @param boundIndex - Bound index (for bound-level services)
 * @param flightLegs - All flight legs to determine bound scope
 * @param availableServices - All available services for validation
 * @returns true if service can be selected without violating serviceCapping, false otherwise
 */
export function validateServiceCapping(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  newService: { id: string; name: string; price: number; unitType?: string },
  legIndex: number,
  boundIndex: number,
  flightLegs: any[],
  availableServices: ServiceItem[]
): { canSelect: boolean; reason?: string; currentCount: number; maxAllowed: number } {
  
  const serviceDetails = availableServices.find(s => s.id === newService.id);
  
  if (!serviceDetails || !serviceDetails.serviceCategory) {
    return { canSelect: true, currentCount: 0, maxAllowed: 0 };
  }

  const { serviceCategory, serviceCapping, level } = serviceDetails;
  
  console.log(`🏷️ Validating serviceCapping for:`, {
    serviceCategory,
    serviceCapping,
    level,
    legIndex,
    boundIndex
  });

  if (!passengerSelections[serviceType]) {
    return { canSelect: true, currentCount: 0, maxAllowed: serviceCapping };
  }

  // Find all services with the same serviceCategory to count against the cap
  const servicesInCategory = availableServices.filter(s => s.serviceCategory === serviceCategory);
  const categoryServiceIds = servicesInCategory.map(s => s.id);

  let currentSelections: ServiceSelectionItem[] = [];
  if (level === 'Bound') {
    // Count selections for this serviceCategory across all legs in the bound
    const legsInBound: number[] = [];
    const legsPerBound = Math.max(1, Math.floor(flightLegs.length / 2));
    for (let i = 0; i < flightLegs.length; i++) {
      const legBoundIdx = Math.floor(i / legsPerBound);
      if (legBoundIdx === boundIndex) legsInBound.push(i);
    }
    currentSelections = passengerSelections[serviceType].filter(
      (item: ServiceSelectionItem) => legsInBound.includes(item.legIndex) && categoryServiceIds.includes(item.id)
    );
  } else {
    // Flight level: only count for this leg
    currentSelections = passengerSelections[serviceType].filter(
      (item: ServiceSelectionItem) => item.legIndex === legIndex && categoryServiceIds.includes(item.id)
    );
  }

  const currentCount = currentSelections.length;
  const canSelect = currentCount < serviceCapping;

  console.log(`🏷️ ServiceCapping validation result:`, {
    serviceCategory,
    level,
    currentCount,
    serviceCapping,
    canSelect,
    servicesInCategory: servicesInCategory.map(s => s.name),
    currentSelections: currentSelections.map(s => s.name)
  });

  return {
    canSelect,
    reason: canSelect ? undefined : `Maximum ${serviceCapping} ${serviceCategory} services allowed per ${level.toLowerCase()}`,
    currentCount,
    maxAllowed: serviceCapping
  };
}

/**
 * Enhanced service selection function that includes all validation rules
 * This should be used instead of the basic addServiceSelection for proper validation
 * 
 * @param passengerSelections - Current passenger service selections
 * @param serviceType - Type of service ('meals' | 'wifi' | 'others' | 'bundles')
 * @param service - The service being selected
 * @param legIndex - Flight leg index
 * @param boundIndex - Bound index
 * @param flightLegs - All flight legs for bound calculations
 * @param availableServices - All available services for validation
 * @returns Updated passenger selections with validation applied or error information
 */
export function addValidatedServiceSelection(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  service: { id: string; name: string; price: number; unitType?: string },
  legIndex: number,
  boundIndex: number,
  flightLegs: any[],
  availableServices: ServiceItem[]
): { success: boolean; selections?: PassengerServiceSelection; error?: string } {
  
  console.log(`🎯 Adding validated service selection:`, {
    passenger: passengerSelections.passengerId,
    serviceType,
    serviceName: service.name,
    serviceId: service.id,
    legIndex,
    boundIndex,
    availableServicesCount: availableServices.length
  });


  // 1. Validate serviceCapping
  const serviceCappingResult = validateServiceCapping(
    passengerSelections, serviceType, service, legIndex, boundIndex, flightLegs, availableServices
  );

  if (!serviceCappingResult.canSelect) {
    return { 
      success: false, 
      error: serviceCappingResult.reason || 'Service capping limit exceeded' 
    };
  }

  // 2. Validate unitCapping
  const unitCappingResult = validateUnitCapping(
    passengerSelections, serviceType, service, legIndex, boundIndex, flightLegs, availableServices
  );

  if (!unitCappingResult.canSelect) {
    return { 
      success: false, 
      error: unitCappingResult.reason || 'Unit capping limit exceeded' 
    };
  }

  // 3. Apply oncePerPassengerPerFlight validation
  const validatedSelections = validateAndApplyOncePerPassengerPerFlight(
    passengerSelections,
    serviceType,
    service,
    legIndex,
    availableServices
  );

  return { success: true, selections: validatedSelections };
}

/**
 * Check if a service can be selected based on all validation rules
 * This is useful for UI state management (enabling/disabling options)
 * 
 * @param passengerSelections - Current passenger service selections
 * @param serviceType - Type of service ('meals' | 'wifi' | 'others' | 'bundles')
 * @param serviceName - Name of the service to check
 * @param serviceId - ID of the service to check
 * @param legIndex - Flight leg index
 * @param boundIndex - Bound index
 * @param flightLegs - All flight legs for bound calculations
 * @param availableServices - All available services for validation
 * @returns validation result with details
 */
export function canSelectService(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  serviceName: string,
  serviceId: string,
  legIndex: number,
  boundIndex: number,
  flightLegs: any[],
  availableServices: ServiceItem[]
): { canSelect: boolean; reasons: string[] } {
  
  const reasons: string[] = [];

  // Check oncePerPassengerPerFlight
  const serviceDetails = availableServices.find(s => s.id === serviceId);
  
  if (serviceDetails?.oncePerPassengerPerFlight && passengerSelections[serviceType]) {
    const existingServiceWithSameName = passengerSelections[serviceType].find(
      (item: ServiceSelectionItem) => 
        item.name === serviceName && 
        item.legIndex === legIndex &&
        item.id !== serviceId
    );

    if (existingServiceWithSameName) {
      reasons.push(`Only one "${serviceName}" service allowed per flight (oncePerPassengerPerFlight)`);
    }
  }

  // Check unitCapping
  const unitCappingResult = validateUnitCapping(
    passengerSelections, serviceType, { id: serviceId, name: serviceName, price: 0 }, 
    legIndex, boundIndex, flightLegs, availableServices
  );

  if (!unitCappingResult.canSelect) {
    reasons.push(unitCappingResult.reason || 'Unit capping limit exceeded');
  }

  // Check serviceCapping
  const serviceCappingResult = validateServiceCapping(
    passengerSelections, serviceType, { id: serviceId, name: serviceName, price: 0 }, 
    legIndex, boundIndex, flightLegs, availableServices
  );

  if (!serviceCappingResult.canSelect) {
    reasons.push(serviceCappingResult.reason || 'Service capping limit exceeded');
  }

  return {
    canSelect: reasons.length === 0,
    reasons
  };
}

/**
 * Get current selection counts for UI display
 * Shows how many services are selected vs. maximum allowed
 * 
 * Example usage for Wifi tab:
 * - unitType: "Wifi", unitCapping: 2, level: "Flight" 
 * - Result: "1/2 Wifi services selected for this flight"
 * 
 * Example usage for Baggage tab:
 * - unitType: "Baggage", unitCapping: 8, level: "Bound"
 * - serviceCategory: "Sports Equipment", serviceCapping: 6, level: "Bound"
 * - Results: "3/8 Baggage services selected for this bound", "1/6 Sports Equipment services selected for this bound"
 */
export function getSelectionCounts(
  passengerSelections: PassengerServiceSelection,
  serviceType: 'meals' | 'wifi' | 'others' | 'bundles',
  unitType: string,
  serviceCategory: string,
  legIndex: number,
  boundIndex: number,
  flightLegs: any[],
  availableServices: ServiceItem[]
): {
  unitCappingInfo: { current: number; max: number; level: string } | null;
  serviceCappingInfo: { current: number; max: number; level: string } | null;
} {
  
  const serviceDetails = availableServices.find(s => s.unitType === unitType && s.serviceCategory === serviceCategory);
  
  if (!serviceDetails) {
    return { unitCappingInfo: null, serviceCappingInfo: null };
  }

  const unitCappingResult = validateUnitCapping(
    passengerSelections, serviceType, { id: '', name: '', price: 0, unitType }, 
    legIndex, boundIndex, flightLegs, availableServices
  );

  const serviceCappingResult = validateServiceCapping(
    passengerSelections, serviceType, { id: '', name: '', price: 0 }, 
    legIndex, boundIndex, flightLegs, availableServices
  );

  return {
    unitCappingInfo: {
      current: unitCappingResult.currentCount,
      max: unitCappingResult.maxAllowed,
      level: serviceDetails.level
    },
    serviceCappingInfo: {
      current: serviceCappingResult.currentCount,
      max: serviceCappingResult.maxAllowed,
      level: serviceDetails.level
    }
  };
}