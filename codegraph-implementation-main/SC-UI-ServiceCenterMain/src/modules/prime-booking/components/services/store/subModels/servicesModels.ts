// Core service item interface - Complete API response values
export interface ServiceItem {
  // Core service identification from API
  id: string; // Service ID from API (e.g., "98", "29")
  name: string; // Service name from API
  serviceCategory: string; // API serviceCategory value
  unitType: string; // API unitType value
  level: string; // API level value ("Bound" or "Flight")
  
  // Service configuration from API
  oncePerPassengerPerFlight: boolean; // API value
  unitRanking: number; // API unitRanking value
  unitCapping: number; // API unitCapping value
  serviceRanking: number; // API serviceRanking value
  serviceCapping: number; // API serviceCapping value
  
  // Quota and availability from API
  quotaStatus: string | null; // API quotaStatus ("guaranteed", "pending", null)
  quota: number | null; // API quota value or null
  
  // Complete price structure from API (extracted from unitPrices[0].prices[0])
  price: {
    totalAmount: number;
    currencyCode: string | null;
    baseAmount: number;
    totalTaxes: number;
    totalFees: number | null;
    totalSurcharges: number | null;
    baseAmountDetails: any | null;
    fees: any | null;
    surcharges: any | null;
    taxes: any | null;
  } | null; // Can be null for free services
  
  // API metadata
  __typename: string; // Always "SKU" from API
}

// Services at bound level (level: "Bound") - Complete API response structure
export interface BoundLevelServices {
  [passengerId: string]: {
    // Passenger information from API
    passengerId: string; // API passenger.id
    firstName: string; // API passenger.firstName  
    lastName: string; // API passenger.lastName
    passengerType: string; // API passenger.type
    
    // Multiple connections support
    connections: {
      connectionInfo: {
        origin: string; // API connection.origin
        destination: string; // API connection.destination
      };
      
      // Bound level services from API (level: "Bound")
      services: {
        [unitType: string]: { // API sku.unitType
          [serviceCategory: string]: ServiceItem[]; // API sku.serviceCategory -> ServiceItem array
        };
      };
    }[];
  };
}

// Services at flight level (level: "Flight") - Complete API response structure
export interface FlightLevelServices {
  [passengerId: string]: {
    // Passenger information from API
    passengerId: string; // API passenger.id
    firstName: string; // API passenger.firstName
    lastName: string; // API passenger.lastName
    passengerType: string; // API passenger.type
    
    // Multiple connections support
    connections: {
      connectionInfo: {
        origin: string; // API connection.origin
        destination: string; // API connection.destination
      };
      
      // Flight level services organized by segments from API
      flightSegments: {
        [flightId: string]: { // API segment.flightId
          flightId: string; // API segment.flightId
          services: {
            [unitType: string]: { // API sku.unitType
              [serviceCategory: string]: ServiceItem[]; // API sku.serviceCategory -> ServiceItem array
            };
          };
        };
      };
    }[];
  };
}

// Legacy Models - Keeping for backward compatibility
export interface MealsServiceItem {
	serviceId?: string; // Service ID from API (e.g., "63", "17")
	name: string;
	price: number;
	quantity: number;
	applyAll: boolean;
}

export interface MealsFlightSegmentsServices {
	[passengerId: string]: {
		[flightId: string]: {
			[unitType: string]: {
				[serviceCategory: string]: MealsServiceItem[];
			};
		};
	};
}

export interface MealsCommonServices {
	[passengerId: string]: {
		[unitType: string]: {
			[serviceCategory: string]: MealsServiceItem[];
		};
	};
}

// Baggage Services Models
export interface BaggageServiceItem {
	serviceId?: string; // Service ID from API (e.g., "63", "17")
	name: string;
	price: number;
	quantity: number;
	applyAll: boolean;
}

export interface BaggageFlightSegmentsServices {
	[passengerId: string]: {
		[flightId: string]: {
			[unitType: string]: {
				[serviceCategory: string]: BaggageServiceItem[];
			};
		};
	};
}

export interface BaggageCommonServices {
	[passengerId: string]: {
		[unitType: string]: {
			[serviceCategory: string]: BaggageServiceItem[];
		};
	};
}

// Wifi Services Models
export interface WifiServiceItem {
	serviceId?: string; // Service ID from API (e.g., "17", "18")
	name: string;
	price: number;
	quantity: number;
	applyAll: boolean;
}

export interface WifiFlightSegmentsServices {
	[passengerId: string]: {
		[flightId: string]: {
			[unitType: string]: {
				[serviceCategory: string]: WifiServiceItem[];
			};
		};
	};
}

export interface WifiCommonServices {
	[passengerId: string]: {
		[unitType: string]: {
			[serviceCategory: string]: WifiServiceItem[];
		};
	};
}

// Others Services Models
export interface OthersServiceItem {
	serviceId?: string; // Service ID from API (e.g., "49", "50")
	name: string;
	price: number;
	quantity: number;
	applyAll: boolean;
}

export interface OthersFlightSegmentsServices {
	[passengerId: string]: {
		[flightId: string]: {
			[unitType: string]: {
				[serviceCategory: string]: OthersServiceItem[];
			};
		};
	};
}

export interface OthersCommonServices {
	[passengerId: string]: {
		[unitType: string]: {
			[serviceCategory: string]: OthersServiceItem[];
		};
	};
}

// BoundServices Models for Cart Integration
// Individual service item for cart
export interface CartServiceItem {
	serviceId?: string; // Service ID from API for tracking and cart operations
	name: string;
	price: number;
	currencyCode: string;
	passengerId: string;
	flightLegIndex: number;
}

// Service category grouping for cart (e.g., "7, Meals, 330")
export interface CartServiceCategory {
	category: string; // unitType name ("Meals", "Wifi", "Others", "Bundles")
	count: number; // Number of services selected (e.g., 7)
	totalPrice: number; // Total price for category (e.g., 330)
	services: CartServiceItem[]; // Individual selected services
}

// Services for a specific bound
export interface CartBoundService {
	boundIndex?: number; // 0 for bound 1, 1 for bound 2, etc.
	services: CartServiceCategory[];
}

// Complete bound services array
export type CartBoundServices = CartBoundService[];

// SelectedBounds Models for Homepage Display
export interface SelectedBoundPassenger {
	id: string;
	firstName: string;
	lastName: string;
	type: 'adult' | 'child' | 'infant';
	baggage: {
		allowance: string; // e.g., "1 x 8 kg"
		dimensions?: string; // e.g., "(40x30x15 cm)"
	};
}

export interface SelectedBoundService {
	serviceId?: string; // Service ID from API response (e.g., "63", "17")
	serviceType: 'baggage' | 'meal' | 'wifi' | 'seat' | 'other' | 'addon';
	serviceName: string;
	description: string;
	icon: string; // emoji or icon identifier
	details: string; // e.g., "3 x 8 kg x 24 kg (40x30x15 cm)"
	passengers?: SelectedBoundPassenger[]; // passengers this service applies to
}

export interface SelectedBound {
	boundIndex: number;
	boundNumber: string; // e.g., "Bound 1", "Bound 2"
	cabinClass: string; // e.g., "Economy", "Business"
	fareFamilyName: string; // e.g., "Super Light", "Flex"
	route: {
		origin: string;
		destination: string;
		departureDate?: string;
	};
	services: SelectedBoundService[];
	passengers: SelectedBoundPassenger[];
	totalPassengers: number;
}

export interface SelectedBounds {
	bounds: SelectedBound[];
	totalBounds: number;
	bookingReference?: string;
	lastUpdated: string; // ISO date string
}

// Passenger-specific service selections for cart processing
export interface PassengerCartServices {
	passengerId: string;
	mealServices: CartServiceItem[];
	wifiServices: CartServiceItem[];
	othersServices: CartServiceItem[];
	bundleServices: CartServiceItem[];
	totalServicePrice: number;
}

// Bound-specific passenger services for cart
export interface BoundPassengerServices {
	boundIndex: number;
	passengers: PassengerCartServices[];
	boundTotalPrice: number;
}

