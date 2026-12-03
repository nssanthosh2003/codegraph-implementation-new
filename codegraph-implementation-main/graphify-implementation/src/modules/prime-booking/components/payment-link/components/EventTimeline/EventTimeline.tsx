"use client";

import React, { useState, useRef, useEffect } from "react";
import type { EventTimelineProps } from "../../types";
import { formatTimestamp } from "../../utils/paymentUtils";
import { PaymentStatusBadge } from "../PaymentStatusBadge";
import { TransactionSummary } from "../TransactionSummary";
import ChevronRight from '@mui/icons-material/ChevronRight';
import * as styles from "./EventTimeline.css";

export function EventTimeline({ events, paymentInfo }: EventTimelineProps) {
  const [isOpen, setIsOpen] = useState(false);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);

  useEffect(() => {
    if (isOpen && tbodyRef.current) {
      tbodyRef.current.scrollTop = tbodyRef.current.scrollHeight;
    }
  }, [isOpen]);
  // Sort events by timestamp descending (newest first)
  const sortedEvents = [...events].sort((a, b) => b.timestamp - a.timestamp);

  if (sortedEvents.length === 0) {
    return null;
  }

  const hasPaid = sortedEvents.some((e) => e.status === "PAID");

  return (
    <div className={styles.flexContainer}>
      <div className={styles.container}>
        {/* Header row */}
        <div className={styles.headerRow}>
          <span className={styles.headerLabel}>Date & Time</span>
          <span className={styles.headerLabel}>Status</span>
        </div>

        {/* Event rows */}
        {sortedEvents.map((event, index) => (
          <div key={`${event.timestamp}-${index}`} className={styles.eventRow}>
            <span className={styles.dateTime}>
              {formatTimestamp(event.timestamp)}
            </span>
            <div className={styles.statusWrapper}>
              <PaymentStatusBadge status={event.status} />
              {event.status=="PAID"?
                <button
                  className={styles.chevronButton}
                  onClick={() => setIsOpen((prev) => !prev)}
                  aria-label="Toggle transaction history"
                >
                  <div className={`${styles.chevronButtoncontainer} ${isOpen ? styles.chevronButtoncontainerOpen : ''}`}>
                    <ChevronRight
                      className={`${styles.chevronIcon} ${isOpen ? styles.chevronIconOpen : ''}`}
                      style={{ fontSize: '14px' }}
                    />
                  </div>
                </button>  :<></>
            }
            </div>
          </div>
        ))}
      </div>

      {isOpen && (
        <TransactionSummary
          paymentInfo={paymentInfo}
          tbodyRef={tbodyRef}
        />
      )}
    </div>
  );
}
