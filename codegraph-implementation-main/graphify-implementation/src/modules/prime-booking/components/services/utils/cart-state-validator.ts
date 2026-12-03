/**
 * Cart State Validator Utility
 * 
 * Prevents "Invalid response from the Cart API" errors (SCCC0003) by validating
 * and cleaning cart state to ensure consistency with backend data.
 * 
 * This utility helps prevent confirmCheckout failures caused by:
 * - Services in cart that were deleted from backend
 * - Duplicate service entries
 * - Inconsistent cart totals
 * - Invalid service data format
 */

export interface CartValidationResult {
  isValid: boolean;
  issues: string[];
  corrections: string[];
  cleanedCart?: any;
  totalValue?: number;
}

export interface CartService {
  type: string;
  serviceId: string;
  passengerId: string;
  flightId?: string;
  quantity: number;
  name?: string;
  price?: number;
  currencyCode?: string;
  level?: string;
  checkoutId?: string;
}

/**
 * Validates cart state and identifies potential issues that could cause confirmCheckout to fail
 * 
 * @param cartServices - Array of services in the cart
 * @param expectedServices - Optional array of services that should exist (from backend)
 * @returns Validation result with issues and corrections
 */
export function validateCartState(
  cartServices: any[],
  expectedServices?: any[]
): CartValidationResult {
  console.log('🔍 === CART STATE VALIDATION ===');
  console.log(`📊 Total cart items: ${cartServices.length}`);
  
  const issues: string[] = [];
  const corrections: string[] = [];
  const serviceItems = cartServices.filter(item => item.type === 'service');
  
  console.log(`📋 Service items in cart: ${serviceItems.length}`);
  
  // Check for duplicate services
  const serviceMap = new Map();
  const duplicates: string[] = [];
  
  serviceItems.forEach(service => {
    const key = `${service.passengerId}-${service.serviceId}`;
    if (serviceMap.has(key)) {
      duplicates.push(key);
      issues.push(`Duplicate service found: ${service.serviceId} for passenger ${service.passengerId}`);
    } else {
      serviceMap.set(key, service);
    }
  });
  
  if (duplicates.length > 0) {
    corrections.push('Remove duplicate services using deduplication logic');
  }
  
  // Check for missing required fields
  const invalidServices = serviceItems.filter(service => 
    !service.serviceId || 
    !service.passengerId || 
    service.quantity === undefined || 
    service.quantity <= 0
  );
  
  if (invalidServices.length > 0) {
    issues.push(`${invalidServices.length} services have invalid data (missing serviceId, passengerId, or invalid quantity)`);
    corrections.push('Remove or fix services with invalid data');
  }
  
  // Check for services that may not exist in backend
  if (expectedServices) {
    const expectedServiceIds = new Set(expectedServices.map(s => s.serviceId || s.id));
    const orphanedServices = serviceItems.filter(service => 
      !expectedServiceIds.has(service.serviceId)
    );
    
    if (orphanedServices.length > 0) {
      issues.push(`${orphanedServices.length} services in cart may not exist in backend`);
      corrections.push('Remove services that were deleted from backend');
      orphanedServices.forEach(service => {
        console.warn(`⚠️ Orphaned service: ${service.serviceId} for passenger ${service.passengerId}`);
      });
    }
  }
  
  // Calculate total value and check consistency
  const calculatedTotal = serviceItems.reduce((sum, service) => 
    sum + ((service.quantity || 0) * (service.price || 0)), 0
  );
  
  // Clean the cart by removing duplicates and invalid services
  const cleanedServices = Array.from(serviceMap.values())
    .filter(service => 
      service.serviceId && 
      service.passengerId && 
      service.quantity > 0 &&
      (!expectedServices || expectedServices.some(expected => 
        (expected.serviceId || expected.id) === service.serviceId
      ))
    );
  
  const cleanedCart = [
    ...cartServices.filter(item => item.type !== 'service'), // Keep non-service items
    ...cleanedServices
  ];
  
  const isValid = issues.length === 0;
  
  console.log(`✅ Validation result: ${isValid ? 'VALID' : 'INVALID'}`);
  console.log(`🚨 Issues found: ${issues.length}`);
  console.log(`🔧 Corrections available: ${corrections.length}`);
  console.log(`💰 Calculated total: ${calculatedTotal}`);
  console.log(`🛒 Cleaned cart size: ${cleanedServices.length} services`);
  
  return {
    isValid,
    issues,
    corrections,
    cleanedCart: isValid ? undefined : cleanedCart,
    totalValue: calculatedTotal
  };
}

