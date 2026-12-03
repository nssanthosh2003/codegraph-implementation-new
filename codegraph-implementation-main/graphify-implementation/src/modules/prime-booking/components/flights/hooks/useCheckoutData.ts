import { useEffect } from 'react';
import { 
  useGlobalStore, 
  useCheckoutId, 
  useIsSecureFlight, 
  useGlobalStoreData 
} from '@/common/store/store/globalStore';

/**
 * Custom hook to access checkout data with automatic logging
 * 
 * @returns Object containing checkout data and store actions
 */
export function useCheckoutData() {
  // Option 1: Use specific selectors (recommended for performance)
  const checkoutId = useCheckoutId();
  const isSecureFlight = useIsSecureFlight();
  
  // Option 2: Use combined selector for multiple values
  const storeData = useGlobalStoreData();
  
  // Option 3: Direct store access (use sparingly)
  const { setCheckoutData, resetStore } = useGlobalStore();

  return {
    // Data
    checkoutId,
    isSecureFlight,
    storeData,
    
    // Actions
    setCheckoutData,
    resetStore,
    
    // Computed values
    hasCheckoutData: !!checkoutId,
    securityStatus: isSecureFlight ? 'Secure Flight Required' : 'Standard Flight'
  };
}

/**
 * Example Component demonstrating checkout data usage
 * 
 * This shows how any component can access and display the global checkout data
 */
export function CheckoutDataDisplay() {
  const {
    checkoutId,
    isSecureFlight,
    hasCheckoutData,
    securityStatus,
    resetStore
  } = useCheckoutData();

  if (!hasCheckoutData) {
    return (
      <div className="checkout-data-display">
        <p>No checkout data available</p>
        <small>Checkout data will appear after one-shot-cart API call</small>
      </div>
    );
  }

  return (
    <div className="checkout-data-display">
      <h3>Checkout Information</h3>
      
      <div className="checkout-details">
        <div className="checkout-item">
          <label>Checkout ID:</label>
          <span>{checkoutId}</span>
        </div>
        
        <div className="checkout-item">
          <label>Security Status:</label>
          <span className={isSecureFlight ? 'secure' : 'standard'}>
            {securityStatus}
          </span>
        </div>
        
        <div className="checkout-item">
          <label>Secure Flight Required:</label>
          <span>{isSecureFlight ? 'Yes' : 'No'}</span>
        </div>
      </div>

      <div className="checkout-actions">
        <button onClick={resetStore}>
          Reset Checkout Data
        </button>
      </div>
    </div>
  );
}

/**
 * Hook for checking if secure flight documentation is required
 * 
 * @returns boolean and helper functions for secure flight requirements
 */
export function useSecureFlightRequirements() {
  const isSecureFlight = useIsSecureFlight();
  const checkoutId = useCheckoutId();

  return {
    isRequired: isSecureFlight,
    isActive: !!checkoutId && isSecureFlight,
    documentationNeeded: isSecureFlight,
    getRequirementMessage: () => {
      if (!checkoutId) return 'No booking active';
      if (isSecureFlight) return 'Secure Flight documentation required';
      return 'Standard flight - no additional documentation needed';
    }
  };
}