import { useState, useEffect, useCallback, useRef } from 'react';
import { Connection } from '../models/FlightResultLists/flightData.models';
import { useGlobalStore } from '@/common/store/globalStore';
import { setCartErrorCallback } from '../utils/one-shot-cart-utils';

/**
 * Custom hook for managing flight results list state
 */
export const useFlightResultsState = (
  connections?: Connection[],
  connection?: Connection,
  globalActiveIndex?: number
) => {
  const [liveConnections, setLiveConnections] = useState<Connection[]>(connections || [connection!]);
  const [activeIndex, setActiveIndex] = useState(globalActiveIndex || 0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cartErrorMessage, setCartErrorMessage] = useState<string | null>(null);
  const [activeTooltip, setActiveTooltip] = useState<{ type: 'price' | 'flight'; flightIndex: number; columnIndex?: number } | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<{stop?: string}>({});
  const [cabinHighlightInfo, setCabinHighlightInfo] = useState<any[]>([]);
  const [stopFilterInfo, setStopFilterInfo] = useState<any[]>([]);
  const [selectedTimeWindow, setSelectedTimeWindow] = useState('');
  const [selectedDuration, setSelectedDuration] = useState('');
  const [selectedFareType, setSelectedFareType] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectionPerConnection, setSelectionPerConnection] = useState<Record<number, { skuId: string; row: number; column: number }>>({});

  // Set up cart error callback
  useEffect(() => {
    setCartErrorCallback((message: string) => {
      setCartErrorMessage(message);
    });
  }, []);

  // Sync activeIndex with globalStore
  useEffect(() => {
    if (globalActiveIndex !== undefined) {
      setActiveIndex(globalActiveIndex);
    }
  }, [globalActiveIndex]);

  // Sync liveConnections when connections prop changes
  useEffect(() => {
    if (connections && connections.length > 0) {
      setLiveConnections(connections);

      const { updateConnection } = useGlobalStore.getState();
      connections.forEach((conn, idx) => {
        updateConnection(idx, conn);
      });
    } else if (connections && connections.length === 0) {
      setLiveConnections([]);
      const { clearConnections } = useGlobalStore.getState();
      clearConnections();
    }
  }, [connections]);

  // Check for errors in current connection
  useEffect(() => {
    const currentConn = liveConnections[activeIndex];
    if (currentConn && (currentConn as any).error) {
      const errorMsg = (currentConn as any).error?.message || 'An error occurred';
      setErrorMessage(errorMsg);
    }
  }, [liveConnections, activeIndex]);

  return {
    liveConnections,
    setLiveConnections,
    activeIndex,
    setActiveIndex,
    errorMessage,
    setErrorMessage,
    cartErrorMessage,
    setCartErrorMessage,
    activeTooltip,
    setActiveTooltip,
    selectedFilters,
    setSelectedFilters,
    cabinHighlightInfo,
    setCabinHighlightInfo,
    stopFilterInfo,
    setStopFilterInfo,
    selectedTimeWindow,
    setSelectedTimeWindow,
    selectedDuration,
    setSelectedDuration,
    selectedFareType,
    setSelectedFareType,
    selectedPriceRange,
    setSelectedPriceRange,
    selectionPerConnection,
    setSelectionPerConnection,
  };
};

/**
 * Custom hook for synchronized scrolling
 */
export const useSynchronizedScroll = () => {
  const scrollContainersRef = useRef<(HTMLDivElement | null)[]>([]);
  const isSyncingRef = useRef(false);

  const handleScroll = useCallback((sourceIndex: number) => {
    if (isSyncingRef.current) return;
    const source = scrollContainersRef.current[sourceIndex];
    if (!source) return;
    isSyncingRef.current = true;
    scrollContainersRef.current.forEach((el, i) => {
      if (el && i !== sourceIndex) el.scrollLeft = source.scrollLeft;
    });
    isSyncingRef.current = false;
  }, []);

  const setScrollRef = useCallback((el: HTMLDivElement | null, index: number) => {
    scrollContainersRef.current[index] = el;
  }, []);

  return { handleScroll, setScrollRef };
};
