import { useState } from "react";
import { Seat, Service } from "../PriceBreakdown.model";
import * as styles from './SeatsAndServices.css';

interface SeatsAndServices{
    seats?: Seat
    services: Service[]
}

export function SeatsAndServices({seats, services}: SeatsAndServices){
    const [isOpen, setIsOpen] = useState(false);

    return(
        <div className={styles.container}>
            <button
            className={styles.header}
            aria-expanded={isOpen}
            aria-controls="taxes-list"
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            >
                <svg className={styles.icon} xmlns="http://www.w3.org/2000/svg" style={isOpen?{rotate: '180deg'}:{}} height="10px" viewBox="240 -640 520 296" width="10px">
                    <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"/>
                </svg>
                Seats And Services
            </button>
            {isOpen && (
                <div className={styles.list}>
                    {/* Seats */}
                    {seats && <div className={styles.row} key='seats'>
                        <span>{seats.count}x {seats.count > 1 ? 'Seats' : 'Seat'}</span>
                        <span>{seats.total}</span>
                    </div>}
                    {/* Services */}
                    {services.map((service, svIdx) => (
                    <div className={styles.row} key={svIdx}>
                        <span>
                        {service.quantity}x {service.name}
                        </span>
                        <span>{service.pricebreakdown.total}</span>
                    </div>
                    ))}
                </div>
            )}
        </div>
    )
}