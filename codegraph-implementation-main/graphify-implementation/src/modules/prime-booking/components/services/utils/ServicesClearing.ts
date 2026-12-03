/**
 * Services Clearing Utility
 * Handles clearing of all service-related states when new/modify search is triggered
 */

interface ClearServicesOptions {
  clearServiceSelections?: boolean;
  clearConfirmedServices?: boolean;
  clearServicesPricing?: boolean;
  clearAPIResponses?: boolean;
  resetActiveTab?: boolean;
  enableLogging?: boolean;
  operationType: 'new-search' | 'modify-search' | 'manual';
}

/**
 * Clear all service-related states across domains/seats-and-services
 */
export const clearAllServiceStates = (options: ClearServicesOptions): boolean => {
  const {
    clearServiceSelections = true,
    clearConfirmedServices = true,
    clearServicesPricing = true,
    clearAPIResponses = true,
    resetActiveTab = true,
    enableLogging = true,
    operationType
  } = options;

  let success = true;

  if (enableLogging) {
    console.log(`🧹 === SERVICES CLEARING STARTED ===`);
    console.log(`📋 Operation Type: ${operationType.toUpperCase()}`);
    console.log(`⏰ Timestamp: ${new Date().toISOString()}`);
    console.log(`🎯 Clear Service Selections: ${clearServiceSelections}`);
    console.log(`🎯 Clear Confirmed Services: ${clearConfirmedServices}`);
    console.log(`🎯 Clear Services Pricing: ${clearServicesPricing}`);
    console.log(`🎯 Clear API Responses: ${clearAPIResponses}`);
    console.log(`🎯 Reset Active Tab: ${resetActiveTab}`);
  }

  try {
    // Clear service selections from seat-service-store
    if (clearServiceSelections) {
      try {
        const { useSeatServiceStore } = require('@/modules/prime-booking/components/services/store/seat-service-store');
        const store = useSeatServiceStore.getState();
        
        // Clear all passenger service selections
        store.clearAllServiceSelections();
        
        if (enableLogging) {
          console.log('✅ Service selections cleared successfully');
        }
      } catch (error) {
        success = false;
        if (enableLogging) {
          console.error('❌ Failed to clear service selections:', error);
        }
      }
    }

    // Clear confirmed services in cart
    if (clearConfirmedServices) {
      try {
        const { useSeatServiceStore } = require('@/modules/prime-booking/components/services/store/seat-service-store');
        const store = useSeatServiceStore.getState();
        
        // Clear services confirmed in cart flag
        store.setServicesConfirmedInCart(false);
        
        // Clear confirmed passenger services data
        useSeatServiceStore.setState({
          confirmedPassengerServices: {}
        });
        
        if (enableLogging) {
          console.log('✅ Confirmed services cleared successfully');
        }
      } catch (error) {
        success = false;
        if (enableLogging) {
          console.error('❌ Failed to clear confirmed services:', error);
        }
      }
    }

    // Clear services store pricing and response data
    if (clearServicesPricing || clearAPIResponses) {
      try {
        const { useServicesStore } = require('@/modules/prime-booking/components/services/store/servicesStore');
        
        if (clearAPIResponses) {
          // Clear API responses which contain pricing data
          const store = useServicesStore.getState();
          if (store.clearAllResponses) {
            store.clearAllResponses();
          }
        }
        
        // Reset services store to initial state
        useServicesStore.setState({
          selectedServices: {},
          boundLevelServices: {},
          flightLevelServices: {},
          servicesResponse: {}
        });
        
        if (enableLogging) {
          console.log('✅ Services store pricing and responses cleared successfully');
        }
      } catch (error) {
        if (enableLogging) {
          console.warn('⚠️ Services store not available or failed to clear:', error);
        }
        // Don't mark as failure since this might not always be available
      }
    }

    // Reset active tab to default "seats"
    if (resetActiveTab) {
      try {
        const { useSeatServiceStore } = require('@/modules/prime-booking/components/services/store/seat-service-store');
        const store = useSeatServiceStore.getState();
        
        store.setActiveTab("seats");
        
        if (enableLogging) {
          console.log('✅ Active tab reset to "seats"');
        }
      } catch (error) {
        if (enableLogging) {
          console.warn('⚠️ Failed to reset active tab:', error);
        }
      }
    }

    // Clear seat map store
    try {
      const { useSeatMapStore } = require('@/modules/prime-booking/components/services/store/seatmapsStore');
      useSeatMapStore.getState().resetStoreForNewSearch();
      
      if (enableLogging) {
        console.log('✅ Seat map store cleared successfully');
      }
    } catch (error) {
      success = false;
      if (enableLogging) {
        console.error('❌ Failed to clear seat map store:', error);
      }
    }

    if (enableLogging) {
      if (success) {
        console.log(`🎉 === SERVICES CLEARING COMPLETED FOR: ${operationType.toUpperCase()} ===`);
        console.log(`💰 All service prices reset to 0`);
        console.log(`🛒 Service cart data cleared`);
        console.log(`📑 Service tabs reset to initial state`);
      } else {
        console.log(`❌ === SERVICES CLEARING FAILED FOR: ${operationType.toUpperCase()} ===`);
      }
    }

  } catch (error) {
    success = false;
    if (enableLogging) {
      console.error(`❌ Unexpected error during services clearing:`, error);
    }
  }

  return success;
};

/**
 * Clear services for new search operation
 */
export const clearForNewSearch = (): boolean => {
  return clearAllServiceStates({
    operationType: 'new-search',
    clearServiceSelections: true,
    clearConfirmedServices: true,
    clearServicesPricing: true,
    clearAPIResponses: true,
    resetActiveTab: true,
    enableLogging: true
  });
};

/**
 * Clear services for modify search operation
 */
export const clearForModifySearch = (): boolean => {
  return clearAllServiceStates({
    operationType: 'modify-search',
    clearServiceSelections: true,
    clearConfirmedServices: true,
    clearServicesPricing: true,
    clearAPIResponses: true,
    resetActiveTab: true,
    enableLogging: true
  });
};

/**
 * Manual clearing of services (e.g., user triggered)
 */
export const clearServicesManually = (): boolean => {
  return clearAllServiceStates({
    operationType: 'manual',
    clearServiceSelections: true,
    clearConfirmedServices: true,
    clearServicesPricing: true,
    clearAPIResponses: true,
    resetActiveTab: true,
    enableLogging: true
  });
};