// Import SeatPrice model
import { SeatPrice, SeatPriceCollection, createSeatPrice, extractSeatPrice } from './subModels/seatModels';

// Import Services models
import {
	ServiceItem,
	BoundLevelServices,
	FlightLevelServices,
	SelectedBounds,
	SelectedBound,
	SelectedBoundService,
	SelectedBoundPassenger,
} from './subModels/servicesModels';

// Model for storing checkout initiate response data
export interface CheckoutInitiateData {
  cartId: string;
  checkoutId: string;
  passengers: Array<{
    passengerTypeCode: string;
    passengerId: string;
  }>;
}

// Model for storing individual flight details
export interface FlightDetail {
  flightId: string;
  departureCode: string;
  arrivalCode: string;
}

// Model for storing connection segment with flight IDs
export interface ConnectionSegment {
  originLocationCode: string;
  destinationLocationCode: string;
  flightIds: {
    [flightId: string]: FlightDetail;
  };
}

// Updated InitiateResIds model to store data by connection segments
export interface InitiateResIds {
  checkoutData: CheckoutInitiateData;
  connections: ConnectionSegment[];
}

// BoundServices Model for Cart Integration
export interface Service {
  name: string;
  price: number;
  currencyCode: string;
}

export interface ServiceCategory {
  category: string; // unitType name (e.g., "Meals", "Wifi", "Others")
  count: number; // Number of services selected in this category
  totalPrice: number; // Total price for all services in this category
  services: Service[]; // Individual services selected
}

export interface BoundService {
  boundIndex?: number; // 0 for bound 1, 1 for bound 2, etc.
  services: ServiceCategory[];
}

export type BoundServices = BoundService[];

// Service Models
export type UnitType = string[];

export interface FlightSegmentsServices {
  [passengerId: string]: {
    id: string;
    segments: {
      [flightId: string]: {
        flightId: string;
        unitTypes: {
          [unitType: string]: {
            [serviceCategory: string]: Array<{
              name: string;
              price: number;
              currencyCode: string;
            }>;
          };
        };
      };
    };
  };
}

export interface CommonServices {
  [passengerId: string]: {
    id: string;
    unitTypes: {
      [unitType: string]: {
        [serviceCategory: string]: Array<{
          name: string;
          price: number;
          currencyCode: string;
        }>;
      };
    };
  };
}

export interface UnitServiceCategory {
  flightSegmentsServices: FlightSegmentsServices;
  commonServices: CommonServices;
}

// Function to extract InitiateResIds from checkoutInitiate response stored in globalStore
export function extractInitiateResIds(storedCheckoutResponse: any): InitiateResIds {
  console.log('🔍 === EXTRACTING INITIATE RES IDS (NEW FORMAT) ===');
  console.log('📥 Input data:', storedCheckoutResponse);
  
  // Extract from the stored response structure
  let responseData, connections, flightsData, passengersData;
  
  // Check for the actual response structure we're receiving
  if (storedCheckoutResponse?.data?.InitateCheckout) {
    // This is the full API response structure
    responseData = storedCheckoutResponse.data.InitateCheckout.response;
    connections = responseData.air?.connections;
    flightsData = storedCheckoutResponse.data.InitateCheckout.dataList?.flights;
    passengersData = responseData.passengers;
    console.log('🎯 Found data.InitateCheckout structure');
  } else if (storedCheckoutResponse?.response?.air?.connections) {
    // This is the actual structure we're receiving: response.air.connections
    responseData = storedCheckoutResponse.response;
    connections = responseData.air.connections;
    flightsData = storedCheckoutResponse.dataList?.flights;
    passengersData = responseData.passengers;
    console.log('🎯 Found response.air.connections structure');
  } else if (storedCheckoutResponse?.air?.connections) {
    // This is the direct structure (already processed response)
    responseData = storedCheckoutResponse;
    connections = storedCheckoutResponse.air.connections;
    flightsData = storedCheckoutResponse.flights;
    passengersData = storedCheckoutResponse.passengers;
    console.log('🎯 Found direct air.connections structure');
  } else {
    console.warn('❌ Could not find expected data structure');
    console.log('🔍 Available top-level keys:', Object.keys(storedCheckoutResponse || {}));
    return {
      checkoutData: { cartId: '', checkoutId: '', passengers: [] },
      connections: []
    };
  }
  
  if (!connections || !responseData) {
    console.warn('❌ Missing required data in checkoutInitiate response');
    return {
      checkoutData: { cartId: '', checkoutId: '', passengers: [] },
      connections: []
    };
  }
  
  console.log('✅ Successfully extracted data:', {
    connectionsCount: connections.length,
    hasFlightsData: !!flightsData,
    hasPassengersData: !!passengersData,
    flightDataKeys: flightsData ? Object.keys(flightsData) : 'none'
  });

  // Extract checkout data (cartId, checkoutId, passengers)
  const checkoutData: CheckoutInitiateData = {
    cartId: responseData.cartId || '',
    checkoutId: responseData.checkoutId || '',
    passengers: (passengersData || []).map((passenger: any) => ({
      passengerTypeCode: passenger.passengerTypeCode || '',
      passengerId: passenger.passengerId || ''
    }))
  };

  // Process connections and their flights
  const processedConnections: ConnectionSegment[] = [];

  for (let connectionIndex = 0; connectionIndex < connections.length; connectionIndex++) {
    const connection = connections[connectionIndex];
    console.log(`📍 Processing connection ${connectionIndex}:`, connection.originLocationCode, '→', connection.destinationLocationCode);
    console.log('✈️ Flights in connection:', connection.flights?.length || 0);
    
    const flightIds: { [flightId: string]: FlightDetail } = {};
    
    for (const flight of connection.flights || []) {
      const flightId = flight.id;
      console.log('🆔 Processing flight ID:', flightId);
      
      let flightDetail: FlightDetail = {
        flightId: flightId,
        departureCode: '',
        arrivalCode: ''
      };
      
      if (flightsData && flightsData[flightId]) {
        // We have detailed flight data from dataList.flights
        const flightData = flightsData[flightId];
        flightDetail = {
          flightId: flightId,
          departureCode: flightData.departure?.locationCode || '',
          arrivalCode: flightData.arrival?.locationCode || ''
        };
        console.log('✅ Added flight with full details:', flightId);
      } else {
        console.log('⚠️ Added flight with ID only (no details available):', flightId);
      }
      
      flightIds[flightId] = flightDetail;
    }
    
    const connectionSegment: ConnectionSegment = {
      originLocationCode: connection.originLocationCode || '',
      destinationLocationCode: connection.destinationLocationCode || '',
      flightIds: flightIds
    };
    
    processedConnections.push(connectionSegment);
  }
  
  const result: InitiateResIds = {
    checkoutData: checkoutData,
    connections: processedConnections
  };
  
  // Print console output as requested
  console.log('==========InitiateResIds (NEW FORMAT)==========');
  console.log('checkoutData:');
  console.log('  cartId:', result.checkoutData.cartId);
  console.log('  checkoutId:', result.checkoutData.checkoutId);
  console.log('  passengers:', result.checkoutData.passengers);
  console.log('connections:');
  
  result.connections.forEach((connection, index) => {
    console.log(`  [${index}]:`);
    console.log(`    originLocationCode: ${connection.originLocationCode}`);
    console.log(`    destinationLocationCode: ${connection.destinationLocationCode}`);
    console.log('    flightIds:');
    
    Object.keys(connection.flightIds).forEach(flightId => {
      const flight = connection.flightIds[flightId];
      console.log(`      ${flightId}: {`);
      console.log(`        flightId: ${flight.flightId}`);
      console.log(`        departureCode: ${flight.departureCode}`);
      console.log(`        arrivalCode: ${flight.arrivalCode}`);
      console.log('      }');
    });
  });
  
  console.log('==========End InitiateResIds==========');
  
  return result;
}

// Interface for bounds display in UI
export interface BoundForUI {
  boundIndex: number;
  flights: Array<{
    flightId: string;
    displayText: string;
  }>;
}

// Helper function to sort flights by route progression
function sortFlightsByRoute(
  flights: Array<{
    flightId: string;
    displayText: string;
    departureCode: string;
    arrivalCode: string;
  }>,
  originCode: string,
  destinationCode: string
): Array<{
  flightId: string;
  displayText: string;
}> {
  if (flights.length <= 1) {
    return flights.map(f => ({
      flightId: f.flightId,
      displayText: f.displayText
    }));
  }

  const sortedFlights = [];
  let currentLocation = originCode;
  const remainingFlights = [...flights];

  // Build the chain by finding the next flight that departs from current location
  while (remainingFlights.length > 0) {
    const nextFlightIndex = remainingFlights.findIndex(flight => 
      flight.departureCode === currentLocation
    );
    
    if (nextFlightIndex !== -1) {
      const nextFlight = remainingFlights.splice(nextFlightIndex, 1)[0];
      sortedFlights.push({
        flightId: nextFlight.flightId,
        displayText: nextFlight.displayText
      });
      currentLocation = nextFlight.arrivalCode;
    } else {
      // If we can't find the next flight in sequence, add remaining flights as-is
      remainingFlights.forEach(flight => {
        sortedFlights.push({
          flightId: flight.flightId,
          displayText: flight.displayText
        });
      });
      break;
    }
  }

  return sortedFlights;
}