// ===== NEW MODELS FOR SELECTED SERVICES STORAGE =====

// Individual selected service item for API requests
// Service status for tracking confirmed vs pending services
export type ServiceStatus = 'confirmed' | 'delete' | 'edit';

export interface SelectedServiceItem {
	serviceId: string;
	quantity: number;
	inputs?: ServiceInput[]; // Optional service inputs
	status?: ServiceStatus; // Track service state for API calls
}

// Service input for API requests
export interface ServiceInput {
	code: string;
	value: any;
}

// Service for traveller in API request
export interface TravellerServiceInput {
	id: string;
	quantity: number;
	inputs?: ServiceInput[] | null;
}

// Seat for traveller in API request
export interface TravellerSeatInput {
	flightId: string;
	seat: string;
}

// Traveller in API request
export interface TravellerInput {
	id: string;
	services?: TravellerServiceInput[];
	seat?: TravellerSeatInput[];
}

// Complete API request structure
export interface CompleteAPIRequest {
	checkoutId: string;
	traveller: TravellerInput[];
}

// ===== SERVICE TYPE UTILITY FUNCTIONS =====

// Check if a service is a WiFi service
export const isWifiService = (serviceCategory: string): boolean => {
	return serviceCategory === 'Wifi';
};

// Check if a service is a Meal service  
export const isMealService = (serviceCategory: string): boolean => {
	return serviceCategory === 'Meal';
};

// Check if a service is an Other service
export const isOtherService = (serviceCategory: string): boolean => {
	return serviceCategory === 'Others';
};

// Selected services structure: passengerId -> flightId -> services[]
export interface SelectedServices {
	[passengerId: string]: {
		[flightId: string]: SelectedServiceItem[];
	};
}

// ===== ENHANCED EDIT MODE TRACKING MODELS =====

// Edit mode session data for tracking changes
export interface EditModeSession {
	[passengerId: string]: {
		[flightId: string]: {
			// Original selections when edit mode started (baseline)
			baselineSelections: SelectedServiceItem[];
			// Services that were in baseline but now unselected (to DELETE)
			unselectedValues: SelectedServiceItem[];
			// Services that are newly selected (not in baseline) (to ADD)
			newSelectedValues: SelectedServiceItem[];
			// Flag to indicate if in edit mode
			inEditMode: boolean;
			// Track which tab the changes came from
			sourceTab?: string;
			// Flag to indicate if changes exist
			hasChanges: boolean;
		};
	};
}

// Enhanced selected services with edit mode tracking
export interface EnhancedSelectedServices extends SelectedServices {
	// Keep existing structure intact for backward compatibility
}

// Changes summary for continue button processing
export interface ChangesSummary {
	hasChanges: boolean;
	toDelete: SelectedServiceItem[];
	toAdd: SelectedServiceItem[];
	sourceTab?: string;
}

// API response storage structure: unitTypeName -> response
export interface ServicesResponse {
	[unitTypeName: string]: any; // Store the full API response for each unit type
}

// Helper types for API requests (legacy - keeping for compatibility)
export interface ServiceAPIRequest {
	passengerId: string;
	flightId: string;
	services: SelectedServiceItem[];
}

// ===== ACTIVE TAB FILTERING FUNCTION =====

