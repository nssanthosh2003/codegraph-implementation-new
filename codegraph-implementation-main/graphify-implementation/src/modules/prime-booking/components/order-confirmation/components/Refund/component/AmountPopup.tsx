"use client";

import { useRef, useLayoutEffect, useState } from "react";
import type { Amount } from "../types/refund.type";
import * as styles from "./AmountPopup.css";
import { formatedText } from "../constantvalues";

interface AmountPopupProps {
  amount: Amount;
  currencyCode: string;
  serviceType: string;
  serviceTypeId: string;
  popupKey: string;
  totalLabel?: string;
  activePopup: string | null;
  onToggle: (key: string, e: React.MouseEvent) => void;
  onClose: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}

function fmt(value: number, currencyCode: string): string {
  const num = (value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currencyCode} ${num}`;
}

export default function AmountPopup({
  amount,
  currencyCode,
  serviceType,
  serviceTypeId,
  popupKey,
  totalLabel = "Total",
  activePopup,
  onToggle,
  onClose,
  children,
}: AmountPopupProps) {
  const baseFare = amount?.baseFare ?? 0;
  const taxes = amount?.taxes ?? [];
  const total = baseFare + taxes.reduce((sum, t) => sum + (t.value ?? 0), 0);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const [popupStyle, setPopupStyle] = useState<React.CSSProperties>({});

  useLayoutEffect(() => {
    if (activePopup === popupKey && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const margin = 8;
      const maxHeight = window.innerHeight - margin * 2;
      const popupHeight = Math.min(popupRef.current?.scrollHeight ?? 0, maxHeight);
      const centeredTop = rect.top + rect.height / 2 - popupHeight / 2;
      const top = Math.max(margin, Math.min(centeredTop, window.innerHeight - popupHeight - margin));
      setPopupStyle({
        top: `${top}px`,
        left: `${rect.right + 8}px`,
        maxHeight: `${maxHeight}px`,
      });
    }
  }, [activePopup, popupKey]);

  return (
    <span className={styles.wrapper}>
      <span ref={triggerRef} onClick={(e) => onToggle(popupKey, e)} style={{ cursor: "pointer" }}>
        {children}
      </span>
      {activePopup === popupKey && (
        <div ref={popupRef} className={styles.popup} style={popupStyle}>
          <div className={styles.popupHeader}>
            <div>
              <span>{serviceType?.toLowerCase().includes("ticket") ? formatedText.eticket : serviceType}</span>
              <div className={styles.serviceInfo}>
                
                {serviceTypeId && <span>{serviceTypeId}</span>}
              </div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Base Fare</span>
            <span className={styles.value}>{fmt(baseFare, currencyCode)}</span>
          </div>
          <div className={styles.taxHeader}>Tax</div>
          {taxes.map((tax, i) => (
            <div key={i} className={styles.row}>
              <span className={styles.label}>{tax.code}{" "}({tax.category?.toLowerCase() === formatedText.refundable.toLowerCase() ? formatedText.refundable
                            : formatedText.nonrefundable})</span>
              <span className={styles.value}>{fmt(tax.value, tax.currencyCode)}</span>
            </div>
          ))}
          <div className={styles.divider} />
          <div className={styles.totalRow}>
            <span>{totalLabel}</span>
            <span>{fmt(total, currencyCode)}</span>
          </div>
        </div>
      )}
    </span>
  );
}
