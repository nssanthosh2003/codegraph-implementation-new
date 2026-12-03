/**
 * Order Confirmation Store
 * 
 * This store manages the local state for order confirmation domain.
 * Uses Zustand for state management following the coding standards.
 */

import { create } from 'zustand';

export type OrderTab = 'Overview' | 'Passengers' | 'SeatsServices' | 'Payment' | 'Refund' | 'Communications';

export interface ContactInfo {
  name: string;
  address?: string;
  email?: string;
  phone?: string;
}

interface OrderConfirmationState {
  activeTab: OrderTab;
  isRefreshing: boolean;
  contactInfo: ContactInfo | null;
  error: string | null;
  lastRefreshed: Date | null;
}

interface OrderConfirmationActions {
  setActiveTab: (tab: OrderTab) => void;
  setIsRefreshing: (isRefreshing: boolean) => void;
  setContactInfo: (contactInfo: ContactInfo | null) => void;
  setError: (errorMessage: string | null) => void;
  setLastRefreshed: (date: Date | null) => void;
  resetStore: () => void;
}

type OrderConfirmationStore = OrderConfirmationState & OrderConfirmationActions;

const initialState: OrderConfirmationState = {
  activeTab: 'Overview',
  isRefreshing: false,
  contactInfo: null,
  error: null,
  lastRefreshed: null
};

export const useOrderConfirmationStore = create<OrderConfirmationStore>((set) => ({
  // State
  ...initialState,
  
  // Actions
  setActiveTab: (activeTab: OrderTab) => set({ activeTab }),
  
  setIsRefreshing: (isRefreshing: boolean) => set({ isRefreshing }),
  
  setContactInfo: (contactInfo: ContactInfo | null) => set({ contactInfo }),
  
  setError: (errorMessage: string | null) => set({ error: errorMessage }),
  
  setLastRefreshed: (lastRefreshed: Date | null) => set({ lastRefreshed }),
  
  resetStore: () => set(initialState)
}));