// Filter services by active tab - maps activeTab to service categories
export function filterServicesByActiveTab(
	selectedServices: SelectedServices,
	activeTab: string,
	boundLevelServices: any,
	flightLevelServices: any
): SelectedServices {
	console.log('🎯 === ACTIVE TAB FILTERING FUNCTION ===');
	console.log('📋 Input activeTab:', activeTab);
	console.log('📊 Original selected services:', JSON.stringify(selectedServices, null, 2));
	console.log('🔍 Function called for tab:', activeTab);
	// console.log('🎯 ACTIVE_TAB_FILTER: Filtering function called for tab:', activeTab);
	
	// Return all services if no activeTab specified
	if (!activeTab) {
		console.log('⚠️ No activeTab specified - returning all services');
		// window.alert('filterfunction added check console to see filtered values - NO TAB');
		return selectedServices;
	}
	
	// Map activeTab to service categories/unitTypes - using tab name directly for easier matching
	// Includes multiple variations and case-insensitive matching for better compatibility
	// NOTE: Baggage tabs use UNITTYPE matching, all other tabs use SERVICECATEGORY matching
	const tabToCategoryMap: { [key: string]: string[] } = {
		'wifi': ['Wifi', 'wifi'],                            // Uses serviceCategory matching
		'meal': ['Meal', 'meals', 'Meals'],                  // Uses serviceCategory matching
		'meals': ['Meal', 'meals', 'Meals'],                 // Uses serviceCategory matching
		'extras': ['Others', 'others', 'extras', 'Extras'], // Uses serviceCategory matching
		'baggage': ['Baggage', 'baggage', 'Bags', 'bags'],  // ✅ Uses unitType matching
		'bag': ['Baggage', 'baggage', 'Bags', 'bags'],      // ✅ Uses unitType matching
		'others': ['Others', 'others', 'extras', 'Extras']  // Uses serviceCategory matching
	};
	
	const allowedCategories = tabToCategoryMap[activeTab.toLowerCase()] || [];
	console.log('🔍 Allowed categories for tab "' + activeTab + '":', allowedCategories);
	console.log('🎯 Will match values (case insensitive) against:', allowedCategories);
	console.log('📋 Available tab mappings:', Object.keys(tabToCategoryMap));
	console.log('📋 MATCHING STRATEGY: ' + (activeTab === 'baggage' || activeTab === 'bag' ? '🎯 UNITTYPE-based filtering' : '🏷️ SERVICECATEGORY-based filtering'));
	
	if (allowedCategories.length === 0) {
		console.warn('⚠️ Unknown activeTab "' + activeTab + '" - returning all services');
		console.warn('🔍 Available tabs:', Object.keys(tabToCategoryMap));
		// window.alert('ERROR: Unknown activeTab "' + activeTab + '" - Available tabs: ' + Object.keys(tabToCategoryMap).join(', '));
		return selectedServices;
	}
	
	console.log('✅ Tab mapping found - proceeding with filtering');
	
	const filteredServices: SelectedServices = {};
	const allFoundCategories: string[] = []; // Track all categories found across all services
	
	console.log('🔍 Processing selectedServices - total passengers:', Object.keys(selectedServices).length);
	
	if (Object.keys(selectedServices).length === 0) {
		console.warn('⚠️ No selected services to filter - returning empty object');
		// window.alert('WARNING: No selected services found for filtering - tab: ' + activeTab);
		return selectedServices;
	}
	
	// Filter each passenger's services
	Object.keys(selectedServices).forEach(passengerId => {
		console.log('👤 Processing passenger:', passengerId);
		console.log('🔍 Passenger flights available:', Object.keys(selectedServices[passengerId]).length);
		
		if (Object.keys(selectedServices[passengerId]).length === 0) {
			console.warn('⚠️ No flights found for passenger:', passengerId);
			return; // Skip this passenger
		}
		
		Object.keys(selectedServices[passengerId]).forEach(flightId => {
			console.log('✈️ Processing flight:', flightId);
			
			const flightServices = selectedServices[passengerId][flightId];
			console.log('📦 Flight services count:', flightServices.length);
			
			if (flightServices.length === 0) {
				console.warn('⚠️ No services found for flight:', flightId);
				return; // Skip this flight
			}
			
			const filteredFlightServices: SelectedServiceItem[] = [];
			
			console.log('🔄 Starting service filtering loop for', flightServices.length, 'services');
			
			// Track all service categories found for debugging
			const foundCategories: string[] = [];
			
			flightServices.forEach(selectedService => {
				console.log('🔍 Checking service ID:', selectedService.serviceId);
				
				// Find service category AND unitType from API data
				let serviceCategory: string | null = null;
				let serviceUnitType: string | null = null;
				
				console.log('🔍 Searching for service category and unitType in API data for service:', selectedService.serviceId);
				
				// Search in bound level services
				if (boundLevelServices && boundLevelServices[passengerId]?.connections) {
					for (const connection of boundLevelServices[passengerId].connections) {
						for (const unitType in connection.services) {
							for (const category in connection.services[unitType]) {
								const serviceItem = connection.services[unitType][category].find(
									(s: ServiceItem) => s.id === selectedService.serviceId
								);
								if (serviceItem) {
									serviceCategory = serviceItem.serviceCategory;
									serviceUnitType = serviceItem.unitType; // ✅ Also get unitType
									break;
								}
							}
							if (serviceCategory) break;
						}
						if (serviceCategory) break;
					}
				}
				
				// Search in flight level services if not found
				if (!serviceCategory && flightLevelServices && flightLevelServices[passengerId]?.connections) {
					for (const connection of flightLevelServices[passengerId].connections) {
						if (connection.flightSegments[flightId]) {
							const flightServiceData = connection.flightSegments[flightId].services;
							for (const unitType in flightServiceData) {
								for (const category in flightServiceData[unitType]) {
									const serviceItem = flightServiceData[unitType][category].find(
										(s: ServiceItem) => s.id === selectedService.serviceId
									);
									if (serviceItem) {
										serviceCategory = serviceItem.serviceCategory;
										serviceUnitType = serviceItem.unitType; // ✅ Also get unitType
										break;
									}
								}
								if (serviceCategory) break;
							}
						}
						if (serviceCategory) break;
					}
				}
				
				console.log('📝 Service ID ' + selectedService.serviceId + ' -> Category: ' + (serviceCategory || 'NOT_FOUND') + ', UnitType: ' + (serviceUnitType || 'NOT_FOUND'));
				console.log('🔍 DEBUG: Available service data - serviceCategory: "' + (serviceCategory || 'NULL') + '", unitType: "' + (serviceUnitType || 'NULL') + '"');
				
				// Track found categories for debugging
				if (serviceCategory) {
					foundCategories.push(serviceCategory);
					allFoundCategories.push(serviceCategory); // Global tracking
				}
				if (serviceUnitType) {
					foundCategories.push('UnitType:' + serviceUnitType);
					allFoundCategories.push('UnitType:' + serviceUnitType);
				}
				
				// Determine which field to use for matching based on activeTab
				let matchingValue: string | null = null;
				let matchingField: string = '';
				
				if (activeTab === 'baggage' || activeTab === 'bag') {
					// ✅ For baggage tabs, use unitType for matching
					matchingValue = serviceUnitType;
					matchingField = 'unitType';
					console.log('🎯 Using UNITTYPE for baggage matching: "' + (matchingValue || 'NULL') + '"');
				} else {
					// ✅ For other tabs, use serviceCategory for matching
					matchingValue = serviceCategory;
					matchingField = 'serviceCategory';
					console.log('🎯 Using SERVICECATEGORY for non-baggage matching: "' + (matchingValue || 'NULL') + '"');
				}
				
				// If no matching value found from API data, try fallback
				if (!matchingValue) {
					console.log('⚠️ No ' + matchingField + ' found in API data for service ' + selectedService.serviceId);
					console.log('🔧 FALLBACK: Including service for debugging - activeTab: ' + activeTab);
					filteredFlightServices.push(selectedService);
					console.log('✅ INCLUDED (FALLBACK): Service ' + selectedService.serviceId + ' - no ' + matchingField + ' data available');
				} else {
					// Check if matching value matches activeTab (case insensitive)
					if (matchingValue && allowedCategories.some(cat => cat.toLowerCase() === matchingValue.toLowerCase())) {
						console.log('✅ INCLUDE: Service ' + selectedService.serviceId + ' (' + matchingField + ': ' + matchingValue + ') matches activeTab "' + activeTab + '"');
						filteredFlightServices.push(selectedService);
					} else {
						console.log('❌ EXCLUDE: Service ' + selectedService.serviceId + ' (' + matchingField + ': ' + (matchingValue || 'UNKNOWN') + ') does NOT match activeTab "' + activeTab + '"');
						console.log('🎯 Expected values for "' + activeTab + '":', allowedCategories);
						console.log('🔍 Actual ' + matchingField + ' found:', matchingValue);
					}
				}
			});
			
			console.log('🔄 Service filtering loop completed');
			console.log('📊 Filtered flight services result:', filteredFlightServices.length, 'services passed filter');
			console.log('🏷️ Categories/UnitTypes found in this flight:', [...new Set(foundCategories)]);
			
			if (filteredFlightServices.length > 0) {
				if (!filteredServices[passengerId]) {
					filteredServices[passengerId] = {};
				}
				filteredServices[passengerId][flightId] = filteredFlightServices;
				console.log('📈 Flight ' + flightId + ': ' + filteredFlightServices.length + ' services pass filter');
			} else {
				console.log('📉 Flight ' + flightId + ': No services pass filter');
			}
		});
		
		console.log('👤 Passenger ' + passengerId + ' processing complete');
		const passengerFilteredFlights = Object.keys(filteredServices[passengerId] || {}).length;
		console.log('📊 Passenger ' + passengerId + ' final result:', passengerFilteredFlights, 'flights with filtered services');
	});
	
	console.log('🎯 === FILTERING COMPLETE ===');
	console.log('📊 All passengers processed');
	console.log('📈 Final results summary:');
	console.log('   - Original passengers:', Object.keys(selectedServices).length);
	console.log('   - Filtered passengers:', Object.keys(filteredServices).length);
	console.log('📊 Filtered services result:', JSON.stringify(filteredServices, null, 2));
	console.log('📈 Original services count:', Object.keys(selectedServices).reduce((sum, p) => sum + Object.keys(selectedServices[p]).reduce((flightSum, f) => flightSum + selectedServices[p][f].length, 0), 0));
	console.log('📈 Filtered services count:', Object.keys(filteredServices).reduce((sum, p) => sum + Object.keys(filteredServices[p] || {}).reduce((flightSum, f) => flightSum + (filteredServices[p][f] || []).length, 0), 0));
	
	const originalCount = Object.keys(selectedServices).reduce((sum, p) => sum + Object.keys(selectedServices[p]).reduce((flightSum, f) => flightSum + selectedServices[p][f].length, 0), 0);
	const filteredCount = Object.keys(filteredServices).reduce((sum, p) => sum + Object.keys(filteredServices[p] || {}).reduce((flightSum, f) => flightSum + (filteredServices[p][f] || []).length, 0), 0);
	
	console.log('🎉 === FILTERING FUNCTION COMPLETED FOR TAB: ' + activeTab + ' ===');
	console.log('📊 SUMMARY: ' + originalCount + ' → ' + filteredCount + ' services after filtering');
	console.log('🏷️ ALL VALUES FOUND IN API DATA:', [...new Set(allFoundCategories)]);
	console.log('🎯 EXPECTED VALUES FOR TAB "' + activeTab + '":', allowedCategories);
	console.log('📋 MATCHING STRATEGY: ' + (activeTab === 'baggage' || activeTab === 'bag' ? 'Using UNITTYPE' : 'Using SERVICECATEGORY'));
	console.log('🔍 VALUE MATCH ANALYSIS:');
	const uniqueFound = [...new Set(allFoundCategories)];
	uniqueFound.forEach(found => {
		const cleanFound = found.replace('UnitType:', '');
		const matches = allowedCategories.some(expected => expected.toLowerCase() === cleanFound.toLowerCase());
		console.log('   - "' + found + '" → ' + (matches ? '✅ MATCHES' : '❌ NO MATCH'));
	});
	
	if (filteredCount === 0) {
		const foundValuesList = [...new Set(allFoundCategories)].join(', ');
		const matchingType = (activeTab === 'baggage' || activeTab === 'bag') ? 'unitTypes' : 'categories';
		// window.alert('WARNING: NO services passed filter for tab: ' + activeTab + '\\nFound ' + matchingType + ': [' + foundValuesList + ']\\nExpected: [' + allowedCategories.join(', ') + ']\\nUsing: ' + matchingType.toUpperCase() + ' matching');
	} else {
		// window.alert('filterfunction added check console to see filtered values - TAB: ' + activeTab + ' (' + filteredCount + ' services)');
	}
	
	return filteredServices;
}