// Function to extract bounds from InitiateResIds for UI display
export function extractBoundsFromInitiateResIds(initiateResIds: InitiateResIds | null): BoundForUI[] {
  console.log('🔍 === EXTRACTING BOUNDS FOR UI ===');
  console.log('📥 InitiateResIds input:', initiateResIds);
  
  if (!initiateResIds || !initiateResIds.connections || initiateResIds.connections.length === 0) {
    console.warn('❌ No InitiateResIds data available');
    return [];
  }
  
  const bounds: BoundForUI[] = [];
  
  initiateResIds.connections.forEach((connection, boundIndex) => {
    console.log(`📍 Processing bound ${boundIndex}: ${connection.originLocationCode} → ${connection.destinationLocationCode}`);
    
    // Convert flights to array for sorting
    const flightArray = Object.values(connection.flightIds).map(flight => ({
      flightId: flight.flightId,
      displayText: `${flight.departureCode}-${flight.arrivalCode}`,
      departureCode: flight.departureCode,
      arrivalCode: flight.arrivalCode
    }));
    
    // Sort flights by route progression (departure -> arrival chain)
    const sortedFlights = sortFlightsByRoute(flightArray, connection.originLocationCode, connection.destinationLocationCode);
    
    console.log(`✈️ Original flights:`, flightArray.map(f => f.displayText));
    console.log(`✈️ Sorted flights in bound ${boundIndex}:`, sortedFlights.map(f => f.displayText));
    
    bounds.push({
      boundIndex: boundIndex,
      flights: sortedFlights
    });
  });
  
  console.log('✅ Extracted bounds for UI:', bounds);
  console.log('==========End Bounds Extraction==========');
  
  return bounds;
}

// Service transformation functions
export function extractPrice(priceObj: any): { amount: number | undefined; currencyCode: string | undefined } {
  // Only use values present in the API response, no fallback
  if (priceObj?.totalPrices && Array.isArray(priceObj.totalPrices) && priceObj.totalPrices.length > 0) {
    const totalPrice = priceObj.totalPrices[0];
    return {
      amount: totalPrice.totalAmount,
      currencyCode: totalPrice.currencyCode
    };
  }
  if (priceObj?.unitPrices && Array.isArray(priceObj.unitPrices) && priceObj.unitPrices.length > 0) {
    const unitPrice = priceObj.unitPrices[0];
    if (unitPrice.prices && Array.isArray(unitPrice.prices) && unitPrice.prices.length > 0) {
      const price = unitPrice.prices[0];
      return {
        amount: price.totalAmount,
        currencyCode: price.currencyCode
      };
    }
  }
  // If no price found, return undefined values
  return { amount: undefined, currencyCode: undefined };
}

// Extract complete price structure from API response
export function extractFullPrice(priceObj: any): ServiceItem['price'] {
  if (!priceObj) return null;
  
  // Check unitPrices first (preferred structure)
  if (priceObj?.unitPrices && Array.isArray(priceObj.unitPrices) && priceObj.unitPrices.length > 0) {
    const unitPrice = priceObj.unitPrices[0];
    if (unitPrice.prices && Array.isArray(unitPrice.prices) && unitPrice.prices.length > 0) {
      const price = unitPrice.prices[0];
      return {
        totalAmount: price.totalAmount ?? 0,
        currencyCode: price.currencyCode || null,
        baseAmount: price.baseAmount ?? 0,
        totalTaxes: price.totalTaxes ?? 0,
        totalFees: price.totalFees ?? null,
        totalSurcharges: price.totalSurcharges ?? null,
        baseAmountDetails: price.baseAmountDetails ?? null,
        fees: price.fees ?? null,
        surcharges: price.surcharges ?? null,
        taxes: price.taxes ?? null,
      };
    }
  }
  
  // Check totalPrices as fallback
  if (priceObj?.totalPrices && Array.isArray(priceObj.totalPrices) && priceObj.totalPrices.length > 0) {
    const totalPrice = priceObj.totalPrices[0];
    return {
      totalAmount: totalPrice.totalAmount ?? 0,
      currencyCode: totalPrice.currencyCode || null,
      baseAmount: totalPrice.baseAmount ?? 0,
      totalTaxes: totalPrice.totalTaxes ?? 0,
      totalFees: totalPrice.totalFees ?? null,
      totalSurcharges: totalPrice.totalSurcharges ?? null,
      baseAmountDetails: totalPrice.baseAmountDetails ?? null,
      fees: totalPrice.fees ?? null,
      surcharges: totalPrice.surcharges ?? null,
      taxes: totalPrice.taxes ?? null,
    };
  }
  
  return null;
}

// Transform Services API Response into BoundLevelServices and FlightLevelServices

