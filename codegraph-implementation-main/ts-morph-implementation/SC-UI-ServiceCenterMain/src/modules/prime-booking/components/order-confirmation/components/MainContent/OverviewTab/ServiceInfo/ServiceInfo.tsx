import React, { useState, useEffect, useMemo } from 'react';
import { Toaster } from '@nevioservicecenter/design-system';
import { useGlobalStore } from '@/common/store/globalStore';
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore';
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store';
import type { ServiceInfoProps } from '../../../../types';
import { ServiceCategory } from './ServiceCategory';
import { SeatSection } from './SeatSection';
import {
  formatPassengerName,
  truncatePassengerId,
  getPassengerTypeBadge,
  processPassengers,
  getInitialSelectedPassenger,
  getFrequentFlyerCardDisplay,
  getFullFrequentFlyerCard
} from './serviceInfoUtils';
import {
  getServicesByCategory,
  extractServicesData,
  extractSegmentSeats,
  getFareFamilyDisplay
} from './serviceInfoProcessing';
import { canEnableAddService } from './serviceConfig';
import * as styles from './ServiceInfo.css';

export function ServiceInfo({
  orderConfirmation,
  flightId,
  boundIndex = 0,
  segment,
  enableAddService = false,
  orderId,
  onTabChange,
  isManageOrderFlow = false,
}: ServiceInfoProps) {
  const { locale } = useGlobalStore();
  const setOrderConfirmationSeatSelection = useNewGlobalStore(
    (state) => state.setOrderConfirmationSeatSelection,
  );
  const retrieveOrderDetails = useNewGlobalStore((state) => state.retrieveOrderDetails);
  const serviceCatalogue = useAncillaryStore((state) => state.serviceCatalogue);
  const [selectedPassengerId, setSelectedPassengerId] = useState<string | null>(null);
  const [showToaster, setShowToaster] = useState(false);
  const [toasterMessage, setToasterMessage] = useState('');
  
  const apiPassengers = retrieveOrderDetails?.response?.passengers ?? [];
  const passengers = processPassengers(orderConfirmation?.passenger || {}, apiPassengers);
  const allServices = extractServicesData(orderConfirmation);
  const segmentSeats = extractSegmentSeats(segment);
  const fareFamilyDisplay = getFareFamilyDisplay(segment);
  const canAddService = isManageOrderFlow && canEnableAddService(
    enableAddService,
    orderConfirmation?.paymentStatus,
    orderConfirmation?.paymentInfo,
  );
  useEffect(() => {
    if (passengers.length > 0 && !selectedPassengerId) {
      setSelectedPassengerId(getInitialSelectedPassenger(passengers));
    }
  }, [passengers, selectedPassengerId]);
  const selectedServices = selectedPassengerId
    ? getServicesByCategory(
        selectedPassengerId,
        allServices,
        flightId || '',
        segmentSeats,
        orderConfirmation.fareSummary.currencyCode
      )
    : null;

  const handleNavigateToService = (mode: 'meals' | 'baggage' | 'extras') => {
    setOrderConfirmationSeatSelection({
      selectedPassengerId,
      flightId: flightId ?? null,
      boundIndex: typeof boundIndex === 'number' ? boundIndex : null,
      serviceMode: mode,
    });
    onTabChange?.('SeatsServices');
  };

  return (
    <>
    <Toaster
      variant="error"
      content={toasterMessage}
      position="top-right"
      timer={5000}
      showToaster={showToaster}
      onClose={() => { setShowToaster(false); setToasterMessage(''); }}
    />
    <div className={styles.serviceInfoContainer}>
      {/* Left Panel - Passenger List */}
      <div className={styles.passengerListPanel}>
        {passengers.map((passenger) => {
          const isSelected = selectedPassengerId === passenger.id;
          const passengerDisplayName = formatPassengerName(passenger);
          const truncatedId = truncatePassengerId(passenger.id);
          const passengerTypeBadge = getPassengerTypeBadge(passenger);
          const frequentFlyerCard = getFrequentFlyerCardDisplay(
            passenger.id,
            orderConfirmation?.frequentFlyerCards
          );
          const fullFrequentFlyerCard = getFullFrequentFlyerCard(
            passenger.id,
            orderConfirmation?.frequentFlyerCards
          );
          
          // Create hover tooltip text
          const tooltipText = fullFrequentFlyerCard 
            ? `${passengerDisplayName} | ${fullFrequentFlyerCard}`
            : passengerDisplayName;

          return (
            <div
              key={passenger.id}
              className={`${styles.passengerCard} ${isSelected ? styles.selectedCard : ''}`}
              onClick={() => setSelectedPassengerId(passenger.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedPassengerId(passenger.id);
                }
              }}
              aria-pressed={isSelected}
              aria-label={`Select passenger ${passengerDisplayName}`}
            >
              <div className={styles.passengerInfo}>
                <span 
                  className={isSelected ? styles.passengerNameSelected : styles.passengerName}
                  title={tooltipText}
                >
                  {passengerDisplayName}
                  {frequentFlyerCard && (
                    <span className={styles.frequentFlyerCard}> | {frequentFlyerCard}</span>
                  )}
                </span>
                <span className={styles.passengerTypeBadge}>{passengerTypeBadge}</span>
               
              </div>
              <span className={isSelected ? styles.fareFamilyCodeSelected : styles.fareFamilyCode}>
                {fareFamilyDisplay}
              </span>
            </div>
          );
        })}
      </div>

      {/* Right Panel - Categorized Services */}
      <div className={styles.servicesPanel}>
        {selectedServices && (
          <>
            <ServiceCategory
              title="Bags"
              iconVariant="luggage1"
              services={selectedServices.baggage}
              addActionLabel="Bags"
              currencyCode={orderConfirmation.fareSummary.currencyCode}
              locale={locale}
              onAddClick={() => handleNavigateToService('baggage')}
              isAddDisabled={!canAddService}
              isManageOrderFlow={isManageOrderFlow}
            />
            <ServiceCategory
              title="Meals"
              iconVariant="food"
              services={selectedServices.meals}
              addActionLabel="Meals"
              currencyCode={orderConfirmation.fareSummary.currencyCode}
              locale={locale}
              onAddClick={() => handleNavigateToService('meals')}
              isAddDisabled={!canAddService}
              isManageOrderFlow={isManageOrderFlow}
            />
            
            <ServiceCategory
              title="Travel Extras"
              iconVariant="extras"
              services={selectedServices.extras}
              addActionLabel="Service"
              currencyCode={orderConfirmation.fareSummary.currencyCode}
              locale={locale}
              onAddClick={() => handleNavigateToService('extras')}
              isAddDisabled={!canAddService}
              isManageOrderFlow={isManageOrderFlow}
            />

            <SeatSection
              seats={selectedServices.seat}
              selectedPassengerId={selectedPassengerId}
              segmentSeats={segmentSeats}
              currencyCode={orderConfirmation.fareSummary.currencyCode}
              locale={locale}
              flightId={flightId}
              boundIndex={boundIndex}
              onTabChange={onTabChange}
              isSeatLinkDisabled={!canAddService}
            />
          </>
        )}
      </div>
    </div>
    </>
  );
}
