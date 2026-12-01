import { useGlobalStore } from "@/common/store/store/globalStore";
import { BundleTableProps, ServiceBundleMainProps } from "../../Ancillary.types";
import { Bundle } from "../../models/service-catalogue.model";
import { useAncillaryStore } from "../../store/ancillary.store";
import { handleAddBundle } from "../../utils/handleAddBundle.utils";
import PriceDisplay from "../common/PriceDisplay/PriceDisplay";
import * as styles from "./ServiceBundleMain.css";
import { Button, Icon } from "@nevioservicecenter/design-system";
import { useState } from "react";

export function ServiceBundleMain({groupedBundle,filters}:ServiceBundleMainProps){

    const [loading, setLoading] = useState(false);
    const { checkoutId } = useGlobalStore.getState();
    const {addedBundles}=useAncillaryStore();
    let {passengers}=useAncillaryStore.getState();
    if(!groupedBundle)return
        <div className={styles.serviceBundleMainContainer}>
            No Bundles selected
        </div>;

    return <>
        <div className={styles.serviceBundleMainContainer}>
            {/* <div className={styles.bundleHeader}>{groupedBundle.unitType}</div> */}
            <table className={styles.table} cellSpacing="2" cellPadding="5">
                    <thead className={styles.tableHeader}>
                        <th className={`${styles.paxNameCol} ${styles.headerCell}`}>Passengers</th>
                        <th className={`${styles.paxTypeCol} ${styles.headerCell}`}>PTC</th>
                        <th className={`${styles.serviceAvailCol} ${styles.headerCell}`}>Service Availability</th>
                        <th className={`${styles.priceCol} ${styles.headerCell}`}>Price</th>
                    </thead>
                    <tbody>
                        {
                            filters.passengers.map(pax=>{
                                let thisPaxBundles:Bundle[]=groupedBundle?.bundles.filter(bundle=>bundle.passengerId==pax.id)??[];

                                return thisPaxBundles.length!=0?
                                        <MultiSelectionBundleTableRow paxObject={pax} bundles={thisPaxBundles} segments={filters.flightDetails}/>:
                                    <></>
                                    }
                            )
                        }
                    </tbody>
            </table>
        </div>
        <div className={styles.footerContainer}>
            <Button variant="secondary" disabled={true}>Clear</Button>
            <Button
                size="medium"
                variant="primary"
                disabled={filters.serviceBundle?.isAdded || loading}
                loading={loading}
                onClick={
                    async () => {
                        const addedBundleIds = addedBundles.map(bundle=>bundle.id);
                        const selectedBundles = filters.serviceBundle?.bundles.filter(b=>!addedBundleIds.includes(b.id));
                        if (selectedBundles?.length && checkoutId) {
                            setLoading(true);
                            try{
                                await handleAddBundle(checkoutId, selectedBundles);
                            }
                            catch(error){
                                throw error;
                            }
                            finally{
                                setLoading(false);
                            }
                        }
                        return;
                    }
                }
            >Add Service</Button>
        </div>
    </>
}


function MultiSelectionBundleTableRow({paxObject,bundles,segments}:BundleTableProps){
    const {addedBundles}=useAncillaryStore();
    const addedBundleIds=addedBundles.map(bundle=>bundle.id);
    return <>
        {segments.map((seg,index)=>
            {
                let thisSegmentBundle = bundles.filter(bundle=>bundle.boundIndex==seg.boundIndex && bundle.flightId==seg.flightId)[0];
                
                //Use this isThisBundleRowSelected to know that the bundle for the particular row is selected or not. 
                let isThisBundleRowSelected:boolean = addedBundleIds.includes(thisSegmentBundle?.id);


                if (!thisSegmentBundle) return<></>;
            return (<tr className={styles.tableRecords}>
                {index==0 && <>
                    <td className={styles.tableCell} rowSpan={segments.length}>{paxObject?.firstName} {paxObject?.lastName}</td>
                    <td className={styles.tableCell}  rowSpan={segments.length}>{paxObject?.type}</td>
                </>}
                <td className={styles.tableCell} style={{borderRight:"1px solid transparent"}}>
                    {isThisBundleRowSelected?<Icon variant="confirm" width="24px"/> :<Icon variant="checkgreen" width="24px" height="24px"/>}
                    {seg.label}</td>
                <td className={styles.tableCell}><PriceDisplay {...thisSegmentBundle.price} /></td>
            </tr>)}
        )}
    </>
}