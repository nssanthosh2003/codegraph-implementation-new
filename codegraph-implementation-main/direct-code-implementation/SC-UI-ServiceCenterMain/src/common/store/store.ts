import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
 
/**
 * Global Store Interface - Flight Booking State
 */
export interface GlobalStoreState {
  // One-shot cart response data
  checkoutId: string | null;
  isSecureFlight: boolean;
}
 
/**
 * Global Store Actions
 */
export interface GlobalStoreActions {
  // One-shot cart data setters
  setCheckoutData: (checkoutId: string, isSecureFlight: boolean) => void;
  setCheckoutId: (checkoutId: string) => void;
}
 
/**
 * Complete Global Store Type
 */
export type GlobalStore = GlobalStoreState & GlobalStoreActions;
 
/**
 * Initial Store State
 */
const initialState: GlobalStoreState = {
  checkoutId: null,
  isSecureFlight: false
};
 
/**
 * Global Store Implementation
 * Using Zustand with subscriber middleware for reactive updates
 */
export const useGlobalStore = create<GlobalStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    ...initialState,
 
    // Actions
    setCheckoutData: (checkoutId: string, isSecureFlight: boolean) => {
      set({
        checkoutId,
        isSecureFlight
      });
 
      // Show alert with the received values
    //   alert(`✅ Global Store Updated!\n\nCheckout ID: ${checkoutId}\nIs Secure Flight: ${isSecureFlight}`);
    },
 
    setCheckoutId: (checkoutId: string) => {
      set({ checkoutId });
    }
  })
));
 
/**
 * Store Selectors - For optimized component subscriptions
 */
export const useCheckoutId = () => useGlobalStore((state) => state.checkoutId);
export const useIsSecureFlight = () => useGlobalStore((state) => state.isSecureFlight);
export const useGlobalStoreData = () => useGlobalStore((state) => ({
  checkoutId: state.checkoutId,
  isSecureFlight: state.isSecureFlight
}));