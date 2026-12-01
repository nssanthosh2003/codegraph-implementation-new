import * as styles from "./noselection.css";
import { useGlobalStore } from "@/common/store/store/globalStore";
 
interface NoSeatSelectionProps {
    operatingName: string | undefined;
}
 
 
function toTitleCase(value: string | undefined): string | undefined {
    if(value === undefined){
        return value
    }
    return value
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}
 
export function NoSeatSelection({ operatingName }: NoSeatSelectionProps) {
        const retrieveOrderDetails = useGlobalStore((state) => state.retrieveOrderDetails);
        const response = retrieveOrderDetails?.response || retrieveOrderDetails;
        const airlineMap = response?.dataList?.airline || {};
        const resolvedOperatingName = airlineMap[operatingName || ''] || operatingName;

    return (
        <>
            <div className={styles.flightSection}>
                <div className={styles.noSeatsAvailable}>
                  <div className={styles.noSeatsMessage}>
                    <span className={styles.mainMessage}>Seat selection is not available in this flight</span>
                      <span className={styles.operatorNote}>
                                                    This flight is operated by {toTitleCase(resolvedOperatingName)}.
                      </span>
                  </div>
                </div>
              </div>
 
        </>
        );
        }