export function transformToBoundAndFlightServices(apiResponse: any): {
  boundLevelServices: BoundLevelServices;
  flightLevelServices: FlightLevelServices;
} {
  console.log('🚀 === STARTING TRANSFORMATION TO BOUND AND FLIGHT SERVICES ===');
  console.log('📋 API Structure Analysis:');
  
  // Debug: Log the actual data being received
  console.log('🔍 === DEBUGGING API RESPONSE DATA ===');
  console.log('📊 API Response keys:', Object.keys(apiResponse || {}));
  if (apiResponse?.data) {
    console.log('📊 Data keys:', Object.keys(apiResponse.data || {}));
    if (apiResponse.data?.getServicesCatalogue) {
      console.log('📊 ServicesCatalogue keys:', Object.keys(apiResponse.data.getServicesCatalogue || {}));
      if (apiResponse.data.getServicesCatalogue?.connections) {
        console.log('📊 Connections count:', apiResponse.data.getServicesCatalogue.connections.length);
        apiResponse.data.getServicesCatalogue.connections.forEach((conn: any, index: number) => {
          console.log(`📊 Connection ${index + 1}: ${conn.origin} → ${conn.destination}`);
          if (conn.passengers && conn.passengers[0] && conn.passengers[0].segments) {
            console.log(`  👤 First passenger segments count: ${conn.passengers[0].segments.length}`);
            conn.passengers[0].segments.forEach((seg: any, segIndex: number) => {
              console.log(`    ✈️  Segment ${segIndex + 1}: Flight "${seg.flightId}" (SKUs: ${seg.SKUs ? seg.SKUs.length : 0})`);
            });
          }
        });
      }
    }
  }
  console.log('🔍 === END DEBUGGING ===\n');
  
  const boundLevelServices: BoundLevelServices = {};
  const flightLevelServices: FlightLevelServices = {};
  
  if (!apiResponse?.data?.getServicesCatalogue?.connections) {
    console.log('❌ No connections found in API response');
    return { boundLevelServices, flightLevelServices };
  }

  const connections = apiResponse.data.getServicesCatalogue.connections;
  console.log(`🔗 Found ${connections.length} connections to process`);
  
  // Process each connection independently
  connections.forEach((connection: any, connectionIndex: number) => {
    const origin = connection.origin;
    const destination = connection.destination;
    console.log(`\n📍 === PROCESSING CONNECTION ${connectionIndex + 1}: ${origin} → ${destination} ===`);
    
    // Debug: Log actual API data for this specific connection
    console.log('🔍 === RAW CONNECTION DATA FROM API ===');
    console.log(`📊 Connection ${connectionIndex + 1} passengers:`, connection.passengers?.length || 0);
    if (connection.passengers && connection.passengers[0]) {
      const passenger = connection.passengers[0];
      console.log(`👤 Passenger ID: ${passenger.id} (${passenger.firstName} ${passenger.lastName})`);
      console.log(`📦 Passenger SKUs count: ${passenger.SKUs?.length || 0}`);
      
      // 🚨 CRITICAL: Log flight IDs for this specific connection
      console.log(`🚨 === FLIGHT IDS FOR CONNECTION ${connectionIndex + 1} (${origin} → ${destination}) ===`);
      if (passenger.segments) {
        passenger.segments.forEach((segment: any, segIndex: number) => {
          console.log(`    ✈️  Segment ${segIndex + 1}: FlightID = "${segment.flightId}" | SKUs = ${segment.SKUs?.length || 0}`);
          // Log first few SKUs to verify data integrity
          if (segment.SKUs && segment.SKUs.length > 0) {
            console.log(`        🎫 First SKU: ID="${segment.SKUs[0].id}" Name="${segment.SKUs[0].name}"`);
          }
        });
      }
      console.log(`🚨 === END FLIGHT IDS FOR CONNECTION ${connectionIndex + 1} ===`);
      
      console.log(`✈️  Segments count: ${passenger.segments?.length || 0}`);
      
      if (passenger.segments && Array.isArray(passenger.segments)) {
        passenger.segments.forEach((segment: any, segIndex: number) => {
          console.log(`  🛩️  RAW Segment ${segIndex + 1} from API:`);
          console.log(`      ✈️  Flight ID: "${segment.flightId}"`);
          console.log(`      📦 SKUs count: ${segment.SKUs?.length || 0}`);
          
          // Log first few service names to verify data
          if (segment.SKUs && segment.SKUs.length > 0) {
            console.log(`      🏷️  First 3 services:`);
            segment.SKUs.slice(0, 3).forEach((sku: any, skuIndex: number) => {
              console.log(`        ${skuIndex + 1}. ID: ${sku.id}, Name: "${sku.name}", Category: ${sku.serviceCategory}`);
            });
          }
        });
      }
    }
    console.log('🔍 === END RAW CONNECTION DATA ===\n');
    
    // Process each passenger in THIS connection
    connection.passengers?.forEach((passenger: any, passengerIndex: number) => {
      const passengerId = passenger.id;
      const firstName = passenger.firstName;
      const lastName = passenger.lastName;
      const passengerType = passenger.type;
      
      console.log(`\n  👤 Processing passenger ${passengerIndex + 1}: ${passengerId} (${firstName} ${lastName}, ${passengerType})`);
      console.log(`     📦 Passenger SKUs: ${passenger.SKUs?.length || 0} (for BoundLevelServices)`);
      console.log(`     ✈️  Flight segments: ${passenger.segments?.length || 0} (for FlightLevelServices)`);
      
      // === PROCESS BOUND LEVEL SERVICES (passenger.SKUs) ===
      console.log(`\n    🔗 === BOUND LEVEL SERVICES PROCESSING ===`);
      
      // Initialize passenger in bound services if not exists
      if (!boundLevelServices[passengerId]) {
        console.log(`    📂 Creating new bound services entry for passenger ${passengerId}`);
        boundLevelServices[passengerId] = {
          passengerId,
          firstName,
          lastName,
          passengerType,
          connections: []
        };
      } else {
        console.log(`    📂 Using existing bound services entry for passenger ${passengerId}`);
      }
      
      // Create NEW connection for bound services - ALWAYS CREATE NEW!
      const boundConnection = {
        connectionInfo: { origin, destination },
        services: {} as { [unitType: string]: { [serviceCategory: string]: ServiceItem[] } }
      };
      boundLevelServices[passengerId].connections.push(boundConnection);
      console.log(`    ✅ Created new bound connection: ${origin} → ${destination}`);
      
      // Process passenger-level SKUs
      if (passenger.SKUs && Array.isArray(passenger.SKUs) && passenger.SKUs.length > 0) {
        console.log(`    📦 Processing ${passenger.SKUs.length} passenger-level SKUs for BoundLevelServices`);
        
        passenger.SKUs.forEach((sku: any, skuIndex: number) => {
          console.log(`      🏷️  SKU ${skuIndex + 1}: ${sku.name} (Level: ${sku.level})`);
          
          const unitType = sku.unitType || 'Unknown';
          const serviceCategory = sku.serviceCategory || 'Unknown';
          
          // Initialize service structure
          if (!boundConnection.services[unitType]) {
            boundConnection.services[unitType] = {};
          }
          if (!boundConnection.services[unitType][serviceCategory]) {
            boundConnection.services[unitType][serviceCategory] = [];
          }
          
          // Create ServiceItem with complete API data
          const serviceItem: ServiceItem = {
            id: sku.id,
            name: sku.name,
            serviceCategory: sku.serviceCategory,
            unitType: sku.unitType,
            level: sku.level,
            oncePerPassengerPerFlight: sku.oncePerPassengerPerFlight ?? false,
            unitRanking: sku.unitRanking ?? 0,
            unitCapping: sku.unitCapping ?? 0,
            serviceRanking: sku.serviceRanking ?? 0,
            serviceCapping: sku.serviceCapping ?? 0,
            quotaStatus: sku.quotaStatus ?? null,
            quota: sku.quota ?? null,
            price: extractFullPrice(sku.price),
            __typename: sku.__typename || 'SKU'
          };
          
          boundConnection.services[unitType][serviceCategory].push(serviceItem);
          console.log(`        ✅ Added bound service: ${sku.name} to ${origin} → ${destination}`);
        });
      } else {
        console.log(`    📦 No passenger-level SKUs found for connection ${origin} → ${destination}`);
      }
      
      // === PROCESS FLIGHT LEVEL SERVICES (passenger.segments[].SKUs) ===
      console.log(`\n    ✈️  === FLIGHT LEVEL SERVICES PROCESSING ===`);
      
      // Initialize passenger in flight services if not exists
      if (!flightLevelServices[passengerId]) {
        console.log(`    📂 Creating new flight services entry for passenger ${passengerId}`);
        flightLevelServices[passengerId] = {
          passengerId,
          firstName,
          lastName,
          passengerType,
          connections: []
        };
      } else {
        console.log(`    📂 Using existing flight services entry for passenger ${passengerId}`);
      }
      
      // Create NEW connection for flight services - ALWAYS CREATE NEW!
      const flightConnection = {
        connectionInfo: { origin, destination },
        flightSegments: {} as { [flightId: string]: { flightId: string; services: { [unitType: string]: { [serviceCategory: string]: ServiceItem[] } } } }
      };
      flightLevelServices[passengerId].connections.push(flightConnection);
      console.log(`    ✅ Created new flight connection: ${origin} → ${destination}`);
      
      // Process flight segments
      if (passenger.segments && Array.isArray(passenger.segments)) {
        console.log(`    🛫 Processing ${passenger.segments.length} flight segments for connection ${origin} → ${destination}`);
        
        passenger.segments.forEach((segment: any, segmentIndex: number) => {
          const flightId = segment.flightId;
          
          console.log(`\n      ✈️  Flight Segment ${segmentIndex + 1}: ${flightId}`);
          console.log(`           📦 Flight SKUs: ${segment.SKUs?.length || 0}`);
          
          // Initialize flight segment if not exists
          if (!flightConnection.flightSegments[flightId]) {
            flightConnection.flightSegments[flightId] = {
              flightId,
              services: {}
            };
          }
          
          // Process segment SKUs
          if (segment.SKUs && Array.isArray(segment.SKUs) && segment.SKUs.length > 0) {
            console.log(`        📦 Processing ${segment.SKUs.length} flight-level SKUs for flight ${flightId}`);
            
            segment.SKUs.forEach((sku: any, skuIndex: number) => {
              console.log(`          🏷️  SKU ${skuIndex + 1}: ${sku.name} (Level: ${sku.level})`);
              
              const unitType = sku.unitType || 'Unknown';
              const serviceCategory = sku.serviceCategory || 'Unknown';
              
              // Initialize service structure for THIS flight
              if (!flightConnection.flightSegments[flightId].services[unitType]) {
                flightConnection.flightSegments[flightId].services[unitType] = {};
              }
              if (!flightConnection.flightSegments[flightId].services[unitType][serviceCategory]) {
                flightConnection.flightSegments[flightId].services[unitType][serviceCategory] = [];
              }
              
              // Create ServiceItem with complete API data
              const serviceItem: ServiceItem = {
                id: sku.id,
                name: sku.name,
                serviceCategory: sku.serviceCategory,
                unitType: sku.unitType,
                level: sku.level,
                oncePerPassengerPerFlight: sku.oncePerPassengerPerFlight ?? false,
                unitRanking: sku.unitRanking ?? 0,
                unitCapping: sku.unitCapping ?? 0,
                serviceRanking: sku.serviceRanking ?? 0,
                serviceCapping: sku.serviceCapping ?? 0,
                quotaStatus: sku.quotaStatus ?? null,
                quota: sku.quota ?? null,
                price: extractFullPrice(sku.price),
                __typename: sku.__typename || 'SKU'
              };
              
              flightConnection.flightSegments[flightId].services[unitType][serviceCategory].push(serviceItem);
              console.log(`            ✅ Added flight service: ${sku.name} to flight ${flightId} in ${origin} → ${destination}`);
            });
          } else {
            console.log(`        📦 No flight-level SKUs found for flight ${flightId}`);
          }
        });
      } else {
        console.log(`    📦 No flight segments found for connection ${origin} → ${destination}`);
      }
      
      console.log(`  ✅ Completed passenger ${firstName} ${lastName} for connection ${origin} → ${destination}`);
    });
    
  });
  
  console.log('\n📊 === TRANSFORMATION COMPLETE ===');
  console.log(`🔗 Bound Level Services: ${Object.keys(boundLevelServices).length} passengers`);
  console.log(`✈️ Flight Level Services: ${Object.keys(flightLevelServices).length} passengers`);
  
  // Debug: Show exactly what data is being stored
  console.log('\n🔍 === FINAL DATA BEING STORED ===');
  Object.entries(flightLevelServices).forEach(([passengerId, passengerData]: [string, any]) => {
    console.log(`\n👤 Passenger: ${passengerData.firstName} ${passengerData.lastName} (${passengerId})`);
    passengerData.connections.forEach((connection: any, connIndex: number) => {
      const { origin, destination } = connection.connectionInfo;
      console.log(`  📍 Connection ${connIndex + 1}: ${origin} → ${destination}`);
      
      Object.entries(connection.flightSegments).forEach(([flightId, flightData]: [string, any]) => {
        console.log(`    ✈️  Flight: ${flightId}`);
        console.log(`        📦 Services stored: ${Object.keys(flightData.services).length} unit types`);
        
        Object.entries(flightData.services).forEach(([unitType, categories]: [string, any]) => {
          Object.entries(categories).forEach(([category, services]: [string, any]) => {
            if (services.length > 0) {
              console.log(`          📝 ${unitType}/${category}: ${services.length} services`);
              // Show first service as example
              console.log(`            🏷️  Example: ${services[0].name} (ID: ${services[0].id})`);
            }
          });
        });
      });
    });
  });
  console.log('🔍 === END FINAL DATA ===\n');
  
  // Add comprehensive console output with the required format
  console.log('\n***************************Flight Level Services***************************');
  
  // Print Bound Level Services
  console.log('\n🔗 === BOUND LEVEL SERVICES ===');
  Object.entries(boundLevelServices).forEach(([passengerId, passengerData]) => {
    console.log(`\n👤 Passenger: ${passengerData.firstName} ${passengerData.lastName} (${passengerId})`);
    console.log(`   🏷️ Type: ${passengerData.passengerType}`);
    
    passengerData.connections.forEach((connection, connIndex) => {
      console.log(`  📍 Connection ${connIndex + 1}: ${connection.connectionInfo.origin} → ${connection.connectionInfo.destination}`);
      
      const hasServices = Object.keys(connection.services).length > 0;
      if (!hasServices) {
        console.log(`    ❌ No bound services available`);
      } else {
        Object.entries(connection.services).forEach(([unitType, categories]) => {
          console.log(`    📂 Unit Type: ${unitType}`);
          
          Object.entries(categories).forEach(([category, services]) => {
            console.log(`      📝 Category: ${category} (${services.length} services)`);
            
            services.forEach(service => {
              const price = service.price ? `${service.price.totalAmount} ${service.price.currencyCode}` : 'Free';
              console.log(`        🏷️ ${service.name} (ID: ${service.id}) - ${price}`);
            });
          });
        });
      }
    });
  });
  
  // Print Flight Level Services
  console.log('\n✈️ === FLIGHT LEVEL SERVICES ===');
  Object.entries(flightLevelServices).forEach(([passengerId, passengerData]) => {
    console.log(`\n👤 Passenger: ${passengerData.firstName} ${passengerData.lastName} (${passengerId})`);
    console.log(`   🏷️ Type: ${passengerData.passengerType}`);
    
    passengerData.connections.forEach((connection, connIndex) => {
      console.log(`  📍 Connection ${connIndex + 1}: ${connection.connectionInfo.origin} → ${connection.connectionInfo.destination}`);
      
      const flightIds = Object.keys(connection.flightSegments);
      if (flightIds.length === 0) {
        console.log(`    ❌ No flights available`);
      } else {
        Object.entries(connection.flightSegments).forEach(([flightId, flightData]) => {
          console.log(`    ✈️ Flight: ${flightId}`);
          
          const hasServices = Object.keys(flightData.services).length > 0;
          if (!hasServices) {
            console.log(`      ❌ No services available`);
          } else {
            Object.entries(flightData.services).forEach(([unitType, categories]) => {
              console.log(`      📂 Unit Type: ${unitType}`);
              
              Object.entries(categories).forEach(([category, services]) => {
                console.log(`        📝 Category: ${category} (${services.length} services)`);
                
                services.forEach(service => {
                  const price = service.price ? `${service.price.totalAmount} ${service.price.currencyCode}` : 'Free';
                  console.log(`          🏷️ ${service.name} (ID: ${service.id}) - ${price}`);
                });
              });
            });
          }
        });
      }
    });
  });
  
  console.log('\n***************************End Flight Level Services***************************\n');
  
  return {
    boundLevelServices,
    flightLevelServices
  };
}

