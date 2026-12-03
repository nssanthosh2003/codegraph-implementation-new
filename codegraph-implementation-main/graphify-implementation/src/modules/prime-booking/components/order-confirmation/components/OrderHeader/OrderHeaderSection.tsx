import React from "react";
import * as styles from "./OrderHeadersection.css";
import { Icon, Loader } from "@nevioservicecenter/design-system";
import type { OrderConfirmation } from '../../models/orderConfirmation-model';
import { formatOrderHeaderDateTime } from '../../utils/orderConfirmationUtils';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import {
  getPaymentStatusDisplay,
  isPositivePaymentStatus,
  paymentStatusResponseValue,
  PaymentStatus,
} from '../../constants/index';

interface OrderHeaderSectionProps {
  orderConfirmation: OrderConfirmation;
  onRefresh?: () => Promise<void>;
  useApiPaymentStatus?: boolean;
  isManageOrderFlow?: boolean;
}

const OrderHeaderSection: React.FC<OrderHeaderSectionProps> = ({
  orderConfirmation,
  onRefresh,
  useApiPaymentStatus = false,
  isManageOrderFlow = false,
}) => {
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    if (!onRefresh || isRefreshing) {
      return;
    }
    setIsRefreshing(true);
    try {
      await onRefresh();
    } catch (error) {
    } finally {
      setIsRefreshing(false);
    }
  };

  const apiPaymentStatusValue = useApiPaymentStatus
    ? paymentStatusResponseValue(orderConfirmation.paymentStatus)
    : null;

  const isPositive = useApiPaymentStatus
    ? apiPaymentStatusValue !== null && isPositivePaymentStatus(apiPaymentStatusValue)
    : !!orderConfirmation.paymentInfo?.length;

  const isRefunded = useApiPaymentStatus
    && apiPaymentStatusValue === PaymentStatus.REFUNDED;

  const paymentStatusLabel = getPaymentStatusDisplay(apiPaymentStatusValue);

  return (
    <header
      className={styles.headerContainer}
      aria-label="Order information header"
    >
      {/* Main Order Header */}
      <div className={styles.orderHeader}>
        <div className={styles.orderHeaderContent}>
          {/* Order status icon */}
          <div className={isRefunded ? styles.refundedIcon : styles.successIcon}>
            <Icon variant={isRefunded ? "cancelled" : "confirm"} size="large" />
          </div>

          {/* Pairs Container */}
          <div className={styles.pairsContainer}>
            {/* Pair 1: PNR ID / Order ID with ARD */}
            <div className={styles.pairColumnFirst}>
              <div className={`${styles.pairRow} ${styles.pairFirstRow}`}>
                <span data-testid="order_orderid">
                  {orderConfirmation.pnrId}
                </span>
                <div className={styles.idWithCopy}>
                   <button
                  onClick={() => {
                    navigator.clipboard.writeText(orderConfirmation.pnrId);
                  }}
                  aria-label={`Copy Order ID ${orderConfirmation.pnrId} to clipboard`}
                  title="Copy Order ID to clipboard"
                  className={styles.copyButton}
                >
                  <Icon variant='copyIcon' color='#666666' height={14} width={15} />
                </button>
                </div>
                {onRefresh && (
                  <button
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    aria-label="Refresh order"
                    title="Refresh order"
                    className={styles.refreshButton}
                  >
                    {isRefreshing ? <Loader size={16} variant="button" /> : <Icon variant='refresh' color="#0C66E1" />}
                  </button>
                )}
              </div>
              <div className={styles.pnrContainer}>
                <span className={styles.pnrText}>
                  <span>PNR: </span> <span>{orderConfirmation.orderId}</span>
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(orderConfirmation.orderId);
                  }}
                  aria-label={`Copy PNR ${orderConfirmation.orderId} to clipboard`}
                  title="Copy PNR to clipboard"
                  className={styles.copyButton}
                >
                  <Icon variant='copyIcon' color='#666666' height={14} width={15}/>
                </button>
                <ComponentVisibilityWrapper
                  type="component"
                  featureUI_ID={isManageOrderFlow
                    ? UI_KEY_Translation.features.manageOrder
                    : UI_KEY_Translation.features.createOrder}
                  componentUI_ID={isManageOrderFlow
                    ? UI_KEY_Translation.components.manageOrderArdWeb
                    : UI_KEY_Translation.components.orderConfirmationArdWeb}
                  defaultVisible={true}
                  defaultEnable={true}
                >
                <a
                    href={`${process.env.NEXT_PUBLIC_ARD_BASE_URL}?SITE=${process.env.NEXT_PUBLIC_ARD_SITE}&LANGUAGE=${process.env.NEXT_PUBLIC_LANGUAGE}&MARKETS=${process.env.NEXT_PUBLIC_MARKETS}&action=${process.env.NEXT_PUBLIC_ACTION}&TO_MODULE=${process.env.NEXT_PUBLIC_TO_MODULE}&REC_LOC=${orderConfirmation.orderId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ardLink}
                  aria-label="Open ARD Web Home in new tab"
                  data-track-click="Manage_order_open_in_ARD"
                >
                  <Icon variant="opennew" color="#0C66E1" /> Open in ARD
                </a>
                </ComponentVisibilityWrapper>
              </div>
            </div>

            <div className={styles.rightPairsGroup}>
            {/* Payment Status / Paid On */}
            <div className={`${styles.pairColumn} ${styles.pairAlignEnd}`}>
              <div className={styles.pairRow}>
                <div className={styles.paymentStatusInline}>
                  <span className={styles.inlineLabel}>{isRefunded ? "Status:" : "Payment Status:"}</span>{" "}
                  <span
                    className={`${styles.inlineValue} ${isRefunded ? styles.paymentStatusRefunded : isPositive ? styles.paymentStatusSuccess : styles.paymentStatusPending}`}
                    data-testid="payment_status_pending"
                  >
                    {paymentStatusLabel}
                  </span>
                </div>
              </div>
              <div className={`${styles.pairRow} ${styles.pairSecondRow}`}>
                
              </div>
              <div className={`${styles.pairRow} ${styles.pairSecondRow}`}>
                <div className={styles.creationInfo}>
                  <p data-testid="order_created_datetime">
                    {orderConfirmation.createdChannel
                      ? <>POS: <span data-testid="order_created_channel" className={styles.posValue}>{orderConfirmation.createdChannel}</span></>
                      : <>POS:---</>}
                  </p>
                </div>
              </div>
            </div>

            {/* Created On / Last Updated On */}
            <div className={`${styles.pairColumn} ${styles.pairAlignEnd}`}>
              <div className={`${styles.pairRow} ${styles.pairFirstRow}`}>
                <div className={styles.dateItem}>
                  <span className={styles.dateLabel}>Created on :</span>
                  <span className={styles.dateValue}>{formatOrderHeaderDateTime(orderConfirmation.createdTime) }</span>
                </div>
              </div>
              <div className={`${styles.pairRow} ${styles.pairSecondRow}`}>
                <div className={styles.dateItem}>
                  <span className={styles.dateLabel}>Last Updated on :</span>
                  <span className={styles.dateValue}>{formatOrderHeaderDateTime(orderConfirmation.updatedTime) }</span>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default OrderHeaderSection;
