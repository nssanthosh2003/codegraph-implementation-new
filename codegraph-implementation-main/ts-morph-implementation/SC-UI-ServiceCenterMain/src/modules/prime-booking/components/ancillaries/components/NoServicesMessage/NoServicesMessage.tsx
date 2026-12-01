"use client"

import * as styles from './NoServicesMessage.css'

export function NoServicesMessage() {
  return (
    <div className={styles.container}>
      <div className={styles.message}>
        <div className={styles.mainText}>
          No service is available in this selected category in the selected flight
        </div>
      </div>
    </div>
  )
}