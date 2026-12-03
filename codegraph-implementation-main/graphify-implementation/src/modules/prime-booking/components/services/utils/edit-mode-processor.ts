/**
 * Edit Mode Processor Utility
 * Demonstrates how to use the enhanced services store with edit mode functionality
 * This file shows the complete workflow for edit mode operations
 */

import { useServicesStore } from '../store/servicesStore';

// Main edit mode workflow functions
export class EditModeProcessor {

  /**
   * Start edit mode when edit button is clicked
   * Call this when user clicks "Edit" button and redirects to services page
   */
  static startEditSession(passengerId: string, flightId: string, sourceTab?: string, confirmedServices?: any[]): void {
    console.log(`🔧 EDIT_MODE_PROCESSOR::startEditSession - Starting edit session`);
    console.log(`   Passenger: ${passengerId}`);
    console.log(`   Flight: ${flightId}`);
    console.log(`   Source Tab: ${sourceTab}`);
    console.log(`   Confirmed Services: ${confirmedServices ? confirmedServices.length : 'None provided'}`);
    
    // ✅ NEW: Convert confirmed services format if provided
    let baselineServices;
    if (confirmedServices && confirmedServices.length > 0) {
      baselineServices = confirmedServices.map(service => ({
        serviceId: service.serviceId || service.id,
        quantity: service.quantity || 1,
        inputs: service.inputs || []
      }));
      console.log(`🔄 Converted ${confirmedServices.length} confirmed services to baseline format`);
    }
    
    const store = useServicesStore.getState();
    store.startEditMode(passengerId, flightId, sourceTab, baselineServices);
    
    console.log(`✅ EDIT_MODE_PROCESSOR::startEditSession - Edit session started successfully`);
  }

  /**
   * Update service selection in edit mode
   * Call this whenever user checks/unchecks services in any tab
   */
  static updateServiceSelection(
    passengerId: string, 
    flightId: string, 
    serviceId: string, 
    quantity: number, 
    sourceTab?: string
  ): void {
    console.log(`🔄 EDIT_MODE_PROCESSOR::updateServiceSelection - Updating service selection`);
    console.log(`   Service ID: ${serviceId}`);
    console.log(`   Quantity: ${quantity}`);
    console.log(`   Source Tab: ${sourceTab}`);
    
    const store = useServicesStore.getState();
    
    // Check if in edit mode, if not start it automatically
    if (!store.isInEditMode(passengerId, flightId)) {
      console.log(`⚠️ EDIT_MODE_PROCESSOR::updateServiceSelection - Not in edit mode, starting it first`);
      this.startEditSession(passengerId, flightId, sourceTab);
    }
    
    // Update the selection
    store.updateSelectionInEditMode(passengerId, flightId, serviceId, quantity, sourceTab);
    
    console.log(`✅ EDIT_MODE_PROCESSOR::updateServiceSelection - Service selection updated`);
  }