// Service submodels
import {
  MealsServiceItem,
  MealsFlightSegmentsServices,
  MealsCommonServices,
  BaggageServiceItem,
  BaggageFlightSegmentsServices,
  BaggageCommonServices,
  WifiServiceItem,
  WifiFlightSegmentsServices,
  WifiCommonServices,
  OthersServiceItem,
  OthersFlightSegmentsServices,
  OthersCommonServices
} from './subModels/servicesModels';

export interface MealsServices {
  flightSegmentsServices: MealsFlightSegmentsServices;
  commonServices: MealsCommonServices;
}

export interface BaggageServices {
  flightSegmentsServices: BaggageFlightSegmentsServices;
  commonServices: BaggageCommonServices;
}

export interface Wifiservices {
  flightSegmentsServices: WifiFlightSegmentsServices;
  commonServices: WifiCommonServices;
}

export interface OthersServices {
  flightSegmentsServices: OthersFlightSegmentsServices;
  commonServices: OthersCommonServices;
}



// Lookup functions for retrieving service data based on user interactions

/**
 * Get service data when a passenger tab is clicked
 * @param unitServiceData - The transformed UnitServiceCategory data
 * @param passengerId - ID of the selected passenger
 * @param unitType - Type of service unit (e.g., "Wifi", "Meal")
 * @param flightId - ID of the selected flight
 * @returns Array of service items or empty array if not found
 */
export function getPassengerServiceData(
  unitServiceData: UnitServiceCategory,
  passengerId: string,
  unitType: string,
  flightId: string
): Array<{ name: string; price: number; currencyCode: string }> {
  const services: Array<{ name: string; price: number; currencyCode: string }> = [];
  
  // First, try flight-specific services
  const passengerFlightServices = unitServiceData.flightSegmentsServices[passengerId];
  if (passengerFlightServices?.segments[flightId]?.unitTypes[unitType]) {
    const serviceCategories = passengerFlightServices.segments[flightId].unitTypes[unitType];
    Object.values(serviceCategories).forEach(categoryItems => {
      services.push(...categoryItems);
    });
    return services;
  }
  
  // If no flight-specific services, fallback to common services
  const passengerCommonServices = unitServiceData.commonServices[passengerId];
  if (passengerCommonServices?.unitTypes[unitType]) {
    const serviceCategories = passengerCommonServices.unitTypes[unitType];
    Object.values(serviceCategories).forEach(categoryItems => {
      services.push(...categoryItems);
    });
    return services;
  }
  
  return [];
}

/**
 * Get service data when a flight leg tab is clicked
 * @param unitServiceData - The transformed UnitServiceCategory data
 * @param flightLegId - ID of the selected flight leg (same as flightId)
 * @param passengerId - ID of the passenger
 * @param unitType - Type of service unit (e.g., "Wifi", "Meal")
 * @returns Array of service items or empty array if not found
 */
export function getFlightLegServiceData(
  unitServiceData: UnitServiceCategory,
  flightLegId: string,
  passengerId: string,
  unitType: string
): Array<{ name: string; price: number; currencyCode: string }> {
  const services: Array<{ name: string; price: number; currencyCode: string }> = [];
  
  // First, try flight-specific services
  const passengerFlightServices = unitServiceData.flightSegmentsServices[passengerId];
  if (passengerFlightServices?.segments[flightLegId]?.unitTypes[unitType]) {
    const serviceCategories = passengerFlightServices.segments[flightLegId].unitTypes[unitType];
    Object.values(serviceCategories).forEach(categoryItems => {
      services.push(...categoryItems);
    });
    return services;
  }
  
  // If no flight-specific services, fallback to common services
  const passengerCommonServices = unitServiceData.commonServices[passengerId];
  if (passengerCommonServices?.unitTypes[unitType]) {
    const serviceCategories = passengerCommonServices.unitTypes[unitType];
    Object.values(serviceCategories).forEach(categoryItems => {
      services.push(...categoryItems);
    });
    return services;
  }
  
  return [];
}

// NEW FUNCTIONS FOR BOUND/FLIGHT LEVEL SERVICES CONNECTION

/**
 * Get flight details from InitiateResIds by flightId
 * @param initiateResIds - InitiateResIds data containing flight information
 * @param targetFlightId - The flightId to search for
 * @returns FlightDetail object or null if not found
 */
export function getFlightDetailById(
  initiateResIds: InitiateResIds, 
  targetFlightId: string
): FlightDetail | null {
  console.log('🔍 Searching for flight ID:', targetFlightId);
  
  for (const connection of initiateResIds.connections) {
    if (connection.flightIds[targetFlightId]) {
      console.log('✅ Found flight details:', connection.flightIds[targetFlightId]);
      return connection.flightIds[targetFlightId];
    }
  }
  
  console.log('❌ Flight ID not found:', targetFlightId);
  return null;
}

/**
 * Get bound-level services for a passenger across all connections
 * @param boundLevelServices - BoundLevelServices data from store
 * @param passengerId - ID of the passenger
 * @param unitType - Type of service unit (optional filter)
 * @returns Object containing bound-level services organized by unitType and serviceCategory
 */
export function getBoundLevelServicesForPassenger(
  boundLevelServices: BoundLevelServices,
  passengerId: string,
  unitType?: string
): { [unitType: string]: { [serviceCategory: string]: ServiceItem[] } } | null {
  console.log('🔗 Getting bound-level services for passenger:', passengerId);
  
  const passengerBoundServices = boundLevelServices[passengerId];
  if (!passengerBoundServices) {
    console.log('❌ No bound services found for passenger:', passengerId);
    return null;
  }
  
  // Merge services from all connections
  const mergedServices: { [unitType: string]: { [serviceCategory: string]: ServiceItem[] } } = {};
  
  for (const connection of passengerBoundServices.connections) {
    for (const [connUnitType, categories] of Object.entries(connection.services)) {
      if (unitType && connUnitType !== unitType) continue;
      
      if (!mergedServices[connUnitType]) {
        mergedServices[connUnitType] = {};
      }
      
      for (const [category, services] of Object.entries(categories)) {
        if (!mergedServices[connUnitType][category]) {
          mergedServices[connUnitType][category] = [];
        }
        mergedServices[connUnitType][category].push(...services);
      }
    }
  }
  
  if (Object.keys(mergedServices).length === 0) {
    console.log('❌ No services found for specified criteria');
    return null;
  }
  
  if (unitType) {
    // Return specific unitType services only from merged services
    if (mergedServices[unitType]) {
      return { [unitType]: mergedServices[unitType] };
    }
    return null;
  }
  
  console.log('✅ Found bound services for passenger:', passengerId);
  return mergedServices;
}

/**
 * Get flight-level services for a specific flight leg
 * @param flightLevelServices - FlightLevelServices data from store
 * @param passengerId - ID of the passenger  
 * @param flightId - ID of the specific flight (flight leg)
 * @param unitType - Type of service unit (optional filter)
 * @returns Object containing flight-level services organized by unitType and serviceCategory
 */
export function getFlightLevelServicesForLeg(
  flightLevelServices: FlightLevelServices,
  passengerId: string,
  flightId: string,
  unitType?: string
): { [unitType: string]: { [serviceCategory: string]: ServiceItem[] } } | null {
  console.log('✈️ Getting flight-level services for passenger:', passengerId, 'flight:', flightId);
  
  const passengerFlightServices = flightLevelServices[passengerId];
  if (!passengerFlightServices) {
    console.log('❌ No flight services found for passenger:', passengerId);
    return null;
  }
  
  // Find flight segment across all connections
  let flightSegment = null;
  for (const connection of passengerFlightServices.connections) {
    if (connection.flightSegments[flightId]) {
      flightSegment = connection.flightSegments[flightId];
      break;
    }
  }
  
  if (!flightSegment) {
    console.log('❌ No services found for flight:', flightId);
    return null;
  }
  
  if (unitType) {
    // Return specific unitType services only
    const unitServices = flightSegment.services[unitType];
    if (unitServices) {
      return { [unitType]: unitServices };
    }
    return null;
  }
  
  // Return all services for this flight
  console.log('✅ Found flight services for passenger:', passengerId, 'flight:', flightId);
  return flightSegment.services;
}

