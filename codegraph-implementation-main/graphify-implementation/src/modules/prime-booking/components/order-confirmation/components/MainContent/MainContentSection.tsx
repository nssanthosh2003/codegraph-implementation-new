import React, { useEffect, useRef, useState, useMemo } from 'react';
import PassengerDetails from '../PassengerDetails/PassengerDetails';
import Services from '../Services/Services'
import OverviewTab from './OverviewTab/OverviewTab';
import { PaymentHistory } from '@/modules/prime-booking/components/payment-link'
import { createPassengerTabsFromOrder } from '@/modules/prime-booking/components/payment-link/utils/paymentUtils'
import { useExistingStatus } from '@/modules/prime-booking/components/payment-link/hooks/useExistingStatus'
import { PayeeDetails } from '@/common/components/PayeeDetails';
import { usePaymentActions } from '@/modules/prime-booking/components/payment-link/hooks/usePaymentActions';
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore';
import type { PayeeFormData } from '@/common/components/PayeeDetails/types';
import type { MainContentSectionProps } from '../../types';
import * as styles from './MainContentSection.css';
import RefundPanelContent from '../Refund/component/RefundPanelContent'
import { EMPTY_STATE_MESSAGES } from '../../constants';
import { Icon } from '@nevioservicecenter/design-system';
import { useGlobalStore } from '@/common/store/globalStore';
import { useRefundStore } from '../Refund/store/RefundStore';
import { getFallbackTab, getNextTabIndex, getOrderStats, getVisibleTabs, handlePayeeConfirm } from './MainContentSection.utils';
import { OrderStatistics } from './OrderStatistics';
import { isPaymentRefunded } from '../../utils/paymentStatusUtils';
import { useCartServiceData, useConfirmedSeats } from '@/common/store/store/globalStore';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';

