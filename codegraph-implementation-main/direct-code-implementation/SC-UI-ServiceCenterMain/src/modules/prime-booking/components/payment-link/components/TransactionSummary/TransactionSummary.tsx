"use client";

import React from "react";
import type { PaymentInfo } from "@/shared/services/payment-link/api.models";
import { formatItemId, formatPaymentType } from "../../utils/paymentUtils";
import * as styles from "./TransactionSummary.css";

export interface TransactionSummaryProps {
  paymentInfo: PaymentInfo[];
  tbodyRef: React.RefObject<HTMLTableSectionElement>;
}

export function TransactionSummary({
  paymentInfo,
  tbodyRef,
}: TransactionSummaryProps) {
  return (
    <div className={styles.transactionHistoryOpen}>
      <div className={styles.ptsHeader}>Paid Transaction Summary</div>
      <table className={styles.ptsTable} cellPadding={5}>
        <thead className={styles.ptsTableHeader}>
          <tr className={styles.ptsTableHeaderRow}>
            <th className={styles.ptsTableHeaderCell}>Reference No</th>
            <th className={styles.ptsTableHeaderCell}>Item ID</th>
            <th className={styles.ptsTableHeaderCell}>Payment Method</th>
            <th className={styles.ptsTableHeaderCell}>Surcharge</th>
            <th className={styles.ptsTableHeaderCell}>Amount</th>
          </tr>
        </thead>
        <tbody ref={tbodyRef} className={styles.ptsTableBody}>
          {(paymentInfo ?? []).flatMap((info) =>
            (info.payments ?? []).flatMap((payment) => {
              const matchedItems = (info.itemPayments ?? []).filter(
                (ip) => ip.paymentId === payment.paymentId,
              );
              const rows = matchedItems.length > 0 ? matchedItems : [null];
              return rows.map((itemPayment, idx) => (
                <tr
                  key={`${payment.paymentId}-${idx}`}
                  className={styles.ptsTableBodyRow}
                >
                  <td className={styles.ptsTableBodyCell}>
                    {payment.referenceNumber || payment.approvalCode || "-"}
                  </td>
                  <td className={styles.ptsTableBodyCell}>
                    {itemPayment?.itemId ? formatItemId(itemPayment.itemId) : "-"}
                  </td>
                  <td className={styles.ptsTableBodyCell}>
                    {payment.paymentType ? formatPaymentType(payment.paymentType) : "-"}
                  </td>
                  <td className={styles.ptsTableBodyCell}>
                    {itemPayment?.surcharge ? `${payment.currency} ${itemPayment.surcharge}` : "-"}
                  </td>
                  <td className={styles.ptsTableBodyCell}>
                    {payment.currency} {itemPayment?.amount ?? payment.amount}
                  </td>
                </tr>
              ));
            }),
          )}
        </tbody>
      </table>
    </div>
  );
}