/**
 * NEW ENHANCED FUNCTION: Get comprehensive service data when a flight leg tab is clicked
 * This function connects FlightLeg UI with both BoundLevelServices and FlightLevelServices
 * @param boundLevelServices - BoundLevelServices from store
 * @param flightLevelServices - FlightLevelServices from store  
 * @param initiateResIds - InitiateResIds for flight mapping
 * @param flightId - ID of the selected flight leg
 * @param passengerId - ID of the passenger
 * @param unitType - Type of service unit (e.g., "Wifi", "Meal", "Others", "Baggage")
 * @returns Combined service data with flight and bound level services
 */
export function getEnhancedFlightLegServiceData(
  boundLevelServices: BoundLevelServices,
  flightLevelServices: FlightLevelServices,
  initiateResIds: InitiateResIds,
  flightId: string,
  passengerId: string,
  unitType?: string
): {
  flightDetails: FlightDetail | null;
  flightLevelServices: { [unitType: string]: { [serviceCategory: string]: ServiceItem[] } } | null;
  boundLevelServices: { [unitType: string]: { [serviceCategory: string]: ServiceItem[] } } | null;
  hasServices: boolean;
} {
  console.log('🎯 === ENHANCED FLIGHT LEG SERVICE DATA ===');
  console.log('🆔 Flight ID:', flightId, 'Passenger ID:', passengerId, 'Unit Type:', unitType);
  
  // 1. Get flight details from InitiateResIds
  const flightDetails = getFlightDetailById(initiateResIds, flightId);
  
  // 2. Get flight-level services for this specific flight
  const flightServices = getFlightLevelServicesForLeg(
    flightLevelServices, 
    passengerId, 
    flightId, 
    unitType
  );
  
  // 3. Get bound-level services (these apply to entire bound/journey)
  const boundServices = getBoundLevelServicesForPassenger(
    boundLevelServices,
    passengerId,
    unitType
  );
  
  // 4. Check if any services are available
  const hasFlightServices = flightServices && Object.keys(flightServices).length > 0;
  const hasBoundServices = boundServices && Object.keys(boundServices).length > 0;
  const hasServices = hasFlightServices || hasBoundServices;
  
  console.log('📊 Service Summary:');
  console.log('   🛫 Flight Services:', hasFlightServices ? 'Available' : 'None');
  console.log('   🔗 Bound Services:', hasBoundServices ? 'Available' : 'None');
  console.log('   📦 Total Services Available:', hasServices);
  
  return {
    flightDetails,
    flightLevelServices: flightServices,
    boundLevelServices: boundServices,
    hasServices: hasServices || false
  };
}

/**
 * Get all available services for a flight leg (combining flight and bound level)
 * Flattens the service structure for easier UI consumption
 * @param boundLevelServices - BoundLevelServices from store
 * @param flightLevelServices - FlightLevelServices from store  
 * @param flightId - ID of the selected flight leg
 * @param passengerId - ID of the passenger
 * @param unitType - Type of service unit (optional filter)
 * @returns Flattened array of all available services
 */
export function getAllServicesForFlightLeg(
  boundLevelServices: BoundLevelServices,
  flightLevelServices: FlightLevelServices,
  flightId: string,
  passengerId: string,
  unitType?: string
): ServiceItem[] {
  console.log('📋 Getting all services for flight leg:', flightId);
  
  const allServices: ServiceItem[] = [];
  
  // Get flight-level services
  const flightServices = getFlightLevelServicesForLeg(
    flightLevelServices,
    passengerId, 
    flightId,
    unitType
  );
  
  if (flightServices) {
    Object.values(flightServices).forEach(unitTypeServices => {
      Object.values(unitTypeServices).forEach(categoryServices => {
        allServices.push(...categoryServices);
      });
    });
  }
  
  // Get bound-level services (these are available for all flights in the bound)
  const boundServices = getBoundLevelServicesForPassenger(
    boundLevelServices,
    passengerId,
    unitType
  );
  
  if (boundServices) {
    Object.values(boundServices).forEach(unitTypeServices => {
      Object.values(unitTypeServices).forEach(categoryServices => {
        allServices.push(...categoryServices);
      });
    });
  }
  
  console.log(`✅ Found ${allServices.length} total services for flight leg ${flightId}`);
  return allServices;
}

// FLIGHT ID MAPPING AND INTEGRATION UTILITIES

/**
 * Get all flight IDs from InitiateResIds for UI mapping
 * @param initiateResIds - InitiateResIds data
 * @returns Array of flight IDs available in the booking
 */
export function getAllFlightIds(initiateResIds: InitiateResIds): string[] {
  console.log('🎯 Extracting all flight IDs from InitiateResIds');
  
  const flightIds: string[] = [];
  
  for (const connection of initiateResIds.connections) {
    const connectionFlightIds = Object.keys(connection.flightIds);
    flightIds.push(...connectionFlightIds);
    console.log(`📍 Connection ${connection.originLocationCode} → ${connection.destinationLocationCode}: ${connectionFlightIds.length} flights`);
  }
  
  console.log(`✅ Total flight IDs found: ${flightIds.length}`, flightIds);
  return flightIds;
}

/**
 * Create a mapping between flights and their available services
 * This helps UI components know which flights have services available
 * @param initiateResIds - InitiateResIds data
 * @param boundLevelServices - BoundLevelServices from store
 * @param flightLevelServices - FlightLevelServices from store
 * @param passengerId - ID of the passenger
 * @returns Object mapping flightId to service availability and details
 */
export function createFlightServiceMapping(
  initiateResIds: InitiateResIds,
  boundLevelServices: BoundLevelServices,
  flightLevelServices: FlightLevelServices,
  passengerId: string
): {
  [flightId: string]: {
    flightDetails: FlightDetail;
    hasFlightServices: boolean;
    hasBoundServices: boolean;
    availableUnitTypes: string[];
    serviceCount: {
      total: number;
      flight: number;
      bound: number;
    };
  };
} {
  console.log('🗺️ === CREATING FLIGHT SERVICE MAPPING ===');
  
  const mapping: { [flightId: string]: any } = {};
  const flightIds = getAllFlightIds(initiateResIds);
  
  for (const flightId of flightIds) {
    const flightDetails = getFlightDetailById(initiateResIds, flightId);
    if (!flightDetails) continue;
    
    // Get services for this flight
    const flightServices = getFlightLevelServicesForLeg(flightLevelServices, passengerId, flightId);
    const boundServices = getBoundLevelServicesForPassenger(boundLevelServices, passengerId);
    
    // Count services
    let flightServiceCount = 0;
    let boundServiceCount = 0;
    const availableUnitTypes = new Set<string>();
    
    if (flightServices) {
      Object.keys(flightServices).forEach(unitType => {
        availableUnitTypes.add(unitType);
        Object.values(flightServices[unitType]).forEach(categoryServices => {
          flightServiceCount += categoryServices.length;
        });
      });
    }
    
    if (boundServices) {
      Object.keys(boundServices).forEach(unitType => {
        availableUnitTypes.add(unitType);
        Object.values(boundServices[unitType]).forEach(categoryServices => {
          boundServiceCount += categoryServices.length;
        });
      });
    }
    
    mapping[flightId] = {
      flightDetails,
      hasFlightServices: flightServiceCount > 0,
      hasBoundServices: boundServiceCount > 0,
      availableUnitTypes: Array.from(availableUnitTypes),
      serviceCount: {
        total: flightServiceCount + boundServiceCount,
        flight: flightServiceCount,
        bound: boundServiceCount
      }
    };
    
    console.log(`✈️ Flight ${flightId}: ${flightServiceCount} flight services, ${boundServiceCount} bound services`);
  }
  
  console.log('✅ Flight service mapping complete');
  return mapping;
}

/**
 * Get services organized by connection for UI display
 * This groups flights by their connections (bound/journey segments)
 * @param initiateResIds - InitiateResIds data
 * @param boundLevelServices - BoundLevelServices from store
 * @param flightLevelServices - FlightLevelServices from store
 * @param passengerId - ID of the passenger
 * @returns Services organized by connection for UI display
 */
export function getServicesByConnection(
  initiateResIds: InitiateResIds,
  boundLevelServices: BoundLevelServices,
  flightLevelServices: FlightLevelServices,
  passengerId: string
) {
  console.log('🌍 === ORGANIZING SERVICES BY CONNECTION ===');
  
  const connectionServices = [];
  
  for (let i = 0; i < initiateResIds.connections.length; i++) {
    const connection = initiateResIds.connections[i];
    const flightIds = Object.keys(connection.flightIds);
    
    const connectionData = {
      connectionIndex: i,
      originLocationCode: connection.originLocationCode,
      destinationLocationCode: connection.destinationLocationCode,
      flights: [] as any[],
      boundServices: getBoundLevelServicesForPassenger(boundLevelServices, passengerId),
      totalFlights: flightIds.length,
      hasAnyServices: false
    };
    
    // Process each flight in this connection
    for (const flightId of flightIds) {
      const flightDetails = connection.flightIds[flightId];
      const flightServices = getFlightLevelServicesForLeg(flightLevelServices, passengerId, flightId);
      
      const flightData = {
        flightId,
        flightDetails,
        services: flightServices,
        hasServices: flightServices ? Object.keys(flightServices).length > 0 : false
      };
      
      connectionData.flights.push(flightData);
      
      if (flightData.hasServices) {
        connectionData.hasAnyServices = true;
      }
    }
    
    // Check if bound services exist for this connection
    if (connectionData.boundServices && Object.keys(connectionData.boundServices).length > 0) {
      connectionData.hasAnyServices = true;
    }
    
    connectionServices.push(connectionData);
    
    console.log(`🔗 Connection ${i}: ${connection.originLocationCode} → ${connection.destinationLocationCode}`);
    console.log(`   📊 Flights: ${connectionData.totalFlights}, Has Services: ${connectionData.hasAnyServices}`);
  }
  
  return connectionServices;
}

