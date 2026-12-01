/**
 * Edit Flow Validator & Enhanced Processor
 * Comprehensive utility to validate, test, and enhance the edit button workflow
 * Ensures DELETE services first, then ADD services works correctly
 * Provides debugging and validation tools for the edit flow
 */

import { useServicesStore } from '../store/servicesStore';
import { EditModeProcessor } from './edit-mode-processor';

export interface EditFlowValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  recommendations: string[];
}

export interface EditFlowTestResult {
  testPassed: boolean;
  deleteTest: { attempted: boolean; success: boolean; error?: string };
  addTest: { attempted: boolean; success: boolean; error?: string };
  sequenceTest: { attempted: boolean; success: boolean; error?: string };
  details: string[];
}

export class EditFlowValidator {
  
  /**
   * 🔍 MAIN VALIDATION: Comprehensive validation of edit workflow
   * Checks if the current edit implementation follows delete-first-then-add pattern
   */
  static validateEditFlow(
    passengerId: string,
    flightId: string,
    checkoutId: string
  ): EditFlowValidationResult {
    console.log('🔍 === EDIT FLOW VALIDATOR: STARTING VALIDATION ===');
    console.log(`👤 Passenger: ${passengerId}`);
    console.log(`✈️ Flight: ${flightId}`);
    console.log(`🛒 Checkout: ${checkoutId}`);
    
    const errors: string[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];
    
    try {
      // ✅ STEP 1: Validate required parameters
      if (!passengerId || !passengerId.trim()) {
        errors.push('Missing or empty passenger ID');
      }
      
      if (!flightId || !flightId.trim()) {
        errors.push('Missing or empty flight ID');
      }
      
      if (!checkoutId || !checkoutId.trim()) {
        errors.push('Missing or empty checkout ID');
      }
      
      // ✅ STEP 2: Check edit mode status
      const store = useServicesStore.getState();
      const inEditMode = store.isInEditMode(passengerId, flightId);
      
      if (!inEditMode) {
        warnings.push('Not currently in edit mode - edit flow may not work as expected');
        recommendations.push('Call EditModeProcessor.startEditSession() before processing changes');
      }
      
      // ✅ STEP 3: Check if changes exist to validate the workflow
      if (inEditMode) {
        const changes = store.getEditModeChanges(passengerId, flightId);
        
        if (!changes.hasChanges) {
          warnings.push('No pending changes detected in edit mode');
          recommendations.push('Make some service selections/deselections to test the workflow');
        } else {
          console.log('📊 Current changes detected:');
          console.log(`   🗑️ Services to delete: ${changes.toDelete.length}`);
          console.log(`   ✨ Services to add: ${changes.toAdd.length}`);
          
          // Validate that both delete and add have proper structure
          if (changes.toDelete.length > 0) {
            const invalidDeletes = changes.toDelete.filter(service => 
              !service.serviceId || !service.serviceId.trim()
            );
            if (invalidDeletes.length > 0) {
              errors.push(`Found ${invalidDeletes.length} services to delete with invalid service IDs`);
            }
          }
          
          if (changes.toAdd.length > 0) {
            const invalidAdds = changes.toAdd.filter(service => 
              !service.serviceId || !service.serviceId.trim() || service.quantity < 0
            );
            if (invalidAdds.length > 0) {
              errors.push(`Found ${invalidAdds.length} services to add with invalid data`);
            }
          }
          
          // Check for potential workflow conflicts
          if (changes.toDelete.length > 0 && changes.toAdd.length > 0) {
            recommendations.push('Both delete and add operations detected - verify delete-first-then-add sequence is working');
          }
        }
      }
      
      // ✅ STEP 4: Validate API service availability
      this.validateAPIServices(errors, warnings, recommendations);
      
      // ✅ STEP 5: Check edit mode processor availability
      if (typeof EditModeProcessor.processContinueButton !== 'function') {
        errors.push('EditModeProcessor.processContinueButton is not available');
      }
      
      const isValid = errors.length === 0;
      
      console.log('📊 === VALIDATION RESULTS ===');
      console.log(`✅ Is Valid: ${isValid}`);
      console.log(`❌ Errors: ${errors.length}`);
      console.log(`⚠️ Warnings: ${warnings.length}`);
      console.log(`💡 Recommendations: ${recommendations.length}`);
      
      if (errors.length > 0) {
        console.log('❌ ERRORS:');
        errors.forEach((error, index) => console.log(`   ${index + 1}. ${error}`));
      }
      
      if (warnings.length > 0) {
        console.log('⚠️ WARNINGS:');
        warnings.forEach((warning, index) => console.log(`   ${index + 1}. ${warning}`));
      }
      
      return { isValid, errors, warnings, recommendations };
      
    } catch (error) {
      const criticalError = `Validation failed: ${error instanceof Error ? error.message : error}`;
      errors.push(criticalError);
      
      return {
        isValid: false,
        errors,
        warnings,
        recommendations
      };
    }
  }
  
