'use client'

import React, { useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/common/lib/utils'
import type { PaymentHistoryRowProps } from '../../types'
import { 
  formatCustomerName
} from '../../utils/paymentUtils'
import { PaymentStatusBadge } from '../PaymentStatusBadge'
import { EventTimeline } from '../EventTimeline'
import * as styles from './PaymentHistoryRow.css'

export function PaymentHistoryRow({
  payment,
  isExpanded,
  onToggle,
  onResend,
  isResending = false
}: PaymentHistoryRowProps) {

  const customerName = formatCustomerName(
    payment.customerContactDetails.firstName,
    payment.customerContactDetails.lastName
  )
  let amountObj = payment.paymentInfo?.payments?.at(0);
  let amount= `${amountObj?.currency??""} ${amountObj?.amount??""}`;
  // Use exact payment ID from API response (no formatting)
  const displayId = payment.id

  return (
    <div className={styles.rowWrapper}>
      {/* Main Row (clickable) */}
      <div
        className={cn(
          styles.mainRow,
          isExpanded && styles.mainRowExpanded
        )}
        onClick={onToggle}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle()
          }
        }}
      >
        <div className={styles.cell}>
          <span 
            className={cn(
              styles.expandIcon,
              isExpanded && styles.expandIconOpen
            )}
          >
            <ChevronDown size={12} />
          </span>
        </div>
        {/* Payment ID */}
        <div className={styles.paymentIdCell}>
          <span className={styles.paymentIdText} title={displayId}>
            {displayId}
          </span>
        </div>

        {/* Agent ID */}
        <div className={styles.cell}>
          {payment.agentDetails?.id || 'N/A'}
        </div>

        {/* Customer */}
        <div className={styles.cell}>
          {customerName}
        </div>

        {/* Email */}
        <div className={styles.cell}>
          {payment.customerContactDetails.email}
        </div>

        {/* Amount */}
        <div className={styles.cell}>
          {amount??"-"}
        </div>

        {/* Current Status */}
        <div className={styles.cell}>
          <PaymentStatusBadge status={payment.status} />
        </div>
      </div>

      {/* Expanded Content (Event Timeline) */}
      <div 
        className={cn(
          styles.expandedContent,
          isExpanded ? styles.expandedContentOpen : styles.expandedContentClosed
        )}
      >
        {isExpanded && payment.eventHistory && (
          <EventTimeline events={payment.eventHistory} paymentInfo={payment.paymentInfo ? [payment.paymentInfo] : []} />
        )}
      </div>
    </div>
  )
}