/**
 * Get all available unit types for a specific passenger and flight
 * @param unitServiceData - The transformed UnitServiceCategory data
 * @param passengerId - ID of the passenger
 * @param flightId - ID of the flight
 * @returns Array of available unit types
 */
export function getAvailableUnitTypes(
  unitServiceData: UnitServiceCategory,
  passengerId: string,
  flightId: string
): string[] {
  const unitTypes = new Set<string>();
  
  const passengerFlightServices = unitServiceData.flightSegmentsServices[passengerId];
  if (passengerFlightServices?.segments[flightId]?.unitTypes) {
    Object.keys(passengerFlightServices.segments[flightId].unitTypes).forEach(ut => 
      unitTypes.add(ut)
    );
  }
  
  return Array.from(unitTypes);
}

/**
 * Transform passenger service selections into BoundServices format for cart
 * @param passengerSelections - Array of passenger selections from seat service store
 * @param boundIndex - Index of the bound (0 for bound 1, 1 for bound 2, etc.)
 * @returns BoundService object ready for cart integration
 */
export function transformToBoundServices(
  passengerSelections: Array<{ passengerId: string; meals?: any[]; wifi?: any[]; others?: any[]; bundles?: any[] }>,
  boundIndex: number
): BoundService {
  console.log(`🛒 === TRANSFORMING TO BOUND SERVICES (Bound ${boundIndex + 1}) ===`);
  
  const serviceCategories: ServiceCategory[] = [];
  
  // Process each service type
  const serviceTypes = [
    { key: 'meals', name: 'Meals' },
    { key: 'wifi', name: 'Wifi' },
    { key: 'others', name: 'Others' },
    { key: 'bundles', name: 'Bundles' }
  ];
  
  serviceTypes.forEach(serviceType => {
    let totalCount = 0;
    let totalPrice = 0;
    const services: Service[] = [];
    
    // Aggregate services from all passengers
    passengerSelections.forEach(passenger => {
      const passengerServices = passenger[serviceType.key as keyof typeof passenger] as any[];
      if (passengerServices && Array.isArray(passengerServices)) {
        passengerServices.forEach(service => {
          totalCount++;
          totalPrice += service.price || 0;
          services.push({
            name: service.name,
            price: service.price || 0,
            currencyCode: service.currencyCode || 'USD'
          });
        });
      }
    });
    
    // Only add category if there are selected services
    if (totalCount > 0) {
      serviceCategories.push({
        category: serviceType.name,
        count: totalCount,
        totalPrice: totalPrice,
        services: services
      });
      
      console.log(`📊 ${serviceType.name}: ${totalCount} services, $${totalPrice}`);
    }
  });
  
  const boundService: BoundService = {
    boundIndex: boundIndex,
    services: serviceCategories
  };
  
  console.log(`✅ Bound ${boundIndex + 1} Services Summary:`);
  serviceCategories.forEach(category => {
    console.log(`   ${category.count}, ${category.category}, ${category.totalPrice}`);
  });
  console.log('=== END BOUND SERVICES TRANSFORMATION ===');
  
  return boundService;
}

/**
 * Get service summary string in the format "count, unitType, totalPrice"
 * @param boundService - BoundService object
 * @returns Array of formatted service summary strings
 */
export function getBoundServiceSummary(boundService: BoundService): string[] {
  return boundService.services.map(category => 
    `${category.count}, ${category.category}, ${category.totalPrice}`
  );
}

/**
 * Calculate total services price for a bound
 * @param boundService - BoundService object
 * @returns Total price for all services in the bound
 */
export function calculateBoundServicesTotal(boundService: BoundService): number {
  return boundService.services.reduce((total, category) => total + category.totalPrice, 0);
}

// Export SelectedBounds types for external use
export type {
  SelectedBounds,
  SelectedBound,
  SelectedBoundService,
  SelectedBoundPassenger,
};

/**
 * Transform checkout data and passenger data into SelectedBounds format for homepage display
 * @param bounds - Flight bounds data from globalStore
 * @param passengers - Passenger details data from globalStore
 * @returns SelectedBounds object ready for homepage display
 */
export function transformToSelectedBounds(
  bounds: any[],
  passengers: any[]
): SelectedBounds {
  console.log('🏠 === TRANSFORMING TO SELECTED BOUNDS FOR HOMEPAGE ===');
  console.log('📥 Input bounds:', bounds);
  console.log('👥 Input passengers:', passengers);

  const selectedBounds: SelectedBound[] = [];

  // Extract passengers from the array structure
  const passengersArray = passengers ? passengers.flatMap(passengerGroup => 
    Object.entries(passengerGroup)
      .filter(([key, value]) => 
        key !== 'processedApiData' && 
        key !== 'infantAdultAssociations' && 
        key !== 'rawFormData' && 
        typeof value === 'object' && 
        value !== null
      )
      .map(([key, passenger]: [string, any]) => ({
        id: key,
        type: key.startsWith('ADT') ? 'adult' as const : 
              key.startsWith('CHD') ? 'child' as const : 'infant' as const,
        firstName: passenger.firstName,
        lastName: passenger.lastName,
        gender: passenger.gender,
        dateOfBirth: passenger.dateOfBirth,
        title: passenger.title,
        bookingRef: key
      }))
  ) : [];

  console.log('👤 Processed passengers:', passengersArray);

  bounds.forEach((bound, index) => {
    console.log(`🔍 Processing Bound ${index + 1} - Available data:`, {
      hasSelectedFare: !!bound.selectedFare,
      hasSku: !!bound.sku,
      hasFare: !!bound.fare,
      hasServices: !!bound.services,
      hasDataList: !!bound.dataList,
      hasSegments: !!bound.segments,
      keys: Object.keys(bound || {})
    });
    console.log(`📋 Bound ${index + 1} full structure:`, JSON.stringify(bound, null, 2));
    
    // For 2 flights scenario: All passengers go to all bounds
    // Transform passengers - use all passengers for each bound
    const boundPassengers: SelectedBoundPassenger[] = passengersArray.map((passenger: any) => {
      return {
        id: passenger.id || `passenger-${index}`,
        firstName: passenger.firstName || 'Unknown',
        lastName: passenger.lastName || 'Passenger',
        type: passenger.type || 'adult',
        baggage: {
          allowance: '1 x 8 kg', // Default baggage allowance from fare
          dimensions: '(40x30x15 cm)'
        }
      };
    });

    // Get fare information from bound (extracted from selected fare card)
    const cabinClass = bound.sku?.cabinClass || 'eco';
    const fareFamilyName = bound.fareFamilyName || bound.sku?.SKUName || 'Economy';
    const fareServices = bound.fareServices || [];
    
    console.log(`💳 Fare info for Bound ${index + 1}:`, { cabinClass, fareFamilyName, fareServices });

    // Get route information for this flight/bound
    let origin = '';
    let destination = '';
    let departureDate = '';
    
    if (bound.segments && bound.segments.length > 0) {
      origin = bound.segments[0].origin || bound.segments[0].departure?.airport || '';
      destination = bound.segments[bound.segments.length - 1].destination || bound.segments[bound.segments.length - 1].arrival?.airport || '';
      departureDate = bound.segments[0].departureDate || bound.segments[0].departure?.dateTime || '';
    } else if (bound.route) {
      origin = bound.route.origin || '';
      destination = bound.route.destination || '';
      departureDate = bound.route.departureDate || '';
    } else {
      origin = bound.origin || bound.fromAirport || '';
      destination = bound.destination || bound.toAirport || '';
      departureDate = bound.departureDate || '';
    }

    // Create services from fare card selection
    const services: SelectedBoundService[] = [];
    
    // Add services from selected fare card (fareServices array)
    if (Array.isArray(fareServices) && fareServices.length > 0) {
      fareServices.forEach((service: any) => {
        // Handle both string serviceName and service objects with ID
        if (typeof service === 'string') {
          services.push({
            serviceId: 'fare-service', // Default ID for string services
            serviceType: 'baggage',
            serviceName: service,
            description: service,
            icon: '🎒',
            details: service,
            passengers: boundPassengers
          });
        } else if (service && typeof service === 'object') {
          // Map service type based on serviceCategory from API
          let serviceType: 'baggage' | 'meal' | 'wifi' | 'seat' | 'other' | 'addon' = 'addon';
          if (service.serviceCategory) {
            const category = service.serviceCategory.toLowerCase();
            if (category === 'meal') serviceType = 'meal';
            else if (category === 'wifi') serviceType = 'wifi';
            else if (category === 'others') serviceType = 'other';
            else if (category === 'baggage') serviceType = 'baggage';
          }
          
          services.push({
            serviceId: service.id || service.serviceId, // Include service ID from API
            serviceType: serviceType,
            serviceName: service.name || 'Service',
            description: service.description || service.name || 'Service included',
            icon: service.icon || (serviceType === 'meal' ? '🍽️' : serviceType === 'wifi' ? '📶' : '🛠️'),
            details: service.details || `${service.name} included`,
            passengers: boundPassengers
          });
        }
      });
    } else {
      // Fallback: Add default baggage service if no services found
      services.push({
        serviceId: 'baggage-default', // Default baggage service ID
        serviceType: 'baggage',
        serviceName: 'Small Bag',
        description: 'Small Bag included in fare',
        icon: '🎒',
        details: `${boundPassengers.length} x 8 kg x 24 kg (40x30x15 cm)`,
        passengers: boundPassengers
      });
    }

    const selectedBound: SelectedBound = {
      boundIndex: index,
      boundNumber: `Bound ${index + 1}`,
      cabinClass: cabinClass,
      fareFamilyName: fareFamilyName,
      route: {
        origin: origin,
        destination: destination,
        departureDate: departureDate
      },
      services: services,
      passengers: boundPassengers,
      totalPassengers: boundPassengers.length
    };

    selectedBounds.push(selectedBound);
    console.log(`✅ Created ${selectedBound.boundNumber} (${origin} → ${destination}):`, {
      cabinClass: cabinClass,
      fareFamilyName: fareFamilyName,
      passengersCount: boundPassengers.length,
      servicesCount: selectedBound.services.length
    });
  });

  const result: SelectedBounds = {
    bounds: selectedBounds,
    totalBounds: selectedBounds.length,
    lastUpdated: new Date().toISOString()
  };

  console.log('🏠 === SELECTED BOUNDS TRANSFORMATION COMPLETE ===');
  console.log('📊 Final result:', JSON.stringify(result, null, 2));
  
  return result;
}