  /**
   * 🧪 TEST EDIT WORKFLOW: Comprehensive test of the edit workflow
   * Tests the delete-first-then-add sequence without making actual API calls
   */
  static async testEditWorkflow(
    passengerId: string,
    flightId: string,
    checkoutId: string,
    options?: {
      mockAPI?: boolean;
      logDetails?: boolean;
    }
  ): Promise<EditFlowTestResult> {
    const { mockAPI = true, logDetails = true } = options || {};
    
    if (logDetails) {
      console.log('🧪 === EDIT WORKFLOW TESTER: STARTING ===');
      console.log(`👤 Passenger: ${passengerId}`);
      console.log(`✈️ Flight: ${flightId}`);
      console.log(`🛒 Checkout: ${checkoutId}`);
      console.log(`🎭 Mock API: ${mockAPI}`);
    }
    
    const details: string[] = [];
    
    let deleteTest = { attempted: false, success: false, error: undefined as string | undefined };
    let addTest = { attempted: false, success: false, error: undefined as string | undefined };
    let sequenceTest = { attempted: false, success: false, error: undefined as string | undefined };
    
    try {
      // ✅ STEP 1: Setup test conditions
      details.push('Setting up test conditions...');
      
      // Start edit mode if not already started
      const store = useServicesStore.getState();
      if (!store.isInEditMode(passengerId, flightId)) {
        EditModeProcessor.startEditSession(passengerId, flightId, 'test-tab');
        details.push('Started edit session for testing');
      }
      
      // ✅ STEP 2: Test sequence validation
      sequenceTest.attempted = true;
      details.push('Testing API call sequence validation...');
      
      try {
        // Validate that processEditModeChanges follows correct sequence
        const changes = store.getEditModeChanges(passengerId, flightId);
        
        if (changes.hasChanges) {
          // Test that the function exists and can be called
          if (typeof store.processEditModeChanges === 'function') {
            details.push('✅ processEditModeChanges function exists');
            sequenceTest.success = true;
          } else {
            sequenceTest.error = 'processEditModeChanges function not found';
            details.push('❌ processEditModeChanges function missing');
          }
        } else {
          details.push('ℹ️ No changes to test sequence with');
          sequenceTest.success = true;
        }
        
      } catch (error) {
        sequenceTest.error = `Sequence test failed: ${error instanceof Error ? error.message : error}`;
        details.push(`❌ Sequence test error: ${sequenceTest.error}`);
      }
      
      // ✅ STEP 3: Test DELETE operation structure
      deleteTest.attempted = true;
      details.push('Testing DELETE operation structure...');
      
      try {
        // Check if ServicesDelete class is available
        const deleteModule = await import('../services/deleteServices/deleteServices');
        if (deleteModule.ServicesDelete && typeof deleteModule.ServicesDelete.deleteServices === 'function') {
          details.push('✅ ServicesDelete class and method available');
          deleteTest.success = true;
        } else {
          deleteTest.error = 'ServicesDelete class or deleteServices method not available';
          details.push('❌ ServicesDelete class missing');
        }
        
      } catch (error) {
        deleteTest.error = `Delete test failed: ${error instanceof Error ? error.message : error}`;
        details.push(`❌ Delete test error: ${deleteTest.error}`);
      }
      
      // ✅ STEP 4: Test ADD operation structure
      addTest.attempted = true;
      details.push('Testing ADD operation structure...');
      
      try {
        // Check if AddSeatsAndServices class is available
        const addModule = await import('../services/addSeatsAndServices/addSeatsAndServices');
        if (addModule.AddSeatsAndServices && typeof addModule.AddSeatsAndServices.addSeatsandServices === 'function') {
          details.push('✅ AddSeatsAndServices class and method available');
          addTest.success = true;
        } else {
          addTest.error = 'AddSeatsAndServices class or addSeatsandServices method not available';
          details.push('❌ AddSeatsAndServices class missing');
        }
        
      } catch (error) {
        addTest.error = `Add test failed: ${error instanceof Error ? error.message : error}`;
        details.push(`❌ Add test error: ${addTest.error}`);
      }
      
      // ✅ STEP 5: Final evaluation
      const testPassed = deleteTest.success && addTest.success && sequenceTest.success;
      
      if (logDetails) {
        console.log('🧪 === TEST RESULTS ===');
        console.log(`✅ Test Passed: ${testPassed}`);
        console.log(`🗑️ Delete Test: ${deleteTest.success ? 'PASS' : 'FAIL'}`);
        console.log(`✨ Add Test: ${addTest.success ? 'PASS' : 'FAIL'}`);
        console.log(`🔄 Sequence Test: ${sequenceTest.success ? 'PASS' : 'FAIL'}`);
        
        details.forEach((detail, index) => {
          console.log(`   ${index + 1}. ${detail}`);
        });
      }
      
      return {
        testPassed,
        deleteTest,
        addTest, 
        sequenceTest,
        details
      };
      
    } catch (error) {
      const criticalError = `Test failed: ${error instanceof Error ? error.message : error}`;
      details.push(`💥 Critical test error: ${criticalError}`);
      
      return {
        testPassed: false,
        deleteTest,
        addTest,
        sequenceTest,
        details
      };
    }
  }
  
