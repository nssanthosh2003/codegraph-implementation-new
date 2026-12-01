/**
 * Order Navigation Hook
 * 
 * This hook manages the tab navigation state for order confirmation pages.
 * Provides a clean interface for handling tab switching in order details.
 */

import { useState, useCallback, useEffect } from 'react';

export type OrderTab = 'Overview' | 'Passengers' | 'SeatsServices' | 'Payment' | 'Refund' | 'Communications';

export interface UseOrderNavigationReturn {
  activeTab: OrderTab;
  previousTab: OrderTab | null;
  handleTabChange: (tab: OrderTab) => void;
  setActiveTab: (tab: OrderTab) => void;
}

export function useOrderNavigation(defaultTab: OrderTab | null | undefined = 'Overview'): UseOrderNavigationReturn {
  // Handle null/undefined defaults gracefully
  const safeDefaultTab = defaultTab || 'Overview';
  const [activeTab, setActiveTabState] = useState<OrderTab>(safeDefaultTab);
  const [previousTab, setPreviousTab] = useState<OrderTab | null>(null);
  
  // Reset activeTab when defaultTab changes (for reinitialization)
  useEffect(() => {
    setActiveTabState(safeDefaultTab);
  }, [safeDefaultTab]);
  
  // Use useCallback to maintain function reference stability
  const handleTabChange = useCallback((tab: OrderTab) => {
    setPreviousTab(activeTab);
    setActiveTabState(tab);
  }, [activeTab]);
  
  // Wrapper for setActiveTab that also tracks previous
  const setActiveTab = useCallback((tab: OrderTab) => {
    setPreviousTab(activeTab);
    setActiveTabState(tab);
  }, [activeTab]);
  
  return {
    activeTab,
    previousTab,
    handleTabChange,
    setActiveTab
  };
}