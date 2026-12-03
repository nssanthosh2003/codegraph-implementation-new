import type { OrderConfirmation } from '../../models/orderConfirmation-model';
import { TAB_CONFIG, type OrderTab } from '../../constants/index';
import type { PayeeFormData } from '@/common/components/PayeeDetails/types';
import type { CreatePaymentLinkInput, PaymentStatusItem, ResendPaymentLinkInput } from '@/modules/prime-booking/components/payment-link/types';
import { buildCreatePaymentInput, buildResendPaymentInput } from '@/modules/prime-booking/components/payment-link/utils/paymentUtils';
import { mapManageOrderToConfirmation } from '@/modules/manage-booking/models/apiMapper';
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore';
import { retrieveOrderClient } from '@/shared/services/manage-order/manageOrderService';
import { isPaymentRefunded } from '../../utils/paymentStatusUtils';
import { PAYMENT_AGENT_DETAILS } from '@/shared/services/payment/paymentFlowService';
import { orderRetrieveService } from '@/shared/services/order-retrieve';

type TabConfigItem = typeof TAB_CONFIG[number];

interface VisibleTabsParams {
  orderConfirmation?: OrderConfirmation | null;
  isManageOrderFlow: boolean;
  isRefundCompleted: boolean;
}

interface FallbackTabParams {
  visibleTabs: TabConfigItem[];
  navbarTab: OrderTab;
  isRefundCompleted: boolean;
}

export interface OrderStats {
  travelers: number;
  bounds: number;
  flights: number;
  seats: number;
  services: number;
}

interface HandlePayeeConfirmParams {
  payeeData: PayeeFormData;
  orderConfirmation?: OrderConfirmation | null;
  isManageOrderFlow: boolean;
  existingPaymentStatuses: PaymentStatusItem[];
  isProcessingPayment: boolean;
  isLoadingPaymentStatus: boolean;
  createPayment: (input: CreatePaymentLinkInput) => Promise<unknown>;
  resendPayment: (input: ResendPaymentLinkInput) => Promise<unknown>;
  setIsProcessingPayment: (isProcessing: boolean) => void;
  setRetrieveOrderDetails: (orderDetails: unknown) => void;
  setNewStoreRetrieveOrderDetails: (orderDetails: unknown) => void;
  onOrderRefreshed?: (newOrderConfirmation: unknown) => void;
  onTabChange: (tab: OrderTab) => void;
}

type ProcessPayeeConfirmationParams = Omit<HandlePayeeConfirmParams, 'isProcessingPayment' | 'isLoadingPaymentStatus' | 'setIsProcessingPayment' | 'orderConfirmation'> & {
  orderConfirmation: OrderConfirmation;
};

export function getOrderStats(orderConfirmation?: OrderConfirmation | null): OrderStats {
  const connections = orderConfirmation?.overviewTab?.connections || [];

  return {
    travelers: Object.keys(orderConfirmation?.passenger || {}).length,
    bounds: connections.length,
    flights: connections.reduce((total, connection) => total + (connection.flightTab?.length || 0), 0),
    seats: connections.reduce((total, connection) => {
      return total + (connection.flightTab || []).reduce((flightTotal, segment) => {
        return flightTotal + (segment.seat?.length || 0);
      }, 0);
    }, 0),
    services: orderConfirmation?.servicesTab?.services?.length || 0,
  };
}

export function getVisibleTabs({
  orderConfirmation,
  isManageOrderFlow,
  isRefundCompleted,
}: VisibleTabsParams): TabConfigItem[] {
  const isRetrievedManageOrderRefunded = isManageOrderFlow && isPaymentRefunded(orderConfirmation?.paymentStatus);

  if (isRetrievedManageOrderRefunded) {
    const hasManageOrderConnections = (orderConfirmation?.overviewTab?.connections?.length ?? 0) > 0;
    const refundedManageOrderTabs = new Set<OrderTab>(
      hasManageOrderConnections
        ? ['Overview', 'Passengers', 'SeatsServices', 'Refund']
        : ['Overview', 'Passengers', 'Refund']
    );

    return TAB_CONFIG.filter(({ key }) => refundedManageOrderTabs.has(key));
  }

  if (isRefundCompleted) {
    return TAB_CONFIG.filter(({ key }) => key !== 'Payment' && key !== 'Communications');
  }

  return [...TAB_CONFIG];
}

