import React from 'react'
import { Seat, SelectedSeat } from "@nevioservicecenter/design-system";
import * as styles from "./legend.css";
import { useI18n } from "@/common/contexts/i18n-context";
import { useGlobalStore } from "@/common/store/globalStore";
import { getCurrencySymbol } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatMappingUtils";

export function Legend() {
  const { getHomeLabel } = useI18n();
  const { bounds } = useGlobalStore();
  const currencyCode = bounds?.[0]?.sku?.prices?.totalPrices?.[0]?.curCode || 'EUR';
  
  return (
    <section className={styles.legend} aria-label="Seat type legend">
        <div className={styles.legendItem}>
          <Seat
            type="free"
            blockOnClick={true}
          />
          <span className={styles.legendname} >{getHomeLabel("regular","Free")}</span>
        </div>
        <div className={styles.legendItem}>
          <div style={{ position: 'relative' }}>
            <Seat
              type="paid"
              blockOnClick={true}
              seatText={getCurrencySymbol(currencyCode)}
            />
          </div>
          <span className={styles.legendname}>{getHomeLabel("paid", "Paid")}</span>
        </div>
        <div className={styles.legendItem}>
          <Seat
            type="extraLegRoom"
            blockOnClick={true}
          />
          <span className={styles.legendname}>{getHomeLabel("extra_legroom", "Extra Legroom")}</span>
        </div>
        <div className={styles.legendItem}>
          <SelectedSeat 
          blockOnClick={true}
          />
          <span className={styles.legendname}>{getHomeLabel("selected", "Selected")}</span>
        </div>
        <div className={styles.legendItem}>
          <Seat
            type="notAvailable"
            blockOnClick={true}
          />
          <span className={styles.legendname}>{getHomeLabel("not_available", "Not Available")}</span>
        </div>
        <div className={styles.legendItem}>
          <Seat
            type="bassinet"
            blockOnClick={true}
          />
          <span className={styles.legendname}>{getHomeLabel("bassinet", "Bassinet")}</span>
        </div>
        <div className={styles.legendItem}>
          <Seat
            type="accessible"
            blockOnClick={true}
          />
          <span className={styles.legendname}>{getHomeLabel("accessible", "Accessible")}</span>
        </div>
    </section>
  );
} 