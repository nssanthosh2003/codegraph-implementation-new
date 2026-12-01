import { useState } from "react";
import { Card, Icon, Toaster } from "@nevioservicecenter/design-system";
import { useGlobalStore } from "@/common/store/globalStore";
import { useCartStore } from "../../stores/cartStore";
import { useGlobalStore as useNewGlobalStore } from "@/common/store/store/globalStore";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import { useFieldPermission } from "@/shared/hooks/useFieldPermission";
import { type CartConnection } from "../../models/BoundDetails/BoundDetails.model";
import { capitalize } from "../../utils/capitalize-utils";
import * as styles from "./BoundDetails.css";
import { formatCurrency } from "@/common/lib/currency-formatting";

export default function BoundDetails({
  connectionIndex,
  depatureLocationName,
  depatureLocationCode,
  depatureFormatedDate,
  depatureFormatedTime,
  arrivalLocationName,
  arrivalLocationCode,
  arrivalFormatedDate,
  arrivalFormatedTime,
  formattedTotalDuration,
  stopsCode,
  passengersCount,
  operators,
  flightNumbers,
  farecard,
  actionVisible,
  daysIndication,
  depatureFormatedDay,
  arrivalFormatedDay,
  priceChangeMessage,
  onEdit,
  onDelete,
}: CartConnection) {
  const [isFlightDetailsExpanded, setIsFlightDetailsExpanded] = useState(false);
  const { isProcessing } = useCartStore();
  const { activeStep } = useNewGlobalStore();
  const { bookingStep } = useGlobalStore();
  const uiLocked = useNewGlobalStore((state) => state.uiLocked);
  const isPaymentActive = activeStep === "payment" || bookingStep === "payment";
  const currentFeatureUIID = useCurrentFeatureUIID();
  const editOfferPermission = useFieldPermission(UI_KEY_Translation.components.offerEditBtn);
  const deleteOfferPermission = useFieldPermission(UI_KEY_Translation.components.offerDeleteBtn);
  const canEditOffer = editOfferPermission.isVisible;
  const canDeleteOffer = deleteOfferPermission.isVisible;
    
  const formattedPrice = farecard.totalPrice
    ? formatCurrency(farecard.totalPrice, farecard.curCode)
    : "";

  const formattedOriginalPrice = farecard.originalPrice
    ? formatCurrency(farecard.originalPrice, farecard.curCode)
    : null;
  

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components.cartOfferSection}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.cardWrapper}>
        {farecard.priceDifference && <div className={styles.toasterContainer}>
          <div className={styles.toasterIcon}>
            <Icon 
              variant="warning" 
              size="medium"
            />
          </div>
          <div className={styles.toasterContent}>
            Outbound fare updated after inbound selection.
          </div>
        </div>}
        <Card
          variant="collapsible"
        header={
          <div className={styles.header}>
            <div className={styles.locationPrice}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <span style={{fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block'}} data-testid={`cart_bound${connectionIndex + 1}_header`}>
                  {`${capitalize(depatureLocationName)} - ${capitalize(arrivalLocationName)}`}
                </span>
                {!isFlightDetailsExpanded && (
                  <div className={styles.headerOperatedBy}>
                    {operators.map(o => capitalize(o.operatorsName)).join(", ")}
                  </div>
                )}
              </div>
              {!isFlightDetailsExpanded && (
                <div className={styles.fare}>
                <span className={styles.headerPrice}>{formattedPrice}</span>
                {formattedOriginalPrice && (
                  <span className={styles.originalPrice}>{formattedOriginalPrice}</span>
                )}
                {/* {farecard.priceDifference && 
                  <div className={styles.fareUpdate}>
                    <span>Fare Updated</span>
                    <span className={styles.infoIcon} data-tooltip={priceChangeMessage}><Icon variant="info" color="#E6A23C" size="small"/></span>
                  </div>} */}
                </div>
              )}
            </div>
          </div>
        }
        onClick={() => setIsFlightDetailsExpanded(!isFlightDetailsExpanded)}
        onEdit={actionVisible && canEditOffer ? () => {
          if (editOfferPermission.isEnabled) onEdit?.(connectionIndex);
        } : undefined}
        onDelete={actionVisible && canDeleteOffer ? () => {
          if (deleteOfferPermission.isEnabled) onDelete?.(connectionIndex);
        } : undefined}
        className={`${editOfferPermission.isEnabled ? '' : styles.editDisabledCard} ${deleteOfferPermission.isEnabled ? '' : styles.deleteDisabledCard}`}
        disableActions={isProcessing
          || uiLocked
          || bookingStep === "flights"
          || bookingStep === "payment"}
        data-testid={`cart_bound${connectionIndex + 1}_flightdetails`}
        editTestId={`cart_bound${connectionIndex + 1}_edit`}
        deleteTestId={`cart_bound${connectionIndex + 1}_delete`}
      >
        <div>
          <div className={styles.flightTimeContainer}>
            <div className={daysIndication ? styles.departureContainerNextDay : styles.departureContainer}>
              <span className={styles.dateText}>{depatureFormatedDate}</span>
              <span className={styles.timeText}>{depatureFormatedTime} {depatureFormatedDay}</span>
              <span className={styles.locationCode}>{depatureLocationCode}</span>
            </div>
            <div className={styles.connectionContainer(daysIndication ? { position: 'isNextDay' } : undefined)}>
              <div className={styles.arrowLine}></div>
              <div className={styles.arrowHead}></div>
            </div>
            <div className={styles.arrivalContainer}>
              {daysIndication && <span className={styles.nextDayIndicator}>{daysIndication}</span>}
              <span className={styles.dateText}>{arrivalFormatedDate}</span>
              <span className={styles.timeText}>{arrivalFormatedTime} {arrivalFormatedDay}</span>
              <span className={styles.locationCode}>{arrivalLocationCode}</span>
            </div>
          </div>

          <div className={styles.flightDetailsContainer}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Duration</span>
              <div className={styles.durationValue}>
                <span className={styles.durationTime}>{formattedTotalDuration}</span>
                {stopsCode.length > 0 && (
                  <span className={styles.durationVia}>via {stopsCode.join(', ')}</span>
                )}
              </div>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Passengers</span>
              <span className={styles.detailValue}>
                {passengersCount.map(p => `${p.passengerCounts} ${p.passengerTypes}`).join(", ")}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Operated by</span>
              <span className={styles.detailValue}>{operators.map(o => capitalize(o.operatorsName)).join(", ")}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Flight No.</span>
              <span className={styles.detailValue}>{flightNumbers.map(f => f.flightoperatorcode+f.operatorNumbers).join(", ")}</span>
            </div>
          </div>

          <button
            className={styles.description}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") e.preventDefault(); }}
          >
            
            <span
              className={styles.skuDetails}
              {...(farecard.SKUCode && { 'data-sku': `${farecard.SKUName}` })}
            >
              <span className={styles.skuName}>
                {farecard.SKUName?.trim().split(/\s+/).map((word, wordIndex) => {
                  if (wordIndex === 0) {
                    return <span key={`${word}-${wordIndex}`} className={styles.skuFirstWord}>{word}</span>;
                  }
                  if (wordIndex === 1) {
                    return (
                      <span key={`${word}-${wordIndex}`} className={styles.skuSecondGroup}>
                        <span className={styles.skuSecondWord}>{word.slice(0, 3)}</span>
                        <span className={styles.skuEllipsis}>...</span>
                      </span>
                    );
                  }
                  return <span key={`${word}-${wordIndex}`} className={styles.skuRemainingWords}>{word}</span>;
                })}
              </span>
              {farecard.bookingClasses && farecard.bookingClasses.length > 0 && (
                <span className={styles.bookingClass}>{farecard.bookingClasses.join(', ')}</span>
              )}
            </span>
            
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span>{formattedPrice}</span>
              {formattedOriginalPrice && (
                <span className={styles.originalPrice}>{formattedOriginalPrice}</span>
              )}
            </span>
          </button>

        </div>
      </Card>
      </div>


    </ComponentVisibilityWrapper>
  );
}