/**
 * Create sample SelectedBounds data for testing and demonstration
 * @returns Sample SelectedBounds object matching the image structure
 */
export function createSampleSelectedBounds(): SelectedBounds {
  const samplePassengers: SelectedBoundPassenger[] = [
    {
      id: 'ADT001',
      firstName: 'Mr.Steeve',
      lastName: 'Smith',
      type: 'adult',
      baggage: {
        allowance: '1 x 8 kg',
        dimensions: '(40x30x15 cm)'
      }
    },
    {
      id: 'ADT002',
      firstName: 'Mrs.Jenny',
      lastName: 'Smith',
      type: 'adult',
      baggage: {
        allowance: '1 x 8 kg',
        dimensions: '(40x30x15 cm)'
      }
    },
    {
      id: 'ADT003',
      firstName: 'Mr.Alan',
      lastName: 'Smith',
      type: 'adult',
      baggage: {
        allowance: '1 x 8 kg',
        dimensions: '(40x30x15 cm)'
      }
    }
  ];

  const baggageService: SelectedBoundService = {
    serviceId: 'baggage-sample', // Sample service ID
    serviceType: 'baggage',
    serviceName: 'Small Bag',
    description: 'Small Bag',
    icon: '🎒',
    details: '3 x 8 kg x 24 kg (40x30x15 cm)',
    passengers: samplePassengers
  };

  const bound1: SelectedBound = {
    boundIndex: 0,
    boundNumber: 'Bound 1',
    cabinClass: 'Economy',
    fareFamilyName: 'Super Light',
    route: {
      origin: 'MAA',
      destination: 'DEL',
      departureDate: '2025-12-17'
    },
    services: [baggageService],
    passengers: samplePassengers,
    totalPassengers: 3
  };

  const bound2: SelectedBound = {
    boundIndex: 1,
    boundNumber: 'Bound 2',
    cabinClass: 'Economy',
    fareFamilyName: 'Super Light',
    route: {
      origin: 'DEL',
      destination: 'MAA',
      departureDate: '2025-12-24'
    },
    services: [baggageService],
    passengers: samplePassengers,
    totalPassengers: 3
  };

  return {
    bounds: [bound1, bound2],
    totalBounds: 2,
    bookingReference: 'ABC123',
    lastUpdated: new Date().toISOString()
  };
}

/**
 * Update a specific bound's services in SelectedBounds
 * @param selectedBounds - Current SelectedBounds object
 * @param boundIndex - Index of the bound to update
 * @param newServices - Array of new services to add
 * @returns Updated SelectedBounds object
 */
export function updateSelectedBoundServices(
  selectedBounds: SelectedBounds,
  boundIndex: number,
  newServices: SelectedBoundService[]
): SelectedBounds {
  const updatedBounds = selectedBounds.bounds.map((bound, index) => {
    if (index === boundIndex) {
      return {
        ...bound,
        services: [...bound.services, ...newServices]
      };
    }
    return bound;
  });

  return {
    ...selectedBounds,
    bounds: updatedBounds,
    lastUpdated: new Date().toISOString()
  };
}

/**
 * Create SelectedBounds from actual user selections (flight results, fare cards, passengers)
 * @param flightResults - Flight search results with selected flights
 * @param selectedFareCards - Array of fare cards that user clicked/selected
 * @param passengerData - Passenger information from passengers page
 * @param boundsData - Flight bounds data from checkout/cart
 * @returns SelectedBounds object populated with real user selections
 */
export function createSelectedBoundsFromUserSelections(
  flightResults: any[],
  selectedFareCards: any[],
  passengerData: any[],
  boundsData: any[]
): SelectedBounds {
  console.log('🎯 === CREATING SELECTED BOUNDS FROM USER SELECTIONS ===');
  console.log('✈️ Flight Results:', flightResults);
  console.log('🎫 Selected Fare Cards:', selectedFareCards);
  console.log('👥 Passenger Data:', passengerData);
  console.log('📍 Bounds Data:', boundsData);

  const selectedBounds: SelectedBound[] = [];

  // Process each bound/flight segment
  boundsData.forEach((bound, boundIndex) => {
    console.log(`🔄 Processing bound ${boundIndex + 1}:`, bound);

    // Get fare information from selected fare card
    const fareCard = selectedFareCards?.[boundIndex] || selectedFareCards?.[0];
    const cabinClass = fareCard?.cabinClass || bound.sku?.cabinClass || 'Economy';
    const fareFamilyName = fareCard?.fareFamilyName || fareCard?.name || bound.sku?.fareFamilyName || 'Super Light';

    console.log(`💳 Fare card info: ${cabinClass} ${fareFamilyName}`);

    // Transform passenger data for this bound
    const boundPassengers: SelectedBoundPassenger[] = [];

    // Extract passengers from nested structure
    if (passengerData && Array.isArray(passengerData)) {
      passengerData.forEach(passengerGroup => {
        if (typeof passengerGroup === 'object' && passengerGroup !== null) {
          Object.entries(passengerGroup).forEach(([passengerId, passenger]: [string, any]) => {
            // Skip non-passenger fields
            if (
              passengerId === 'processedApiData' || 
              passengerId === 'infantAdultAssociations' || 
              passengerId === 'rawFormData' ||
              typeof passenger !== 'object' ||
              passenger === null
            ) {
              return;
            }

            // Determine passenger type from ID
            let passengerType: 'adult' | 'child' | 'infant' = 'adult';
            if (passengerId.startsWith('CHD')) {
              passengerType = 'child';
            } else if (passengerId.startsWith('INF')) {
              passengerType = 'infant';
            }

            const boundPassenger: SelectedBoundPassenger = {
              id: passengerId,
              firstName: passenger.firstName || 'Unknown',
              lastName: passenger.lastName || 'Passenger',
              type: passengerType,
              baggage: {
                allowance: '1 x 8 kg', // Default baggage from fare
                dimensions: '(40x30x15 cm)'
              }
            };

            boundPassengers.push(boundPassenger);
            console.log(`👤 Added passenger: ${boundPassenger.firstName} ${boundPassenger.lastName} (${boundPassenger.type})`);
          });
        }
      });
    }

    // Get route information from flight results or bounds
    let origin = bound.origin || '';
    let destination = bound.destination || '';
    let departureDate = bound.departureDate || '';

    // Try to get more detailed route info from flight results
    if (flightResults && flightResults[boundIndex]) {
      const flightResult = flightResults[boundIndex];
      origin = flightResult.origin || flightResult.departureLocationCode || origin;
      destination = flightResult.destination || flightResult.arrivalLocationCode || destination;
      departureDate = flightResult.departureDate || flightResult.departureDateTime || departureDate;
    }

    // Create default baggage service (always included)
    const baggageService: SelectedBoundService = {
      serviceType: 'baggage',
      serviceName: 'Small Bag',
      description: 'Small Bag included in fare',
      icon: '🎒',
      details: `${boundPassengers.length} x 8 kg x 24 kg (40x30x15 cm)`,
      passengers: boundPassengers
    };

    // Create the selected bound
    const selectedBound: SelectedBound = {
      boundIndex: boundIndex,
      boundNumber: `Bound ${boundIndex + 1}`,
      cabinClass: cabinClass,
      fareFamilyName: fareFamilyName,
      route: {
        origin: origin,
        destination: destination,
        departureDate: departureDate
      },
      services: [baggageService],
      passengers: boundPassengers,
      totalPassengers: boundPassengers.length
    };

    selectedBounds.push(selectedBound);
    console.log(`✅ Created bound ${boundIndex + 1}: ${origin} → ${destination} (${cabinClass} ${fareFamilyName})`);
  });

  const result: SelectedBounds = {
    bounds: selectedBounds,
    totalBounds: selectedBounds.length,
    lastUpdated: new Date().toISOString()
  };

  console.log('🎯 === SELECTED BOUNDS FROM USER SELECTIONS COMPLETE ===');
  console.log('📊 Final SelectedBounds:', JSON.stringify(result, null, 2));

  return result;
}

/**
 * Create sample SelectedBounds data with realistic user selection values
 * Demonstrates how data flows from flight search → fare selection → passenger entry → bounds store
 */