// ===== HELPER FUNCTIONS FOR SELECTED SERVICES =====

// Store selected service for a passenger and flight
// Now supports service status tracking for confirmed/edit/delete states
export function storeSelectedService(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string,
	serviceId: string,
	quantity: number,
	inputs?: ServiceInput[],
	status?: ServiceStatus
): SelectedServices {
	const updated = { ...selectedServices };
	
	if (!updated[passengerId]) {
		updated[passengerId] = {};
	}
	
	if (!updated[passengerId][flightId]) {
		updated[passengerId][flightId] = [];
	}
	
	// Check if service already exists to determine status
	const existingServiceIndex = updated[passengerId][flightId].findIndex(
		service => service.serviceId === serviceId
	);
	
	// Determine service status
	let serviceStatus: ServiceStatus = status || 'edit';
	if (!status) {
		// If service exists and was confirmed, this is an edit
		if (existingServiceIndex >= 0) {
			const existingService = updated[passengerId][flightId][existingServiceIndex];
			if (existingService.status === 'confirmed') {
				serviceStatus = 'edit';
			}
		}
	}
	
	// ✅ ENHANCED: Handle unselection with proper 'delete' status
	if (quantity === 0 && existingServiceIndex >= 0) {
		// Service being unselected - mark as 'delete' instead of removing
		const existingService = updated[passengerId][flightId][existingServiceIndex];
		
		// Only mark as 'delete' if it was previously confirmed or had quantity > 0
		if (existingService.status === 'confirmed' || existingService.quantity > 0) {
			console.log(`🗑️ UNSELECTION: Marking service ${serviceId} as 'delete' (was: ${existingService.status}, qty: ${existingService.quantity})`);
			
			// ✅ CRITICAL: Preserve original confirmed quantity, don't set to 0
			const originalQuantity = existingService.quantity; // Keep the original quantity
			
			console.log(`📋 PRESERVING ORIGINAL QUANTITY: ${originalQuantity} (not setting to 0)`);
			
			// Update existing service with 'delete' status but keep original quantity
			updated[passengerId][flightId][existingServiceIndex] = {
				...existingService,
				quantity: originalQuantity, // ✅ Keep original quantity, don't set to 0
				status: 'delete',
				inputs: inputs || existingService.inputs // Preserve or update inputs
			};
			
			console.log(`✅ Service ${serviceId} marked for deletion with original quantity ${originalQuantity}`);
			return updated;
		} else {
			// Service was never confirmed/selected - just remove it
			console.log(`⏭️ REMOVAL: Service ${serviceId} was never confirmed, removing entirely`);
			updated[passengerId][flightId] = updated[passengerId][flightId].filter(
				service => service.serviceId !== serviceId
			);
			return updated;
		}
	} else if (quantity === 0) {
		// No existing service and quantity is 0 - nothing to do
		console.log(`⏭️ SKIP: Service ${serviceId} not selected and quantity is 0`);
		return updated;
	}
	
	// Remove existing service if it exists (for quantity > 0 case)
	updated[passengerId][flightId] = updated[passengerId][flightId].filter(
		service => service.serviceId !== serviceId
	);
	
	// Add new service (quantity > 0)
	if (quantity > 0) {
		const serviceItem: SelectedServiceItem = { 
			serviceId, 
			quantity,
			status: serviceStatus 
		};
		if (inputs && inputs.length > 0) {
			serviceItem.inputs = inputs;
		}
		updated[passengerId][flightId].push(serviceItem);
		console.log(`✅ Service ${serviceId} stored with status '${serviceStatus}' and quantity ${quantity}`);
	}
	
	return updated;
}

// Get selected services for a passenger and flight
export function getSelectedServices(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string
): SelectedServiceItem[] {
	return selectedServices[passengerId]?.[flightId] || [];
}

// Clear all selected services for a passenger and flight
// Marks confirmed services as 'delete' instead of removing them immediately
export function clearSelectedServices(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string
): SelectedServices {
	const updated = { ...selectedServices };
	
	if (updated[passengerId]?.[flightId]) {
		// Mark confirmed services as 'delete' instead of removing them
		const servicesToDelete = updated[passengerId][flightId]
			.filter(service => service.status === 'confirmed')
			.map(service => ({ ...service, status: 'delete' as ServiceStatus }));
		
		// Replace with services marked for deletion
		updated[passengerId][flightId] = servicesToDelete;
		
		// If no services left to track, remove the flight
		if (updated[passengerId][flightId].length === 0) {
			delete updated[passengerId][flightId];
		}
		
		// If no flights left for this passenger, remove passenger
		if (Object.keys(updated[passengerId]).length === 0) {
			delete updated[passengerId];
		}
	}
	
	return updated;
}

// Build API request from selected services
export function buildServiceAPIRequest(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string
): ServiceAPIRequest | null {
	const services = getSelectedServices(selectedServices, passengerId, flightId);
	
	if (services.length === 0) {
		return null;
	}
	
	return {
		passengerId,
		flightId,
		services
	};
}

// Store API response by unit type name
export function storeServiceResponse(
	servicesResponse: ServicesResponse,
	unitTypeName: string,
	response: any
): ServicesResponse {
	return {
		...servicesResponse,
		[unitTypeName]: response
	};
}

// Get API response by unit type name
export function getServiceResponse(
	servicesResponse: ServicesResponse,
	unitTypeName: string
): any {
	return servicesResponse[unitTypeName] || null;
}

// Clear all service responses
export function clearServiceResponses(): ServicesResponse {
	return {};
}

// ===== SERVICE STATUS MANAGEMENT HELPER FUNCTIONS =====

// Mark services as confirmed after successful API call
export function markServicesAsConfirmed(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string,
	serviceIds?: string[] // If provided, only mark these specific services
): SelectedServices {
	const updated = { ...selectedServices };
	
	if (updated[passengerId]?.[flightId]) {
		updated[passengerId][flightId] = updated[passengerId][flightId].map(service => {
			// If serviceIds provided, only update those specific services
			if (serviceIds && !serviceIds.includes(service.serviceId)) {
				return service;
			}
			
			// Mark service as confirmed if it was in edit or delete state
			if (service.status === 'edit' || service.status === 'delete') {
				return { ...service, status: 'confirmed' as ServiceStatus };
			}
			
			return service;
		});
		
		// Remove services that were marked for deletion and are now confirmed
		updated[passengerId][flightId] = updated[passengerId][flightId]
			.filter(service => !(service.status === 'confirmed' && serviceIds?.includes(service.serviceId) && service.quantity === 0));
	}
	
	return updated;
}

// Remove a specific service (marks as delete if confirmed, removes if not confirmed)
export function removeSelectedService(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string,
	serviceId: string
): SelectedServices {
	const updated = { ...selectedServices };
	
	if (updated[passengerId]?.[flightId]) {
		const serviceIndex = updated[passengerId][flightId].findIndex(s => s.serviceId === serviceId);
		
		if (serviceIndex >= 0) {
			const service = updated[passengerId][flightId][serviceIndex];
			
			if (service.status === 'confirmed') {
				// Mark confirmed service for deletion
				updated[passengerId][flightId][serviceIndex] = {
					...service,
					status: 'delete' as ServiceStatus,
					quantity: 0
				};
			} else {
				// Remove non-confirmed service entirely
				updated[passengerId][flightId].splice(serviceIndex, 1);
			}
		}
	}
	
	return updated;
}

