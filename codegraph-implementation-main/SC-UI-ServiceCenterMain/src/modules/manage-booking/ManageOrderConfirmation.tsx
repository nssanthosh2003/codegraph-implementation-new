'use client';

import React from 'react';
import { useRefundFlow } from '@/shared/hooks/useRefundFlow';

import { useOrderNavigation } from '@/modules/prime-booking/components/order-confirmation/hooks/useOrderNavigation';
import type { ManageOrderConfirmationModel } from './models/manageOrder-model';
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import OrderHeaderSection from '@/modules/prime-booking/components/order-confirmation/components/OrderHeader/OrderHeaderSection';
import MainContentSection from '@/modules/prime-booking/components/order-confirmation/components/MainContent/MainContentSection';
import SidebarSection from '@/modules/prime-booking/components/order-confirmation/components/Sidebar/sidebarSection';
import { Cart } from '@/modules/prime-booking/components/cart';
import * as styles from './ManageOrderConfirmation.css';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { Icon } from '@nevioservicecenter/design-system';
import { MANAGE_ORDER_BREADCRUMB_CONFIG } from './models/config/manageOrderConfig';
import { useGlobalStore, useCartServiceData, useConfirmedSeats } from '@/common/store/store/globalStore';
import { manageOrderRetrieveClient } from '@/shared/services/manage-order';
import { mapManageOrderToConfirmation } from './models/apiMapper';
import { useRefundStore } from '@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore';
import { isPaymentRefunded } from '@/modules/prime-booking/components/order-confirmation/utils/paymentStatusUtils';
import { getPaymentStatus } from '@/modules/prime-booking/components/payment-link/services/paymentLink.service';
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore';

interface ManageOrderConfirmationProps {
  orderConfirmation?: ManageOrderConfirmationModel | null;
  onBack?: () => void;
}

