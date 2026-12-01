'use client'

import { useEffect } from 'react'
import * as styles from './SeatPage.css'
import SeatContent from './SeatContent'
import { CloseButton } from '@nevioservicecenter/design-system'
import { useManageOrderStore } from '../store/manageOrderStore'

interface SeatPageProps {
  onClose?: () => void
  flightId?: string
}

export default function SeatPage({ onClose, flightId }: SeatPageProps) {
  const flight = useManageOrderStore((state) =>
    state.flights.find((item) => item.flightId === flightId)
  )
  const setFromManageOrder = useManageOrderStore((state) => state.setFromManageOrder)

  useEffect(() => {
    setFromManageOrder()
  }, [setFromManageOrder])
  return (
    <div className={styles.PopupOverlay}>
      <div className={styles.PopupContainer}>
        <div className={styles.PopupTopContent}>
            <div className={styles.HeaderLabel}>
                {flight?.origin}-{flight?.destination}
            <CloseButton size="large" onClick={onClose} />
            </div>
            <div className={styles.HeaderText}>
                {flight?.marketingAirlineCode}{flight?.marketingAirlineNumber} | {flight?.aircraftName} | Operated By {flight?.operationAirlineName}
            </div>
        </div>
        <SeatContent flight={flight} />
      </div>
    </div>
  )
}
