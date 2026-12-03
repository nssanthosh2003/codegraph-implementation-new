import * as styles from "./noselection.css";

interface NoSeatSelectionProps {
    operatingName: string;
}

export function NoSeatSelection({ operatingName }: NoSeatSelectionProps) {
    return (
        <>
            <div className={styles.flightSection}>
                <div className={styles.noSeatsAvailable}>
                  <div className={styles.noSeatsMessage}>
                    <span className={styles.mainMessage}>Seat selection is not available in this flight</span>
                      <span className={styles.operatorNote}>
                          This flight is operated by {operatingName}.
                      </span>
                  </div>
                </div>
              </div>

        </>
        );
        }