// Get services that need API calls (non-confirmed services)
export function getServicesForAPI(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string
): SelectedServiceItem[] {
	const services = getSelectedServices(selectedServices, passengerId, flightId);
	
	// ✅ CRITICAL FIX: Return services that need API calls - exclude both confirmed AND deleted services
	// Only include services that are new/edit status and have quantity > 0
	const apiServices = services.filter(service => 
		service.status !== 'confirmed' && 
		service.status !== 'delete' &&
		service.quantity > 0
	);
	
	console.log(`🔍 getServicesForAPI: Total services: ${services.length}, API services (excluding confirmed/deleted): ${apiServices.length}`);
	
	// Log excluded services for debugging
	const excludedServices = services.filter(service => 
		service.status === 'confirmed' || 
		service.status === 'delete' || 
		service.quantity <= 0
	);
	
	if (excludedServices.length > 0) {
		console.log(`⏭️ Excluded ${excludedServices.length} services from API call:`);
		excludedServices.forEach((service, index) => {
			console.log(`   ${index + 1}. Service ${service.serviceId} (status: ${service.status}, qty: ${service.quantity}) - ${service.status === 'confirmed' ? 'already confirmed' : service.status === 'delete' ? 'marked for deletion' : 'zero quantity'}`);
		});
	}
	
	return apiServices;
}

// Get all services by status
export function getServicesByStatus(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string,
	status: ServiceStatus
): SelectedServiceItem[] {
	const services = getSelectedServices(selectedServices, passengerId, flightId);
	
	return services.filter(service => service.status === status);
}

// Clean up services after successful API call (remove delete-marked services)
export function cleanupAfterAPISuccess(
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string
): SelectedServices {
	const updated = { ...selectedServices };
	
	console.log(`🧹 === CLEANUP: Removing deleted services from store ===`);
	console.log(`👤 Passenger: ${passengerId}, Flight: ${flightId}`);
	
	if (updated[passengerId]?.[flightId]) {
		const beforeCount = updated[passengerId][flightId].length;
		const servicesToRemove = updated[passengerId][flightId].filter(service => service.status === 'delete');
		
		console.log(`🔍 Services before cleanup: ${beforeCount}`);
		console.log(`🗑️ Services to remove (status='delete'): ${servicesToRemove.length}`);
		
		// Log each service being removed
		servicesToRemove.forEach((service, index) => {
			console.log(`   ${index + 1}. REMOVING: Service ID ${service.serviceId} (status: ${service.status}, qty: ${service.quantity})`);
		});
		
		// Remove services that were successfully deleted
		updated[passengerId][flightId] = updated[passengerId][flightId]
			.filter(service => !(service.status === 'delete'));
		
		const afterCount = updated[passengerId][flightId].length;
		console.log(`✅ Services after cleanup: ${afterCount}`);
		console.log(`📊 Removed ${beforeCount - afterCount} deleted services from store`);
		
		// Clean up empty structures
		if (updated[passengerId][flightId].length === 0) {
			console.log(`🧹 Removing empty flight structure for ${passengerId}/${flightId}`);
			delete updated[passengerId][flightId];
			
			if (Object.keys(updated[passengerId]).length === 0) {
				console.log(`🧹 Removing empty passenger structure for ${passengerId}`);
				delete updated[passengerId];
			}
		}
	} else {
		console.log(`⏭️ No services found for passenger ${passengerId}, flight ${flightId} - nothing to cleanup`);
	}
	
	return updated;
}

// Build complete API request from selected services (matching sample format)
// Only includes services that need API calls (status: 'delete' or 'edit', or no status)
export function buildCompleteAPIRequest(
	selectedServices: SelectedServices,
	checkoutId: string,
	passengerIds?: string[],
	activeTab?: string,
	boundLevelServices?: BoundLevelServices,
	flightLevelServices?: FlightLevelServices
): CompleteAPIRequest {
	// Get all passenger IDs if not specified
	const allPassengerIds = passengerIds || Object.keys(selectedServices);
	
	// Map tab to service category for filtering
	const getServiceCategoryForTab = (tab: string): string | null => {
		console.log(`🏷️ Mapping tab "${tab}" to service category`);
		switch (tab?.toLowerCase()) {
			case 'wifi':
			case 'wi-fi':
				console.log(`📶 Mapped "${tab}" -> "Wifi"`);
				return 'Wifi';
			case 'meals':
			case 'meal':
				console.log(`🍽️ Mapped "${tab}" -> "Meal"`);
				return 'Meal';
			case 'others':
			case 'other':
			case 'extras':
			case 'extra':
				console.log(`🎯 Mapped "${tab}" -> "Others"`);
				return 'Others';
			case 'baggage':
			case 'baggages':
			case 'bag':
			case 'bags':
			case 'luggage':
				console.log(`🧳 Mapped "${tab}" -> "BAGGAGE_CATEGORIES"`);
				return 'BAGGAGE_CATEGORIES'; // Special marker for multiple baggage categories
			case 'seats':
			case 'seat':
				console.log(`💺 Tab "${tab}" is seats - no service filtering needed`);
				return null; // Seats don't have service categories
			default:
				console.warn(`⚠️ Unknown tab "${tab}" - will not filter services`);
				return null; // No filter - send all services
		}
	};
	
	const targetServiceCategory = activeTab ? getServiceCategoryForTab(activeTab) : null;
	console.log(`🎯 === ACTIVE TAB FILTERING ===`);
	console.log(`📑 Input activeTab: "${activeTab}"`);
	console.log(`🏷️ Target serviceCategory: "${targetServiceCategory}"`);
	console.log(`🔍 Will filter services: ${targetServiceCategory ? 'YES' : 'NO'}`);
	
	// Helper function to check if a service ID matches the target category
	const serviceMatchesCategory = (serviceId: string): boolean => {
		if (!targetServiceCategory) {
			console.log(`✅ Service ${serviceId} - NO FILTER (allowing all services)`);
			return true; // No filter
		}
		
		// Special handling for baggage categories
		if (targetServiceCategory === 'BAGGAGE_CATEGORIES') {
			console.log(`🧳 Checking service ${serviceId} for BAGGAGE categories`);
			const baggageCategories = ['Extra Baggage', 'Heavy Baggage', 'Sports Equipment'];
			
			// Check in bound level services for baggage categories
			if (boundLevelServices) {
				for (const passengerData of Object.values(boundLevelServices)) {
					for (const connection of passengerData.connections) {
						for (const unitType of Object.values(connection.services)) {
							for (const [category, services] of Object.entries(unitType)) {
								if (baggageCategories.includes(category)) {
									const matchingService = services.find(s => s.id === serviceId);
									if (matchingService) {
										console.log(`✅ Service ${serviceId} matches baggage category ${category} (bound level)`);
										return true;
									}
								}
							}
						}
					}
				}
			}
			
			// Check in flight level services for baggage categories
			if (flightLevelServices) {
				for (const passengerData of Object.values(flightLevelServices)) {
					for (const connection of passengerData.connections) {
						for (const segment of Object.values(connection.flightSegments)) {
							for (const unitType of Object.values(segment.services)) {
								for (const [category, services] of Object.entries(unitType)) {
									if (baggageCategories.includes(category)) {
										const matchingService = services.find(s => s.id === serviceId);
										if (matchingService) {
											console.log(`✅ Service ${serviceId} matches baggage category ${category} (flight level)`);
											return true;
										}
									}
								}
							}
						}
					}
				}
			}
			
			console.log(`❌ Service ${serviceId} does NOT match any baggage categories - REJECTED`);
			return false;
		}
		
		// Original logic for non-baggage services
		// Check in bound level services
		if (boundLevelServices) {
			for (const passengerData of Object.values(boundLevelServices)) {
				for (const connection of passengerData.connections) {
					for (const unitType of Object.values(connection.services)) {
						for (const [category, services] of Object.entries(unitType)) {
							if (category === targetServiceCategory) {
								const matchingService = services.find(s => s.id === serviceId);
								if (matchingService) {
									console.log(`✅ Service ${serviceId} matches category ${targetServiceCategory} (bound level)`);
									return true;
								}
							}
						}
					}
				}
			}
		}
		
		// Check in flight level services
		if (flightLevelServices) {
			for (const passengerData of Object.values(flightLevelServices)) {
				for (const connection of passengerData.connections) {
					for (const segment of Object.values(connection.flightSegments)) {
						for (const unitType of Object.values(segment.services)) {
							for (const [category, services] of Object.entries(unitType)) {
								if (category === targetServiceCategory) {
									const matchingService = services.find(s => s.id === serviceId);
									if (matchingService) {
											console.log(`✅ Service ${serviceId} matches category ${targetServiceCategory} (bound level) - ALLOWED`);
										return true;
									}
								}
							}
						}
					}
				}
			}
		}
		
		console.log(`❌ Service ${serviceId} does NOT match category ${targetServiceCategory} - REJECTED`);
		console.log(`🚫 This service will be excluded from API request`);
		return false;
	};
	
	// Build traveller array
	const traveller: TravellerInput[] = [];
	
	allPassengerIds.forEach(passengerId => {
		const passengerServices = selectedServices[passengerId];
		
		if (passengerServices && Object.keys(passengerServices).length > 0) {
			// Collect services for this passenger, filtering by tab category
			const allServices: TravellerServiceInput[] = [];
			
			console.log(`🔍 Processing services for passenger ${passengerId}:`, Object.keys(passengerServices));
			
			Object.values(passengerServices).forEach(flightServices => {
				flightServices.forEach(service => {
					console.log(`🔎 Checking service ${service.serviceId} - Status: ${service.status || 'new'}`);
					
					// Skip confirmed services - they don't need API calls
					if (service.status === 'confirmed') {
						console.log(`✅ Service ${service.serviceId} is confirmed - skipping API call`);
						return;
					}
					
					// Filter services based on active tab
					if (serviceMatchesCategory(service.serviceId)) {
						allServices.push({
							id: service.serviceId,
							quantity: service.quantity,
							inputs: service.inputs || null
						});
						console.log(`➕ INCLUDED: Service ${service.serviceId} for passenger ${passengerId} (Status: ${service.status || 'new'}, Category: ${targetServiceCategory})`);
					} else {
						console.log(`➖ EXCLUDED: Service ${service.serviceId} for passenger ${passengerId} (doesn't match category: ${targetServiceCategory})`);
					}
				});
			});
			
			if (allServices.length > 0) {
				traveller.push({
					id: passengerId,
					services: allServices
				});
				console.log(`👤 Added passenger ${passengerId} with ${allServices.length} filtered services`);
			} else {
				console.log(`👤 Skipped passenger ${passengerId} - no services match filter`);
			}
		}
	});
	
	return {
		checkoutId,
		traveller
	};
}