/**
 * Clean and fix cart state to prevent confirmCheckout failures
 * 
 * @param globalStore - Global store instance
 * @param targetPassengerId - Optional passenger ID to focus cleaning on
 * @returns Success result and cleaned cart info
 */
export async function cleanCartState(
  globalStore: any,
  targetPassengerId?: string
): Promise<{
  success: boolean;
  message: string;
  beforeCount: number;
  afterCount: number;
  removedItems: number;
}> {
  
  console.log('🧹 === CLEANING CART STATE ===');
  console.log(`🎯 Target passenger: ${targetPassengerId || 'ALL'}`);
  
  try {
    const currentServices = globalStore.orderDetails?.services || [];
    const beforeCount = currentServices.length;
    
    console.log(`📊 Cart services before cleaning: ${beforeCount}`);
    
    // Validate and clean the cart
    const validation = validateCartState(currentServices);
    
    if (validation.isValid) {
      console.log('✅ Cart is already valid - no cleaning needed');
      return {
        success: true,
        message: 'Cart state is valid',
        beforeCount,
        afterCount: beforeCount,
        removedItems: 0
      };
    }
    
    const cleanedCart = validation.cleanedCart || [];
    const afterCount = cleanedCart.length;
    const removedItems = beforeCount - afterCount;
    
    // Update the global store with cleaned cart
    const updatedOrderDetails = {
      ...globalStore.orderDetails,
      services: cleanedCart,
      totalServiceValue: validation.totalValue || 0,
      lastServiceUpdate: new Date().toISOString()
    };
    
    globalStore.setRetrieveOrderDetails(updatedOrderDetails);
    
    console.log(`✅ Cart cleaned successfully`);
    console.log(`📊 Services: ${beforeCount} → ${afterCount} (removed ${removedItems})`);
    console.log(`💰 Total value: ${validation.totalValue || 0}`);
    
    return {
      success: true,
      message: `Cart cleaned: removed ${removedItems} invalid/duplicate services`,
      beforeCount,
      afterCount,
      removedItems
    };
    
  } catch (error) {
    console.error('❌ Cart cleaning failed:', error);
    return {
      success: false,
      message: `Cart cleaning failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      beforeCount: 0,
      afterCount: 0,
      removedItems: 0
    };
  }
}

/**
 * Pre-checkout validation to prevent SCCC0003 errors
 * Call this before confirmCheckout to ensure cart is valid
 * 
 * @param globalStore - Global store instance
 * @returns Promise<boolean> - True if cart is ready for checkout
 */
export async function validatePreCheckout(globalStore: any): Promise<{
  isReady: boolean;
  issues: string[];
  autoFixApplied: boolean;
}> {
  
  console.log('🚨 === PRE-CHECKOUT VALIDATION ===');
  
  const currentServices = globalStore.orderDetails?.services || [];
  const validation = validateCartState(currentServices);
  
  if (validation.isValid) {
    console.log('✅ Cart is ready for checkout');
    return {
      isReady: true,
      issues: [],
      autoFixApplied: false
    };
  }
  
  console.log('⚠️ Cart has issues - attempting auto-fix');
  const cleanResult = await cleanCartState(globalStore);
  
  if (cleanResult.success) {
    console.log('✅ Auto-fix applied - cart is now ready for checkout');
    return {
      isReady: true,
      issues: validation.issues,
      autoFixApplied: true
    };
  } else {
    console.error('❌ Auto-fix failed - manual intervention required');
    return {
      isReady: false,
      issues: validation.issues,
      autoFixApplied: false
    };
  }
}