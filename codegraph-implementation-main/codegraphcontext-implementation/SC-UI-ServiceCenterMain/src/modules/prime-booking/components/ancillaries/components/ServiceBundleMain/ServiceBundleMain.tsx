import { useGlobalStore } from "@/common/store/store/globalStore";
import { BundleTableProps, ServiceBundleMainProps } from "../../Ancillary.types";
import { Bundle, ServiceRegistryItem } from "../../models/service-catalogue.model";
import { useAncillaryStore } from "../../store/ancillary.store";
import { handleAddBundle } from "../../utils/handleAddBundle.utils";
import PriceDisplay from "../common/PriceDisplay/PriceDisplay";
import * as styles from "./ServiceBundleMain.css";
import { Button, Icon } from "@nevioservicecenter/design-system";
import { useState } from "react";
import { checkServiceInRegistry, getConflictLabel } from "../../utils/serviceRegistry.utils";
import ComboConflictPopup from "../ComboConflictPopup/ComboConflictPopup";

export function ServiceBundleMain({groupedBundle,filters}:ServiceBundleMainProps){

    const [loading, setLoading] = useState(false);
    const { checkoutId } = useGlobalStore.getState();
    const [resolving, setResolving] = useState(false);
    const {addedBundles}=useAncillaryStore();
    if(!groupedBundle)return
        <div className={styles.serviceBundleMainContainer}>
            No Bundles selected
        </div>;
        
    const addedBundleIds = addedBundles.map((bundle) => bundle.id);

    const bundleConflictMap = new Map<number, ServiceRegistryItem[]>();

    const bundleConflicts = groupedBundle?.bundles.map((bundle) => {
        if(addedBundleIds.includes(bundle.id)){
            return;
        }
        const entries = bundle.products.flatMap((product) => {
            const productConflict = checkServiceInRegistry({
                code: product.code,
                serviceType: product.unitType,
                boundIndex: bundle.boundIndex,
                flightId: bundle.flightId,
                passengerId: bundle.passengerId,
            });
            return productConflict ?? [] as ServiceRegistryItem[];
        });
        const uniqueEntries = entries.filter(
            (item, index, arr) =>
            arr.findIndex((x) => x === item) === index
        );
        bundleConflictMap.set(bundle.id, uniqueEntries);
        return {
            bundleId: bundle.id,
            conflicts: uniqueEntries,
        };
    }) ?? [];
    const allConflictItems = bundleConflicts.flatMap((entry) => entry?.conflicts).filter(c=>c!=undefined);
    const hasAnyConflict = allConflictItems.length > 0;

    const availableBundles =
    groupedBundle?.bundles.filter((bundle) => {
        const hasConflict = (bundleConflictMap.get(bundle.id) ?? []).length > 0;
        return !hasConflict && !addedBundleIds.includes(bundle.id);
    }) ?? [];

    return <>
        <div className={styles.serviceBundleMainContainer}>
            <div className={styles.bundleHeader}>{groupedBundle.unitType}</div>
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
                                        <MultiSelectionBundleTableRow paxObject={pax} bundles={thisPaxBundles} segments={filters.flightDetails} bundleConflictMap={bundleConflictMap}/>:
                                    <></>
                                    }
                            )
                        }
                    </tbody>
            </table>
        </div>
        <div className={styles.footerContainer}>
            <Button variant="secondary" disabled={!hasAnyConflict} onClick={()=>setResolving(true)}>Resolve</Button>
            <Button
                size="medium"
                variant="primary"
                disabled={filters.serviceBundle?.isAdded || loading || availableBundles.length === 0}
                loading={loading}
                onClick={
                    async () => {
                        if (availableBundles?.length && checkoutId) {
                            setLoading(true);
                            try{
                                await handleAddBundle(checkoutId, availableBundles);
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
            >{hasAnyConflict ? 'Add Combo where Applicable' : 'Add Service'}</Button>
        </div>
        {resolving && (
            <ComboConflictPopup serviceRegistryitems={allConflictItems} onClose={()=>setResolving(false)} popupSourceLabel={groupedBundle?.unitType} conflictSource={filters}/>
        )}

    </>
}


function MultiSelectionBundleTableRow({paxObject,bundles,segments, bundleConflictMap}:BundleTableProps){
    const {addedBundles}=useAncillaryStore();
    const addedBundleIds=addedBundles.map(bundle=>bundle.id);
    return <>
        {segments.map((seg,index)=>
            {
                let thisSegmentBundle = bundles.filter(bundle=>bundle.boundIndex==seg.boundIndex && bundle.flightId==seg.flightId)[0];
                
                //Use this isThisBundleRowSelected to know that the bundle for the particular row is selected or not. 
                let isThisBundleRowSelected:boolean = addedBundleIds.includes(thisSegmentBundle?.id);

                const rowConflicts = bundleConflictMap.get(thisSegmentBundle?.id) ?? [];
                const hasConflict = rowConflicts.length > 0;
                const conflictLabel = `In Cart: ${getConflictLabel(rowConflicts).join(", ")}`;

                if (!thisSegmentBundle) return<></>;
            return (<tr className={styles.tableRecords}>
                {index==0 && <>
                    <td className={styles.tableCell} rowSpan={segments.length}>{paxObject?.firstName} {paxObject?.lastName}</td>
                    <td className={styles.tableCell}  rowSpan={segments.length}>{paxObject?.type}</td>
                </>}
                <td className={`${styles.tableCell} ${styles.availabilityContainer} ${hasConflict?styles.warningBorder:""}`} style={{borderRight:"1px solid transparent"}}>
                    <div>{isThisBundleRowSelected
                        ? <Icon variant="confirm" width="24px" />
                        : hasConflict
                            ? <Icon variant="warning" width="24px" height="12px" />
                            : <Icon variant="checkgreen" width="24px" height="24px" />
                    }
                    {seg.label}</div>
                    {hasConflict && <div className={styles.conflictLabel} title={conflictLabel}>{conflictLabel}</div>}
                </td>
                <td className={styles.tableCell}><PriceDisplay {...thisSegmentBundle.price} /></td>
            </tr>)}
        )}
    </>
}