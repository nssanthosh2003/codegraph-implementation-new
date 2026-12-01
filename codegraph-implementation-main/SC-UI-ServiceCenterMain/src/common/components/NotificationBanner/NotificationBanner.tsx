"use client"

import { AlertTriangle } from 'lucide-react'
import { useState } from "react"
import { CloseSmallIcon } from "@/common/components/cart-component/custom-icons"
import { useI18n } from '@/common/contexts/i18n-context'
import * as styles from "./NotificationBanner.css"

export default function NotificationBanner() {

  const [isVisible, setIsVisible] = useState(true)
  const { getHomeLabel } = useI18n()

  if (!isVisible) return null

  return (
    <section role="region" aria-label="Flight disruption alert" className={styles.banner}>
      <div className={styles.contentContainer}>
        <AlertTriangle className={styles.alertIcon} style={{ color: "#FF8838", fill: "#FF8838", stroke: "#FEF0E7" }} />
        <span className={styles.messageText}>
            {getHomeLabel("alert_message", "Finnish Aviation Union's industrial action causes disruptions on Finnair flights on 17 July 2025.")}{" "}
            <a href="#" className={styles.readMoreLink}>
              {getHomeLabel("read_more", "Read more")}
            </a>
        </span>
      </div>
      <button 
        onClick={() => setIsVisible(false)} 
        className={styles.closeButton}
        aria-label="Close notification banner"
      >
        <CloseSmallIcon size={11} />
      </button>
    </section>
  )
}