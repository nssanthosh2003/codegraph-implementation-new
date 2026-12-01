import { useState } from 'react';
import * as styles from './FareSummary.css';
import { useI18n } from '@/common/contexts/i18n-context';
import { Button, Icon, Toaster } from '@nevioservicecenter/design-system';
import { ComponentVisibilityWrapper } from '../../../visibility-wrapper/ComponentVisibilityWrapper';
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { PriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown';
import { useFareSummary } from './hooks/useFareSummary';
import { formatCurrency } from '@/common/lib/currency-formatting';
import { useGlobalStore as useNewGlobalStore, BookingStep, useConnections } from '@/common/store/store/globalStore';
import FareNotes from '../FareNotes/fareNotes';
import { useFlightSearchStore } from '@/modules/prime-booking/components/flights/components/flight-search/stores/store';
interface FareSummary {
  totalPrice: number,
  currency: string,
  onTabChange?: (tab: string) => void,
  hideButton?: boolean,
}

export default function FareSummary({ totalPrice, currency, onTabChange, hideButton = false }: FareSummary) {
  const { getHomeLabel } = useI18n();
  const currentFeatureUIID = useCurrentFeatureUIID();
  const { activeStep, retrieveOrderDetails } = useNewGlobalStore();
  const connections = useConnections();
  const [isFareNotesOpen, setIsFareNotesOpen] = useState(false);


  const bounds = connections.map((c) => ({
    label: `${c.depatureLocationCode}-${c.arrivalLocationCode}`,
    info: [
      `${c.depatureFormatedDay ? c.depatureFormatedDay.slice(0, 3) + ' ' : ''}${c.depatureFormatedDate}`,
      `${c.depatureFormatedTime} (${c.depatureLocationCode}) - ${c.arrivalFormatedTime} (${c.arrivalLocationCode})`,
      c.operators.map(o => o.operatorCode || o.operatorsName).join(', '),
      c.formattedTotalDuration,
      c.stopsCode.length === 0 ? 'Direct' : `${c.stopsCode.length} Stop${c.stopsCode.length > 1 ? 's' : ''}(${c.stopsCode.join(', ')})`,
      c.farecard.SKUName,
    ].filter(Boolean).join(' · '),
  }));

  const isRoundTrip = useFlightSearchStore((state) => state.flightSearch.isRoundTrip);
  const isManageOrderFlow = activeStep === BookingStep.ManageOrder || !!retrieveOrderDetails;

  const {
    showPriceBreakdown,
    setShowPriceBreakdown,
    apiCartData,
    total,
    isLoadingCartData,
    cartDataError,
    showToaster,
    checkoutError,
    isProcessing,
    uiLocked,
    locale,
    isProceedEnabled,
    buttonText,
    isButtonHidden,
    handleToasterClose,
    handlePriceBreakdown,
    handleProceed,
  } = useFareSummary(onTabChange);

  // Enabled for OW with ≥1 connection, or RT only when both legs are in cart
  const isFareNotesDisabled = isProcessing || uiLocked || connections.length === 0 || (isRoundTrip && connections.length < 2);

  return (
    <div className={styles.container}>
      <Toaster
        variant="error"
        content={checkoutError || ''}
        position="top-right"
        timer={5000}
        showToaster={showToaster}
        onClose={handleToasterClose}
      />

      <div className={styles.totalSection}>
        <div className={styles.total}>
          <span data-testid="cart_totalamount">
            {getHomeLabel('total', 'Total')}
          </span>
          <span className={styles.totalPrice} data-testid="cart_overall_totalprice">
            {formatCurrency(totalPrice, currency)}
          </span>
        </div>
        {!isManageOrderFlow && (
          <>
        <div className={styles.breakdownButton}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components['priceBreakdownSummaryBtn']}
            defaultVisible={true}
            defaultEnable={true}
          >
            <Button
              variant="teritary"
              size="small"
              onClick={handlePriceBreakdown}
              disabled={isProcessing || uiLocked}
              testId="cart_overall_pricebreakdown"
            >
              {getHomeLabel('view_price_breakdown', 'View Price Breakdown')}
            </Button>
          </ComponentVisibilityWrapper>
        </div>
        <div className={styles.breakdownButton}>
          <Button
            variant="teritary"
            size="small"
            onClick={() => setIsFareNotesOpen(true)}
            disabled={isProcessing || uiLocked || isFareNotesDisabled}
            testId="cart_full_ticket_rules"
          >
            Full Ticket Rules
          </Button>
        </div>
          </>
        )}
      </div>
      {activeStep!=BookingStep.Payment && !hideButton &&
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['cart']}
        fieldUI_ID={UI_KEY_Translation.fields['cartMainBtn']}
        defaultVisible={true}
        defaultEnable={true}
      >
        <div className={styles.buttonSection}>
          <button
            onClick={handleProceed}
            disabled={!isProceedEnabled || isProcessing}
            className={`${styles.proceedButton} ${!isProceedEnabled ? styles.disabledButton : ''}`}
            data-testid="cart_proceedtopayment"
          >
            {buttonText}
            {isProcessing && <span className={styles.loader} />}
          </button>
        </div>
      </ComponentVisibilityWrapper>}

      <ComponentVisibilityWrapper
        type="component"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['priceBreakdownSummaryBtn']}
        defaultVisible={true}
        defaultEnable={true}
      >
        <PriceBreakdown
          passengers={apiCartData || []}
          total={total}
          isOpen={showPriceBreakdown}
          onClose={() => setShowPriceBreakdown(false)}
          loading={isLoadingCartData}
          error={cartDataError}
        />
      </ComponentVisibilityWrapper>

      {isFareNotesOpen && (
        <FareNotes
          isOpen={isFareNotesOpen}
          onClose={() => setIsFareNotesOpen(false)}
          bounds={bounds}
        />
      )}
    </div>
  );
}
