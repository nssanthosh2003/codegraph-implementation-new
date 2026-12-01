/**
 * Multi-Passenger Service Selection Flow Utilities
 * Handles navigation and button logic for multi-passenger, multi-flight service selection
 */

export interface Passenger {
  id: string;
  type: string;
  firstName?: string;
  lastName?: string;
}

export interface FlightLeg {
  id: string;
  flightNumber?: string;
  origin?: string;
  destination?: string;
}

export interface ServiceSelection {
  passengerId: string;
  flightId: string;
  serviceId: string;
  serviceName: string;
  quantity: number;
  price: number;
  tab: string;
}

export interface FlowContext {
  passengers: Passenger[];
  flightLegs: FlightLeg[];
  currentPassengerIndex: number;
  currentFlightLegIndex: number;
  activeTab: string;
  allSelections: ServiceSelection[];
}

/**
 * 1. Determine button text and action based on current flow state
 */
export function determineButtonState(context: FlowContext): {
  buttonText: string;
  buttonAction: 'nextFlight' | 'nextPassenger' | 'continue';
  isLastPosition: boolean;
} {
  console.log('🎯 === DETERMINING BUTTON STATE ===');
  console.log('📊 Flow Context:');
  console.log(`   👤 Current Passenger: ${context.currentPassengerIndex + 1}/${context.passengers.length} (${context.passengers[context.currentPassengerIndex]?.id})`);
  console.log(`   ✈️ Current Flight: ${context.currentFlightLegIndex + 1}/${context.flightLegs.length} (${context.flightLegs[context.currentFlightLegIndex]?.id})`);
  console.log(`   🏷️ Active Tab: ${context.activeTab}`);
  console.log(`   📦 Total Selections: ${context.allSelections.length}`);
  
  const isLastFlightLeg = context.currentFlightLegIndex === context.flightLegs.length - 1;
  const isLastPassenger = context.currentPassengerIndex === context.passengers.length - 1;
  
  console.log('🔍 State Analysis:');
  console.log(`   🏁 Is Last Flight Leg: ${isLastFlightLeg} (${context.currentFlightLegIndex} === ${context.flightLegs.length - 1})`);
  console.log(`   🏁 Is Last Passenger: ${isLastPassenger} (${context.currentPassengerIndex} === ${context.passengers.length - 1})`);
  
  let buttonText: string;
  let buttonAction: 'nextFlight' | 'nextPassenger' | 'continue';
  let isLastPosition = false;
  
  // NEW LOGIC: Always show "Continue" button for services (no Next Passenger button)
  if (isLastFlightLeg) {
    // Always show "Continue" on last flight leg
    buttonText = "Continue";
    buttonAction = 'continue';
    
    if (isLastPassenger) {
      // Last passenger: Send ALL passengers' data for this tab, move to next tab
      isLastPosition = true;
      console.log('🚀 Decision: Last passenger - Send ALL passengers data for current tab, move to next tab');
    } else {
      // Not last passenger: Send current passenger's data, move to next passenger  
      console.log('🚀 Decision: Continue with current passenger - Send this passenger data, move to next passenger');
    }
  } else {
    // Not last flight leg: move to next flight
    buttonText = "Next Flight";
    buttonAction = 'nextFlight';
    console.log('✈️ Decision: Move to next flight leg (same passenger, same tab)');
    console.log(`   📍 Will move from flight ${context.currentFlightLegIndex + 1} to flight ${context.currentFlightLegIndex + 2}`);
  }
  
  console.log(`🎯 RESULT: "${buttonText}" (Action: ${buttonAction})`);
  console.log(`🎯 Is Last Position: ${isLastPosition}`);
  console.log('🎯 === END BUTTON STATE DETERMINATION ===\n');
  
  return { buttonText, buttonAction, isLastPosition };
}

/**
 * 2. Navigate to next flight leg (same passenger, same tab)
 */