// Build complete API request including seat data (for continue button integration)
export function buildCompleteAPIRequestWithSeats(
	selectedServices: SelectedServices,
	selectedSeats: any, // seat store data
	checkoutId: string,
	passengerIds?: string[],
	previousAPIResponse?: any, // ✅ Filter out existing services
	activeTab?: string, // ✅ NEW: Filter by active tab
	boundLevelServices?: any, // ✅ NEW: For tab filtering
	flightLevelServices?: any // ✅ NEW: For tab filtering
): CompleteAPIRequest {
	console.log('🚀 === buildCompleteAPIRequestWithSeats CALLED ===');
	console.log('📋 Parameters received:');
	console.log('   - activeTab:', activeTab || 'NOT_PROVIDED');
	console.log('   - passengerIds:', passengerIds || 'ALL_PASSENGERS');
	console.log('   - boundLevelServices provided:', !!boundLevelServices);
	console.log('   - flightLevelServices provided:', !!flightLevelServices);
	
	// ✅ APPLY ACTIVE TAB FILTERING FIRST
	let finalSelectedServices = selectedServices;
	if (activeTab) {
		console.log('🎯 === ATTEMPTING ACTIVE TAB FILTERING ===');
		console.log('📊 Checking filtering prerequisites:');
		console.log('   - activeTab provided:', !!activeTab, '("' + activeTab + '")');
		console.log('   - boundLevelServices provided:', !!boundLevelServices);
		console.log('   - flightLevelServices provided:', !!flightLevelServices);
		
		if (boundLevelServices && flightLevelServices) {
			console.log('✅ All data available - proceeding with filtering');
			finalSelectedServices = filterServicesByActiveTab(
				selectedServices,
				activeTab,
				boundLevelServices,
				flightLevelServices
			);
			console.log('✅ Active tab filtering applied successfully');
		} else {
			console.log('⚠️ Missing service data - FORCING filtering with available data');
			console.log('🔧 Attempting filtering with partial data...');
			finalSelectedServices = filterServicesByActiveTab(
				selectedServices,
				activeTab,
				boundLevelServices || {},
				flightLevelServices || {}
			);
			// window.alert('Forced filtering for tab: ' + activeTab + ' - check console');
		}
	} else {
		console.log('⚠️ Skipping active tab filtering - NO activeTab provided');
	}
	
	// Get all passenger IDs from both services and seats
	const allPassengerIds = new Set<string>();
	
	// Add from services (use filtered services)
	Object.keys(finalSelectedServices).forEach(id => allPassengerIds.add(id));
	
	// Add from seats if available
	if (selectedSeats) {
		Object.keys(selectedSeats).forEach(id => allPassengerIds.add(id));
	}
	
	// Filter by specified passenger IDs if provided
	const targetPassengerIds = passengerIds || Array.from(allPassengerIds);
	
	// Build traveller array
	const traveller: TravellerInput[] = [];
	
	targetPassengerIds.forEach(passengerId => {
		const travellerData: TravellerInput = { id: passengerId };
		let hasSomeData = false;
		
		// Add services for this passenger (use filtered services)
		const passengerServices = finalSelectedServices[passengerId];
		if (passengerServices && Object.keys(passengerServices).length > 0) {
			const allServices: TravellerServiceInput[] = [];
			
			// ✅ CRITICAL FIX: Get existing service IDs to filter out
			const existingServiceIds = new Set<string>();
			
			console.log(`🚨 === CRITICAL DEBUGGING FOR PASSENGER ${passengerId} ===`);
			console.log(`🔍 Previous API Response received:`, previousAPIResponse ? 'YES' : 'NO');
			console.log(`📊 Previous API Response type:`, typeof previousAPIResponse);
			console.log(`📋 Previous API Response structure:`, JSON.stringify(previousAPIResponse, null, 2));
			
			if (previousAPIResponse) {
				// Extract existing services from previous API response
				let previousServices: any[] = [];
				
				console.log(`🔄 Extracting existing services from previous response...`);
				
				// Handle different response structures
				if (previousAPIResponse.data?.data?.servicesByPassengerId) {
					console.log(`📡 Found GraphQL structure: data.data.servicesByPassengerId`);
					previousAPIResponse.data.data.servicesByPassengerId.forEach((passenger: any) => {
						console.log(`👤 Checking passenger in response: ${passenger?.id} vs target: ${passengerId}`);
						if (passenger?.id === passengerId && passenger?.services) {
							console.log(`✅ Found matching passenger with ${passenger.services.length} services`);
							previousServices = [...previousServices, ...passenger.services];
						}
					});
				} else if (Array.isArray(previousAPIResponse.services)) {
					console.log(`📡 Found direct services array structure`);
					previousServices = previousAPIResponse.services;
				} else if (Array.isArray(previousAPIResponse)) {
					console.log(`📡 Found direct array structure`);
					previousServices = previousAPIResponse;
				} else {
					console.log(`❌ Unknown response structure, checking all properties:`);
					Object.keys(previousAPIResponse).forEach(key => {
						console.log(`   - ${key}: ${typeof previousAPIResponse[key]}`);
					});
				}
				
				console.log(`📦 Extracted ${previousServices.length} previous services:`, previousServices);
				
				// Extract existing service IDs for this passenger
				previousServices.forEach(service => {
					const id = service?.serviceId || service?.id;
					console.log(`🔍 Service in previous response: serviceId=${service?.serviceId}, id=${service?.id}, final id=${id}`);
					if (id) {
						existingServiceIds.add(id);
						console.log(`➕ Added to existing IDs: ${id}`);
					}
				});
			} else {
				console.log(`❌ NO previous API response - all services will be considered new`);
			}
			
			console.log(`🎯 Final existing service IDs for filtering:`, Array.from(existingServiceIds));
			console.log(`📊 Total existing services to filter out: ${existingServiceIds.size}`);
			
			console.log(`🔍 FILTERING SERVICES for passenger ${passengerId}:`);
			console.log(`   - Existing service IDs:`, Array.from(existingServiceIds));
			
			let addedCount = 0;
			let skippedCount = 0;
			
			Object.values(passengerServices).forEach(flightServices => {
				flightServices.forEach(service => {
					console.log(`🔎 Checking service ${service.serviceId} - Status: ${service.status || 'new'}, In previous response: ${existingServiceIds.has(service.serviceId)}`);
					
					// ✅ Skip confirmed services - they don't need API calls
					if (service.status === 'confirmed') {
						console.log(`   ✅ SKIPPING confirmed service: ${service.serviceId}`);
						skippedCount++;
						return;
					}
					
					// ✅ ONLY ADD if service is NOT in previous response (newly selected)
					if (!existingServiceIds.has(service.serviceId)) {
						allServices.push({
							id: service.serviceId,
							quantity: service.quantity,
							inputs: service.inputs || null
						});
						addedCount++;
						console.log(`   ✅ ADDING new service: ${service.serviceId} (Status: ${service.status || 'new'})`);
					} else {
						skippedCount++;
						console.log(`   ⏭️ SKIPPING existing service: ${service.serviceId}`);
					}
				});
			});
			
			console.log(`📊 FILTERING SUMMARY for ${passengerId}: ${addedCount} new services, ${skippedCount} existing services skipped`);
			
			if (allServices.length > 0) {
				travellerData.services = allServices;
				hasSomeData = true;
			}
		}
		
		// Add seats for this passenger
		const passengerSeats = selectedSeats?.[passengerId];
		if (passengerSeats && Object.keys(passengerSeats).length > 0) {
			const seatArray: TravellerSeatInput[] = [];
			
			Object.entries(passengerSeats).forEach(([flightId, seatInfo]: [string, any]) => {
				if (seatInfo && seatInfo.seatNumber) {
					seatArray.push({
						flightId: seatInfo.flightId || flightId,
						seat: seatInfo.seatNumber
					});
				}
			});
			
			if (seatArray.length > 0) {
				travellerData.seat = seatArray;
				hasSomeData = true;
			}
		}
		
		// Only add traveller if they have some data
		if (hasSomeData) {
			traveller.push(travellerData);
		}
	});
	
	// Final summary log
	console.log(`🎯 === FINAL API REQUEST SUMMARY ===`);
	console.log(`   - Total travellers with new services: ${traveller.length}`);
	const totalNewServices = traveller.reduce((sum, t) => sum + (t.services?.length || 0), 0);
	console.log(`   - Total NEW services to add: ${totalNewServices}`);
	console.log(`   - Request will contain ONLY newly selected services, NOT all tab services`);
	if (totalNewServices === 0) {
		console.warn(`⚠️ NO NEW SERVICES TO ADD - All selected services already exist in previous API response`);
	}
	
	return {
		checkoutId,
		traveller
	};
}

