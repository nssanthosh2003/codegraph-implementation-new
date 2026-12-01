import { MultiSelectionTableProps, PaxRowObj } from "../../Ancillary.types";
import {getPassengerRowObj} from "../../utils/multiselect.utils";
import PriceDisplay from "../common/PriceDisplay/PriceDisplay";
import * as styles from "./MultiSelectionTable.css";
export default function MultiSelectionTable({serviceOption}:MultiSelectionTableProps){
    return <table className={styles.table} cellSpacing="2" cellPadding="5">
        <thead className={styles.tableHeader}>
            <th className={`${styles.paxNameCol} ${styles.headerCell}`}>Passengers</th>
            <th className={`${styles.paxTypeCol} ${styles.headerCell}`}>PTC</th>
            <th className={`${styles.serviceAvailCol} ${styles.headerCell}`}>Service Availability</th>
            <th className={`${styles.priceCol} ${styles.headerCell}`}>Price</th>
        </thead>
        <tbody>
            {
                serviceOption.applicablePassengers.map(paxid=>{
                    let thisRow=getPassengerRowObj(serviceOption,paxid);
                    return <MultiSelectionTableRow {...thisRow} />}
                )
            }
        </tbody>
    </table>
}

function MultiSelectionTableRow({paxObject,price,segments}:PaxRowObj){

    return <>
        {segments.map((seg,index)=>
            (<tr className={styles.tableRecords}>
                {index==0 && <>
                    <td className={styles.tableCell} rowSpan={segments.length}>{paxObject?.firstName} {paxObject?.lastName}</td>
                    <td className={styles.tableCell}  rowSpan={segments.length}>{paxObject?.type}</td>
                </>}
                <td className={styles.tableCell} style={{borderRight:"1px solid transparent"}}>{seg.label}</td>
                <td className={styles.tableCell}><PriceDisplay {...price[index]} /></td>
            </tr>)
        )}
    </>
}