export function navigateToNextFlight(context: FlowContext): FlowContext {
  console.log('✈️ === NAVIGATING TO NEXT FLIGHT ===');
  console.log(`📍 Current: P${context.currentPassengerIndex + 1} → Flight ${context.currentFlightLegIndex + 1}`);
  
  if (context.currentFlightLegIndex < context.flightLegs.length - 1) {
    const newContext = {
      ...context,
      currentFlightLegIndex: context.currentFlightLegIndex + 1
    };
    
    console.log(`➡️ Moving to: P${newContext.currentPassengerIndex + 1} → Flight ${newContext.currentFlightLegIndex + 1}`);
    console.log(`✈️ New Flight: ${context.flightLegs[newContext.currentFlightLegIndex]?.id || 'Unknown'}`);
    console.log('✈️ === END FLIGHT NAVIGATION ===\n');
    
    return newContext;
  }
  
  console.error('❌ ERROR: Cannot navigate to next flight - already on last flight');
  console.log('✈️ === END FLIGHT NAVIGATION (ERROR) ===\n');
  return context;
}

/**
 * 3. Navigate to next passenger (same tab, first flight leg)
 */
export function navigateToNextPassenger(context: FlowContext): FlowContext {
  console.log('👤 === NAVIGATING TO NEXT PASSENGER ===');
  console.log(`📍 Current: P${context.currentPassengerIndex + 1} → Flight ${context.currentFlightLegIndex + 1}`);
  
  if (context.currentPassengerIndex < context.passengers.length - 1) {
    const newContext = {
      ...context,
      currentPassengerIndex: context.currentPassengerIndex + 1,
      currentFlightLegIndex: 0 // Reset to first flight leg
    };
    
    console.log(`➡️ Moving to: P${newContext.currentPassengerIndex + 1} → Flight 1`);
    console.log(`👤 New Passenger: ${context.passengers[newContext.currentPassengerIndex]?.id || 'Unknown'}`);
    console.log(`🏷️ Staying on Tab: ${context.activeTab}`);
    console.log(`🔄 Reset to first flight leg: ${context.flightLegs[0]?.id || 'Unknown'}`);
    console.log('👤 === END PASSENGER NAVIGATION ===\n');
    
    return newContext;
  }
  
  console.error('❌ ERROR: Cannot navigate to next passenger - already on last passenger');
  console.log('👤 === END PASSENGER NAVIGATION (ERROR) ===\n');
  return context;
}

/**
 * 4. Add service selection to the flow context
 */
export function addServiceSelection(
  context: FlowContext,
  selection: Omit<ServiceSelection, 'passengerId' | 'flightId' | 'tab'>
): FlowContext {
  console.log('📦 === ADDING SERVICE SELECTION ===');
  
  const currentPassenger = context.passengers[context.currentPassengerIndex];
  const currentFlightLeg = context.flightLegs[context.currentFlightLegIndex];
  
  const newSelection: ServiceSelection = {
    ...selection,
    passengerId: currentPassenger.id,
    flightId: currentFlightLeg.id,
    tab: context.activeTab
  };
  
  console.log('📦 Service Selection Details:');
  console.log(`   👤 Passenger: ${newSelection.passengerId}`);
  console.log(`   ✈️ Flight: ${newSelection.flightId}`);
  console.log(`   🏷️ Tab: ${newSelection.tab}`);
  console.log(`   🛍️ Service: ${newSelection.serviceName} (ID: ${newSelection.serviceId})`);
  console.log(`   🔢 Quantity: ${newSelection.quantity}`);
  console.log(`   💰 Price: $${newSelection.price}`);
  
  // Remove any existing selection for same passenger/flight/service combination
  const filteredSelections = context.allSelections.filter(
    existing => !(
      existing.passengerId === newSelection.passengerId &&
      existing.flightId === newSelection.flightId &&
      existing.serviceId === newSelection.serviceId
    )
  );
  
  const updatedSelections = [...filteredSelections, newSelection];
  
  console.log(`📊 Updated Selections Count: ${updatedSelections.length}`);
  console.log('📦 === END SERVICE SELECTION ADDITION ===\n');
  
  return {
    ...context,
    allSelections: updatedSelections
  };
}

/**
 * 5. Get all selections for current passenger and flight leg
 */
