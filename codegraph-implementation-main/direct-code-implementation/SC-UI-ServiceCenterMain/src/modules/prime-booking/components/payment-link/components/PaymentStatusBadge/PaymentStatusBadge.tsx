'use client'

import React from 'react'
import type { PaymentStatusBadgeProps } from '../../types'
import { STATUS_CONFIG } from '../../utils/paymentUtils'
import * as styles from './PaymentStatusBadge.css'

export function PaymentStatusBadge({ 
  status, 
  showLabel = true 
}: PaymentStatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.INITIALIZING

  return (
    <span className={styles.container}>
      <span 
        className={styles.dot({ status })}
        aria-hidden="true"
      />
      {showLabel && (
        <span className={styles.label}>
          {config.label}
        </span>
      )}
    </span>
  )
}
