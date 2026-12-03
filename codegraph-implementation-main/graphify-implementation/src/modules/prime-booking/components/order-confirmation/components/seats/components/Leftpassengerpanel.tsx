
'use client'

import { useI18n } from '@/common/contexts/i18n-context'
import * as styles from './SeatPage.css'
import { Passenger} from '../models/postseat.type'

interface LeftPassengerPanelProps {
    passengers: Passenger[]
    activePassengerId?: string
    onPassengerSelect: (passengerId: string) => void
}

export default function LeftPassengerPanel({ passengers, activePassengerId, onPassengerSelect }: LeftPassengerPanelProps) {

    const { getHomeLabel } = useI18n()

    const typeCounters: Record<string, number> = {}

    return (
        <div className={styles.Leftpassengerpanel}>
            <div className={styles.LeftPanelHeader}>
                <span className={styles.passengerHeaderTitle}>
                    {passengers.length === 1 ? `${getHomeLabel("passenger","Passenger")} ${passengers.length}` : `${getHomeLabel("passengers","Passengers")} (${passengers.length})` }
                </span>
            </div>
            <div className={styles.LeftPanelBody}>
                {passengers.map((passenger,index)=>{
                    typeCounters[passenger.passengerType] = (typeCounters[passenger.passengerType] || 0) + 1
                    const typeIndex = typeCounters[passenger.passengerType]
                    const isActive = passenger.passengerId === activePassengerId
                    return (
                        <div
                            key={index}
                            className={isActive ? styles.passengerInfoContainerActive : styles.passengerInfoContainer}
                            onClick={() => onPassengerSelect(passenger.passengerId)}
                        >
                            <div className={styles.passengerTitle}>
                                {passenger.title}.{passenger.firstName} {passenger.lastName}
                            </div>
                            <span className={styles.passengerType}>{passenger.passengerType} {typeIndex}</span>
                        </div>
                    )
                })}
            </div>
        </div>
    )}
