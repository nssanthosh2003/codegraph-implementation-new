export {
  findSeatByCoordinates,
  findFacilityByCoordinates,
  isExitRowPosition,
  getCurrencySymbol,
  getFacilityIcon,
  getPassengerInitials,
  transformSeatData,
  getColumnLabelForPosition
} from './seatUtils';
export {
  getWingAreaRowStyle,
  getDesignSystemSeatType,
  shouldShowCurrencySymbol,
  getSeatText
} from './seatTypeUtils';
export {
  handleSeatSelection,
  getPassengerForSeat,
  isSeatTrulyBlocked
} from './passengerAssignmentUtils';
export {
  createHighlightSuggestedSeats,
  createClearSuggestedSeats,
  getCurrentSuggestedSeats,
  isSeatCurrentlyHighlighted
} from './seatSuggestionUtils';
export {
  isSeatHighlighted,
  getNextEligiblePassenger,
  shouldAdvancePassenger,
  getPassengersWithoutSeats,
  createAdvancedHighlightSuggestedSeats
} from './passengerAdvancementUtils';
export { useScrollHandling } from '../hooks/useScrollHandling';
export {
  mapUnitTypeToTabName,
  mapServiceTypeToTabName,
  getServiceTabName,
  groupServicesByTabName,
  createCartDisplayString,
  createServiceSelectionWithTabName,
  getServicesByFlightId,
  getFlightIdsFromSelections
} from './cart-service-utils';
// New enhanced service cart functions with detailed logging and API integration
export {
  servicesAddToCart,
  addToCart,
  getAllSelectedServicesAsCartItems,
  handleServicesSubmission,
  addServicesToCartDisplay,
  servicesCartDelete,
  type CartServiceItem
} from './services-cart-functions';

// Cart verification utilities  
export {
  verifyCartIntegration,
  debugCartState,
  addTestServiceToCart
} from './cart-verification';

// Cart state validator - prevents confirmCheckout failures (SCCC0003 errors)
export {
  validateCartState,
  cleanCartState,
  validatePreCheckout,
  type CartValidationResult,
  type CartService
} from './cart-state-validator';

// New cart and passenger page synchronization functions
export {
  removeServiceFromCartAndPassengerPage,
  forceCartDisplayRefresh,
  forceClearServiceCheckboxes,
  completeServiceDeletionWorkflow
} from './cart-passenger-sync';
// Edit mode processor for enhanced service change tracking
export {
  EditModeProcessor,
  exampleUsage
} from './edit-mode-processor';
// Edit mode test functions
/*
export {
  editModeTests,
  testEditModeWorkflow,
  testIndividualFunctions,
  simulateRealUserWorkflow,
  quickConsoleTest,
  demonstrateDeleteAPIFormat
} from './edit-mode-tests';
*/
// Delete API format verification
/*
export {
  deleteAPIVerification,
  verifyDeleteAPIFormat,
  showFormatComparison
} from './delete-api-format-test';
*/
// Debug delete API tools
/*
export {
  deleteAPIDebug,
  testDeleteAPIFormat,
  testIncorrectFormat,
  showExpectedWireFormat
} from './debug-delete-api';
*/
// Delete API input validation
/*
export {
  deleteAPIValidator,
  validateDeleteInput,
  safeDeleteServices,
  isValidDeleteInput
} from './delete-api-validator';
*/
// Delete API test suite
/*
export {
  deleteAPITestSuite,
  runDeleteAPITests,
  quickDeleteTest
} from './delete-api-test-suite';
*/

// ===== EDIT FLOW VALIDATION UTILITIES =====

// Edit workflow validator and enhanced processor
export {
  EditFlowValidator,
  quickValidateEditFlow,
  quickTestEditFlow,
  processEditContinueButtonEnhanced
} from './edit-flow-validator';