const ManageOrderConfirmation: React.FC<ManageOrderConfirmationProps> = ({
  orderConfirmation,
  onBack,
  ...props
}) => {
  const [currentOrder, setCurrentOrder] = React.useState<ManageOrderConfirmationModel | null | undefined>(orderConfirmation);
  const currentFeatureUIID = useCurrentFeatureUIID();
  const navigation = useOrderNavigation('Overview');
  const { loading: refundLoading, error: refundError, refundResult } = useRefundFlow();
  const retrieveOrderDetails = useGlobalStore((s) => s.retrieveOrderDetails);
  const { setRetrieveOrderDetails } = useGlobalStore();
  const { setPaymentStatuses } = usePaymentStore();
  const isRefundCompleted = useRefundStore((state) => state.isRefundCompleted);
  const cartServiceData = useCartServiceData();
  const confirmedSeats = useConfirmedSeats();
  const hasCartItems =
    Object.keys(cartServiceData || {}).length > 0 ||
    (confirmedSeats?.Seat?.some((s) => s.seat.length > 0) ?? false);
  const shouldHideSidebar =
    isPaymentRefunded(currentOrder?.paymentStatus) ||
    (isRefundCompleted && navigation.activeTab === 'Refund');

  const handleRefresh = async () => {
    const pnr = currentOrder?.orderId;
    const lastName =
      retrieveOrderDetails?.response?.passengers?.[0]?.identityDetails?.lastName ??
      retrieveOrderDetails?.passengers?.[0]?.identityDetails?.lastName ?? '';
    if (!pnr || !lastName) return;
    const freshData = await manageOrderRetrieveClient(pnr, lastName);
    // Mark this retrieve as a manual refresh so hooks that dedupe by orderId
    // can still re-run when the content is intentionally refreshed.
    const freshDataMarked = { ...freshData, _refreshedAt: Date.now() }
    setRetrieveOrderDetails(freshDataMarked as any)
    const refreshed = mapManageOrderToConfirmation(freshData);
    if (refreshed) setCurrentOrder(refreshed);

    if (navigation.activeTab === 'Payment') {
      const createdTime = refreshed?.createdTime ?? currentOrder?.createdTime;
      if (createdTime) {
        const createdTimestamp = Math.floor(new Date(createdTime).getTime() / 1000);
        const status = await getPaymentStatus(pnr, createdTimestamp);
        setPaymentStatuses(status);
      }
    }

    // Clear the cart so locally-added items don't persist after a refresh
    const { clearPendingAdditions, clearConfirmedSeat, clearServices } = useGlobalStore.getState();
    clearPendingAdditions();
    clearConfirmedSeat();
    clearServices();
  };

  return (
    <div className={styles.container} data-section="manage-order-confirmation" data-testid="manage-order-confirmation" data-track-view="manage_order_result">
      

      <div className={styles.responsiveLayout}>
        
        {/* Main Content Area */}
        <div className={styles.contentWrapper}>
          {/* Static Order Header */}
          
          <div className={styles.stickyHeader}>
            <div className={styles.headerContent}>
              <div className={styles.headerRow}>
                {orderConfirmation && (
                  <ComponentVisibilityWrapper
                    type="component"
                    featureUI_ID={currentFeatureUIID}
                    componentUI_ID={UI_KEY_Translation.components.manageOrderHeader}
                    defaultVisible={true}
                    defaultEnable={true}
                  >
                    <button
                      className={styles.breadcrumbButton}
                      onClick={onBack}
                      aria-label={`Back to ${MANAGE_ORDER_BREADCRUMB_CONFIG.manageOrdersLabel} search`}
                    >
                      <Icon
                        color="#1A1A1A"
                        height="12px"
                        testId="icon-custom-size"
                        variant="arrowback"
                        width="16px"
                        size='large'
                      />
                    </button>
                    <OrderHeaderSection
                      orderConfirmation={currentOrder as any}
                      onRefresh={handleRefresh}
                      useApiPaymentStatus
                      isManageOrderFlow
                    />
                  </ComponentVisibilityWrapper>
                )}

              </div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className={`${styles.scrollableContent} ${styles.hideScrollbar}`}>
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components.manageOrderFlight}
              defaultVisible={true}
              defaultEnable={true}
            >
                {orderConfirmation && (
                <MainContentSection
                  orderConfirmation={currentOrder as any}
                  navbarTab={navigation.activeTab}
                  onTabChange={navigation.handleTabChange}
                  enableAddService={true}
                  orderId={currentOrder?.orderId}
                  isManageOrderFlow={true}
                  previousTab={navigation.previousTab}
                  onOrderRefreshed={(refreshed) => setCurrentOrder(refreshed)}
                />
              )}
            </ComponentVisibilityWrapper>
          </div>
        </div>

        {/* Responsive Sidebar */}
        {!shouldHideSidebar && (
        <aside className={`${styles.hideScrollbar} ${(navigation.activeTab === 'SeatsServices' || (navigation.activeTab === 'Payment' && navigation.previousTab === 'SeatsServices' && hasCartItems)) ? styles.cartSidebarWrapper : styles.sidebarWrapper}`}>
          {(navigation.activeTab === 'SeatsServices' || (navigation.activeTab === 'Payment' && navigation.previousTab === 'SeatsServices' && hasCartItems)) ? (
            <div className={styles.cartWrapper}>
              <Cart onTabChange={navigation.handleTabChange} hideButton={navigation.activeTab === 'Payment'} />
            </div>
          ) : (
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={
                navigation.activeTab === 'Refund'
                  ? UI_KEY_Translation.components.manageOrderRefundSummary
                  : navigation.activeTab === 'Communications'
                    ? UI_KEY_Translation.components.manageOrderCommunicationsSummary
                    : UI_KEY_Translation.components.manageOrderOrderSummary
              }
              defaultVisible={true}
              defaultEnable={true}
            >
              <SidebarSection orderConfirmation={currentOrder as any} onRefresh={handleRefresh} navbarTab={navigation.activeTab} paymentInfo={currentOrder?.paymentInfo} />
            </ComponentVisibilityWrapper>
          )}
        </aside>
        )}
      </div>
    </div>
  );
};

export default ManageOrderConfirmation;