export function getCurrentSelections(context: FlowContext): ServiceSelection[] {
  const currentPassenger = context.passengers[context.currentPassengerIndex];
  const currentFlightLeg = context.flightLegs[context.currentFlightLegIndex];
  
  const selections = context.allSelections.filter(
    selection => 
      selection.passengerId === currentPassenger.id &&
      selection.flightId === currentFlightLeg.id &&
      selection.tab === context.activeTab
  );
  
  console.log('🔍 === GETTING CURRENT SELECTIONS ===');
  console.log(`📍 For: P${context.currentPassengerIndex + 1} → Flight ${context.currentFlightLegIndex + 1} → Tab: ${context.activeTab}`);
  console.log(`📦 Found ${selections.length} selections:`);
  
  selections.forEach((sel, index) => {
    console.log(`   ${index + 1}. ${sel.serviceName} (Qty: ${sel.quantity}, $${sel.price})`);
  });
  
  console.log('🔍 === END CURRENT SELECTIONS ===\n');
  return selections;
}

/**
 * 6. Build final API request with all passenger selections (formatted for AddSeatsAndServices API)
 */
export function buildFinalAPIRequest(
  context: FlowContext,
  checkoutId: string,
  activeTabFilter?: string // NEW: Optional active tab filter
): {
  checkoutId: string;
  traveller: Array<{
    id: string;
    services: Array<{
      quantity: number;
      id: string;
      inputs?: Array<{
        code: string;
        value: any;
      }>;
    }>;
  }>;
} {
  console.log('🚀 === BUILDING FINAL API REQUEST ===');
  console.log(`🆔 Checkout ID: ${checkoutId}`);
  console.log(`👥 Processing ${context.passengers.length} passengers`);
  console.log(`📦 Total selections: ${context.allSelections.length}`);
  
  // NEW: Log active tab filtering
  if (activeTabFilter) {
    console.log(`🎯 === ACTIVE TAB FILTERING ENABLED ===`);
    console.log(`📑 Active Tab Filter: ${activeTabFilter}`);
    console.log(`⚠️ ONLY ${activeTabFilter} services will be included in API request`);
  }
  
  // Group selections by passenger
  const passengerGroups: Record<string, ServiceSelection[]> = {};
  
  context.allSelections.forEach(selection => {
    // NEW: Filter by active tab if specified
    if (activeTabFilter) {
      const tabName = selection.tab?.toLowerCase();
      const filterName = activeTabFilter.toLowerCase();
      
      // Map tab names for filtering
      const tabMapping: Record<string, string[]> = {
        'meal': ['meal', 'meals'],
        'meals': ['meal', 'meals'],
        'wifi': ['wifi'],
        'extras': ['others', 'extras', 'other'],
        'others': ['others', 'extras', 'other'],
        'baggage': ['baggage', 'baggages'],
        'bundles': ['bundles', 'bundle']
      };
      
      const allowedNames = tabMapping[filterName] || [filterName];
      const isTabMatch = allowedNames.some(name => 
        tabName?.includes(name) || name.includes(tabName || '')
      );
      
      if (!isTabMatch) {
        console.log(`🚫 FILTERED OUT: Service "${selection.serviceName}" (tab: ${selection.tab}) - not matching active tab "${activeTabFilter}"`);
        return; // Skip this selection
      } else {
        console.log(`✅ INCLUDED: Service "${selection.serviceName}" (tab: ${selection.tab}) - matches active tab "${activeTabFilter}"`);
      }
    }
    
    if (!passengerGroups[selection.passengerId]) {
      passengerGroups[selection.passengerId] = [];
    }
    passengerGroups[selection.passengerId].push(selection);
  });
  
  const traveller = Object.entries(passengerGroups).map(([passengerId, selections]) => {
    console.log(`👤 Passenger ${passengerId}: ${selections.length} services`);
    
    const services = selections.map(sel => {
      console.log(`   📦 ${sel.serviceName} (ID: ${sel.serviceId}, Qty: ${sel.quantity}, Tab: ${sel.tab})`);
      return {
        quantity: sel.quantity,
        id: sel.serviceId,
        inputs: [] // Add any additional inputs if needed in the future
      };
    });
    
    return {
      id: passengerId,
      services
    };
  });
  
  const apiRequest = {
    checkoutId,
    traveller
  };
  
  console.log('🚀 FINAL API REQUEST SUMMARY:');
  console.log(`   👥 Passengers: ${traveller.length}`);
  console.log(`   📦 Total Services: ${traveller.reduce((total, p) => total + p.services.length, 0)}`);
  
  if (activeTabFilter) {
    console.log(`   🎯 Filtered for Active Tab: ${activeTabFilter}`);
    console.log(`   📑 Only ${activeTabFilter} services included`);
  }
  
  console.log('🚀 === END API REQUEST BUILD ===');
  return apiRequest;
}