export function getFallbackTab({ visibleTabs, navbarTab, isRefundCompleted }: FallbackTabParams): OrderTab | null {
  if (visibleTabs.some(({ key }) => key === navbarTab)) {
    return null;
  }

  return isRefundCompleted ? 'Refund' : 'Overview';
}

export function getNextTabIndex(key: string, currentIndex: number, tabCount: number): number | null {
  switch (key) {
    case 'ArrowLeft':
      return currentIndex > 0 ? currentIndex - 1 : tabCount - 1;
    case 'ArrowRight':
      return currentIndex < tabCount - 1 ? currentIndex + 1 : 0;
    case 'Home':
      return 0;
    case 'End':
      return tabCount - 1;
    default:
      return null;
  }
}

export function handlePayeeConfirm({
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
}: HandlePayeeConfirmParams): void {
  if (!orderConfirmation?.orderId || !orderConfirmation?.createdTime || isProcessingPayment || isLoadingPaymentStatus) return;

  const confirmedOrder = orderConfirmation;

  setIsProcessingPayment(true);
  processPayeeConfirmation({
    payeeData,
    orderConfirmation: confirmedOrder,
    isManageOrderFlow,
    existingPaymentStatuses,
    createPayment,
    resendPayment,
    setRetrieveOrderDetails,
    setNewStoreRetrieveOrderDetails,
    onOrderRefreshed,
    onTabChange,
  }).finally(() => setIsProcessingPayment(false));
}

async function processPayeeConfirmation({
  payeeData,
  orderConfirmation,
  isManageOrderFlow,
  existingPaymentStatuses,
  createPayment,
  resendPayment,
  setRetrieveOrderDetails,
  setNewStoreRetrieveOrderDetails,
  onOrderRefreshed,
  onTabChange,
}: ProcessPayeeConfirmationParams): Promise<void> {
  const orderCreatedAtTimestamp = Math.floor(new Date(orderConfirmation.createdTime).getTime() / 1000);
  const pendingPayments = existingPaymentStatuses.filter(
    (payment) => payment.status !== 'PAID' && payment.status !== 'CANCELLED'
  );

  try {
    await resendPendingPayments(pendingPayments, payeeData, orderCreatedAtTimestamp, resendPayment);

    if (pendingPayments.length === 0) {
      await createPayment(buildCreatePaymentInput(payeeData, orderConfirmation.orderId, orderCreatedAtTimestamp, PAYMENT_AGENT_DETAILS));
    }

    const retrievedOrderData = isManageOrderFlow
      ? await retrieveOrderClient(orderConfirmation.orderId, payeeData.lastName)
      : await orderRetrieveService.initiateRequest(orderConfirmation.orderId, payeeData.lastName);
    setRetrieveOrderDetails(retrievedOrderData);
    setNewStoreRetrieveOrderDetails(retrievedOrderData);

    if (isManageOrderFlow) {
      const refreshed = mapManageOrderToConfirmation(retrievedOrderData);
      if (refreshed) onOrderRefreshed?.(refreshed);
    }

    const { clearPendingAdditions, clearConfirmedSeat, clearServices } = useNewGlobalStore.getState();
    clearPendingAdditions();
    clearConfirmedSeat();
    clearServices();
    if (isManageOrderFlow) {
      onTabChange('Overview');
    }
  } catch (error) {
    console.error('❌ [Payment Tab] Error processing payment link:', error);
  }
}

async function resendPendingPayments(
  pendingPayments: PaymentStatusItem[],
  payeeData: PayeeFormData,
  orderCreatedAtTimestamp: number,
  resendPayment: (input: ResendPaymentLinkInput) => Promise<unknown>
): Promise<void> {
  for (const payment of pendingPayments) {
    await resendPayment(buildResendPaymentInput(
      payeeData,
      { ...payment, agentDetails: payment.agentDetails || PAYMENT_AGENT_DETAILS },
      orderCreatedAtTimestamp
    ));
  }
}