'use client';

// React and Next.js
import React from 'react';

// Domain imports
import { useOrderNavigation } from '../../hooks/useOrderNavigation';
import type { OrderConfirmationProps } from '../../types';
import { useSearchPanelData } from '@/common/hooks/use-search-panel-data';

import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow';
import { useGlobalStore } from '@/common/store/globalStore';
import { orderRetrieveService } from '@/shared/services/order-retrieve';
import { getPaymentStatus } from '@/modules/prime-booking/components/payment-link/services/paymentLink.service';
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore';

// Relative imports
import OrderHeaderSection from '../OrderHeader/OrderHeaderSection';
import MainContentSection from '../MainContent/MainContentSection';
import SidebarSection from '../Sidebar/sidebarSection';
import * as styles from './order-confirmation.css';


const OrderConfirmation: React.FC<OrderConfirmationProps> = ({
  orderConfirmation,
  ...props
}) => {
  useSearchPanelData();
  
  const isManageOrderFlow = useIsManageOrderFlow();
  const retrieveOrderDetails = useGlobalStore((s) => s.retrieveOrderDetails);
  const { setRetrieveOrderDetails } = useGlobalStore();
  const { setPaymentStatuses } = usePaymentStore();

  // Domain hooks
  const navigation = useOrderNavigation('Overview');

  const handleRefresh = async () => {
    const orderId = orderConfirmation?.orderId;
    const lastName = retrieveOrderDetails?.response?.passengers?.[0]?.identityDetails?.lastName ?? '';
    if (!orderId) return;
    try {
      // Step 1: Refresh order data
      const freshData = await orderRetrieveService.initiateRequest(orderId, lastName);
      
      setRetrieveOrderDetails(freshData);
      
      // Step 2: If Payment tab is active, call payment status API
      if (navigation.activeTab === 'Payment' && orderConfirmation?.createdTime) {
        const createdTimestamp = Math.floor(new Date(orderConfirmation.createdTime).getTime() / 1000);
        const statuses = await getPaymentStatus(orderId, createdTimestamp);
        setPaymentStatuses(statuses);
      }
    } catch (error) {
      console.error('❌ [Refresh Button] Error during refresh:', error);
    }
  };
  // Extract warnings from the orderConfirmation
  const warnings = orderConfirmation?.warnings || [];

  return (
    <div className={styles.container} data-section="order-confirmation" data-testid="order-confirmation">
      <div className={styles.responsiveLayout}>
        {/* Main Content Area */}
        <div className={styles.contentWrapper}>
          {/* Static Order Header */}
          <div className={styles.stickyHeader}>
            <div className={styles.headerContent}>
              <div>
                { orderConfirmation && (
                    <OrderHeaderSection
                      orderConfirmation={{
                        ...orderConfirmation,
                        paymentStatus: retrieveOrderDetails?.response?.paymentStatus ?? orderConfirmation.paymentStatus,
                        paymentInfo: retrieveOrderDetails?.response?.paymentInfo ?? orderConfirmation.paymentInfo,
                      }}
                      onRefresh={handleRefresh}
                      useApiPaymentStatus
                      isManageOrderFlow={isManageOrderFlow}
                    />

                )}

              </div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className={`${styles.scrollableContent} ${styles.hideScrollbar}`}>
              {orderConfirmation && (
                <MainContentSection
                  orderConfirmation={orderConfirmation}
                  navbarTab={navigation.activeTab}
                  onTabChange={navigation.handleTabChange}
                  enableAddService={true}
                  isManageOrderFlow={isManageOrderFlow}
                />
              )}
          </div>
        </div>

        {/* Responsive Sidebar */}
        <aside className={`${styles.hideScrollbar} ${styles.sidebarWrapper}`}>
            <SidebarSection
              orderConfirmation={orderConfirmation}
              navbarTab={navigation.activeTab}
              paymentInfo={orderConfirmation?.paymentInfo}
            />
        </aside>
      </div>
    </div>
  );
};

export default OrderConfirmation;