export function createSampleUserSelectedBounds(): {
  sampleFlightResults: any[];
  sampleSelectedFareCards: any[];
  samplePassengerData: any[];
  sampleBoundsData: any[];
  resultSelectedBounds: SelectedBounds;
} {
  // Sample flight results (from flight search page)
  const sampleFlightResults = [
    {
      flightId: 'AI2484',
      origin: 'MAA',
      destination: 'DEL',
      departureDate: '2025-12-17',
      departureTime: '16:00',
      arrivalTime: '19:30',
      aircraft: 'A320',
      duration: '3h 30m'
    },
    {
      flightId: 'AI2485',
      origin: 'DEL', 
      destination: 'MAA',
      departureDate: '2025-12-24',
      departureTime: '20:15',
      arrivalTime: '23:45',
      aircraft: 'A320',
      duration: '3h 30m'
    }
  ];

  // Sample fare cards that user clicked/selected
  const sampleSelectedFareCards = [
    {
      fareId: 'FARE001',
      name: 'Super Light',
      cabinClass: 'Economy',
      fareFamilyName: 'Super Light',
      price: 4500,
      currency: 'INR',
      inclusions: ['Small Bag', 'Seat Selection']
    },
    {
      fareId: 'FARE002', 
      name: 'Super Light',
      cabinClass: 'Economy',
      fareFamilyName: 'Super Light',
      price: 4800,
      currency: 'INR',
      inclusions: ['Small Bag', 'Seat Selection']
    }
  ];

  // Sample passenger data (from passengers page form submission)
  const samplePassengerData = [
    {
      ADT001: {
        firstName: 'Steeve',
        lastName: 'Smith',
        title: 'Mr',
        gender: 'male',
        dateOfBirth: '1985-05-15',
        loyaltyProgram: '',
        memberId: ''
      },
      ADT002: {
        firstName: 'Jenny',
        lastName: 'Smith', 
        title: 'Mrs',
        gender: 'female',
        dateOfBirth: '1987-08-22',
        loyaltyProgram: '',
        memberId: ''
      },
      ADT003: {
        firstName: 'Alan',
        lastName: 'Smith',
        title: 'Mr',
        gender: 'male', 
        dateOfBirth: '1990-12-03',
        loyaltyProgram: 'AI_FLYING_RETURNS',
        memberId: 'FR123456789'
      }
    }
  ];

  // Sample bounds data (from checkout/cart store)
  const sampleBoundsData = [
    {
      boundIndex: 0,
      origin: 'MAA',
      destination: 'DEL',
      departureDate: '2025-12-17',
      sku: {
        cabinClass: 'Economy',
        fareFamilyName: 'Super Light'
      },
      passengers: ['ADT001', 'ADT002', 'ADT003']
    },
    {
      boundIndex: 1,
      origin: 'DEL', 
      destination: 'MAA',
      departureDate: '2025-12-24',
      sku: {
        cabinClass: 'Economy',
        fareFamilyName: 'Super Light'
      },
      passengers: ['ADT001', 'ADT002', 'ADT003']
    }
  ];

  // Create SelectedBounds from user selections
  const resultSelectedBounds = createSelectedBoundsFromUserSelections(
    sampleFlightResults,
    sampleSelectedFareCards,
    samplePassengerData,
    sampleBoundsData
  );

  console.log('📋 === SAMPLE USER SELECTION DATA ===');
  console.log('1. Flight Results Selected:', sampleFlightResults.map(f => `${f.flightId}: ${f.origin}→${f.destination}`));
  console.log('2. Fare Cards Clicked:', sampleSelectedFareCards.map(f => `${f.cabinClass} ${f.fareFamilyName} (₹${f.price})`));
  console.log('3. Passengers Entered:', Object.values(samplePassengerData[0]).map((passenger: any) => `${passenger.firstName} ${passenger.lastName}`));
  console.log('4. Final SelectedBounds Structure:');
  resultSelectedBounds.bounds.forEach(bound => {
    console.log(`   ${bound.boundNumber}: ${bound.route.origin}→${bound.route.destination} (${bound.cabinClass} ${bound.fareFamilyName})`);
    console.log(`   Passengers: ${bound.passengers.map(p => `${p.firstName} ${p.lastName}`).join(', ')}`);
  });

  return {
    sampleFlightResults,
    sampleSelectedFareCards,
    samplePassengerData,
    sampleBoundsData,
    resultSelectedBounds
  };
}

/**
 * Get exact services for specific combination
 * Shows services that match EXACTLY: passengerId + flightId + unitType
 * This is the most precise filter for when all three criteria are selected
 */
export function getExactServices(
  boundLevelServices: BoundLevelServices,
  flightLevelServices: FlightLevelServices,
  passengerId: string,
  flightId: string,
  unitType: string,
  boundIndex?: number // Optional: directly specify which bound connection to use
): { services: ServiceItem[], source: 'bound' | 'flight' } {
  console.log(`🎯 Getting EXACT services for: passenger=${passengerId}, flight=${flightId}, unitType=${unitType}, boundIndex=${boundIndex}`);
  
  // First try FlightLevelServices for this specific flight
  const passengerFlightData = flightLevelServices[passengerId];
  if (passengerFlightData?.connections) {
    for (const connection of passengerFlightData.connections) {
      const flightSegment = Object.values(connection.flightSegments).find(segment => segment.flightId === flightId);
      if (flightSegment?.services[unitType]) {
        const servicesByCategory = flightSegment.services[unitType];
        const allServices: ServiceItem[] = [];
        Object.values(servicesByCategory).forEach(serviceArray => {
          allServices.push(...serviceArray);
        });
        console.log(`✈️ Found ${allServices.length} flight-level services for ${unitType}`);
        return { services: allServices, source: 'flight' };
      }
    }
  }
  
  // Fall back to BoundLevelServices.
  // CRITICAL: Use the correct connection for each bound so service IDs don't cross-contaminate.
  const passengerBoundData = boundLevelServices[passengerId];
  if (passengerBoundData?.connections) {
    // Priority 1: Use explicitly provided boundIndex
    let targetConnectionIndex = boundIndex !== undefined ? boundIndex : -1;

    // Priority 2: Resolve connection index by matching flightId in FlightLevelServices
    if (targetConnectionIndex < 0 && passengerFlightData?.connections) {
      for (let i = 0; i < passengerFlightData.connections.length; i++) {
        if (passengerFlightData.connections[i].flightSegments[flightId]) {
          targetConnectionIndex = i;
          break;
        }
      }
    }

    // Use the resolved connection index if valid
    if (targetConnectionIndex >= 0 && passengerBoundData.connections[targetConnectionIndex]) {
      const connection = passengerBoundData.connections[targetConnectionIndex];
      if (connection.services[unitType]) {
        const servicesByCategory = connection.services[unitType];
        const allServices: ServiceItem[] = [];
        Object.values(servicesByCategory).forEach(serviceArray => {
          allServices.push(...serviceArray);
        });
        console.log(`🌐 Found ${allServices.length} bound-level services for ${unitType} at connection index ${targetConnectionIndex}`);
        return { services: allServices, source: 'bound' };
      }
    }

    // Fallback: iterate all connections
    for (const connection of passengerBoundData.connections) {
      if (connection.services[unitType]) {
        const servicesByCategory = connection.services[unitType];
        const allServices: ServiceItem[] = [];
        Object.values(servicesByCategory).forEach(serviceArray => {
          allServices.push(...serviceArray);
        });
        console.log(`🌐 Found ${allServices.length} bound-level services for ${unitType} (fallback)`);
        return { services: allServices, source: 'bound' };
      }
    }
  }
  
  console.log(`❌ No exact services found for combination`);
  return { services: [], source: 'bound' };
}

/**
 * Get services for unit type tab click
 * Shows all services for a specific unit type across all flights
 */
export function getServicesForUnitTypeTab(
  boundLevelServices: BoundLevelServices,
  flightLevelServices: FlightLevelServices,
  unitType: string
): ServiceItem[] {
  console.log(`🏷️ Getting services for unit type tab: ${unitType}`);
  
  const allServices: ServiceItem[] = [];
  
  // Collect from BoundLevelServices
  Object.values(boundLevelServices).forEach(passengerData => {
    passengerData.connections.forEach(connection => {
      if (connection.services[unitType]) {
        // Services are organized as: [unitType][serviceCategory] -> ServiceItem[]
        const servicesByCategory = connection.services[unitType];
        Object.values(servicesByCategory).forEach(serviceArray => {
          allServices.push(...serviceArray);
        });
      }
    });
  });
  
  // Collect from FlightLevelServices
  Object.values(flightLevelServices).forEach(passengerData => {
    passengerData.connections.forEach(connection => {
      Object.values(connection.flightSegments).forEach(segment => {
        if (segment.services[unitType]) {
          // Services are organized as: [unitType][serviceCategory] -> ServiceItem[]
          const servicesByCategory = segment.services[unitType];
          Object.values(servicesByCategory).forEach(serviceArray => {
            allServices.push(...serviceArray);
          });
        }
      });
    });
  });
  
  console.log(`📊 Found ${allServices.length} total services for ${unitType}`);
  return allServices;
}

// ========================== Delta Management Interface ==========================

/**
 * Interface for managing service deletion and re-addition delta flow.
 * This handles the complete deletion of previously confirmed services,
 * then selective re-addition of currently selected services.
 */
export interface ServiceDeltaManager {
  /** Previously confirmed services that need to be deleted */
  previouslyConfirmedServices: ServiceItem[];
  /** Currently selected services to be re-added after deletion */
  currentlySelectedServices: ServiceItem[];
  /** Checkout ID for API calls */
  checkoutId: string;
  /** Current processing state */
  processingState: ServiceDeltaProcessingState;
  /** Last API response */
  lastResponse?: any;
}

/**
 * Processing state for the delta flow
 */
export type ServiceDeltaProcessingState = 
  | 'idle'
  | 'deleting-all'
  | 'deletion-completed'
  | 'adding-selected'
  | 'completed'
  | 'error';

/**
 * Configuration for delta flow execution
 */
export interface ServiceDeltaConfig {
  /** Whether to enable comprehensive logging */
  enableLogging?: boolean;
  /** Maximum retry attempts for API calls */
  maxRetries?: number;
  /** Delay between retry attempts (ms) */
  retryDelay?: number;
}

/**
 * Result of a delta flow operation
 */
export interface ServiceDeltaResult {
  /** Whether the entire flow was successful */
  success: boolean;
  /** Final state after processing */
  finalState: ServiceDeltaProcessingState;
  /** Response from the final API call */
  finalResponse?: any;
  /** Any error that occurred */
  error?: string;
  /** Services that were successfully processed */
  processedServices: ServiceItem[];
}

