'use client';

import React from 'react';
import { Icon } from '@nevioservicecenter/design-system';
import * as styles from './CancelOrderModal.css';

interface CancelOrderModalProps {
  isOpen: boolean;
  isProcessing?: boolean;
  onKeepOrder: () => void;
  onCancelOrder: () => void;
}

const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  isOpen,
  isProcessing = false,
  onKeepOrder,
  onCancelOrder,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-modal-title"
      data-testid="cancel_order_modal"
    >
      <div className={styles.modal}>
        <div className={styles.iconWrapper}>
          <Icon variant="cancelled" size="large" />
        </div>
        <h2 id="cancel-order-modal-title" className={styles.title}>
          Are you sure you want to
          <br />
          cancel this order ?
        </h2>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.keepOrderButton}
            onClick={onKeepOrder}
            data-testid="keep_order_button"
          >
            Keep order
          </button>
          <button
            type="button"
            className={isProcessing ? styles.cancelOrderButtonDisabled : styles.cancelOrderButton}
            onClick={onCancelOrder}
            disabled={isProcessing}
            data-testid="cancel_order_button"
          >
            {isProcessing ? 'Processing...' : 'Cancel order'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelOrderModal;