const MainContentSection: React.FC<MainContentSectionProps> = ({ 
  orderConfirmation, 
  navbarTab, 
  onTabChange,
  enableAddService = false,
  orderId,
  isManageOrderFlow = false,
  onOrderRefreshed,
}) => {
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const { setRetrieveOrderDetails } = useGlobalStore();
  const retrievedPaymentStatus = useGlobalStore((state) => state.retrieveOrderDetails?.response?.paymentStatus);
  const { setRetrieveOrderDetails: setNewStoreRetrieveOrderDetails } = useNewGlobalStore();
  const permissionFeatureUIID = isManageOrderFlow
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder;
  const isPssSystem = useRefundStore((s) => s.system)?.toLowerCase() === 'pss';
  const isRefundCompleted = useRefundStore((state) => state.isRefundCompleted);
  const [cancellationType, setCancellationType] = useState(isPssSystem ? 'Cancel and Refund' : '');
  // Payment resend state and handlers
  const [, setIsPaymentModalOpen] = useState(false);
  const { createPayment, resendPayment, isCreating } = usePaymentActions(orderConfirmation?.orderId || '', orderConfirmation?.createdTime ? Math.floor(new Date(orderConfirmation.createdTime).getTime() / 1000) : undefined);

  // Covers the entire resend -> create -> retrieve sequence so the button stays disabled/loading throughout
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Track and reset the "payment from cart" flag
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  useEffect(() => {
    const { isPaymentFromCart, setIsPaymentFromCart } = useNewGlobalStore.getState();
    // Show payment form ONLY if user came from "Proceed to Pay" button (isPaymentFromCart flag)
    setShowPaymentForm(isPaymentFromCart);
    // Reset the flag after reading it
    if (isPaymentFromCart) {
      setIsPaymentFromCart(false);
    }
  }, [navbarTab]);

  // Latest payment statuses fetched when the Payment tab is entered from the cart
  // Latest payment statuses - fetch whenever Payment tab is active
  const orderCreatedAtTimestampForStatus = orderConfirmation?.createdTime ? Math.floor(new Date(orderConfirmation.createdTime).getTime() / 1000) : undefined;
  const { statuses: existingPaymentStatuses, isLoading: isLoadingPaymentStatus } = useExistingStatus(
    navbarTab === 'Payment',
    orderConfirmation?.orderId,
    orderCreatedAtTimestampForStatus
  );

  useEffect(() => {
    if (isPssSystem) setCancellationType('Cancel and Refund');
  }, [isPssSystem]);

  // Compute passenger tabs from order confirmation for PaymentHistory
  const passengerTabs = useMemo(
    () => createPassengerTabsFromOrder(orderConfirmation),
    [orderConfirmation]
  );

  const orderStats = getOrderStats(orderConfirmation);
  const visibleTabs = useMemo(
    () => getVisibleTabs({ orderConfirmation, isManageOrderFlow, isRefundCompleted }),
    [isManageOrderFlow, isRefundCompleted, orderConfirmation]
  );

  useEffect(() => {
    const fallbackTab = getFallbackTab({ visibleTabs, navbarTab, isRefundCompleted });

    if (fallbackTab) {
      onTabChange(fallbackTab);
    }
  }, [isRefundCompleted, navbarTab, onTabChange, visibleTabs]);

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    const newIndex = getNextTabIndex(event.key, index, visibleTabs.length);

    if (newIndex === null) {
      return;
    }

    event.preventDefault();
    tabsRef.current[newIndex]?.focus();
  };

  if (!orderConfirmation) {
    return (
      <ComponentVisibilityWrapper
        type="component"
        featureUI_ID={permissionFeatureUIID}
        componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderOverview : UI_KEY_Translation.components.orderConfirmation}
        defaultVisible={true}
        defaultEnable={true}
      >
        <main className={`${styles.flightCard} ${
          navbarTab === 'Passengers' ? styles.passengerFlightCard :
          navbarTab === 'Payment' ? styles.paymentFlightCard :
          ''
        }`} role="main">
          <div className={styles.emptyState}>
            <div className={styles.emptyStateTitle}>{EMPTY_STATE_MESSAGES.NO_FLIGHT_DETAILS}</div>
            <p>{EMPTY_STATE_MESSAGES.NO_FLIGHT_DETAILS_DESCRIPTION}</p>
          </div>
        </main>
      </ComponentVisibilityWrapper>
    );
  }

  return (
    <div>
      {/*  Navigation Tabs & Order Statistics - Sticky Container */}
      <div className={styles.stickyNavContainer}>
        <nav className={styles.flightTabsList} aria-label="Flight details navigation">
          <div role="tablist" aria-label="Flight information sections">
            {visibleTabs.map(({ key, label }, index) => (
              <button
                key={key}
                ref={el => { tabsRef.current[index] = el; }}
                onClick={() => onTabChange(key)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`${styles.flightTab} ${index === 0 ? styles.firstFlightTab : ''} ${navbarTab === key ? styles.activeFlightTab : styles.inactiveFlightTab}`}
                role="tab"
                aria-selected={navbarTab === key}
                aria-controls={`${key.toLowerCase()}-panel`}
                id={`${key.toLowerCase()}-tab`}
                tabIndex={navbarTab === key ? 0 : -1}
              >
                <span className={`${styles.flightTabText} ${navbarTab === key ? styles.activeFlightTabText : ''}`}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </nav>

        {/* Navigation Divider Line */}
        <div className={styles.navDividerLine} />

        {!isPaymentRefunded(orderConfirmation.paymentStatus) && (
          <OrderStatistics
            isManageOrderFlow={isManageOrderFlow}
            navbarTab={navbarTab}
            onTabChange={onTabChange}
            orderId={orderConfirmation.orderId}
            orderStats={orderStats}
            paymentStatus={orderConfirmation.paymentStatus}
          />
        )}
      </div>

      {/* Tab Content*/}
      {isPssSystem && (navbarTab === 'Refund') && (
        <div className={styles.pssInfoBar} role="alert">
          <span className={styles.pssInfo}><Icon variant='info' color="#0C66E1" size="large"/></span>
          This order cannot be canceled in the Nevio Service Center. Please proceed with cancellation in ARD.
        </div>
      )}
      <main className={ navbarTab === 'SeatsServices'? styles.serviceCard : navbarTab === 'Refund'? styles.RefundCard : 
        `${styles.flightCard} ${
        navbarTab === 'Passengers' ? styles.passengerFlightCard : 
        navbarTab === 'Payment' ? styles.paymentFlightCard : 
        
        ''
      }`} role="main">
        {/* Overview Panel */}
        <div
          role="tabpanel"
          id="overview-panel"
          aria-labelledby="overview-tab"
          hidden={navbarTab !== 'Overview'}
          data-track-view="manage_order_overview_panel"
        >
          {navbarTab === 'Overview' && (
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderOverview : UI_KEY_Translation.components.orderConfirmationOverview}
              defaultVisible={true}
              defaultEnable={true}
            >
              <OverviewTab
                orderConfirmation={orderConfirmation}
                enableAddService={enableAddService}
                orderId={orderId}
                onTabChange={onTabChange}
                isManageOrderFlow={isManageOrderFlow}
              />
            </ComponentVisibilityWrapper>
          )}
        </div>

        {/* Passengers Panel */}
        <div
          role="tabpanel"
          id="passengers-panel"
          aria-labelledby="passengers-tab"
          hidden={navbarTab !== 'Passengers'}
          data-track-view="manage_order_passengers_panel"
        >
          {navbarTab === 'Passengers' && (
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderPassengers : UI_KEY_Translation.components.passengersOrderConfirmation}
              defaultVisible={true}
              defaultEnable={true}
            >
              <PassengerDetails
                orderConfirmation={orderConfirmation}
              />
            </ComponentVisibilityWrapper>
          )}
        </div>

        {/* Services / Seats & Services Panel */}
        <div
          role="tabpanel"
          id="seatsservices-panel"
          aria-labelledby="seatsservices-tab"
          hidden={navbarTab !== 'SeatsServices'}
          data-track-view="manage_order_seats_services_panel"
        >
          {navbarTab === 'SeatsServices' && (
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderSeatsAndServices : UI_KEY_Translation.components.seatsAndServicesOrderConfirmation}
              defaultVisible={true}
              defaultEnable={true}
            >
              <Services
                orderConfirmation={orderConfirmation}
                isManageOrderFlow={isManageOrderFlow}
              />
            </ComponentVisibilityWrapper>
          )}
        </div>

        {/* Payment Panel */}
        <div
          role="tabpanel"
          id="payment-panel"
          aria-labelledby="payment-tab"
          hidden={navbarTab !== 'Payment'}
          data-track-view="manage_order_payment_panel"
        >
          {navbarTab === 'Payment' && orderConfirmation?.orderId && (
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderPayment : UI_KEY_Translation.components.orderConfirmationPayment}
              defaultVisible={true}
              defaultEnable={true}
            >
              {showPaymentForm ? (
                // CREATE MODE: Coming from Cart (SeatsServices tab) or Proceed to Pay button
                <PayeeDetails
                  isOpen={true}
                  orderId={orderConfirmation.orderId}
                  totalPayable={String(orderConfirmation.sidebarData?.priceData?.ToPay || '0')}
                  currency={orderConfirmation.sidebarData?.currencyInfo?.actualCurrency || 'EUR'}
                  expiresIn="660"
                  loading={isCreating || isProcessingPayment || isLoadingPaymentStatus}
                  passengerTabs={passengerTabs}
                  orderPassengers={orderConfirmation.passenger}
                  orderEmail={orderConfirmation.primaryContact?.mail}
                  isPostOrder={true}
                  showCancelButton={false}
                  onConfirm={(payeeData: PayeeFormData) => {
                    handlePayeeConfirm({
                      payeeData,
                      orderConfirmation,
                      isManageOrderFlow,
                      existingPaymentStatuses,
                      isProcessingPayment,
                      isLoadingPaymentStatus,
                      createPayment,
                      resendPayment,
                      setIsProcessingPayment,
                      setRetrieveOrderDetails,
                      setNewStoreRetrieveOrderDetails,
                      onOrderRefreshed,
                      onTabChange,
                    });
                  }}
                  onClose={() => setIsPaymentModalOpen(false)}
                />
              ) : (
                // VIEW MODE: Direct click on Payment tab - show payment history
                <ComponentVisibilityWrapper
                  type="component"
                  featureUI_ID={permissionFeatureUIID}
                  componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderPaymentHistory : UI_KEY_Translation.components.orderConfirmationPaymentHistory}
                  defaultVisible={true}
                  defaultEnable={true}
                >
                  <PaymentHistory
                    orderId={orderConfirmation.orderId}
                    orderCreatedAt={orderConfirmation.createdTime ? Math.floor(new Date(orderConfirmation.createdTime).getTime() / 1000) : undefined}
                    paymentStatus={isManageOrderFlow ? orderConfirmation.paymentStatus : retrievedPaymentStatus ?? orderConfirmation.paymentStatus}
                    passengerTabs={passengerTabs}
                    isPostOrder={true}
                  />
                </ComponentVisibilityWrapper>
              )}
            </ComponentVisibilityWrapper>
          )}
        </div>

        {/*Refund Panel */}
        <div
          role="tabpanel"
          id="refund-panel"
          aria-labelledby="refund-tab"
          hidden={navbarTab !== 'Refund'}
          data-track-view="manage_order_refund_panel"
        >
          {navbarTab === 'Refund' && (
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderRefund : UI_KEY_Translation.components.refund}
              defaultVisible={true}
              defaultEnable={true}
            >
              <div>
                <RefundPanelContent cancellationType={cancellationType} paymentStatus={orderConfirmation.paymentStatus} />
              </div>
            </ComponentVisibilityWrapper>
          )}
        </div>

        {/* Communications Panel */}
        <div
          role="tabpanel"
          id="communications-panel"
          aria-labelledby="communications-tab"
          hidden={navbarTab !== 'Communications'}
          data-track-view="manage_order_communications_panel"
        >
          {navbarTab === 'Communications' && (
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={isManageOrderFlow ? UI_KEY_Translation.components.manageOrderCommunication : UI_KEY_Translation.components.communication}
              defaultVisible={true}
              defaultEnable={true}
            >
              <div>
                {/* Communications functionality coming soon */}
              </div>
            </ComponentVisibilityWrapper>
          )}
        </div>
      </main>
    </div>
  );
};

export default MainContentSection;