// ===== EDIT MODE FUNCTIONS =====

// Initialize edit mode session - sets baseline and starts tracking
export function initializeEditMode(
	editSession: EditModeSession,
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string,
	sourceTab?: string,
	confirmedServices?: SelectedServiceItem[] // ✅ NEW: Use confirmed services as baseline
): EditModeSession {
	console.log(`🔧 EDIT_MODE::initializeEditMode - Starting edit session for passenger ${passengerId}, flight ${flightId}, tab ${sourceTab}`);
	
	const updated = { ...editSession };
	
	if (!updated[passengerId]) {
		updated[passengerId] = {};
	}
	
	// STRICT: Only use confirmedServices as baseline. If not provided, treat as empty (no baseline)
	let baselineSelections: SelectedServiceItem[] = [];
	if (confirmedServices && confirmedServices.length > 0) {
		baselineSelections = [...confirmedServices];
		console.log(`🎯 EDIT_MODE::initializeEditMode - Using PROVIDED confirmed services as baseline (${confirmedServices.length} services)`);
		console.log(`📋 Confirmed services baseline:`, confirmedServices);
	} else {
		console.warn(`⚠️ No confirmedServices provided to initializeEditMode. Baseline will be empty, all current selections will be treated as new.`);
	}

	updated[passengerId][flightId] = {
		baselineSelections: baselineSelections,
		unselectedValues: [],
		newSelectedValues: [],
		inEditMode: true,
		sourceTab: sourceTab,
		hasChanges: false
	};

	console.log(`✅ EDIT_MODE::initializeEditMode - Edit session initialized with ${baselineSelections.length} baseline services`);
	console.log(`🔍 Baseline details:`, baselineSelections);
	return updated;
}

