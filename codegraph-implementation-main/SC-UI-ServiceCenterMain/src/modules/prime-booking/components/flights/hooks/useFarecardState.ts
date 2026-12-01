import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for managing farecard state
 */
export const useFarecardState = (
  reorderedSKUs: any[],
  savedSkuId?: string,
  selectedColumn?: number | null,
  selectedCabinClass?: string | null,
  selectedPriceRange?: string,
  displayedPrice?: string
) => {
  const [selectedButton, setSelectedButton] = useState('Services');
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [isContinueEnabled, setIsContinueEnabled] = useState(false);
  const [loadingCardIndex, setLoadingCardIndex] = useState<number | null>(null);
  const [showSkuPopup, setShowSkuPopup] = useState(false);
  const [selectedSkuDetails, setSelectedSkuDetails] = useState<any>(null);
  const [buttonPositions, setButtonPositions] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const termsButtonRef = useRef<HTMLButtonElement>(null);

  // Close SKU popup on Escape key
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showSkuPopup) {
        setShowSkuPopup(false);
        setSelectedSkuDetails(null);
      }
    };

    if (showSkuPopup) {
      document.addEventListener('keydown', handleEscapeKey);
      return () => document.removeEventListener('keydown', handleEscapeKey);
    }
  }, [showSkuPopup]);

  // Calculate button positions for underline
  const updateButtonPosition = useCallback((buttonName?: string) => {
    setTimeout(() => {
      const targetButton = buttonName || selectedButton;
      const buttonRef = targetButton === 'Services' ? servicesButtonRef : termsButtonRef;
      if (buttonRef.current && buttonRef.current.parentElement) {
        const rect = buttonRef.current.getBoundingClientRect();
        const parentRect = buttonRef.current.parentElement.getBoundingClientRect();
        
        setButtonPositions({
          left: rect.left - parentRect.left,
          width: rect.width
        });
      }
    }, 10);
  }, [selectedButton]);

  // Initial positioning on mount
  useEffect(() => {
    updateButtonPosition('Services');
  }, []);

  // Update position when selected button changes
  useEffect(() => {
    updateButtonPosition();
    const handleResize = () => updateButtonPosition();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [selectedButton, updateButtonPosition]);

  // Auto-select card based on various criteria
  useEffect(() => {
    if (reorderedSKUs.length === 0) return;

    // Restore previously selected card
    if (savedSkuId) {
      const savedIndex = reorderedSKUs.findIndex(sku => sku.SKUId === savedSkuId);
      if (savedIndex !== -1) {
        setSelectedCard(savedIndex);
        setIsContinueEnabled(true);
        return;
      }
    }

    // Match displayed price if price range filter is active
    if (selectedPriceRange && displayedPrice && displayedPrice !== '-') {
      const targetPrice = parseFloat(displayedPrice.replace(/[^\d.-]/g, ''));
      if (!isNaN(targetPrice)) {
        const matchingIndex = reorderedSKUs.findIndex(sku => {
          const skuPrice = sku?.prices?.totalPrices?.[0]?.totalFare || 0;
          return Math.abs(skuPrice - targetPrice) <= 1;
        });

        if (matchingIndex !== -1) {
          setSelectedCard(matchingIndex);
          setIsContinueEnabled(true);
          return;
        }
      }
    }

    // Auto-select minimum priced card from selected column
    if (selectedColumn !== null && selectedCabinClass) {
      const selectedCabinSKUs = reorderedSKUs.filter(sku => sku.cabinClass === selectedCabinClass);
      if (selectedCabinSKUs.length > 0) {
        const minPricedSKU = selectedCabinSKUs.reduce((min, current) => {
          const minPrice = min?.prices?.totalPrices?.[0]?.totalFare || Infinity;
          const currentPrice = current?.prices?.totalPrices?.[0]?.totalFare || Infinity;
          return currentPrice < minPrice ? current : min;
        });

        const minIndex = reorderedSKUs.findIndex(sku => sku.SKUId === minPricedSKU.SKUId);
        if (minIndex !== -1) {
          setSelectedCard(minIndex);
          setIsContinueEnabled(true);
          return;
        }
      }
    }
  }, [selectedColumn, selectedCabinClass, reorderedSKUs, savedSkuId, selectedPriceRange, displayedPrice]);

  return {
    selectedButton,
    setSelectedButton,
    selectedCard,
    setSelectedCard,
    isContinueEnabled,
    setIsContinueEnabled,
    loadingCardIndex,
    setLoadingCardIndex,
    showSkuPopup,
    setShowSkuPopup,
    selectedSkuDetails,
    setSelectedSkuDetails,
    buttonPositions,
    servicesButtonRef,
    termsButtonRef,
    updateButtonPosition,
  };
};

/**
 * Custom hook for checking if SKU price is in selected range
 */
export const useSkuPriceFilter = (selectedPriceRange?: string) => {
  return useCallback((sku: any) => {
    if (!selectedPriceRange || selectedPriceRange === 'All Prices') return true;

    const skuPrice = sku?.prices?.totalPrices?.[0]?.totalFare || 0;
    if (skuPrice === 0) return false;

    const rangeMatch = selectedPriceRange.match(/[\d,]+/g);
    if (!rangeMatch || rangeMatch.length < 2) return true;

    const minPrice = parseFloat(rangeMatch[0].replace(/,/g, ''));
    const maxPrice = parseFloat(rangeMatch[1].replace(/,/g, ''));

    return skuPrice >= minPrice && skuPrice <= maxPrice;
  }, [selectedPriceRange]);
};
