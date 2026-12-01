import { useState } from 'react';
import { Star } from 'lucide-react';
import { Card } from '@nevioservicecenter/design-system';
import { useI18n } from '@/common/contexts/i18n-context';
import { useCartStore } from '../../stores/cartStore';
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore';
import { useGlobalStore } from '@/common/store/globalStore';
import { CartPassengerDetails } from '../../models/PassengerDetails/Passenger-Details.model';
import { formatPassengerName, formatPassengerPhone } from '../../utils/passengerDetails';
import { ComponentVisibilityWrapper } from '../../../visibility-wrapper/ComponentVisibilityWrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils';
import { useFieldPermission } from '@/shared/hooks/useFieldPermission';
import * as styles from './PassengerDetails.css';
// import { useGlobalStore as newGlobalStore   } from '@/common/store/store/globalStore';

export default function PassengerDetails({
  groupedPassengers,
  passengerTypeSummary,
  onEdit,
  onDelete,
}: CartPassengerDetails) {
  const [isGuestDetailsExpanded, setIsGuestDetailsExpanded] = useState(false);
  const { bookingStep,searchPanelData } = useGlobalStore();
  const { isProcessing } = useCartStore();
  const uiLocked = useNewGlobalStore((state) => state.uiLocked);
  const activeStep = useNewGlobalStore((state) => state.activeStep);
  const isPaymentActive = activeStep === 'payment' || bookingStep === 'payment';
  const { getHomeLabel } = useI18n();
  const currentFeatureUIID = useCurrentFeatureUIID();
  const editPassengerPermission = useFieldPermission(UI_KEY_Translation.components.passengerEditBtn);
  const deletePassengerPermission = useFieldPermission(UI_KEY_Translation.components.passengerDeleteBtn);
  const canEditPassenger = editPassengerPermission.isVisible;
  const canDeletePassenger = deletePassengerPermission.isVisible;

    const countries = searchPanelData?.countries ?? [];

  const passengerCount = groupedPassengers.reduce((sum, g) => sum + g.passengers.length, 0);
  const hasPassengerDetails = passengerCount > 0;


  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components.cartPassengerSection}
      defaultVisible={true}
      defaultEnable={true}
    >
      {hasPassengerDetails && (
        <div className={`${styles.guestDetailsContainer} ${styles.cardWrapper}`}>
          <Card
            variant="collapsible"
            header={
              <div className={styles.header}>
                <div className={styles.heading}>
                  <span style={{fontSize: '14px'}}>{getHomeLabel('passengers', 'Passengers')}</span>
                  {!isGuestDetailsExpanded && (
                    <span className={styles.headerCount}>
                      {passengerCount}{' '}
                      {passengerCount > 1 ? 'Travellers' : 'Traveller'}
                    </span>
                  )}
                </div>
                {!isGuestDetailsExpanded && ( <span className={styles.detailValue}>{passengerTypeSummary}</span>)}
              </div>
            }
            onClick={() => setIsGuestDetailsExpanded(!isGuestDetailsExpanded)}
            onEdit={canEditPassenger ? () => {
              if (editPassengerPermission.isEnabled) onEdit();
            } : undefined}
            onDelete={canDeletePassenger ? () => {
              if (deletePassengerPermission.isEnabled) {
                onDelete();
                setIsGuestDetailsExpanded(false);
              }
            } : undefined}
            className={`${editPassengerPermission.isEnabled ? '' : styles.editDisabledCard} ${deletePassengerPermission.isEnabled ? '' : styles.deleteDisabledCard}`}
            disableActions={isProcessing
              || uiLocked
              || isPaymentActive}
            data-testid="cart_guests_section"
            editTestId="cart_guests_edit"
            deleteTestId="cart_guests_delete"
          >
            {isGuestDetailsExpanded && (
              <div className={styles.passengerContent}>
                <div className={styles.passengerGroup}>
                  {groupedPassengers.map(({ displayLabel, passengers }, sectionIndex) => (
                    <div key={displayLabel}>
                      <h5 className={styles.sectionTitle}>{displayLabel}</h5>
                      <div className={styles.passengerList}>
                        {passengers.map((passenger, index) => {
                          const phone = formatPassengerPhone(passenger,countries);
                          return (
                          <div key={`${displayLabel}-${index}`} className={styles.passengerRow}>
                            <div className={styles.passengerInfo}>
                              <div className={styles.passengerHeader}>
                                <span
                                  className={styles.passengerName}
                                  data-testid={`passenger_${sectionIndex + 1}_${index + 1}_name`}
                                >
                                  {formatPassengerName(passenger)}
                                </span>
                                {/* {passenger.isPrimaryContact && (
                                  <div className={styles.primaryIndicator}>
                                    <Star className={styles.starIcon} />
                                    <div className={styles.tooltip}>Primary Contact</div>
                                  </div>
                                )} */}
                              </div>
                              {phone && (
                                <div className={styles.contactInfo}>{phone}</div>
                              )}
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </ComponentVisibilityWrapper>
  );
}