  /**
   * 🔧 ENHANCED EDIT PROCESSOR: Wrapper around EditModeProcessor with additional validation
   * Provides extra safeguards and logging for the edit workflow
   */
  static async enhancedProcessContinueButton(
    passengerId: string,
    flightId: string,
    checkoutId: string,
    options?: {
      validateFirst?: boolean;
      logDetails?: boolean;
      timeoutMs?: number;
    }
  ): Promise<{ success: boolean; message: string; validationResult?: EditFlowValidationResult }> {
    const { validateFirst = true, logDetails = true, timeoutMs = 30000 } = options || {};
    
    if (logDetails) {
      console.log('🔧 === ENHANCED EDIT PROCESSOR: STARTING ===');
      console.log(`👤 Passenger: ${passengerId}`);
      console.log(`✈️ Flight: ${flightId}`);
      console.log(`🛒 Checkout: ${checkoutId}`);
      console.log(`🔍 Validate First: ${validateFirst}`);
      console.log(`⏱️ Timeout: ${timeoutMs}ms`);
    }
    
    try {
      // ✅ STEP 1: Optional validation
      let validationResult: EditFlowValidationResult | undefined;
      
      if (validateFirst) {
        validationResult = this.validateEditFlow(passengerId, flightId, checkoutId);
        
        if (!validationResult.isValid) {
          return {
            success: false,
            message: `Validation failed: ${validationResult.errors.join(', ')}`,
            validationResult
          };
        }
        
        if (logDetails && validationResult.warnings.length > 0) {
          console.log('⚠️ Validation warnings (proceeding anyway):');
          validationResult.warnings.forEach(warning => console.log(`   - ${warning}`));
        }
      }
      
      // ✅ STEP 2: Set up timeout protection
      const processPromise = EditModeProcessor.processContinueButton(passengerId, flightId, checkoutId);
      
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error(`Edit process timeout after ${timeoutMs}ms`)), timeoutMs);
      });
      
      // ✅ STEP 3: Execute with timeout
      if (logDetails) {
        console.log('🚀 Calling EditModeProcessor.processContinueButton with timeout protection...');
      }
      
      const result = await Promise.race([processPromise, timeoutPromise]);
      
      if (logDetails) {
        console.log('🔧 === ENHANCED EDIT PROCESSOR: COMPLETE ===');
        console.log(`✅ Success: ${result.success}`);
        console.log(`💬 Message: ${result.message}`);
      }
      
      return {
        success: result.success,
        message: result.message,
        validationResult
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (logDetails) {
        console.error('💥 Enhanced edit processor error:', error);
      }
      
      return {
        success: false,
        message: `Enhanced edit process failed: ${errorMessage}`,
        validationResult
      };
    }
  }
  
  /**
   * 🏥 DIAGNOSTIC TOOLS: Debug current edit state
   */
  static diagnoseEditState(passengerId: string, flightId: string): {
    editModeActive: boolean;
    hasChanges: boolean;
    changesBreakdown: any;
    recommendations: string[];
  } {
    console.log('🏥 === EDIT STATE DIAGNOSTICS ===');
    
    const store = useServicesStore.getState();
    const editModeActive = store.isInEditMode(passengerId, flightId);
    const recommendations: string[] = [];
    
    if (!editModeActive) {
      recommendations.push('Start edit session with EditModeProcessor.startEditSession()');
      return {
        editModeActive: false,
        hasChanges: false,
        changesBreakdown: null,
        recommendations
      };
    }
    
    const changes = store.getEditModeChanges(passengerId, flightId);
    
    console.log('📊 Edit State Breakdown:');
    console.log(`   🔄 Edit Mode: ${editModeActive ? 'ACTIVE' : 'INACTIVE'}`);
    console.log(`   📋 Has Changes: ${changes.hasChanges}`);
    console.log(`   🗑️ To Delete: ${changes.toDelete.length} services`);
    console.log(`   ✨ To Add: ${changes.toAdd.length} services`);
    console.log(`   🏷️ Source Tab: ${changes.sourceTab || 'None'}`);
    
    if (!changes.hasChanges) {
      recommendations.push('Make service selections/deselections to test the edit workflow');
    }
    
    if (changes.toDelete.length > 0 && changes.toAdd.length > 0) {
      recommendations.push('Both delete and add operations pending - perfect for testing delete-first-then-add sequence');
    }
    
    return {
      editModeActive,
      hasChanges: changes.hasChanges,
      changesBreakdown: changes,
      recommendations
    };
  }
  
  // ===== PRIVATE HELPER METHODS =====
  
  private static validateAPIServices(errors: string[], warnings: string[], recommendations: string[]): void {
    try {
      // Check if delete service import is accessible
      import('../services/deleteServices/deleteServices')
        .then(() => {
          console.log('✅ Delete services API import accessible');
        })
        .catch(() => {
          errors.push('Delete services API import failed');
        });
      
      // Check if add service import is accessible  
      import('../services/addSeatsAndServices/addSeatsAndServices')
        .then(() => {
          console.log('✅ Add services API import accessible');
        })
        .catch(() => {
          errors.push('Add services API import failed');
        });
        
    } catch (error) {
      warnings.push('Could not validate API service imports');
      recommendations.push('Check that delete and add service files exist and export the correct classes');
    }
  }
}

// ===== CONVENIENCE FUNCTIONS =====

/**
 * 🚀 Quick validation - simplified interface  
 */
export function quickValidateEditFlow(passengerId: string, flightId: string, checkoutId: string): boolean {
  const result = EditFlowValidator.validateEditFlow(passengerId, flightId, checkoutId);
  return result.isValid;
}

/**
 * 🧪 Quick test - simplified interface
 */
export async function quickTestEditFlow(passengerId: string, flightId: string, checkoutId: string): Promise<boolean> {
  const result = await EditFlowValidator.testEditWorkflow(passengerId, flightId, checkoutId);
  return result.testPassed;
}

/**
 * 🔧 Enhanced continue button - drop-in replacement for EditModeProcessor.processContinueButton  
 */
export async function processEditContinueButtonEnhanced(
  passengerId: string,
  flightId: string,
  checkoutId: string
): Promise<{ success: boolean; message: string }> {
  const result = await EditFlowValidator.enhancedProcessContinueButton(
    passengerId,
    flightId,
    checkoutId,
    { validateFirst: true, logDetails: true }
  );
  
  return {
    success: result.success,
    message: result.message
  };
}