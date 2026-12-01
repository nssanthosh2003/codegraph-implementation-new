"use client";

import { useRef, useEffect, useState } from "react";
import type { Amount } from "../types/refund.type";
import * as styles from "./AmountPopup.css";
import { formatedText } from "../constantvalues";
import { useI18n } from "@/common/contexts/i18n-context";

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
  const { getHomeLabel } = useI18n();
  const baseFare = amount?.baseFare ?? 0;
  const taxes = amount?.taxes ?? [];
  const total = baseFare + taxes.reduce((sum, t) => sum + (t.value ?? 0), 0);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [popupStyle, setPopupStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (activePopup === popupKey && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPopupStyle({
        top: `${rect.top + rect.height / 2}px`,
        left: `${rect.right + 8}px`,
        transform: 'translateY(-50%)',
      });
    }
  }, [activePopup, popupKey]);

  return (
    <span className={styles.wrapper}>
      <span ref={triggerRef} onClick={(e) => onToggle(popupKey, e)} style={{ cursor: "pointer" }}>
        {children}
      </span>
      {activePopup === popupKey && (
        <div className={styles.popup} style={popupStyle}>
          <div className={styles.popupHeader}>
            <div>
              <span>{serviceType?.toLowerCase().includes("ticket") ? formatedText.eticket : serviceType}</span>
              <div className={styles.serviceInfo}>
                
                {serviceTypeId && <span>{serviceTypeId}</span>}
              </div>
            </div>
            <button
              className={styles.closeBtn}
              onClick={onClose}
              aria-label={getHomeLabel("close", "Close")}
            >
              ✕
            </button>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>{getHomeLabel("base_fare", "Base Fare")}</span>
            <span className={styles.value}>{fmt(baseFare, currencyCode)}</span>
          </div>
          <div className={styles.taxHeader}>{getHomeLabel("tax", "Tax")}</div>
          {taxes.map((tax, i) => (
            <div key={i} className={styles.row}>
              <span className={styles.label}>{tax.code}{" "}({tax.category?.toLowerCase() === formatedText.refundable.toLowerCase() ? formatedText.refundable
                            : formatedText.nonrefundable})</span>
              <span className={styles.value}>{fmt(tax.value, tax.currencyCode)}</span>
            </div>
          ))}
          <div className={styles.divider} />
          <div className={styles.totalRow}>
            <span>{getHomeLabel("total", "Total")}</span>
            <span>{fmt(total, currencyCode)}</span>
          </div>
        </div>
      )}
    </span>
  );
}
