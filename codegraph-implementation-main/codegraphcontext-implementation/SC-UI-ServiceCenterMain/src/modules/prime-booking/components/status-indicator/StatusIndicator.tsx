import React from 'react'
import { useI18n } from '@/common/contexts/i18n-context'
import { StatusIndicatorData } from '../../hooks'
import * as styles from './StatusIndicator.css'

interface StatusIndicatorProps {
  data: StatusIndicatorData
}

export function StatusIndicator({ data }: StatusIndicatorProps) {
  const { labels } = useI18n()
  const { primaryContact, showBookingComplete } = data

  return (
    <div className={showBookingComplete ? styles.completedCard : styles.statusCard}>
      <div className={styles.statusHeader}>
        <h3 className={styles.statusTitle}>
          {labels?.primary_contact || 'Primary Contact'}
        </h3>
        {showBookingComplete && (
          <span className={styles.completedBadge}>
            {labels?.order_confirmation || 'Booking Complete'}
          </span>
        )}
      </div>
      
      <div className={styles.contactInfo}>
        {primaryContact.phone && (
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>
              {labels?.phone || 'Phone'}
            </span>
            {primaryContact.phone}
          </div>
        )}
        
        {primaryContact.email && (
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>
              {labels?.email || 'Email'}
            </span>
            {primaryContact.email}
          </div>
        )}
        
        {primaryContact.address && (
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>
              {labels?.address || 'Address'}
            </span>
            {primaryContact.address}
          </div>
        )}
      </div>
    </div>
  )
}