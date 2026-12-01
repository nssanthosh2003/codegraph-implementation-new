import { Icon } from '@nevioservicecenter/design-system';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';

import type { OrderTab } from '../../types';
import { isPaymentRefunded } from '../../utils/paymentStatusUtils';
import * as styles from './MainContentSection.css';
import type { OrderStats } from './MainContentSection.utils';

interface OrderStatisticsProps {
  isManageOrderFlow: boolean;
  navbarTab: OrderTab;
  onTabChange: (tab: OrderTab) => void;
  orderId?: string;
  orderStats: OrderStats;
  paymentStatus?: string | null;
}

type ManageOrderActionsProps = Pick<
  OrderStatisticsProps,
  'onTabChange' | 'orderId' | 'paymentStatus'
>;

function ManageOrderActions({ onTabChange, orderId, paymentStatus }: ManageOrderActionsProps) {
  if (isPaymentRefunded(paymentStatus)) {
    return null;
  }

  return (
    <div className={styles.orderStatsActions}>
      <ComponentVisibilityWrapper
        type="component"
        featureUI_ID={UI_KEY_Translation.features.manageOrder}
        componentUI_ID={UI_KEY_Translation.components.manageOrderOverviewModifyInArd}
        defaultVisible={true}
        defaultEnable={true}
      >
        <a
          href={`${process.env.NEXT_PUBLIC_ARD_BASE_URL}?SITE=${process.env.NEXT_PUBLIC_ARD_SITE}&LANGUAGE=${process.env.NEXT_PUBLIC_LANGUAGE}&MARKETS=${process.env.NEXT_PUBLIC_MARKETS}&action=${process.env.NEXT_PUBLIC_ACTION}&TO_MODULE=${process.env.NEXT_PUBLIC_TO_MODULE}&REC_LOC=${orderId}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.modifyInArdButton}
          aria-label="Modify in ARD Web"
          data-track-click="Manage_order_modify_in_ARD"
        >
          Modify in ARD Web
        </a>
      </ComponentVisibilityWrapper>
      <ComponentVisibilityWrapper
        type="component"
        featureUI_ID={UI_KEY_Translation.features.manageOrder}
        componentUI_ID={UI_KEY_Translation.components.manageOrderOverviewCancelAndRefundButton}
        defaultVisible={true}
        defaultEnable={true}
      >
        <button
          className={styles.cancelRefundButton}
          onClick={() => onTabChange('Refund')}
          aria-label="Cancel and Refund"
          disabled={paymentStatus?.trim().toLowerCase() !== 'paid'}
        >
          Cancel & Refund
        </button>
      </ComponentVisibilityWrapper>
    </div>
  );
}

export function OrderStatistics({
  isManageOrderFlow,
  navbarTab,
  onTabChange,
  orderId,
  orderStats,
  paymentStatus,
}: OrderStatisticsProps) {
  if (navbarTab === 'Payment') {
    return null;
  }

  const showManageOrderActions = isManageOrderFlow && navbarTab === 'Overview';

  return (
    <div className={styles.orderStats}>
      <div className={styles.statItem}>
        <Icon variant="traveler" />
        <span className={styles.statText}>{orderStats.travelers} {orderStats.travelers === 1 ? 'Traveler' : 'Travelers'}</span>
      </div>
      <div className={styles.statItem}>
        <Icon variant="orderflight" />
        <span className={styles.statText}>{orderStats.bounds} {orderStats.bounds === 1 ? 'Bound' : 'Bounds'} , {orderStats.flights} {orderStats.flights === 1 ? 'Flight' : 'Flights'}</span>
      </div>
      <div className={styles.statItem}>
        <Icon variant="orderseat" />
        <span className={styles.statText}>{orderStats.seats} {orderStats.seats === 1 ? 'Seat' : 'Seats'}</span>
      </div>
      <div className={styles.statItem}>
        <Icon variant="ordertag" />
        <span className={styles.statText}>{orderStats.services} {orderStats.services === 1 ? 'Service' : 'Services'}</span>
      </div>
      {showManageOrderActions && (
        <ManageOrderActions
          onTabChange={onTabChange}
          orderId={orderId}
          paymentStatus={paymentStatus}
        />
      )}
    </div>
  );
}