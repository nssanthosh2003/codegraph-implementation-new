'use client'

import { useEffect, useState } from 'react'
import * as styles from './SeatPage.css'
import { useManageOrderStore } from '../store/manageOrderStore'
import { Flight } from '../models/postseat.type'
import LeftPassengerPanel from './Leftpassengerpanel'
import Seatmap from './seatmap'
interface SeatContentProps {
  flight?: Flight
}

export default function SeatContent({ flight }: SeatContentProps) {
  const {passengers} = useManageOrderStore.getState();
  const [activePassengerId, setActivePassengerId] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (passengers.length > 0 && !activePassengerId) {
      setActivePassengerId(passengers[0].passengerId)
    }
  }, [passengers, activePassengerId])

  return (
    <div className={styles.PopBodyConatiner}>
            <LeftPassengerPanel 
                passengers={passengers}
                activePassengerId={activePassengerId}
                onPassengerSelect={setActivePassengerId}
            />
            <div className={styles.RightSeatPanel}>
                <Seatmap activePassengerId={activePassengerId} flight={flight} />
            </div>
    </div>
  )
}
