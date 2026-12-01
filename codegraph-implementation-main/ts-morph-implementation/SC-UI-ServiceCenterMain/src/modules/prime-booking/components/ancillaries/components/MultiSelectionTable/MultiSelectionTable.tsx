import { useGlobalStore } from "@/common/store/store/globalStore";
import { MultiSelectionTableProps, PaxRowObj } from "../../Ancillary.types";
import { ServiceRegistryItem } from "../../models/service-catalogue.model";
import { getPassengerRowObj } from "../../utils/multiselect.utils";
import PriceDisplay from "../common/PriceDisplay/PriceDisplay";
import * as styles from "./MultiSelectionTable.css";
import { Icon } from "@nevioservicecenter/design-system";
import { getConflictLabel } from "../../utils/serviceRegistry.utils";

type MultiSelectionTableRowProps = PaxRowObj & {
    serviceConflicts: Record<string, ServiceRegistryItem[]>;
};

export default function MultiSelectionTable({serviceOption,serviceConflictMap}:MultiSelectionTableProps){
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
                    return <MultiSelectionTableRow key={paxid} {...thisRow} serviceConflicts={serviceConflictMap} />}
                )
            }
        </tbody>
    </table>
}

function MultiSelectionTableRow({paxObject,services,segments,serviceConflicts}:MultiSelectionTableRowProps){

   const {selectedServices}=useGlobalStore();//services added to amaedeus cart
       const selectedServicesIds=new Set(selectedServices.map(bundle=>bundle.id));
       return <>
           {segments.map((seg,index)=>
               {
                   let thisSegmentService = services.filter(service=>service.boundIndex==seg.boundIndex && service.flightId==seg.flightId)[0];
                   if (!thisSegmentService) return<></>;
                   const isThisServiceSelected=selectedServicesIds.has(thisSegmentService.id);
                   const rowConflicts = serviceConflicts[`${thisSegmentService.id}`] ?? [];
                   const hasConflict = rowConflicts.length > 0  && !isThisServiceSelected;
                   const conflictLabel = `In Cart: ${getConflictLabel(rowConflicts).join(", ")}`;
                    return (<tr className={styles.tableRecords}>
                   {index==0 && <>
                       <td className={styles.tableCell} rowSpan={segments.length}>{paxObject?.firstName} {paxObject?.lastName}</td>
                       <td className={styles.tableCell}  rowSpan={segments.length}>{paxObject?.type}</td>
                   </>}
                   <td className={`${styles.tableCell} ${styles.availabilityContainer}`} style={{borderRight:"1px solid transparent", borderLeft: hasConflict ? "3px solid #F5A623" : undefined}}>
                       <div>{isThisServiceSelected
                           ? <Icon variant="confirm" width="24px" />
                           : hasConflict
                               ? <Icon variant="warning" width="24px" height="12px" />
                               : <Icon variant="checkgreen" width="24px" height="24px" />
                       }
                       {seg.label}</div>
                       {hasConflict && <div className={styles.conflictLabel} title={conflictLabel}>{conflictLabel}</div>}
                    </td>
                   <td className={styles.tableCell}><PriceDisplay {...thisSegmentService.price} /></td>
               </tr>)}
           )}
       </>
}