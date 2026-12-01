import React from 'react';
import { Icon } from '@nevioservicecenter/design-system';
import { getPassengerSeat } from './serviceInfoProcessing';
import { getStatusDisplay } from './serviceInfoUtils';
import type { SeatData } from './serviceInfoUtils';
import * as styles from './ServiceInfo.css';
import type { OrderTab } from '../../../../types';
import { useGlobalStore } from '@/common/store/store/globalStore';
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';

export interface SeatSectionProps {
  seats: any[];
  selectedPassengerId: string | null;
  segmentSeats: SeatData[];
  currencyCode: string;
  locale: string;
  flightId?: string;
  boundIndex?: number;
  onTabChange?: (tab: OrderTab) => void;
  isSeatLinkDisabled?: boolean;
}

export const SeatSection: React.FC<SeatSectionProps> = ({
  selectedPassengerId,
  segmentSeats,
  flightId,
  boundIndex,
  onTabChange,
  isSeatLinkDisabled = false,
}) => {
  const setOrderConfirmationSeatSelection = useGlobalStore(
    (state) => state.setOrderConfirmationSeatSelection,
  );
  const isManageOrderFlow = useIsManageOrderFlow();
  const permissionFeatureUIID = isManageOrderFlow
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder;

  const passengerSeat = selectedPassengerId ? getPassengerSeat(selectedPassengerId, segmentSeats) : undefined;
  const statusInfo = passengerSeat ? getStatusDisplay(passengerSeat as any) : null;

  const handleSelectSeatsClick = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    if (isSeatLinkDisabled) {
      return;
    }
    
    if (isManageOrderFlow) {
      // Manage order flow: explicitly reset the service mode to seats so a prior
      // meal/baggage/extras selection cannot leak into the seat map flow.
      setOrderConfirmationSeatSelection({
        selectedPassengerId,
        flightId: flightId ?? null,
        boundIndex: typeof boundIndex === 'number' ? boundIndex : null,
        serviceMode: 'seats',
      });
      onTabChange?.('SeatsServices');
    } else {
      // Create order flow: only call onTabChange
      onTabChange?.('SeatsServices');
    }
  };

  return (
    <div className={styles.categorySection}>
      <div className={styles.categoryHeader}>
        <span className={styles.categoryTitle}>Seat</span>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={permissionFeatureUIID}
          componentUI_ID={isManageOrderFlow
            ? UI_KEY_Translation.components.manageOrderOverviewSelectSeatsButton
            : UI_KEY_Translation.components.orderConfirmationOverviewSelectSeatsButton}
          defaultVisible={true}
          defaultEnable={true}
        >
          <a
            href="#"
            className={isSeatLinkDisabled ? styles.addLinkDisabled : styles.addLink}
            onClick={handleSelectSeatsClick}
            aria-disabled={isSeatLinkDisabled}
            tabIndex={isSeatLinkDisabled ? -1 : 0}
          >
            <Icon variant="plus" color="#0C66E1" size="small" />
            Seat
          </a>
        </ComponentVisibilityWrapper>
      </div>
      <div className={styles.categoryContent}>
        {passengerSeat ? (
          <div className={styles.serviceItem}>
            <div className={styles.serviceInfo}>
              <Icon variant="seat" color='black' />
              <div className={styles.serviceDetails}>
                <span className={styles.serviceDescription}>
                  1x Seat ({passengerSeat.seatNumber})
                </span>
                <span className={
                  statusInfo?.isPending
                    ? styles.serviceStatusPending
                    : statusInfo?.isPaid
                      ? styles.serviceStatusPaid
                      : statusInfo?.isIncluded
                        ? styles.serviceStatusIncluded
                        : statusInfo?.isConfirmed
                          ? styles.serviceStatusConfirmed
                          : styles.unpaidService
                }>
                  {statusInfo?.text ? `• ${statusInfo.text}` : ''}
                </span>
              </div>
            </div>
            
          </div>
        ) : (
          <div className={styles.serviceItem}>
            <div className={styles.serviceInfo}>
              <Icon variant="seat" color="black" />
              <span className={styles.noSeatText}>No Seat Selected</span>
            </div>
           
          </div>
        )}
      </div>
    </div>
  );
};
