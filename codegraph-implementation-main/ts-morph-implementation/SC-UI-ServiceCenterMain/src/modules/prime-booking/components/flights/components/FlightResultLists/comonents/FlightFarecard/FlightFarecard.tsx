import React from 'react';
import * as styles from './flightFarecard.css';
import { EconomyCard, Button, Icon, PopupCard, Toaster } from '@nevioservicecenter/design-system';
import { themeVars } from '@nevioservicecenter/design-system/theme';
import { Connection } from '../../../../models/FlightResultLists/flightData.models';
import { getAllCabinSKUsForFlight, getCabinColumns, mapFareCardToConnection } from '../../../../utils';
import { orchestrateFlightBooking, getAllBookingClass, clearBookingClasses } from '../../../../utils/connection-business-logic';
import { getConnectionKey } from '../../../../utils/one-shot-cart-utils';
import { addToCart } from '../../../../utils/addtocart';
import { useGlobalStore, useSetConnections, useAddConnection, useUpdateConnection, useSetUiLocked, useUiLocked } from '@/common/store/store/globalStore';
import { useGlobalStore as useFilterStore } from '@/common/store/globalStore';
import { useFarecardState, useSkuPriceFilter } from '../../../../hooks/useFarecardState';
import { formatSkuPrice, updateConnectionWithSelection, prepareConnectionsForCart } from '../../../../utils/farecardHelpers';
import { resolvePromoState } from '../../../../utils/promo-utils';
import { useFareFamilies } from '@/shared/hooks/useFareFamilies';
import { FLIGHTS_TEST_IDS } from '../../../../utils/data-testids';

const FLAG_COLORS: Record<string, string> = {
  green: '#4CAF50',
  red: '#F44336',
  yellow: '#FFC107',
  gray: '#9E9E9E',
  blue: '#2196F3',
  orange: '#FF9800',
};