// Calculate changes by comparing current selections with baseline
export function calculateEditModeChanges(
	editSession: EditModeSession,
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string
): EditModeSession {
	console.log(`📊 EDIT_MODE::calculateEditModeChanges - Calculating changes for passenger ${passengerId}, flight ${flightId}`);
	
	const updated = { ...editSession };
	
	if (!updated[passengerId]?.[flightId] || !updated[passengerId][flightId].inEditMode) {
		console.log(`⚠️ EDIT_MODE::calculateEditModeChanges - No edit session found or not in edit mode`);
		return updated;
	}
	
	const session = updated[passengerId][flightId];
	const rawCurrentSelections = getSelectedServices(selectedServices, passengerId, flightId);
	
	// ✅ CRITICAL SAFEGUARD: Filter out any services that still have status='delete'
	// These should have been removed by cleanup, but we filter as safety measure
	const currentSelections = rawCurrentSelections.filter(service => service.status !== 'delete');
	
	if (rawCurrentSelections.length !== currentSelections.length) {
		const filteredCount = rawCurrentSelections.length - currentSelections.length;
		console.warn(`⚠️ SAFETY FILTER: Removed ${filteredCount} services with status='delete' from current selections`);
		console.warn(`🔍 These services should have been cleaned up earlier - this is a safety measure`);
		
		const filteredServices = rawCurrentSelections.filter(service => service.status === 'delete');
		filteredServices.forEach((service, index) => {
			console.warn(`   ${index + 1}. FILTERED OUT: Service ${service.serviceId} (status: ${service.status}, qty: ${service.quantity})`);
		});
	}
	
	const baseline = session.baselineSelections;
	
	console.log(`🔍 === DETAILED CHANGE CALCULATION ANALYSIS ===`);
	console.log(`📋 BASELINE (what was confirmed/saved):`, baseline);
	console.log(`📋 CURRENT UI (what user has selected now - DELETE services filtered out):`, currentSelections);
	console.log(`📋 RAW CURRENT (before filtering):`, rawCurrentSelections);
	
	// 🔍 DEBUG: Check for services with 'delete' status in RAW current selections (should be none after DELETE-FIRST)
	console.log(`🔍 === DEBUG: SCANNING CURRENT SELECTIONS FOR DELETE STATUS ===`);
	const servicesWithDeleteStatus = rawCurrentSelections.filter(service => 
		service.status === 'delete' || service.quantity === 0
	);
	console.log(`🗑️ Found ${servicesWithDeleteStatus.length} services with delete status or quantity=0:`);
	servicesWithDeleteStatus.forEach((service, index) => {
		console.log(`   ${index + 1}. Service ID: ${service.serviceId}, Status: ${service.status}, Qty: ${service.quantity}`);
	});
	
	if (servicesWithDeleteStatus.length > 0) {
		console.error(`❌ ERROR: Found services marked for deletion during ADD phase - this should not happen after DELETE-FIRST workflow!`);
		console.error(`🔧 Services with delete status will be excluded from ADD operations as safety measure`);
	}
	
	// ✅ ENHANCED: Find services to DELETE (including those marked with 'delete' status)
	const unselectedValues: SelectedServiceItem[] = [];
	
	console.log(`🔍 === CHECKING BASELINE SERVICES FOR DELETION ===`);
	// Check baseline services that are now unselected or marked for deletion
	baseline.forEach((baselineService, index) => {
		console.log(`🔍 Baseline ${index + 1}: Service ${baselineService.serviceId} (status: ${baselineService.status}, qty: ${baselineService.quantity})`);
		const currentService = currentSelections.find(current => current.serviceId === baselineService.serviceId);
		
		if (!currentService) {
			// Service completely removed from current selections
			console.log(`🗑️ Service ${baselineService.serviceId}: REMOVED from current selections (will DELETE)`);
			unselectedValues.push(baselineService);
		} else if (currentService.status === 'delete' || currentService.quantity === 0) {
			// Service marked for deletion or quantity = 0
			console.log(`🗑️ Service ${baselineService.serviceId}: MARKED for deletion (status: ${currentService.status}, qty: ${currentService.quantity})`);
			unselectedValues.push(baselineService);
		} else {
			console.log(`✅ Service ${baselineService.serviceId}: Still selected (status: ${currentService.status}, qty: ${currentService.quantity})`);
		}
	});
	
	console.log(`🔍 === ADDITIONAL CHECK: SERVICES WITH DELETE STATUS NOT IN BASELINE ===`);
	// Also check for services in current that have delete status but weren't in baseline
	currentSelections.forEach((currentService, index) => {
		if (currentService.status === 'delete' || currentService.quantity === 0) {
			const wasInBaseline = baseline.some(b => b.serviceId === currentService.serviceId);
			if (!wasInBaseline) {
				console.log(`🗑️ Additional delete candidate: Service ${currentService.serviceId} (status: ${currentService.status}, qty: ${currentService.quantity}) - not in baseline but marked for deletion`);
				// Note: We might need to handle these differently since they weren't confirmed before
			} else {
				console.log(`🔍 Delete-marked service ${currentService.serviceId} already handled in baseline check`);
			}
		}
	});
	
	// ✅ ENHANCED: Find services to ADD (excluding those marked for deletion)
	console.log(`🔍 === CHECKING CURRENT SELECTIONS FOR NEW ADDITIONS ===`);
	const newSelectedValues = currentSelections.filter(currentService => {
		console.log(`🔍 Current service: ${currentService.serviceId} (status: ${currentService.status}, qty: ${currentService.quantity})`);
		
		// Skip services marked for deletion
		if (currentService.status === 'delete' || currentService.quantity === 0) {
			console.log(`⏭️ Service ${currentService.serviceId}: Skipping from ADD list (marked for deletion)`);
			return false;
		}
		
		const wasInBaseline = baseline.some(baseline => baseline.serviceId === currentService.serviceId);
		console.log(`🔍 Service ${currentService.serviceId}: Was in baseline? ${wasInBaseline}, so ${wasInBaseline ? 'NO CHANGE' : 'NEW ADDITION'}`);
		return !wasInBaseline;
	});
	
	console.log(`📊 === CHANGE ANALYSIS RESULTS ===`);
	console.log(`🗑️ TO DELETE (was confirmed, now unselected): ${unselectedValues.length} services`);
	unselectedValues.forEach(service => {
		console.log(`   ❌ DELETE: ${service.serviceId} (was confirmed but now unselected)`);
	});
	
	console.log(`✨ TO ADD (newly selected, wasn't confirmed): ${newSelectedValues.length} services`);
	newSelectedValues.forEach(service => {
		console.log(`   ➕ ADD: ${service.serviceId} (newly selected, wasn't in baseline)`);
	});
	
	const hasChanges = unselectedValues.length > 0 || newSelectedValues.length > 0;
	console.log(`📈 HAS CHANGES: ${hasChanges}`);
	console.log(`🎯 API CALLS NEEDED: ${unselectedValues.length > 0 ? 'DELETE API' : 'NO DELETE'} + ${newSelectedValues.length > 0 ? 'ADD API' : 'NO ADD'}`);
	
	// Update session
	updated[passengerId][flightId] = {
		...session,
		unselectedValues,
		newSelectedValues,
		hasChanges
	};
	
	console.log(`📋 EDIT_MODE::calculateEditModeChanges - Found ${unselectedValues.length} to delete, ${newSelectedValues.length} to add`);
	
	return updated;
}

// Get changes summary for continue button processing
export function getEditModeChanges(
	editSession: EditModeSession,
	passengerId: string,
	flightId: string
): ChangesSummary {
	console.log(`🔍 EDIT_MODE::getEditModeChanges - Getting changes for passenger ${passengerId}, flight ${flightId}`);
	
	if (!editSession[passengerId]?.[flightId]) {
		console.log(`❌ EDIT_MODE::getEditModeChanges - No edit session found`);
		return {
			hasChanges: false,
			toDelete: [],
			toAdd: [],
			sourceTab: undefined
		};
	}
	
	const session = editSession[passengerId][flightId];
	
	const result = {
		hasChanges: session.hasChanges,
		toDelete: session.unselectedValues,
		toAdd: session.newSelectedValues,
		sourceTab: session.sourceTab
	};
	
	console.log(`📄 EDIT_MODE::getEditModeChanges - Changes summary:`, result);
	return result;
}

// Check if currently in edit mode
export function isInEditMode(
	editSession: EditModeSession,
	passengerId: string,
	flightId: string
): boolean {
	console.log(`❓ EDIT_MODE::isInEditMode - Checking edit mode for passenger ${passengerId}, flight ${flightId}`);
	
	const inEdit = editSession[passengerId]?.[flightId]?.inEditMode || false;
	console.log(`${inEdit ? '✅' : '❌'} EDIT_MODE::isInEditMode - In edit mode: ${inEdit}`);
	
	return inEdit;
}

// Exit edit mode and clear tracking (after successful API calls)
export function exitEditMode(
	editSession: EditModeSession,
	passengerId: string,
	flightId: string
): EditModeSession {
	console.log(`🚪 EDIT_MODE::exitEditMode - Exiting edit mode for passenger ${passengerId}, flight ${flightId}`);
	
	const updated = { ...editSession };
	
	if (updated[passengerId]?.[flightId]) {
		delete updated[passengerId][flightId];
		
		// If no flights left for this passenger, remove passenger
		if (Object.keys(updated[passengerId]).length === 0) {
			delete updated[passengerId];
		}
	}
	
	console.log(`✅ EDIT_MODE::exitEditMode - Edit mode exited successfully`);
	return updated;
}

// Update edit mode session when user makes selection changes in UI
export function updateEditModeSelection(
	editSession: EditModeSession,
	selectedServices: SelectedServices,
	passengerId: string,
	flightId: string,
	serviceId: string,
	quantity: number,
	sourceTab?: string
): EditModeSession {
	console.log(`🔄 EDIT_MODE::updateEditModeSelection - Updating selection for service ${serviceId}, quantity ${quantity}, tab ${sourceTab}`);
	
	let updated = { ...editSession };
	
	// Ensure edit session exists
	if (!updated[passengerId]?.[flightId]?.inEditMode) {
		console.log(`⚠️ EDIT_MODE::updateEditModeSelection - Not in edit mode, initializing first`);
		updated = initializeEditMode(updated, selectedServices, passengerId, flightId, sourceTab);
	}
	
	// Update source tab if provided
	if (sourceTab && updated[passengerId]?.[flightId]) {
		updated[passengerId][flightId].sourceTab = sourceTab;
	}
	
	console.log(`🔄 === TRIGGERING CHANGE CALCULATION AFTER USER ACTION ===`);
	console.log(`   User action: Service ${serviceId} quantity ${quantity} in tab ${sourceTab}`);
	console.log(`   This should trigger comparison between baseline vs current UI state`);
	
	// Calculate changes after this selection update - this will compare current UI state vs baseline
	updated = calculateEditModeChanges(updated, selectedServices, passengerId, flightId);
	
	console.log(`✅ EDIT_MODE::updateEditModeSelection - Selection updated and changes calculated`);
	return updated;
}