/**
 * 7. Simulate API call success/failure
 */
export async function simulateAddServicesAPI(apiRequest: any): Promise<{
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}> {
  console.log('🌐 === SIMULATING ADD SERVICES API CALL ===');
  console.log('📤 API Request:', JSON.stringify(apiRequest, null, 2));
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate 90% success rate
  const success = Math.random() > 0.1;
  
  if (success) {
    console.log('✅ API SUCCESS: Services added to cart');
    console.log('🛒 Cart updated with all passenger services');
    console.log('🌐 === END API SIMULATION (SUCCESS) ===\n');
    
    return {
      success: true,
      message: 'All services successfully added to cart',
      data: {
        cartId: 'cart_' + Date.now(),
        addedServices: apiRequest.summary.totalServices,
        totalAmount: apiRequest.summary.totalAmount
      }
    };
  } else {
    console.error('❌ API FAILURE: Failed to add services');
    console.error('💥 Error: Network timeout or server error');
    console.log('🌐 === END API SIMULATION (FAILURE) ===\n');
    
    return {
      success: false,
      message: 'Failed to add services to cart',
      error: 'Network timeout - please try again'
    };
  }
}

/**
 * 8. Test the entire flow with sample data
 */
export function testMultiPassengerFlow(): void {
  console.log('🧪 === TESTING MULTI-PASSENGER FLOW ===');
  
  // Sample data
  const passengers: Passenger[] = [
    { id: 'P1', type: 'ADT', firstName: 'John', lastName: 'Doe' },
    { id: 'P2', type: 'ADT', firstName: 'Jane', lastName: 'Doe' },
    { id: 'P3', type: 'CHD', firstName: 'Little', lastName: 'Doe' }
  ];
  
  const flightLegs: FlightLeg[] = [
    { id: 'F1', flightNumber: 'AB123', origin: 'NYC', destination: 'LAX' },
    { id: 'F2', flightNumber: 'AB456', origin: 'LAX', destination: 'SFO' }
  ];
  
  let context: FlowContext = {
    passengers,
    flightLegs,
    currentPassengerIndex: 0,
    currentFlightLegIndex: 0,
    activeTab: 'wifi',
    allSelections: []
  };
  
  console.log('🧪 === SIMULATION START ===');
  console.log('📋 Scenario: 3 passengers, 2 flights, WiFi tab');
  console.log('🎯 Starting with: P1 → Flight 1 → WiFi Tab\n');
  
  // Simulate progression through entire flow
  const steps = [
    'P1-F1-WiFi: Add WiFi Basic',
    'P1-F1 → P1-F2: Next Flight',
    'P1-F2-WiFi: Add WiFi Premium', 
    'P1-F2 → P2-F1: Next Passenger',
    'P2-F1-WiFi: Add WiFi Basic',
    'P2-F1 → P2-F2: Next Flight',
    'P2-F2-WiFi: Add WiFi Basic',
    'P2-F2 → P3-F1: Next Passenger',
    'P3-F1-WiFi: Skip (no selection)',
    'P3-F1 → P3-F2: Next Flight',
    'P3-F2-WiFi: Add WiFi Premium',
    'P3-F2: FINAL CONTINUE'
  ];
  
  steps.forEach((step, index) => {
    console.log(`\n🎬 STEP ${index + 1}: ${step}`);
    console.log('─'.repeat(50));
    
    const buttonState = determineButtonState(context);
    
    if (step.includes('Add WiFi')) {
      const serviceName = step.includes('Premium') ? 'WiFi Premium' : 'WiFi Basic';
      const price = step.includes('Premium') ? 25 : 15;
      
      context = addServiceSelection(context, {
        serviceId: `wifi_${serviceName.toLowerCase().replace(' ', '_')}`,
        serviceName,
        quantity: 1,
        price
      });
    }
    
    if (buttonState.buttonAction === 'nextFlight') {
      context = navigateToNextFlight(context);
    } else if (buttonState.buttonAction === 'nextPassenger') {
      context = navigateToNextPassenger(context);
    } else if (buttonState.buttonAction === 'continue') {
      console.log('🚀 FINAL CONTINUE - Building API request...');
      const apiRequest = buildFinalAPIRequest(context, 'checkout_123');
      console.log('✅ Ready to call addServices API');
    }
  });
  
  console.log('\n🧪 === SIMULATION COMPLETE ===');
}