  /**
   * Process continue button click in edit mode
   * Call this when user clicks "Continue" button after making changes
   */
  static async processContinueButton(
    passengerId: string, 
    flightId: string, 
    checkoutId: string
  ): Promise<{ success: boolean; message: string }> {
    console.log(`🚀 EDIT_MODE_PROCESSOR::processContinueButton - Processing continue button click`);
    console.log(`   Passenger: ${passengerId}`);
    console.log(`   Flight: ${flightId}`);
    console.log(`   Checkout ID: ${checkoutId}`);
    
    const store = useServicesStore.getState();
    
    // Check if in edit mode
    if (!store.isInEditMode(passengerId, flightId)) {
      console.log(`❌ EDIT_MODE_PROCESSOR::processContinueButton - Not in edit mode`);
      return {
        success: false,
        message: 'Not in edit mode. No changes to process.'
      };
    }
    
    // Get changes to process
    const changes = store.getEditModeChanges(passengerId, flightId);
    
    if (!changes.hasChanges) {
      console.log(`ℹ️ EDIT_MODE_PROCESSOR::processContinueButton - No changes detected`);
      // Exit edit mode even if no changes
      store.exitEditMode(passengerId, flightId);
      return {
        success: true,
        message: 'No changes to process. Edit mode exited.'
      };
    }
    
    console.log(`📋 EDIT_MODE_PROCESSOR::processContinueButton - Changes detected:`);
    console.log(`   To Delete: ${changes.toDelete.length} services`);
    console.log(`   To Add: ${changes.toAdd.length} services`);
    console.log(`   Source Tab: ${changes.sourceTab}`);
    
    // Process the changes via API calls
    try {
      const success = await store.processEditModeChanges(passengerId, flightId, checkoutId);
      
      if (success) {
        console.log(`🎉 EDIT_MODE_PROCESSOR::processContinueButton - Continue processing successful`);
        return {
          success: true,
          message: `Successfully processed ${changes.toDelete.length + changes.toAdd.length} service changes.`
        };
      } else {
        console.error(`❌ EDIT_MODE_PROCESSOR::processContinueButton - Continue processing failed`);
        return {
          success: false,
          message: 'Failed to process service changes. Please try again.'
        };
      }
      
    } catch (error) {
      console.error(`💥 EDIT_MODE_PROCESSOR::processContinueButton - Error during processing:`, error);
      return {
        success: false,
        message: `Error processing changes: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Check current edit mode status
   * Utility function to check if currently in edit mode
   */
  static getEditModeStatus(passengerId: string, flightId: string): {
    inEditMode: boolean;
    hasChanges: boolean;
    changesSummary?: any;
  } {
    console.log(`❓ EDIT_MODE_PROCESSOR::getEditModeStatus - Checking edit mode status`);
    
    const store = useServicesStore.getState();
    const inEditMode = store.isInEditMode(passengerId, flightId);
    
    if (!inEditMode) {
      console.log(`❌ EDIT_MODE_PROCESSOR::getEditModeStatus - Not in edit mode`);
      return {
        inEditMode: false,
        hasChanges: false
      };
    }
    
    const changes = store.getEditModeChanges(passengerId, flightId);
    
    console.log(`📊 EDIT_MODE_PROCESSOR::getEditModeStatus - Status:`, {
      inEditMode,
      hasChanges: changes.hasChanges,
      changesSummary: changes
    });
    
    return {
      inEditMode,
      hasChanges: changes.hasChanges,
      changesSummary: changes
    };
  }

  /**
   * Cancel edit mode without saving changes
   * Call this when user wants to cancel editing
   */
  static cancelEditMode(passengerId: string, flightId: string): void {
    console.log(`🚪 EDIT_MODE_PROCESSOR::cancelEditMode - Canceling edit mode`);
    
    const store = useServicesStore.getState();
    
    if (!store.isInEditMode(passengerId, flightId)) {
      console.log(`⚠️ EDIT_MODE_PROCESSOR::cancelEditMode - Not in edit mode`);
      return;
    }
    
    // Simply exit edit mode without processing changes
    store.exitEditMode(passengerId, flightId);
    
    console.log(`✅ EDIT_MODE_PROCESSOR::cancelEditMode - Edit mode canceled successfully`);
  }
}

// Example usage functions for testing
export const exampleUsage = {
  
  // Example: Starting edit mode when edit button clicked
  handleEditButtonClick: (passengerId: string, flightId: string, sourceTab: string) => {
    console.log(`📝 EXAMPLE::handleEditButtonClick - Edit button clicked`);
    EditModeProcessor.startEditSession(passengerId, flightId, sourceTab);
  },

  // Example: User selects a meal service
  handleMealSelection: (passengerId: string, flightId: string, mealServiceId: string, selected: boolean) => {
    console.log(`🍽️ EXAMPLE::handleMealSelection - Meal selection changed`);
    const quantity = selected ? 1 : 0;
    EditModeProcessor.updateServiceSelection(passengerId, flightId, mealServiceId, quantity, 'meals');
  },

  // Example: User selects wifi service
  handleWifiSelection: (passengerId: string, flightId: string, wifiServiceId: string, quantity: number) => {
    console.log(`📶 EXAMPLE::handleWifiSelection - WiFi selection changed`);
    EditModeProcessor.updateServiceSelection(passengerId, flightId, wifiServiceId, quantity, 'wifi');
  },

  // Example: Continue button clicked
  handleContinueClick: async (passengerId: string, flightId: string, checkoutId: string) => {
    console.log(`➡️ EXAMPLE::handleContinueClick - Continue button clicked`);
    const result = await EditModeProcessor.processContinueButton(passengerId, flightId, checkoutId);
    
    if (result.success) {
      console.log(`✅ Continue successful: ${result.message}`);
      // Navigate to next page or show success message
    } else {
      console.error(`❌ Continue failed: ${result.message}`);
      // Show error message to user
    }
    
    return result;
  }
};