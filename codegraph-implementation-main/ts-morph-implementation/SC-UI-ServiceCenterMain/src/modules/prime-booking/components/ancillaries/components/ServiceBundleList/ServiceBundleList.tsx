import { ServiceBundleListProps } from "../../Ancillary.types";
import PriceDisplay from "../common/PriceDisplay/PriceDisplay";
import * as styles from "./ServiceBundleList.css";
import { Icon } from "@nevioservicecenter/design-system";

export default function ServiceBundleList({ bundleGroups, dispatch,bundleSelected }: ServiceBundleListProps) {
    if (bundleGroups.length === 0 || !bundleSelected) {
        return <div className={styles.noBundleContainer}>No bundles available for the selected passengers and flights.</div>;
    }

    return (
        <div className={styles.container}>
            {bundleGroups.map((bundle) => {
                let isActive:boolean=bundle.id===bundleSelected?.id;
                return( 
                
                <div
                    className={`${styles.AncillaryPanelItem} ${isActive ? styles.AncillaryActivePanel : ""}`}
                    key={bundle.code}
                    onClick={() => dispatch({
                        type: "UPDATE_FILTERS",
                        payload: { serviceBundle: bundle },
                    })}
                >
                    {bundle.isAdded&&
                        <div className={styles.AddedItem}>
                            <Icon variant="confirm" size="small"/> Added
                        </div>}
                    <div className={styles.ServiceType}>{bundle.unitType}</div>
                    <div className={styles.ServiceName} title={bundle.name}>{bundle.name}</div>
                    <div className={styles.PriceDisplay}>From <PriceDisplay {...bundle.price}/> </div>
                </div>
            )})
            }
        </div>
    );
}