/**
 * Test Runner for Multi-Passenger Flow
 * Run this to see the console output of the flow logic
 */

import { testMultiPassengerFlow, initializeFlowFromState, determineButtonState, addServiceSelection, buildFinalAPIRequest, simulateAddServicesAPI } from './multi-passenger-flow';

/**
 * Run all tests to see console output
 */
export function runAllFlowTests(): void {
  console.log('🎪 ========================================');
  console.log('🎪     MULTI-PASSENGER FLOW TESTS     ');
  console.log('🎪 ========================================\n');

  // Test 1: Basic flow simulation
  console.log('TEST 1: Full Flow Simulation');
  console.log('═'.repeat(40));
  testMultiPassengerFlow();

  // Test 2: Button state detection
  console.log('\n\nTEST 2: Button State Detection');
  console.log('═'.repeat(40));
  testButtonStates();

  // Test 3: API request building
  console.log('\n\nTEST 3: API Request Building');
  console.log('═'.repeat(40));
  testAPIRequestBuilding();

  // Test 4: Error scenarios
  console.log('\n\nTEST 4: Error Scenarios');
  console.log('═'.repeat(40));
  testErrorScenarios();

  console.log('\n🎪 ========================================');
  console.log('🎪           ALL TESTS COMPLETE           ');
  console.log('🎪 ========================================');
}

/**
 * Test button state logic in different scenarios
 */
function testButtonStates(): void {
  const passengers = [
    { id: 'P1', type: 'ADT' },
    { id: 'P2', type: 'ADT' },
    { id: 'P3', type: 'CHD' }
  ];
  
  const flightLegs = [
    { id: 'F1', flightNumber: 'AB123' },
    { id: 'F2', flightNumber: 'AB456' }
  ];

  // Scenario 1: P1, F1 (should be "Next Flight")
  console.log('📊 SCENARIO 1: First passenger, first flight');
  let context = initializeFlowFromState(passengers, flightLegs, 'P1', 'F1', 'wifi');
  let buttonState = determineButtonState(context);
  console.log(`Expected: "Next Flight ✈️", Got: "${buttonState.buttonText}"\n`);

  // Scenario 2: P1, F2 (should be "Next Passenger")  
  console.log('📊 SCENARIO 2: First passenger, last flight');
  context = initializeFlowFromState(passengers, flightLegs, 'P1', 'F2', 'wifi');
  buttonState = determineButtonState(context);
  console.log(`Expected: "Next Passenger 👤", Got: "${buttonState.buttonText}"\n`);

  // Scenario 3: P3, F2 (should be "Continue")
  console.log('📊 SCENARIO 3: Last passenger, last flight');
  context = initializeFlowFromState(passengers, flightLegs, 'P3', 'F2', 'wifi');
  buttonState = determineButtonState(context);
  console.log(`Expected: "Continue ✅", Got: "${buttonState.buttonText}"\n`);
}

/**
 * Test API request building with sample data
 */
async function testAPIRequestBuilding(): void {
  const passengers = [
    { id: 'P1', type: 'ADT', firstName: 'John' },
    { id: 'P2', type: 'ADT', firstName: 'Jane' }
  ];
  
  const flightLegs = [
    { id: 'F1', flightNumber: 'AB123' },
    { id: 'F2', flightNumber: 'AB456' }
  ];

  let context = initializeFlowFromState(passengers, flightLegs, 'P1', 'F1', 'wifi');

  // Add some sample selections
  console.log('🛍️ Adding sample service selections...');
  
  context = addServiceSelection(context, {
    serviceId: 'wifi_basic',
    serviceName: 'WiFi Basic', 
    quantity: 1,
    price: 15
  });

  // Switch to P1, F2
  context.currentFlightLegIndex = 1;
  context = addServiceSelection(context, {
    serviceId: 'wifi_premium',
    serviceName: 'WiFi Premium',
    quantity: 1, 
    price: 25
  });

  // Switch to P2, F1
  context.currentPassengerIndex = 1;
  context.currentFlightLegIndex = 0; 
  context = addServiceSelection(context, {
    serviceId: 'wifi_basic',
    serviceName: 'WiFi Basic',
    quantity: 1,
    price: 15
  });

  // Build final API request
  const apiRequest = buildFinalAPIRequest(context, 'checkout_test_123');
  
  console.log('🚀 Testing API call...');
  const apiResult = await simulateAddServicesAPI(apiRequest);
  console.log('📊 API Result:', apiResult);
}

/**
 * Test error scenarios
 */
function testErrorScenarios(): void {
  const passengers = [{ id: 'P1', type: 'ADT' }];
  const flightLegs = [{ id: 'F1', flightNumber: 'AB123' }];

  console.log('❌ Testing with invalid passenger ID...');
  initializeFlowFromState(passengers, flightLegs, 'INVALID_P', 'F1', 'wifi');

  console.log('❌ Testing with invalid flight ID...');
  initializeFlowFromState(passengers, flightLegs, 'P1', 'INVALID_F', 'wifi');

  console.log('❌ Testing navigation beyond bounds...');
  let context = initializeFlowFromState(passengers, flightLegs, 'P1', 'F1', 'wifi');
  
  // Try to navigate to next flight when already on last flight
  context.currentFlightLegIndex = 0; // Already on last (only) flight
  import('./multi-passenger-flow').then(({ navigateToNextFlight }) => {
    navigateToNextFlight(context);
  });

  // Try to navigate to next passenger when already on last passenger  
  context.currentPassengerIndex = 0; // Already on last (only) passenger
  import('./multi-passenger-flow').then(({ navigateToNextPassenger }) => {
    navigateToNextPassenger(context);
  });
}

/**
 * Quick test function for browser console
 */
export function quickTest(): void {
  console.clear();
  console.log('🎯 QUICK MULTI-PASSENGER FLOW TEST');
  console.log('═'.repeat(50));
  testMultiPassengerFlow();
}