const PopupSection = ({ label, children }: { label: string; children: React.ReactNode }) => {
  const [open, setOpen] = React.useState(true);
  return (
    <div style={{ borderBottom: '1px solid #e5e7eb' }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', padding: '8px 0' }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px"
          style={{ transform: open ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 0.2s' }}>
          <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"/>
        </svg>
        <span style={{ fontWeight: 600, fontSize: '14px' }}>{label}</span>
      </div>
      {open && children}
    </div>
  );
};

interface FlightFarecardProps {
  selectedColumn?: number | null;
  connection: Connection;
  connections?: Connection[];
  flightIndex: number;
  connectionIndex?: number;
  savedSkuId?: string; // SKU id previously selected for this connection
  onSkuSelected?: (skuId: string) => void; // Notify parent of selection
  onClose?: () => void;
  onConnectionUpdate?: (updatedConnections: Connection[]) => void;
  onNavigateToPassenger?: () => void;
  onColumnChange?: (columnIndex: number) => void; // Notify parent of column change
  filterFareType?: string[];
  selectedPriceRange?: string; // Current price range filter
  displayedPrice?: string; // Price shown in the column header
}

export function FlightFarecard({ selectedColumn, connection, connections, flightIndex, connectionIndex = 0, savedSkuId, onSkuSelected, onClose, onConnectionUpdate, onNavigateToPassenger, onColumnChange, filterFareType, selectedPriceRange, displayedPrice }: FlightFarecardProps) {
  const { setCartData, getConnections } = useGlobalStore();
  const setUiLocked = useSetUiLocked();
  const isUiLocked = useUiLocked();
  const setConnections = useSetConnections();
  const addConnection = useAddConnection();
  const updateConnection = useUpdateConnection();

  const allSKUs = getAllCabinSKUsForFlight(connection, flightIndex, filterFareType || []);
  const cabinColumns = getCabinColumns(connection);
  const selectedCabinClass = selectedColumn !== null && selectedColumn !== undefined
    ? cabinColumns[selectedColumn]
    : null;

  const isPriceInSelectedRange = useSkuPriceFilter(selectedPriceRange);

  const [selectedUpgradeClass, setSelectedUpgradeClass] = React.useState<string | null>(null);

  // Track previous selectedColumn to detect genuine column changes
  const prevSelectedColumnRef = React.useRef(selectedColumn);
  const isNavigatingRef = React.useRef(false);

  // Reset states when column changes (excluding navigation)
  React.useEffect(() => {
    const columnChanged = prevSelectedColumnRef.current !== selectedColumn;
    
    if (columnChanged && !isNavigatingRef.current) {
      setSelectedUpgradeClass(null);
    }
    
    // Reset navigation flag after processing
    isNavigatingRef.current = false;
    prevSelectedColumnRef.current = selectedColumn;
  }, [selectedColumn]);

  // Reset states when farecard closes
  React.useEffect(() => {
    if (selectedColumn === null) {
      setSelectedUpgradeClass(null);
    }
  }, [selectedColumn]);

  const effectiveCabinClass = selectedUpgradeClass || selectedCabinClass;

  const isLastClass = React.useMemo(() => {
    if (!effectiveCabinClass) return false;
    const currentIndex = cabinColumns.indexOf(effectiveCabinClass);
    return currentIndex === cabinColumns.length - 1;
  }, [effectiveCabinClass, cabinColumns]);

  const reorderedSKUs = React.useMemo(() => {
    let skusToProcess = allSKUs;
    
    if (selectedUpgradeClass) {
      skusToProcess = allSKUs.filter(sku => sku.cabinClass === selectedUpgradeClass);
    } else if (selectedCabinClass) {
      skusToProcess = allSKUs.filter(sku => sku.cabinClass === selectedCabinClass);
    }
    
    return skusToProcess.filter(isPriceInSelectedRange);
  }, [allSKUs, selectedCabinClass, selectedUpgradeClass, isPriceInSelectedRange]);

  const previousCabinClass = React.useMemo(() => {
    if (!effectiveCabinClass) return null;
    const currentIndex = cabinColumns.indexOf(effectiveCabinClass);
    return currentIndex > 0 ? cabinColumns[currentIndex - 1] : null;
  }, [effectiveCabinClass, cabinColumns]);

  const showBackIcon = cabinColumns.length > 2 && !!previousCabinClass;

  const nextCabinClass = React.useMemo(() => {
    if (!effectiveCabinClass) return null;
    const currentIndex = cabinColumns.indexOf(effectiveCabinClass);
    return currentIndex >= 0 && currentIndex < cabinColumns.length - 1 ? cabinColumns[currentIndex + 1] : null;
  }, [effectiveCabinClass, cabinColumns]);

  const nextCabinPrice = React.useMemo(() => {
    if (!nextCabinClass) return null;
    const nextCabinSKU = allSKUs.find(sku => sku.cabinClass === nextCabinClass);
    return nextCabinSKU ? formatSkuPrice(nextCabinSKU).totalFormatted : null;
  }, [nextCabinClass, allSKUs]);

  // Debug logging

  const handleUpgradeClick = () => {
    if (nextCabinClass) {
      const nextColumnIndex = cabinColumns.indexOf(nextCabinClass);
      
      setSelectedUpgradeClass(nextCabinClass);
      // Auto-select the first card of the upgraded class
      setSelectedCard(0);
      setIsContinueEnabled(true);
      // Notify parent of the selected SKU id
      const firstSku = allSKUs.filter(sku => sku.cabinClass === nextCabinClass)[0];
      if (firstSku) onSkuSelected?.(firstSku.SKUId);
      
      // Update the expanded column to the next cabin class column index
      if (nextColumnIndex !== -1 && onColumnChange) {
        isNavigatingRef.current = true; // Mark as programmatic navigation synchronously
        onColumnChange(nextColumnIndex);
      }
    }
  };

  const handleBackToPreviousClass = () => {
    if (!previousCabinClass) return;
    
    const previousColumnIndex = cabinColumns.indexOf(previousCabinClass);
    // Going back to original class
    if (previousCabinClass === selectedCabinClass) {
      setSelectedUpgradeClass(null);
    } else {
      // Going back to an intermediate upgrade class
      setSelectedUpgradeClass(previousCabinClass);
    }
    
    setSelectedCard(0);
    setIsContinueEnabled(true);
    const firstSku = allSKUs.filter(sku => sku.cabinClass === previousCabinClass)[0];
    if (firstSku) onSkuSelected?.(firstSku.SKUId);
    
    if (previousColumnIndex !== -1 && onColumnChange) {
      isNavigatingRef.current = true;
      onColumnChange(previousColumnIndex);
    }
  };
  const {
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
  } = useFarecardState(reorderedSKUs, savedSkuId, selectedColumn, selectedCabinClass, selectedPriceRange, displayedPrice);

  // Store button text to prevent changes during loading
  const [storedButtonText, setStoredButtonText] = React.useState<{ [key: number]: string }>({});
  const [showErrorToaster, setShowErrorToaster] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [popupLoadingCardIndex, setPopupLoadingCardIndex] = React.useState<number | null>(null);
  const [maxServicesHeight, setMaxServicesHeight] = React.useState<number | null>(null);
  const [maxTermsHeight, setMaxTermsHeight] = React.useState<number | null>(null);
  const cardContentRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  const { fareFamiliesData, getFareFamilyBySKU } = useFareFamilies();

  const CardContents = ({ cardIndex }: { cardIndex: number }) => renderCardContents(cardIndex);

  // Calculate maximum content height separately for Services and Terms & Conditions
  React.useEffect(() => {
    // Reset heights when tab changes so stale heights don't persist
    if (selectedButton === 'Services') setMaxServicesHeight(null);
    if (selectedButton === 'Terms & Conditions') setMaxTermsHeight(null);
  }, [selectedButton]);

  React.useEffect(() => {
    cardContentRefs.current = cardContentRefs.current.slice(0, reorderedSKUs.length);

    const timeoutId = setTimeout(() => {
      const heights = cardContentRefs.current
        .filter((ref): ref is HTMLDivElement => ref !== null)
        .map(ref => ref.scrollHeight)
        .filter(h => h > 0);

      if (heights.length === 0) return;

      const max = Math.max(...heights);
      if (selectedButton === 'Services') {
        setMaxServicesHeight(max);
      } else if (selectedButton === 'Terms & Conditions') {
        setMaxTermsHeight(max);
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [reorderedSKUs, selectedButton, fareFamiliesData]);

  const handleCardSelect = (cardId: number) => {
    if (isUiLocked) return;
    setSelectedCard(cardId);
    setIsContinueEnabled(true);
    const sku = reorderedSKUs[cardId];
    if (sku) {
      onSkuSelected?.(sku.SKUId);
      

    }
  };

  const getButtonText = (cardIndex: number | null) => {
    if (cardIndex === null) return 'Select';
    const selectedSKU = reorderedSKUs[cardIndex];
    const currentFlightOption = connection.response?.[flightIndex];
    if (!currentFlightOption || !selectedSKU) return 'Select';
    const mappedConnection = mapFareCardToConnection(currentFlightOption, selectedSKU, connectionIndex, connections);
    const existingConnections = getConnections();
    return existingConnections.findIndex(conn => conn.origin === mappedConnection.origin && conn.destination === mappedConnection.destination) >= 0 ? 'Select' : 'Select';
  };

  const handleContinueForCard = async (cardIndex: number, setLoading: (idx: number | null) => void) => {
    const selectedSKU = reorderedSKUs[cardIndex];
    const currentFlightOption = connection.response?.[flightIndex];
    const buttonTextForCard = getButtonText(cardIndex);

    setStoredButtonText(prev => ({ ...prev, [cardIndex]: buttonTextForCard }));
    setLoading(cardIndex);
    setLoadingCardIndex(cardIndex);
    setUiLocked(true);

    const updatedConnection = updateConnectionWithSelection(connection, flightIndex, selectedSKU);
    const baseConnections = connections || [connection];
    const connectionsForCart = prepareConnectionsForCart(baseConnections, connectionIndex, updatedConnection);

    let bookingFailed = false;
    try {
      await orchestrateFlightBooking(updatedConnection, connectionsForCart, selectedSKU, {
        onConnectionUpdate: (updatedConnections) => {
          import('../../../../models/FlightResultLists/flightData.models').then(({ logCompleteConnectionsData }) => {
            logCompleteConnectionsData(updatedConnections);
          });
          onConnectionUpdate?.(updatedConnections);
        },
        onNavigateToPassenger: () => { onNavigateToPassenger?.(); },
        onSuccess: () => {
          if (currentFlightOption && selectedSKU) {
            const mappedConnection = mapFareCardToConnection(currentFlightOption, selectedSKU, connectionIndex, connections);
            const existingConnections = getConnections();
            const existingConnectionIndex = existingConnections.findIndex(
              conn => conn.origin === mappedConnection.origin && conn.destination === mappedConnection.destination
            );
            const bookingClassesByRoute = getAllBookingClass();
            const mergedConnections = existingConnections.map((existingConnection) => {
              const bookingClasses = bookingClassesByRoute[
                getConnectionKey(existingConnection.origin, existingConnection.destination)
              ];
 
              return bookingClasses?.length
                ? {
                    ...existingConnection,
                    farecard: { ...existingConnection.farecard, bookingClasses },
                  }
                : existingConnection;
            });
            const currentBookingClasses = bookingClassesByRoute[
              getConnectionKey(mappedConnection.origin, mappedConnection.destination)
            ];
            const mergedConnection = currentBookingClasses?.length
              ? { ...mappedConnection, farecard: { ...mappedConnection.farecard, bookingClasses: currentBookingClasses } }
              : mappedConnection;
            clearBookingClasses();
            if (existingConnectionIndex >= 0) {
              updateConnection(existingConnectionIndex, mergedConnection);
            } else {
              addConnection(mergedConnection);
            }
            mergedConnections.forEach((updatedConnection,index)=>{
              if(index!==existingConnectionIndex && updatedConnection!==existingConnections[index]){
                updateConnection(index,updatedConnection)
              }
            })
          }
          const cartData = addToCart(connectionsForCart, connectionIndex, flightIndex, selectedSKU);
          setCartData?.(cartData);

          // Reset filters for the next bound after a successful continue/replace action.
          useFilterStore.getState().triggerClearFlightResult();
        }
      });
    } catch (error) {
      bookingFailed = true;
      const message = error instanceof Error && error.message
        ? error.message
        : 'An error occurred while searching flights. Please try again.';
      setErrorMessage(message);
      setShowErrorToaster(true);
      throw error;
    } finally {
      setLoading(null);
      setLoadingCardIndex(null);
      setUiLocked(false);
      // Clear stored button text after loading completes
      setStoredButtonText(prev => {
        const updated = { ...prev };
        delete updated[cardIndex];
        return updated;
      });
    }
  };

  const generateCardHeader = (index: number) => {
    const sku = reorderedSKUs[index];
    if (!sku) return null;

    const shouldShowSeatCount = selectedCabinClass && sku.cabinClass === selectedCabinClass && sku.seatsLeft > 0 && sku.seatsLeft < 9;
    const { totalFormatted, originalFormatted, hasDiscount } = formatSkuPrice(sku);

    return (
      <div className={styles.cardHeaderContainer}>
        <div className={styles.skuNameSection}>
          <div className={styles.skuNameWithTooltip}>
            <div
              className={styles.skuName}
              // style={{ textDecoration: 'underline', cursor: 'pointer'}}
              data-sku={`${sku.SKUName}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedSkuDetails(sku);
                setShowSkuPopup(true);
              }}
              data-testid={FLIGHTS_TEST_IDS.flightFarecard.skuName(flightIndex, index)}
            >
              {sku.SKUName}
            </div>
          </div>
          {shouldShowSeatCount && (
            <div className={styles.seatCountDisplay} data-testid={FLIGHTS_TEST_IDS.flightFarecard.seatCount(flightIndex, index)}>
              <Icon variant="seat" size="small" />
              <span className={styles.seatNumber}>{sku.seatsLeft}</span>
            </div>
          )}
        </div>
        <div className={styles.priceSection}>
          <div className={styles.totalPrice} data-testid={FLIGHTS_TEST_IDS.flightFarecard.price(flightIndex, index)}>
            {totalFormatted?.symbol} {totalFormatted?.amount}
          </div>
          {hasDiscount && originalFormatted && (
            <div className={styles.originalPrice} data-testid={FLIGHTS_TEST_IDS.flightFarecard.originalPrice(flightIndex, index)}>
              {originalFormatted.symbol} {originalFormatted.amount}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCardContents = (cardIndex: number) => {
    const selectedSKU = reorderedSKUs[cardIndex];
    const skuCode = selectedSKU?.SKUCode;
    const currentMaxHeight = selectedButton === 'Services' ? maxServicesHeight : maxTermsHeight;
    const minHeightStyle = currentMaxHeight ? { minHeight: `${currentMaxHeight}px` } : undefined;
    const setRef = (el: HTMLDivElement | null) => { cardContentRefs.current[cardIndex] = el; };

    const fareFamilyData = skuCode ? getFareFamilyBySKU(skuCode) : null;

    if (selectedButton === 'Services') {
      const benefits = fareFamilyData?.benefits;
      
      const hasAnyBenefit = benefits && Object.values(benefits).some(g => g && Object.keys(g).length > 0);
      if (!hasAnyBenefit) {
        return <div ref={setRef} className={styles.cardContent} style={minHeightStyle}><p>No Services Available</p></div>;
      }
      const groupEntries = Object.entries(benefits!);
      return (
        <div ref={setRef} className={styles.cardContent} style={minHeightStyle}>
          {groupEntries.map(([groupName, groupItems]: [string, any], groupIdx) => (
            <div key={groupName}>
              {Object.entries(groupItems).map(([key, benefitObj]: [string, any]) => {
                const label = key.replace(/([A-Z])/g, ' $1').trim();
                const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);
                const flagColor = FLAG_COLORS[benefitObj?.flag];
                return (
                  <div key={key} className={styles.benefitItem}>
                    <div className={styles.benefitLabelWithDot}>
                      <span className={styles.benefitLabel}>{displayLabel}</span>
                      <span className={styles.statusDotFlag} style={{ '--flag-color': flagColor } as React.CSSProperties} />
                    </div>
                    <span className={styles.benefitValueText}>{benefitObj?.value || 'N/A'}</span>
                  </div>
                );
              })}
              {groupIdx < groupEntries.length - 1 && <div className={styles.groupDivider} />}
            </div>
          ))}
        </div>
      );
    }

    if (selectedButton === 'Terms & Conditions') {
      const terms = fareFamilyData?.termsAndConditions;
      if (!terms || Object.keys(terms).length === 0) {
        return <div ref={setRef} className={styles.cardContent} style={minHeightStyle}><p>No Terms & Conditions Available</p></div>;
      }
      return (
        <div ref={setRef} className={styles.cardContent} style={minHeightStyle}>
          {Object.entries(terms).map(([key, termObj]: [string, any], idx, arr) => {
            const label = key.replace(/([A-Z])/g, ' $1').trim();
            const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);
            return (
              <div key={key}>
                <div className={styles.termItem}>
                  <span className={styles.termLabel}>{displayLabel}</span>
                  <span className={styles.termValue}>{termObj?.value || 'N/A'}</span>
                </div>
                {idx < arr.length - 1 && <div className={styles.groupDivider} />}
              </div>
            );
          })}
        </div>
      );
    }

    return <div ref={setRef} className={styles.cardContent} style={minHeightStyle}><p>No data available</p></div>;
  };

  const handleSelectAndContinue = async (cardId: number) => {
    if (isUiLocked) return;
    // Select the card first (updates state + notifies parent)
    handleCardSelect(cardId);
    // Then immediately call the API for this card
    await handleContinueForCard(cardId, setLoadingCardIndex);
  };

  const CardFooter = ({ cardId }: { cardId: number }) => {
    const buttonText = loadingCardIndex === cardId && storedButtonText[cardId]
      ? storedButtonText[cardId]
      : getButtonText(cardId);

    return (
      <div className={styles.cardFooter}>
        <Button
          variant="primary"
          size="medium"
          disabled={loadingCardIndex !== null}
          loading={loadingCardIndex === cardId}
          onClick={() => handleSelectAndContinue(cardId)}
          data-testid={buttonText === 'Select' ? FLIGHTS_TEST_IDS.flightFarecard.replaceButton(flightIndex, cardId) : FLIGHTS_TEST_IDS.flightFarecard.continueButton(flightIndex, cardId)}
        >
          {buttonText}
        </Button>
      </div>
    );
  };

  const handleButtonClick = (buttonName: string) => {
    setSelectedButton(buttonName);
    updateButtonPosition(buttonName);
  };

  return (
    <div className={styles.farecardContainer} data-testid={FLIGHTS_TEST_IDS.flightFarecard.container(flightIndex)}>
      <Toaster
        variant="error"
        content={errorMessage || ''}
        showToaster={showErrorToaster}
        timer={5000}
        onClose={() => {
          setShowErrorToaster(false);
          setErrorMessage(null);
        }}
      />
      <div className={styles.farecardheadercontainer}>
      <div className={styles.farecardHeader} data-testid={FLIGHTS_TEST_IDS.flightFarecard.header(flightIndex)}>
        <div className={styles.buttonContainer}>
          <button
            ref={servicesButtonRef}
            className={selectedButton === 'Services' ? styles.selectedButton : styles.normalButton}
            onClick={() => !isUiLocked && handleButtonClick('Services')}
            disabled={isUiLocked}
            data-testid={FLIGHTS_TEST_IDS.flightFarecard.servicesTab(flightIndex)}
          >
            Services
          </button>
          <button
            ref={termsButtonRef}
            className={selectedButton === 'Terms & Conditions' ? styles.selectedButton : styles.normalButton}
            onClick={() => !isUiLocked && handleButtonClick('Terms & Conditions')}
            disabled={isUiLocked}
            data-testid={FLIGHTS_TEST_IDS.flightFarecard.termsTab(flightIndex)}
          >
            Terms & Conditions
          </button>
        </div>
        
        <div className={styles.dividerLine}>
          <div 
            className={styles.thickerLine} 
            style={{
              left: `${buttonPositions.left}px`,
              width: `${buttonPositions.width}px`,
              backgroundColor: themeVars.color.primary1
            }}
          ></div>
        </div>
      </div>
      </div>
      <div className={styles.farecardContentWrapper}>
      {showBackIcon && (
          <div 
            className={styles.backIconContainer}
            onClick={handleBackToPreviousClass}
            title="Back to previous class"
          >
            <Icon variant="leftscroll" width="24px" height="24px" />
          </div>
        )}
      <div className={styles.farecardContent} style={{ paddingLeft: '15px' }}>
        {/* Back to Previous Class Icon - Show when there's a previous column available */}
        
        {reorderedSKUs.length === 0 ? (
          <div className={styles.emptyState} data-testid={FLIGHTS_TEST_IDS.flightFarecard.emptyState(flightIndex)}>
            {selectedPriceRange && selectedPriceRange !== 'All Prices' 
              ? `No fare options available in the ${selectedPriceRange} range.`
              : 'No fare options available for the selected criteria.'
            }
          </div>
        ) : (
          <>
            {reorderedSKUs.map((sku, index) => {
              const { promoApplied, promoName } = resolvePromoState({
                totalPrice: sku?.prices?.totalPrices?.[0],
                promoCode: connection.searchParams?.promoCode,
                discountCatalog: connection.dataLists?.discount,
              });

              return (
                <div key={sku.SKUId} className={styles.cardRow}>
                  <EconomyCard
                    variant={selectedCard === index ? 'selected' : 'unselected'}
                    contents={<CardContents cardIndex={index} />}
                    footer={<CardFooter cardId={index} />}
                    header={generateCardHeader(index)}
                    onClick={() => !isUiLocked && handleCardSelect(index)}
                    promoApplied={promoApplied}
                    promoName={promoName ?? undefined}
                  />
                </div>
              );
            })}
            {nextCabinClass && (
              <div className={styles.upgradeCard}>
                <span className={styles.upgradeText}>Move up a class</span>
                <span className={styles.upgradeCabinName}>{nextCabinClass}</span>
                {nextCabinPrice && (
                  <span className={styles.upgradePrice}>
                    from {nextCabinPrice.symbol} {nextCabinPrice.amount}
                  </span>
                )}
                <Button
                  variant="secondary"
                  size="small"
                  onClick={handleUpgradeClick}
                  disabled={isUiLocked}
                >
                  Next Travel Class
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      </div>
      {/* SKU Details Popup */}
      {showSkuPopup && selectedSkuDetails && (() => {
        const popupCardIndex = reorderedSKUs.findIndex(s => s.SKUId === selectedSkuDetails.SKUId);
        const popupButtonText = popupCardIndex !== -1
          ? (storedButtonText[popupCardIndex] || getButtonText(popupCardIndex))
          : getButtonText(selectedCard);
        return (
          <PopupCard
            title={selectedSkuDetails.SKUName}
            size="medium"
            defaultOpen={true}
            onClose={() => {
              setShowSkuPopup(false);
              setSelectedSkuDetails(null);
            }}
            footer={
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="primary"
                  size="medium"
                  loading={popupLoadingCardIndex === popupCardIndex}
                  onClick={async () => {
                    if (popupCardIndex === -1) return;
                    if (popupCardIndex !== selectedCard) {
                      handleCardSelect(popupCardIndex);
                    }
                    await handleContinueForCard(popupCardIndex, setPopupLoadingCardIndex);
                  }}
                >
                  {popupButtonText}
                </Button>
              </div>
            }
          >
            <div className={styles.popupContent}>
              {(() => {
                const skuCode = selectedSkuDetails?.SKUCode;
                const fareFamilyData = getFareFamilyBySKU(skuCode);

                if (!fareFamilyData) {
                  return <p className={styles.popupText}>No fare details available</p>;
                }

                const benefits = fareFamilyData.benefits || {};
                const terms = fareFamilyData.termsAndConditions || {};

                return (
                  <>
                    <PopupSection label="Services">
                      <div className={styles.popupCardContent}>
                        {!Object.values(benefits).some(g => g && Object.keys(g).length > 0) ? (
                          <div className={styles.benefitItem}>
                            <span className={styles.benefitLabel}>No Services Available</span>
                          </div>
                        ) : (
                          Object.entries(benefits).map(([groupName, groupItems]: [string, any], groupIdx, groupArr) => (
                            <div key={groupName}>
                              {Object.entries(groupItems).map(([key, benefitObj]: [string, any]) => {
                                const label = key.replace(/([A-Z])/g, ' $1').trim();
                                const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);
                                const flagColor = FLAG_COLORS[benefitObj?.flag || 'gray'] || FLAG_COLORS.gray;
                                return (
                                  <div key={key} className={styles.benefitItem}>
                                    <span className={styles.benefitLabel}>{displayLabel}</span>
                                    <span className={styles.benefitValue}>
                                      <span className={styles.statusDotFlag} style={{ '--flag-color': flagColor } as React.CSSProperties} />
                                      <span className={styles.benefitValueText}>{benefitObj?.value || 'N/A'}</span>
                                    </span>
                                  </div>
                                );
                              })}
                              {groupIdx < groupArr.length - 1 && <div className={styles.groupDivider} />}
                            </div>
                          ))
                        )}
                      </div>
                    </PopupSection>

                    <PopupSection label="Terms and Condition">
                      <div className={styles.popupCardContent}>
                        {Object.keys(terms).length === 0 ? (
                          <p>No Terms & Conditions Available</p>
                        ) : (
                          Object.entries(terms).map(([key, termObj]: [string, any], idx, arr) => {
                            const label = key.replace(/([A-Z])/g, ' $1').trim();
                            const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);
                            return (
                              <div key={key}>
                                <div className={styles.termItem}>
                                  <span className={styles.termLabel}>{displayLabel}</span>
                                  <span className={styles.termValue}>{termObj?.value || 'N/A'}</span>
                                </div>
                                {idx < arr.length - 1 && <div className={styles.groupDivider} />}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </PopupSection>
                  </>
                );
              })()}
            </div>
          </PopupCard>
        );
      })()}
    </div>
  );
}