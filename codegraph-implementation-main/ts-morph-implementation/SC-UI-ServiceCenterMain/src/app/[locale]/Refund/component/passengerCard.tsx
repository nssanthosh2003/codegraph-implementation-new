
import { mapRefundData } from "../utils/refundMapper"
import * as styles from "./passengerCard.css"


export default function PassengerCard(){
    return (
    <>
        <div className={styles.CardContainer}>
            <div className={styles.CardHeader}>
            </div>
            <div className={styles.CardBody}>
                <th>Documents</th>
                <th>Amount</th>
                <th>Used Amount</th>
                <th>Penality</th>
                <th>Refund</th>
                
            </div>
        </div>
    </>
    )
}