/**
 * 9. Initialize flow context from current application state
 */
export function initializeFlowFromState(
  passengers: Passenger[],
  flightLegs: FlightLeg[],
  currentPassengerId: string,
  currentFlightLegId: string,
  activeTab: string,
  existingSelections: ServiceSelection[] = []
): FlowContext {
  console.log('🔧 === INITIALIZING FLOW FROM CURRENT STATE ===');
  console.log('🔧 Input validation:');
  console.log(`   👥 Passengers count: ${passengers.length}`);
  console.log(`   ✈️ Flight legs count: ${flightLegs.length}`);
  console.log(`   👤 Looking for passenger: ${currentPassengerId}`);
  console.log(`   ✈️ Looking for flight: ${currentFlightLegId}`);
  
  const currentPassengerIndex = passengers.findIndex(p => p.id === currentPassengerId);
  const currentFlightLegIndex = flightLegs.findIndex(f => f.id === currentFlightLegId);
  
  console.log('🔧 Index resolution:');
  console.log(`   👤 Passenger index: ${currentPassengerIndex} (found: ${currentPassengerIndex !== -1 ? 'YES' : 'NO'})`);
  console.log(`   ✈️ Flight leg index: ${currentFlightLegIndex} (found: ${currentFlightLegIndex !== -1 ? 'YES' : 'NO'})`);
  
  if (currentPassengerIndex === -1) {
    console.error(`❌ ERROR: Passenger ${currentPassengerId} not found in passengers list`);
    console.error('   Available passengers:', passengers.map(p => p.id));
  }
  
  if (currentFlightLegIndex === -1) {
    console.error(`❌ ERROR: Flight leg ${currentFlightLegId} not found in flight legs list`);
    console.error('   Available flights:', flightLegs.map(f => f.id));
  }
  
  const context: FlowContext = {
    passengers,
    flightLegs,
    currentPassengerIndex: Math.max(0, currentPassengerIndex),
    currentFlightLegIndex: Math.max(0, currentFlightLegIndex),
    activeTab,
    allSelections: existingSelections
  };
  
  console.log('🔧 Final Context:');
  console.log(`   👤 Current Passenger: ${context.passengers[context.currentPassengerIndex]?.id || 'Unknown'} (Index: ${context.currentPassengerIndex})`);
  console.log(`   ✈️ Current Flight: ${context.flightLegs[context.currentFlightLegIndex]?.id || 'Unknown'} (Index: ${context.currentFlightLegIndex})`);
  console.log(`   🏷️ Active Tab: ${context.activeTab}`);
  console.log(`   📦 Existing Selections: ${context.allSelections.length}`);
  console.log(`   📊 Total Passengers: ${context.passengers.length}`);
  console.log(`   📊 Total Flight Legs: ${context.flightLegs.length}`);
  
  // Immediate validation: call determineButtonState to see what it would show
  console.log('🔧 === IMMEDIATE BUTTON STATE CHECK ===');
  const buttonState = determineButtonState(context);
  console.log('🔧 Button state for this initialized context:', buttonState);
  console.log('🔧 === END INITIALIZATION ===\n');
  
  return context;
}