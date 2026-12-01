import React, { useState, useEffect } from 'react';
import { PriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown';
import { Button, Icon } from '@nevioservicecenter/design-system';
import * as styles from './sidebar.css';
import type { OrderConfirmation } from '../../models/orderConfirmation-model';
import type { OrderPaymentInfo } from '../../models/orderConfirmation-model';
import type { PaymentInfoDTO } from '@/modules/manage-booking/models/manageOrder-model';
import { useI18n } from '@/common/contexts/i18n-context';
import { type HomeLabels } from '@/common/types/home-labels';
import type { OrderTab } from '../../types';
import { mapRefundResponseSummary, mapRefundSummary } from '../Refund/utils/refundSummaryMapper';
import { useRefundStore } from '../Refund/store/RefundStore';
import { confirmCancellation } from '../Refund/services/confirmCancellationService';
import CancelOrderModal from '../Refund/component/CancelOrderModal';
import { useGlobalStore } from '@/common/store/globalStore';
import { formatCurrency } from '@/common/lib/currency-formatting';
import { formatPhoneWithCountryName } from '../../utils/orderConfirmationUtils';
import { toast } from 'react-toastify';

import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow';
import { getPaymentDisplay } from '../../constants/index';

interface SidebarSectionProps {
  orderConfirmation?: OrderConfirmation | null;
  onRefresh?: () => void;
  navbarTab?: OrderTab;
  paymentInfo?: OrderPaymentInfo[] | null;
  // paymentInfo?: PaymentInfoDTO[] | null;
}

const SidebarSection: React.FC<SidebarSectionProps> = ({
  orderConfirmation,
  onRefresh,
  navbarTab,
  paymentInfo
}) => {
  const [showModal, setShowModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [paymentInfoExpanded, setPaymentInfoExpanded] = useState(false);
  const {  refundResponse, setRefundResponse } = useRefundStore();
  const { locale, searchPanelData} = useGlobalStore();
  const countries = searchPanelData?.countries ?? [];
  const { getHomeLabel } = useI18n();
  const isManageOrderFlow = useIsManageOrderFlow();
  const permissionFeatureUIID = isManageOrderFlow
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder;

  useEffect(() => {
    if (showModal || showCancelModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showModal, showCancelModal]);

  if (!orderConfirmation) {
    return (
      <div className="w-full p-4">
        <div className="text-center text-gray-500">
          {getHomeLabel('no_order_information_available', 'No order information available')}
        </div>
      </div>
    );
  }

  const isProceedPayDisabled = orderConfirmation.paymentStatus?.toLowerCase() !== 'pending';
  const { sidebarData } = orderConfirmation;
  const decimalPlaces = sidebarData?.currencyInfo?.decimalPlaces;
  const contactInfo = sidebarData?.contactInfo;
   // Map data directly from orderConfirmation
  const { paymentStatus } = orderConfirmation;
  const { priceData, currencyInfo, paymentDeadlineFormatted } = sidebarData;
  const formattedContactPhone = formatPhoneWithCountryName(contactInfo.phonecode, contactInfo.phone, countries);

  const sidebarTitle = navbarTab === 'Refund'
    ? getHomeLabel('refund_summary', 'Refund Summary')
    : navbarTab === 'Communications'
      ? getHomeLabel('communication_summary', 'Communication Summary')
      : getHomeLabel('order_summary', 'Order Summary');

  const isRefundTab = navbarTab === 'Refund';
  const isCommunicationsTab = navbarTab === 'Communications';
  const { eligibilitiesData, system, setEligibilitiesData } = useRefundStore();
  const refundSummary = isRefundTab
    ? refundResponse
      ? mapRefundResponseSummary(refundResponse)
      : mapRefundSummary(eligibilitiesData)
    : null;
    const viewPriceBreakdownButton = !isRefundTab ? (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={permissionFeatureUIID}
      componentUI_ID={isManageOrderFlow
        ? UI_KEY_Translation.components.manageOrderViewPriceBreakdownButton
        : UI_KEY_Translation.components.orderConfirmationOrderSummaryViewPriceBreakdownButton}
      defaultVisible={true}
      defaultEnable={true}
    >
      <Button onClick={() => setShowModal(true)} variant='teritary' data-testid="price_viewbreakdown_link">
        {getHomeLabel('view_price_breakdown', 'View Price Breakdown')}
      </Button>
    </ComponentVisibilityWrapper>
  ) : null;
  const summaryComponentUIID = isRefundTab
    ? isManageOrderFlow
      ? UI_KEY_Translation.components.manageOrderRefundSummary
      : UI_KEY_Translation.components.refundSummary
    : isCommunicationsTab
      ? isManageOrderFlow
        ? UI_KEY_Translation.components.manageOrderCommunicationsSummary
        : UI_KEY_Translation.components.communicationsSummary
    : isManageOrderFlow
      ? UI_KEY_Translation.components.manageOrderOrderSummary
      : UI_KEY_Translation.components.orderSummary;

  const handleConfirmCancellation = async () => {
    if (!eligibilitiesData || isCancelling) return;

    const lastName = contactInfo?.name?.split(' ').pop() ?? '';
    setShowCancelModal(false);
    setIsCancelling(true);
    try {
      const result = await confirmCancellation({ eligibilitiesData, lastName });

      const hasRefunded = result.travelers?.some(
        (traveler) => traveler.travelDocuments?.some(
          (doc) => doc.status?.toLowerCase() === 'refunded'
        )
      );

      if (hasRefunded) {
        setRefundResponse(result);
        const updatedEligibilitiesData = {
          ...eligibilitiesData,
          refundStatus: 'refunded',
          travelers: eligibilitiesData.travelers.map((traveler) => ({
            ...traveler,
            travelDocuments: traveler.travelDocuments.map((doc) =>
              doc.status?.toLowerCase() === 'refundable'
                ? { ...doc, status: 'refunded' }
                : doc
            ),
          })),
        };

        setEligibilitiesData(updatedEligibilitiesData, system ?? undefined);
        toast.success('Amount has been refunded successfully.');
        onRefresh?.();
      } else if (result.errors && result.errors.length > 0) {
        toast.error(result.errors[0]?.title ?? 'Refund processing failed.');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to process refund';
      toast.error(errorMessage);
      console.error('Cancellation and refund error:', error);
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="w-full h-full overflow-visible lg:overflow-auto hide-scrollbar">
      <div className="px-2 pb-2 h-full">
        <div className="flex flex-col h-full">
          <aside
            className={styles.sidebarContainer}
            role="complementary"
            aria-label={getHomeLabel(
              'order_summary_and_payment_information',
              'Order summary and payment information'
            )}
          >
            
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={summaryComponentUIID}
              defaultVisible={true}
              defaultEnable={true}
            >
            <div className={styles.paymentSummaryCard}>
              <div className={styles.orderSummaryHeader}>
                <span className={styles.orderSummaryTitle}><Icon variant="ordersummaryicon"  size="large"/> {sidebarTitle}</span>
              </div>
              <hr className={styles.divider} />
              {isRefundTab && refundSummary ? (
                <div className={styles.summaryBottomContainer}>
                  <div className={styles.priceRefundSummary}>
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel('total_amount_paid', 'Total Amount Paid')}</span>
                      <span>{formatCurrency(refundSummary.totalAmountPaid, refundSummary.currencyCode, refundSummary.decimalPlaces, locale)}</span>
                    </div>
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel('total_amount_used', 'Total Amount Used')}</span>
                      <span>- {formatCurrency(refundSummary.totalAmountUsed, refundSummary.currencyCode, refundSummary.decimalPlaces, locale)}</span>
                    </div>
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel('total_penalty', 'Total Penalty')}</span>
                      <span>- {formatCurrency(refundSummary.totalPenalty, refundSummary.currencyCode, refundSummary.decimalPlaces, locale)}</span>
                    </div>
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel('total_non_refundable', 'Total Non-Refundable')}</span>
                      <span>- {formatCurrency(refundSummary.totalNonRefundable, refundSummary.currencyCode, refundSummary.decimalPlaces, locale)}</span>
                    </div>
                  </div>
                    <hr className={styles.divider} />
                    <div className={styles.summaryGrandTotal}>
                      <span>{getHomeLabel('total_refund', 'Total Refund')}</span>
                      <span>{formatCurrency(refundSummary.totalRefund, refundSummary.currencyCode, refundSummary.decimalPlaces, locale)}</span>
                    </div>
                  
                  <hr className={styles.divider} />
                </div>
              ) : orderConfirmation.totalPriceBreakdown && (
                <div className={styles.summaryBottomContainer}>
                  <div className={styles.summaryRow}>
                    <span>{getHomeLabel("flight_base_fare" as keyof HomeLabels, "Flight Base Fare")}</span>
                    <span>{orderConfirmation.totalPriceBreakdown.flightsBaseFare}</span>
                  </div>
                  {orderConfirmation.totalPriceBreakdown.flightsFees && (
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel("flight_fees" as keyof HomeLabels, "Flight Fees")}</span>
                      <span>{orderConfirmation.totalPriceBreakdown.flightsFees}</span>
                    </div>
                  )}
                  {orderConfirmation.totalPriceBreakdown.flightsTax && (
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel("flight_tax" as keyof HomeLabels, "Flight Tax")}</span>
                      <span>{orderConfirmation.totalPriceBreakdown.flightsTax}</span>
                    </div>
                  )}
                  {orderConfirmation.totalPriceBreakdown.flightsSurcharge && (
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel("flight_surcharge" as keyof HomeLabels, "Flight Surcharge")}</span>
                      <span>{orderConfirmation.totalPriceBreakdown.flightsSurcharge}</span>
                    </div>
                  )}
                  {orderConfirmation.totalPriceBreakdown.travelExtras && (
                    <div className={styles.summaryRow}>
                      <span>{getHomeLabel("seats_and_services" as keyof HomeLabels, "Seats & Services")}</span>
                      <span>{orderConfirmation.totalPriceBreakdown.travelExtras}</span>
                    </div>
                  )}
                  <div className={styles.priceBreakdownContainer}>
                  {viewPriceBreakdownButton}
                  
                  </div>
                  <hr className={styles.divider} />
                  <div className={styles.summaryGrandTotal}>
                    <span>{getHomeLabel("grand_total" as keyof HomeLabels, "Grand Total")}</span>
                    <span>{orderConfirmation.totalPriceBreakdown.grandTotal}</span>
                  </div>
                  {(navbarTab === 'Payment' || navbarTab === 'Overview') && paymentInfo && paymentInfo.length > 0 && (
                    <div className={styles.paymentInfoSection}>
                      <div
                        className={styles.paymentInfoHeader}
                        onClick={() => setPaymentInfoExpanded(prev => !prev)}
                        role="button"
                        aria-expanded={paymentInfoExpanded}
                      >
                        <span className={styles.paymentInfoTitle}>
                          Payment details ({paymentInfo.length})
                        </span>
                        <span className={`${styles.dropdownIcon} ${paymentInfoExpanded ? styles.dropdownIconOpened : ''}`}>
                        <Icon variant="leftscroll" width="18px" height="18px" />
                        </span>
                        
                      </div>
                      {paymentInfoExpanded && (
                        <div className={styles.paymentInfoList}>
                          {paymentInfo.map((info) => {
                            const paymentDisplay = getPaymentDisplay(
                              info.paymentType ?? info.type,
                              info.cardNumber,
                            );

                            return (
                              <div key={info.id ?? `${info.paymentType ?? info.type}-${info.amount}`} className={styles.paymentInfoCard}>
                                <div className={styles.paymentInfoCardRow}>
                                  <div className={styles.paymentInfoMethodRow}>
                                    <Icon variant={paymentDisplay.iconVariant as never} width="16px" height="12px" />
                                    <span>{paymentDisplay.displayText}</span>
                                  </div>
                                  <span className={styles.paymentAmount}>
                                    {info.currencyCode} {info.amount}
                                  </span>
                                </div>
                                <div className={styles.paymentInfoAmountRow}>
                                  <span>{paymentDisplay.amountLabel}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              
              {isRefundTab ? (
                <div className={styles.refundButtonsContainer}>
                  <ComponentVisibilityWrapper
                    type="component"
                    featureUI_ID={permissionFeatureUIID}
                    componentUI_ID={isManageOrderFlow
                      ? UI_KEY_Translation.components.manageOrderConfirmCancellationButton
                      : UI_KEY_Translation.components.orderConfirmationConfirmCancellationButton}
                    defaultVisible={true}
                    defaultEnable={true}
                  >
                    <button
                      className={isCancelling
                        ? styles.confirmCancellationProcessing
                        : system?.toLowerCase() === 'nevio'
                          ? styles.confirmCancellationButton
                          : styles.refundButtonDisabled}
                      data-testid="confirm_cancellation_button"
                      onClick={() => setShowCancelModal(true)}
                      disabled={isCancelling || system?.toLowerCase() !== 'nevio'}
                    >
                      {isCancelling
                        ? getHomeLabel('processing', 'Processing...')
                        : getHomeLabel('confirm_cancellation', 'Confirm Cancellation')}
                    </button>
                  </ComponentVisibilityWrapper>
                  <ComponentVisibilityWrapper
                    type="component"
                    featureUI_ID={permissionFeatureUIID}
                    componentUI_ID={isManageOrderFlow
                      ? UI_KEY_Translation.components.manageOrderCancelInArdButton
                      : UI_KEY_Translation.components.orderConfirmationCancelInArdButton}
                    defaultVisible={true}
                    defaultEnable={true}
                  >
                    <button
                      className={system?.toLowerCase() === 'pss'
                        ? styles.cancelInArdButton
                        : styles.refundButtonDisabled}
                      data-testid="cancel_in_ard_button"
                      disabled={system?.toLowerCase() !== 'pss'}
                    >
                      {getHomeLabel('cancel_in_ard', 'Cancel in ARD')}
                    </button>
                  </ComponentVisibilityWrapper>
                </div>
              ) : null}
              
             
            </div>
            </ComponentVisibilityWrapper>
          </aside>

          {/* Price Breakdown Modal */}
          <PriceBreakdown
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            passengers={orderConfirmation?.priceBreakdownPerPassenger ?? []}
            total={orderConfirmation?.totalPriceBreakdown}
            loading={false}
          />
          <CancelOrderModal
            isOpen={showCancelModal}
            isProcessing={isCancelling}
            onKeepOrder={() => setShowCancelModal(false)}
            onCancelOrder={handleConfirmCancellation}
          />
        </div>
      </div>
    </div>
  );
};

export default SidebarSection;
